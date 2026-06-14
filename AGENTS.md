# decstudio

A horizontal piano roll editor for DECtalk singing. Place phonemes as notes on a pitch-vs-time grid, then play the composition via the DECtalk WASM engine.

## Quick start

```bash
pnpm dev         # dev server at http://localhost:5173
pnpm build       # production build to dist/
pnpm preview     # preview production build
pnpm lint        # lint + format with biome (auto-fix)
pnpm lint:check  # check only, no writes
pnpm format      # format with biome (auto-fix)
pnpm format:check  # check formatting only
```

## Styling / theme
- `src/style.css` — global stylesheet linked from `index.html`
- Retro/old-school aesthetic: tan/beige backgrounds, maroon header, 3D ridge borders on sections, Win95-style 3D beveled buttons, serif body font (Georgia) with monospace (Courier New) for UI text
- `.app` uses `display: flex; flex-direction: column; height: calc(100dvh - 40px)` so the page fills the viewport vertically; the piano roll section expands to fill remaining space and scrolls internally
- `.piano-section` gets `flex: 1` via a dedicated CSS class on the PianoRoll wrapper
- Buttons use `.btn` base class with modifiers `.btn-primary`, `.btn-danger`, `.btn-sm`
- Mobile layout: `@media (max-width: 767px)` media query in `style.css` tightens spacing, allows transport controls to wrap, and reduces font sizes. A dismissable `.mobile-warning` banner (amber) appears on small screens. Detection via `window.innerWidth < 768` in `app.jsx`.

## Project structure

```
src/
  app.jsx                   — root component, state, play/stop lifecycle
  main.jsx                  — entry point
  components/
    PhonemeHelper.jsx       — word-to-phoneme converter UI
    PhonemePalette.jsx      — syllable composer: multi-select phonemes concatenated into one note
    PianoRoll.jsx           — 37-row × 64-col grid, click to place/remove
    Transport.jsx           — play/stop buttons, DECtalk ready indicator, editable compiled string
  lib/
    dectalk.js              — DECtalk init/speak/reset wrapper
    audio.js                — Web Audio API playback (Int16Array → AudioBuffer)
    phonemes.js             — shared phoneme list and parsePhonemes validator
    compile.js              — Note[] ↔ DECtalk phoneme string (compile + parse)
    g2p.js                  — grapheme-to-phoneme converter (rule-based English g2p)
    songs.json              — built-in song examples (Scooby Dooby, Imperial March, etc.)
public/
  DECtalkMini.wasm          — copied from node_modules/@dectalk/dectalk via postinstall (gitignored)
```

## DECtalk integration

The `@dectalk/dectalk` npm package provides a WASM-based DECtalk engine (`DECtalkMini.wasm`). Key integration details:

### Browser polyfills (`src/lib/dectalk.js`)
Two polyfills run before the DECtalk module is imported:
- `setImmediate` → `setTimeout(fn, 0)` — used by DECtalk.js constructor for deferred init
- `global` → `{ window: globalThis }` — DECtalk.js references `global.window`; cannot be `window` itself because `window.window` is a read-only getter

### C string marshaling (critical)
The original DECtalk.js `speak()` calls `this.module._tts_speak(text, format)` directly. This passes a JavaScript string to a raw WASM function expecting `const char*` (i32 pointer). The WASM interprets the JS object as a near-zero memory address, reading Emscripten heap garbage (the "emsc" cookie).

**Fix**: Use `mod.ccall('tts_speak', 'number', ['string', 'number'], [text, 1])` which properly strings JS strings to C pointers via Emscripten's type marshaling. This applies to EVERY call that passes text — including `[:PHONE ON]` command strings.

### WASM path
The module fetches `DECtalkMini.wasm` relative to the page URL (since `_scriptName` is null in ESM contexts). The file is copied to `public/` via the `postinstall` script (`package.json`) so Vite serves it at `/DECtalkMini.wasm`. It is gitignored (`public/DECtalkMini.wasm` in `.gitignore`) — not committed to the repository.

## Audio playback (`src/lib/audio.js`)
- DECtalk returns `Int16Array` samples at 11025 Hz
- Convert to `Float32Array` (divide by 32768) for Web Audio API `AudioBuffer`
- `AudioContext` created lazily on first play (handles autoplay policy)
- `stopAudio()` calls `source.stop()` to abort playback
- `getAudioContext()` is exported for external access to `AudioContext.currentTime` (used by playhead tracking)
- `exportWav(samples, sampleRate)` converts `Int16Array` samples to a WAV `Blob` for download

