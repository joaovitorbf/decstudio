# DECtalk Singing Specification

> Compiled from [dectalk.de](https://dectalk.de/), the [DECtalk Phonemic Reference](https://dectalk.github.io/dectalk/idh_ref_3_phonemic_symbols.htm), and [scruss.com's guide](https://scruss.com/blog/2023/05/30/a-terrible-guide-to-singing-with-dectalk/).

---

## 1. Overview

DECtalk can sing by assigning **duration** (in milliseconds) and **pitch** (note number or Hz value) to individual phonemes. Singing mode requires explicit phoneme input — you cannot make DECtalk sing natural text; you must first convert lyrics to phonemes.

**Key prerequisites:**
- Enable phoneme mode with `[:PHONE ON]` or the `-pre '[:PHONE ON]'` CLI flag
- Enclose phoneme sequences in square brackets `[...]`
- End the utterance with a full stop `.`
- Phoneme mode replaces standard text-to-speech; only phoneme codes are recognised inside `[...]`

---

## 2. Phoneme System

DECtalk uses an **ARPABET-derived** ASCII phoneme representation. Each phoneme has an internal numeric index, an ASCII arpabet code, and a corresponding IPA/Unicode equivalent.

### 2.1 US English Phoneme Table

| # | Arpabet | Example | DECtalk Code | IPA |
|---|---------|---------|-------------|-----|
| 0 | SIL | (silence) | `_` | — |
| 1 | US_IY | b**EA**n | `iy` | i |
| 2 | US_IH | p**I**t | `ih` | ɪ |
| 3 | US_EY | b**AY** | `ey` | e |
| 4 | US_EH | p**E**t | `eh` | ɛ |
| 5 | US_AE | p**A**t | `ae` | æ |
| 6 | US_AA | p**O**t | `aa` | ɑ |
| 7 | US_AY | b**UY** | `ay` | aɪ |
| 8 | US_AW | br**OW** | `aw` | aʊ |
| 9 | US_AH | p**U**tt | `ah` | ʌ |
| 10 | US_AO | b**OU**ght | `ao` | ɔ |
| 11 | US_OW | n**O** | `ow` | oʊ |
| 12 | US_OY | b**OY** | `oy` | ɔɪ |
| 13 | US_UH | p**U**t | `uh` | ʊ |
| 14 | US_UW | b**OO**n | `uw` | u |
| 15 | US_RR | anoth**ER** | `rr` | ɚ |
| 16 | US_YU | c**U**te | `yu` | ju |
| 17 | US_AX | **A**bout | `ax` | ə |
| 18 | US_IX | kiss**E**s | `ix` | ɨ |
| 19 | US_IR | p**EE**r | `ir` | iɹ |
| 20 | US_ER | p**AI**r | `er` | ɛɹ |
| 21 | US_AR | b**AR**n | `ar` | ɑɹ |
| 22 | US_OR | b**OR**n | `or` | ɔɹ |
| 23 | US_UR | p**OO**r | `ur` | ʊɹ |
| 24 | US_W | **W**hy | `w` | w |
| 25 | US_Y | **Y**ank | `yx` | j |
| 26 | US_R | **R**at | `r` | ɹ |
| 27 | US_LL | **L**ad | `l` | l |
| 28 | US_HX | **H**ad | `hx` | h |
| 29 | US_RX | co**R**e | `rx` | ɹ̩ |
| 30 | US_LX | unti**L** | `lx` | ɫ |
| 31 | US_M | **M**ad | `m` | m |
| 32 | US_N | **N**at | `n` | n |
| 33 | US_NX | ba**NG** | `nx` | ŋ |
| 34 | US_EL | dang**Le** | `el` | l̩ |
| 35 | US_DZ | wi**D**th | `dz` | d̪ |
| 36 | US_EN | burde**N** | `en` | n̩ |
| 37 | US_F | **F**at | `f` | f |
| 38 | US_V | **V**at | `v` | v |
| 39 | US_TH | **TH**in | `th` | θ |
| 40 | US_DH | **TH**en | `dh` | ð |
| 41 | US_S | **S**ap | `s` | s |
| 42 | US_Z | **Z**ap | `z` | z |
| 43 | US_SH | **SH**eep | `sh` | ʃ |
| 44 | US_ZH | mea**S**ure | `zh` | ʒ |
| 45 | US_P | **P**at | `p` | p |
| 46 | US_B | **B**ad | `b` | b |
| 47 | US_T | **T**ack | `t` | t |
| 48 | US_D | **D**ad | `d` | d |
| 49 | US_K | **C**ad | `k` | k |
| 50 | US_G | **G**ad | `g` | g |
| 51 | US_DX | ri**D**er | `dx` | ɾ |
| 52 | US_TX | ba**TT**en | `tx` | ʔ |
| 53 | US_Q | we e**at** | `q` | ʔ |
| 54 | US_CH | **CH**urch | `ch` | tʃ |
| 55 | US_JH | **J**udge | `jh` | dʒ |
| 56 | US_DF | wri**T**er | `df` | ɾ |
| 57 | US_TZ | **TZ** | `tz` | ts |
| 58 | US_CZ | **CZ** | `cz` | dz |

> **Note:** In ARPABET mode, single-character phonemes *must* be followed by a space to prevent misreading (e.g., `[t]` in `[t iy]` vs being read as part of `[th]`).

### 2.2 Stress Symbols

Place stress symbols **immediately before** the vowel nucleus.

| Symbol | Name | Meaning |
|--------|------|---------|
| `'` | Apostrophe | Primary stress |
| `` ` `` | Grave accent | Secondary stress |
| `"` | Quotation mark | Emphatic stress |
| `/` | Slash | Pitch rise |
| `\` | Backslash | Pitch fall |

Example: `[p\r aa'k t ih d]` — "practiced" with primary stress on "aa" and pitch rise on "r".

### 2.3 Determining Phonemes

To find phonemes for a word, use DECtalk's `:log phonemes` feature:

```
say -l us -pre '[:log phonemes on]' -post '[:log phonemes off]' -a "doe ray me" | sed 's/us_//g'
```

This outputs something like: `d ' ow  r ' ey  m iy`

---

## 3. Pitch / Tone Table

DECtalk singing uses **pitch numbers 1–37**, corresponding to **C2 (65 Hz) to C5 (523 Hz)** — equivalent to **MIDI note numbers 36–72**.

| Pitch # | Note | Freq (Hz) | Vocal Range |
|---------|------|-----------|-------------|
| 1 | C2 | 65 | |
| 2 | C#2 | 69 | |
| 3 | D2 | 73 | |
| 4 | D#2 | 77 | |
| 5 | E2 | 82 | Bass |
| 6 | F2 | 87 | Bass |
| 7 | F#2 | 92 | Bass |
| 8 | G2 | 98 | Bass / Baritone |
| 9 | G#2 | 103 | Baritone |
| 10 | A2 | 110 | Baritone |
| 11 | A#2 | 116 | Baritone |
| 12 | B2 | 123 | Baritone |
| 13 | C3 | 130 | Baritone / Tenor |
| 14 | C#3 | 138 | Tenor |
| 15 | D3 | 146 | Tenor |
| 16 | D#3 | 155 | Tenor |
| 17 | E3 | 164 | Tenor |
| 18 | F3 | 174 | Tenor / Alto |
| 19 | F#3 | 185 | Alto |
| 20 | G3 | 196 | Alto |
| 21 | G#3 | 207 | Alto |
| 22 | A3 | 220 | Alto |
| 23 | A#3 | 233 | Alto |
| 24 | B3 | 247 | Alto / Soprano |
| 25 | C4 | 261 | Soprano |
| 26 | C#4 | 277 | Soprano |
| 27 | D4 | 293 | Soprano |
| 28 | D#4 | 311 | Soprano |
| 29 | E4 | 329 | Soprano |
| 30 | F4 | 348 | Soprano |
| 31 | F#4 | 370 | |
| 32 | G4 | 392 | |
| 33 | G#4 | 415 | |
| 34 | A4 | 440 | |
| 35 | A#4 | 466 | |
| 36 | B4 | 494 | |
| 37 | C5 | 523 | |

**Conversion formula between pitch number and frequency:**

```
freq = 440 × 2^((pitch - 34) / 12)
```

Or in Perl:
```perl
sprintf("%.0f", 440*2**(($pitch-34)/12))
```

---

## 4. Singing Note Syntax

Each sung syllable follows this pattern:

```
phoneme<duration_ms, pitch>
```

### 4.1 Parameters

| Component | Description | Values |
|-----------|-------------|--------|
| `phoneme` | The DECtalk arpabet phoneme code | e.g. `iy`, `aa`, `ow` |
| `duration_ms` | Duration in milliseconds | Integer, e.g. `400` |
| `pitch` | Pitch (note number or Hz) | `1`–`37` or `65`–`523` |

### 4.2 Pitch Options

**Note number (with vibrato):**
```
ay<400,29>
```
Pitch number 29 = E4 (329 Hz). Vibrato is applied automatically.

**Hz value (no vibrato):**
```
ay<400,329>
```
When using Hz values, the internal vibrato effect is disabled, resulting in a flat, robotic tone. This can be desirable for certain styles.

### 4.3 Silence/Pause

Use underscore `_` for silence. Pitch is optional:

```
_<63>          # 63 ms of silence
_<200,22>      # 200 ms of silence at pitch 22 (prevents pitch glide)
```

---

## 5. Note Construction Strategy

DECtalk's formant synthesis takes approximately **100 ms** to reach a target pitch. A well-formed sung note splits the syllable into:

| Segment | Duration | Purpose |
|---------|----------|---------|
| **Consonant onset** | ~100 ms | Initial consonant at the target pitch |
| **Vowel sustain** | remaining time | Vowel sound carrying the note |
| **Silence gap** | ~50–70 ms | Prevents pitch glide between notes |

### 5.1 Example: Quarter Note at 120 BPM (500 ms)

Given a target note of **500 ms** at pitch **22 (A3)**:

```
d<100,22>ow<337,22>_<63>
```

- `d` — 100 ms consonant onset at pitch 22
- `ow` — 337 ms vowel at pitch 22
- `_` — 63 ms silence

### 5.2 Multi-note Phrases

```
[d<100,1>ow<337,1>_<63>r<100,3>ey<337,3>_<63>m<100,5>iy<337,5>_<63>].
```

> **Important:** Do **not** include spaces in the phoneme sequence — DECtalk treats spaces as additional pauses.

---

## 6. Control Commands

These are placed **before** the phoneme block (outside the `[...]`):

| Command | Effect |
|---------|--------|
| `[:PHONE ON]` | Enable phoneme interpretation mode |
| `[:nv]` | Disable vibrato (default for note-number pitches) |
| `[:dv gn NN]` | Set default vibrato depth (e.g., `[:dv gn 73]`) |
| `[:rate NN]` | Set speaking rate |
| `[:volume NN]` | Set volume (0–100) |

Example:
```
say -pre '[:PHONE ON] [:nv] [:dv gn 73]' -a '[d<100,1>ow<337,1>_<63>].
```

---

## 7. Complete Examples

### 7.1 Major Scale (3 octaves, note numbers, with vibrato)

```
say -pre '[:PHONE ON]' -a '[d<100,1>ow<337,1>_<63>r<100,3>ey<337,3>_<63>m<100,5>iy<337,5>_<63>f<100,6>aa<337,6>_<63>s<100,8>ow<337,8>_<63>l<100,10>aa<337,10>_<63>t<100,12>iy<337,12>_<63>d<100,13>ow<337,13>_<63>r<100,15>ey<337,15>_<63>m<100,17>iy<337,17>_<63>f<100,18>aa<337,18>_<63>s<100,20>ow<337,20>_<63>l<100,22>aa<337,22>_<63>t<100,24>iy<337,24>_<63>d<100,25>ow<337,25>_<63>r<100,27>ey<337,27>_<63>m<100,29>iy<337,29>_<63>f<100,30>aa<337,30>_<63>s<100,32>ow<337,32>_<63>l<100,34>aa<337,34>_<63>t<100,36>iy<337,36>_<63>d<100,37>ow<337,37>_<63>].
```

### 7.2 Same Scale Using Hz Values (no vibrato)

```
say -pre '[:PHONE ON]' -a '[d<100,65>ow<337,65>_<63>r<100,73>ey<337,73>_<63>m<100,82>iy<337,82>_<63>f<100,87>aa<337,87>_<63>s<100,98>ow<337,98>_<63>l<100,110>aa<337,110>_<63>t<100,123>iy<337,123>_<63>d<100,131>ow<337,131>_<63>r<100,147>ey<337,147>_<63>m<100,165>iy<337,165>_<63>f<100,175>aa<337,175>_<63>s<100,196>ow<337,196>_<63>l<100,220>aa<337,220>_<63>t<100,247>iy<337,247>_<63>d<100,262>ow<337,262>_<63>r<100,294>ey<337,294>_<63>m<100,330>iy<337,330>_<63>f<100,349>aa<337,349>_<63>s<100,392>ow<337,392>_<63>l<100,440>aa<337,440>_<63>t<100,494>iy<337,494>_<63>d<100,523>ow<337,523>_<63>].
```

### 7.3 "Happy Together" Refrain (The Turtles)

```
say -pre '[:PHONE ON]' -a '[:nv] [:dv gn 73] [AY<400,29> KAE<200,24> N<100> T<100> SIY<400,21> MIY<400,17> LAH<200,15> VAH<125,19> N<75> NOW<400,22> BAH<200,26> DXIY<200,27> BAH<300,26> T<100> YU<600,24> FOR<200,21> AO<300,24> LX<100> MAY<400,26> LAY<900,27> F<300> _<400> WEH<300,29> N<100> YXOR<400,24> NIR<400,21> MIY<400,17> BEY<200,15> BIY<200,19> DHAX<400,22> SKAY<125,26> Z<75> WIH<125,27> LX<75> BIY<400,26> BLUW<600,24> FOR<200,21> AO<300,24> LX<100> MAY<400,26> LAY<900,27> F<300> _<300> ].
```

### 7.4 "Dugga Doo" Loop

```
[:NU][d<90>'ah<77,31>g<90>ax<76,31>d<90>'uw<244,27>d<90>'ah<76,31>g<90>ax<77,31>d<90>'uw<243,27>d<90>'ah<77,26>g<90>ax<77,26>d<90>'ah<76,32>g<90>ax<77,32>d<90>'ah<77,31>g<90>ax<76,31>d<90>'uw<244,27>d<90>'ah<76,31>g<90>ax<77,31>d<90>'uw<243,27>d<90>'ah<77,31>g<90>ax<77,31>d<90>'uw<243,27>d<90>'ah<77,29>g<90>ax<76,31>d<90>'ah<77,32>g<90>ax<77,26>d<90>'uw<488,27>]
```

---

## 8. Best Practices

### 8.1 Timing

- DECtalk needs **~100 ms** to settle on a new pitch — put this time in the consonant onset
- Quarter note at 120 BPM ≈ 500 ms; at 60 BPM ≈ 1000 ms
- Insert **~60–70 ms** of silence (`_` phoneme) between consecutive notes to prevent unwanted pitch glides
- Notes shorter than ~100 ms may not reach full pitch

### 8.2 Phoneme Selection

- Use **stressed vowel forms** for longer sustained notes (e.g., `aa` instead of `ax`, `iy` instead of `ih`)
- Devoiced consonants (`s`, `t`, `k`, `p`, `f`, `th`, `sh`) carry pitch poorly — keep them short
- Nasals (`m`, `n`, `nx`) and liquids (`l`, `r`, `w`, `y`) can sustain pitch well
- The silence phoneme `_` can be given a pitch value to control the pitch portamento between notes

### 8.3 Vibrato

- Pitch **numbers** (1–37) → automatic vibrato is applied
- Pitch as **Hz values** → no vibrato
- `[:nv]` disables vibrato even with note numbers
- `[:dv gn NN]` adjusts default vibrato depth

### 8.4 Arpabet Mode Gotchas

- Single-character phonemes must be followed by a space in arpabet mode (e.g., `t` must be `t ` to avoid being read as part of `th`)
- In singing mode (with `<dur,pitch>`), this is generally not an issue as the angle brackets delimit the phoneme

---

## 9. Tools & Resources

| Resource | URL |
|----------|-----|
| DECtalk Web Demo | https://dectalk.de/webspeak |
| UST Converter (UTAU → DECtalk) | https://dectalk.de/ust |
| DECtalk Song Archive | https://dectalk.de/SONGS.zip |
| THE FLAME OF HOPE (song archive) | http://theflameofhope.co/DECTALK.html |
| MIDI2DECTalk converter | https://github.com/brianbaillargeon1/MIDI2DECTalk |
| DECtalk GitHub | https://github.com/dectalk |
| DECtalk Discord | https://discordapp.com/invite/wHgdmf4 |

---

## 10. References

- [DECtalk Phonemic Symbols Reference](https://dectalk.github.io/dectalk/idh_ref_3_phonemic_symbols.htm)
- [DECtalk DTC03 Owner's Manual (Archive.org)](https://archive.org/details/ek-dtc-03-om-001)
- [A Terrible Guide to Singing with DECtalk](https://scruss.com/blog/2023/05/30/a-terrible-guide-to-singing-with-dectalk/)
- [DECtalk Community Homepage](https://dectalk.de/)