## Compile engine (`src/lib/compile.js`)
- Both functions accept optional `bpm` parameter (default 150). BPM is computed from `cellMs` in `app.jsx`: `bpm = 60000 / cellMs / 4`.
- Sorts notes by `startCell`, then pitch
- `compileToDectalk(notes)` generates `[:PHONE ON][ph1<dur,pitch>ph2<dur,pitch>...]`
- Auto-inserts `_<dur>` silence gaps between non-adjacent notes (gap in ms, based on actual time difference) — no pitch on auto-gaps
- Silence phonemes (`_`) include pitch: `_<dur,pitch>` (distinguishes from auto-inserted gaps)
- `parseFromDectalk(str)` reverses the compile output back into `Note[]`
  - Auto-prepends `[:PHONE ON][` and appends `]` if missing (handles popular song dumps)
  - Input is lowercased before parsing (case-insensitive)
  - Strips `[` and `]` delimiters from inner content, supporting multiple bracketed groups (e.g. `[...][...]`)
  - Segments with pitch (`phoneme<dur,pitch>` or `_<dur,pitch>`) become note objects
  - Phonemes without pitch (`phoneme<dur>` or bare `phoneme`) inherit the last known pitch (default 25 / C4)
  - Auto-inserted `_<dur>` (no pitch) advances the time cursor without creating a note
  - Bare phonemes (no `<...>`) get a default 100ms duration
  - Phoneme durations are clamped to minimum 1 cell (auto-gaps can still round to 0 and be skipped)
  - Phonemes are validated via `parsePhonemes` from `phonemes.js`; invalid phonemes throw
  - Note IDs are regenerated on import (deterministic content, random suffixes)
- The compiled string is fully reversible: copy the string to save, paste + import to reload

## Shared phoneme data (`src/lib/phonemes.js`)
- Defines `PHONEME_GROUPS`, `ALL_PHONEMES`, `SORTED_PHONEMES`, and `parsePhonemes`
- Imported by both `PhonemePalette.jsx` and `compile.js` to keep the phoneme list in one place
- `parsePhonemes` does greedy left-to-right matching (longer phonemes first, e.g. `sh` before `s`), returns `null` on invalid input
- Phoneme list reflects the full US English DECtalk phoneme set from the [official reference](https://dectalk.github.io/dectalk/idh_ref_3_phonemic_symbols_2.htm). `hv` is excluded (not a valid DECtalk phoneme).

## Phoneme Helper (`src/components/PhonemeHelper.jsx`)
- Text input where you type an English word and it converts to DECtalk phonemes dynamically using rule-based g2p (no dictionary)
- Clicking a result replaces the current composition in the palette with the word's phoneme array
- Rendered between PhonemePalette and Transport in `app.jsx`

## Grapheme-to-phoneme converter (`src/lib/g2p.js`)
- `convertWord(word)` converts an English word to DECtalk phoneme arrays using layered rules:
  1. **Irregular override table** (~80 common irregular words like `the`, `of`, `love`, `through`)
  2. **Multi-letter patterns** (4-char: `tion`, `sion`, `ture`; 3-char: `tch`, `dge`, `igh`)
  3. **Digraphs**: consonant (`sh`, `ch`, `th`, `ph`, `kn`, `wr`) and vowel (`ea`, `ee`, `ai`, `oo`, `ow`, etc.)
  4. **R-controlled vowels** (`ar`, `er`, `ir`, `or`, `ur`) — skipped when `r` starts a new syllable (e.g., `very` → `v eh r iy`)
  5. **Context-dependent single letters**: `c`→`s` before e/i/y, `g`→`jh` before e/i/y, `s`→`z` between vowels, `y`→`ay` in monosyllabic words
  6. **VCe (silent e) detection** for long vowels, with exceptions for `-nce`/`-nge` patterns
  7. **`-le` suffix** → syllabic `ax l` when at word end preceded by a consonant
  8. **Final `e`** is silent (except in IRREGULAR entries like `me`/`he`/`she`)
  9. **Silent letter marking**: `b` after `m` at end, `l` in `alf`/`alk`/`alm` patterns
  10. **Voiced `th`**: `dh` for common function words (`the`, `this`, `that`, `them`, etc.)
- All phonemes output are valid DECtalk phonemes checked against the `phonemes.js` list
- Imported by `PhonemeHelper.jsx`; inputs are lowercased and stripped of non-alpha chars

## Phoneme text input (`src/components/PhonemePalette.jsx`)
- The composed display is a controlled `<input>` instead of a clickable button
- Input is validated via greedy left-to-right parsing against the valid phoneme list (longer phonemes match first, e.g. `sh` before `s`); spaces are stripped
- Invalid input is silently rejected — the input reverts to the last valid composed string
- Phoneme buttons still append to the composition and their `×N` counts reflect whatever is in the text input
- Clear button resets the input entirely

## Session persistence (`src/app.jsx`)
- Notes and composed phonemes are saved to `localStorage` under key `'decstudio-session'` whenever they change
- On page load, `useState` initializers restore the last saved session; corrupted/invalid data is silently discarded
- `loadSession()` validates both `notes` (must be array) and `composedPhonemes` (must be array) before returning

## Note placement requires phoneme (`src/app.jsx`)
- `toggleNote` rejects placement when no valid phoneme is composed (`if (!currentPhoneme) return;`) instead of defaulting to `_` (silence)

## Compiled string display
- `Transport` receives a `compiledString` prop computed via `useMemo` in `App`
- Shows the live DECtalk phoneme string in an editable monospace `<textarea>` below the controls
- Click **Import** or press **Ctrl+Enter** to parse the string and reconstruct the grid
- Invalid strings (bad format, invalid phonemes) show an error and revert to the last valid state
- The `[:PHONE ON]` command prefix is shown faithfully in the display string, matching what gets sent to DECtalk on play
- Updates automatically as notes are added, removed, or modified
- A "Song examples..." `<select>` dropdown in Transport loads built-in songs from `src/lib/songs.json`; selecting a song parses it and populates the grid

## Note overlap constraints (`src/app.jsx`)
- No two notes may overlap in time, regardless of pitch/row
- `overlaps(a, b)` checks if two notes share any column: `a.startCell < b.startCell + b.duration && a.startCell + a.duration > b.startCell`
- `toggleNote` rejects placement if the new note overlaps any existing note
- `updateNote` rejects drag/resize if the updated bounds would overlap any other note (the note simply stops at the boundary)

## Grid dimensions
- 37 pitch rows: DECtalk #1 (C2/MIDI 36) at bottom → #37 (C5/MIDI 72) at top
- Time columns are dynamic: starts at 64, auto-extends when a note occupies the last 5 columns (keeps a 6-column buffer). Grid width derived reactively from notes in `app.jsx` via `gridCols = Math.max(64, ...max(startCell + duration)) + 6`.
- All drag/resize/move handlers query `document.querySelector('[data-grid]').getBoundingClientRect()` fresh on each mousemove (no cached rect) to stay correct during auto-scroll.
- Note drag uses offset-based positioning: on mousedown, the grid-cell offset between the cursor and the note's start/pitch is computed; during drag, that offset is subtracted from the cursor position so the note follows the mouse without snapping its left edge to the cursor.
- Auto-scroll: `autoScrollX` in `PianoRoll.jsx` scrolls the `.piano-roll-wrap` horizontally when the mouse is within 40px of its edge, with speed proportional to proximity. Runs in all three `onMove` handlers (drag, resize-left, resize-right).
- Default cell = 100ms (150 BPM). Cell duration is adjustable (see Grid resolution below).
- Single row is 1 cell wide (duration=1). Click to place, click again to remove.

## Grid resolution (`src/app.jsx`)
- `cellMs` state controls how many milliseconds each grid cell represents (default 100ms, range [100, 50, 25, 10] via `RESOLUTIONS` constant)
- `+` and `-` buttons in Transport section increase/decrease resolution (halve/double cellMs)
- When resolution changes, all existing notes are auto-scaled to preserve their absolute timing: `startCell` and `duration` are multiplied by `oldCellMs / newCellMs` (rounded, min 1 cell for duration)
- Scaling uses a `prevCellMsRef` to track the previous value in a `useEffect`
- BPM is derived: `bpm = 60000 / cellMs / 4` — used in all `compileToDectalk`/`parseFromDectalk` calls

## Syllable composer (`src/components/PhonemePalette.jsx`)
- Click phoneme buttons to **append** to the composition (supports repeats, e.g. `m` + `aa` + `m` + `aa` = `maamaa`)
- Click the composed display to **pop** the last phoneme; Clear button resets entirely
- Active buttons show a `×N` count when a phoneme appears multiple times
- The composed string is used as the `phoneme` field when placing new notes on the grid
- DECtalk's greedy phoneme parser concatenates them within a single `<dur,pitch>` envelope (see `SINGING.md` §4)
- See also: **Phoneme text input** section below for typing phonemes directly

## Phoneme preview (`src/app.jsx`)
- Each time the composed phonemes change (added, removed, or replaced), a preview is synthesized and played at pitch 25 (C4) with 200ms duration
- Uses `speak()` to generate audio synchronously, then plays via `playInt16Audio()`; previous preview is stopped before starting a new one
- Preview is skipped during main playback (`isPlaying`) or before DECtalk is ready (`isReady`)
- `lastPreviewedRef` prevents replaying the same phoneme string when `isPlaying` or `isReady` transition (e.g. after composition playback ends)
- Tracked via `previewSourceRef`; the `onended` handler guards against stale source references

## Note playback preview (`src/app.jsx`)
- When a note is **placed** (`toggleNote`), a preview plays immediately using `playNote(note)`
- When a note is **dragged** or **resized**, `onFinalizeNote(id)` fires on mouseup (via `PianoRoll.jsx` drag/resize handlers) and plays the note in its new position
- `playNote` skips silence phonemes (`_`) and is gated on `isReady` and `!isPlaying`
- Uses the same `previewSourceRef` as palette previews (reuses the stop/cleanup flow)
- `notesRef` (synced via `useEffect`) provides access to latest note state in finalize callbacks without stale closures
- `toggleNote` was restructured to compute the new note object outside `setNotes`, enabling the `playNote` call after state update

## Playback position indicator (playhead)
- A vertical red line (`.playhead`) moves through the piano roll grid during playback
- Positioned absolutely within the grid container, `z-index: 10` (above note blocks), `pointer-events: none`
- Position computed as `LABEL_W + 1 + playCell * (CELL_W + 1)` px from grid left edge
- `playCell` state tracked in `app.jsx` via `requestAnimationFrame` loop during `handlePlay`
- Position is proportional to audio progress: `(audioCtx.currentTime - startTime) / totalAudioDuration * totalCells` — accounts for DECtalk stretching/compressing phoneme durations
- `getAudioContext()` imported from `audio.js` provides `AudioContext.currentTime` for accurate audio-synchronized timing
- Loop starts in `handlePlay` after `playInt16Audio`, cleaned up in `handleStop` and finally block
- Hidden when not playing (`playCell === null`)

### Performance: 60fps playhead re-render guard
The `setPlayCell` call runs every rAF frame. To prevent the full grid (37x64 cells = ~2400 VDOM nodes) from re-rendering each frame:
- `GridBackground` in `PianoRoll.jsx` is wrapped in `memo` from `preact/compat` — it only re-renders when `gridCols` changes (note add/remove), not on playhead ticks
- `gridStyle` is wrapped in `useMemo` to provide a stable reference

### Playback lifecycle: rAF and source safety
The `handlePlay` `finally` block guards against stale `onended` callbacks from a previous playback:
- `sourceRef.current === source` check ensures the cleanup only fires for the active playback invocation
- A `useEffect` cleanup calls `cancelAnimationFrame(rafRef.current)` on component unmount
- `playCell` uses `Math.floor` to avoid sub-pixel layout passes

### Playhead auto-scroll
- During playback, the `.piano-roll-wrap` container auto-scrolls horizontally to keep the playhead at roughly 25% from the left edge of the viewport
- Scroll is updated in the same rAF loop as `playCell`, with a 10px threshold to avoid jitter

## Linting (Biome)

- Biome is configured with `preset: "recommended"` — do **not** disable rules to silence warnings.
- Fix lint issues at the source (e.g., add `role` attrs, use semantic elements, restructure CSS) rather than turning rules off in `biome.json`.
- Only suppress a rule when rules genuinely contradict each other for a legitimate UI pattern (e.g., `useSemanticElements` suggests `<table>` for `role="grid"`, but `noNoninteractiveElementToInteractiveRole` rejects `role="grid"` on `<table>` — and the piano roll uses CSS Grid layout, not tabular data). Such exceptions must be documented in `biome.json` with a comment explaining the reasoning.
- Run `pnpm lint` before committing to auto-fix what's fixable.
- `pnpm deploy` builds and rsyncs `dist/` to `haze:/var/www/jvbf/decstudio/`.

## Commit conventions

- All commits must follow [Conventional Commits](https://www.conventionalcommits.org/) format: `type(scope): description`
- Commits must be title-only (no body/description), e.g. `feat(compile): add support for ties`
- Common types: `feat`, `fix`, `refactor`, `chore`, `docs`, `style`, `test`
- NEVER add a body/description to a commit. Title only.

