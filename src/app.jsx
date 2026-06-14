import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import { PhonemeHelper } from "./components/PhonemeHelper.jsx";
import { PhonemePalette } from "./components/PhonemePalette.jsx";
import { PianoRoll } from "./components/PianoRoll.jsx";
import { Transport } from "./components/Transport.jsx";
import { exportWav, getAudioContext, playInt16Audio, stopAudio } from "./lib/audio.js";
import { compileToDectalk } from "./lib/compile.js";
import { initDECtalk, reset, speak } from "./lib/dectalk.js";

const STORAGE_KEY = "decstudio-session";
const RESOLUTIONS = [100, 50, 25, 10];

function loadSession() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      return {
        notes: Array.isArray(parsed.notes) ? parsed.notes : [],
        composedPhonemes: Array.isArray(parsed.composedPhonemes) ? parsed.composedPhonemes : [],
        cellMs: [100, 50, 25, 10].includes(parsed.cellMs) ? parsed.cellMs : 100,
      };
    }
  } catch (e) {
    console.warn("Failed to load session:", e);
  }
  return { notes: [], composedPhonemes: [], cellMs: 100 };
}

export function App() {
  const initialSession = useMemo(() => loadSession(), []);
  const [notes, setNotes] = useState(initialSession.notes);
  const [composedPhonemes, setComposedPhonemes] = useState(initialSession.composedPhonemes);
  const [cellMs, setCellMs] = useState(initialSession.cellMs);
  const bpm = 60000 / cellMs / 4;
  const currentPhoneme = composedPhonemes.join("");
  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playCell, setPlayCell] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [dismissedWarning, setDismissedWarning] = useState(false);

  useEffect(() => {
    function check() {
      setIsMobile(window.innerWidth < 768);
    }
    addEventListener("resize", check);
    return () => removeEventListener("resize", check);
  }, []);
  const sourceRef = useRef(null);
  const previewSourceRef = useRef(null);
  const notesRef = useRef(notes);
  const lastPreviewedRef = useRef("");
  const rafRef = useRef(null);
  const playStartRef = useRef(0);
  const prevCellMsRef = useRef(cellMs);
  const gridCols = useMemo(() => Math.max(64, ...notes.map((n) => n.startCell + n.duration + 6)), [notes]);
  const compiledString = useMemo(() => compileToDectalk(notes, bpm), [notes, bpm]);

  useEffect(() => {
    notesRef.current = notes;
  }, [notes]);

  useEffect(() => {
    initDECtalk()
      .then(() => setIsReady(true))
      .catch((e) => console.error("DECtalk init failed:", e));
  }, []);

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  useEffect(() => {
    const prev = prevCellMsRef.current;
    if (prev === cellMs || notes.length === 0) {
      prevCellMsRef.current = cellMs;
      return;
    }
    const ratio = prev / cellMs;
    setNotes((prevNotes) =>
      prevNotes.map((n) => ({
        ...n,
        startCell: Math.round(n.startCell * ratio),
        duration: Math.max(1, Math.round(n.duration * ratio)),
      })),
    );
    prevCellMsRef.current = cellMs;
  }, [cellMs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ notes, composedPhonemes, cellMs }));
    } catch (e) {
      console.warn("Failed to save session:", e);
    }
  }, [notes, composedPhonemes, cellMs]);

  useEffect(() => {
    if (previewSourceRef.current) {
      stopAudio(previewSourceRef.current);
      previewSourceRef.current = null;
    }
    const phonemeStr = composedPhonemes.join("");
    if (composedPhonemes.length > 0 && isReady && !isPlaying && phonemeStr !== lastPreviewedRef.current) {
      lastPreviewedRef.current = phonemeStr;
      const previewText = `[:PHONE ON][${phonemeStr}<200,25>]`;
      try {
        const samples = speak(previewText);
        const source = playInt16Audio(samples, 11025);
        previewSourceRef.current = source;
        source.onended = () => {
          if (previewSourceRef.current === source) {
            previewSourceRef.current = null;
          }
        };
      } catch (e) {
        console.error("Preview playback error:", e);
      }
    }
  }, [composedPhonemes, isReady, isPlaying]);

  function overlaps(a, b) {
    return a.startCell < b.startCell + b.duration && a.startCell + a.duration > b.startCell;
  }

  function playNote(note) {
    if (note.phoneme === "_") return;
    if (previewSourceRef.current) {
      stopAudio(previewSourceRef.current);
      previewSourceRef.current = null;
    }
    const durMs = Math.round(note.duration * cellMs);
    if (durMs <= 0) return;
    if (!isReady || isPlaying) return;
    const text = `[:PHONE ON][${note.phoneme}<${durMs},${note.pitch}>]`;
    try {
      const samples = speak(text);
      const source = playInt16Audio(samples, 11025);
      previewSourceRef.current = source;
      source.onended = () => {
        if (previewSourceRef.current === source) {
          previewSourceRef.current = null;
        }
      };
    } catch (e) {
      console.error("Note preview error:", e);
    }
  }

  function togglePhoneme(ph) {
    if (ph === null) {
      setComposedPhonemes([]);
      return;
    }
    setComposedPhonemes((prev) => [...prev, ph]);
  }

  function handleComposedChange(newArray) {
    setComposedPhonemes(newArray);
  }

  function toggleNote(pitch, startCell, duration = 1) {
    const existingIdx = notes.findIndex((n) => n.pitch === pitch && n.startCell === startCell);
    if (existingIdx !== -1) {
      setNotes((prev) => prev.filter((_, i) => i !== existingIdx));
      return;
    }
    const tmp = { startCell, duration };
    if (notes.some((n) => overlaps(n, tmp))) return;
    if (!currentPhoneme) return;
    const newNote = {
      id: `${pitch}-${startCell}-${Date.now()}`,
      phoneme: currentPhoneme,
      pitch,
      startCell,
      duration,
    };
    setNotes((prev) => [...prev, newNote]);
    playNote(newNote);
  }

  function updateNote(id, updates) {
    setNotes((prev) => {
      const target = prev.find((n) => n.id === id);
      if (!target) return prev;
      const updated = { ...target, ...updates };
      if (prev.some((n) => n.id !== id && overlaps(n, updated))) return prev;
      return prev.map((n) => (n.id === id ? updated : n));
    });
  }

  function handleFinalizeNote(id) {
    const note = notesRef.current.find((n) => n.id === id);
    if (note) playNote(note);
  }

  async function handlePlay() {
    if (!isReady || isPlaying) return;
    setIsPlaying(true);
    let source = null;
    try {
      let samples;
      if (notes.length === 0) {
        samples = speak("No notes in piano roll.");
      } else {
        const text = compileToDectalk(notes, bpm);
        samples = speak(text);
      }
      source = playInt16Audio(samples, 11025);
      sourceRef.current = source;

      const totalCells = notes.length > 0 ? Math.max(...notes.map((n) => n.startCell + n.duration), 0) : 0;
      const audioDurS = samples.length / 11025;
      const ctx = getAudioContext();
      playStartRef.current = ctx.currentTime;

      function updatePlayhead() {
        if (!sourceRef.current) return;
        if (totalCells > 0 && audioDurS > 0) {
          const elapsed = ctx.currentTime - playStartRef.current + 0.2;
          const cell = Math.floor(Math.min(elapsed / audioDurS, 1) * totalCells);
          setPlayCell(cell);
          const wrap = document.querySelector(".piano-roll-wrap");
          if (wrap) {
            const playheadX = 51 + cell * 29;
            const scrollTarget = playheadX - wrap.clientWidth / 4;
            if (Math.abs(wrap.scrollLeft - scrollTarget) > 10) {
              wrap.scrollLeft = scrollTarget;
            }
          }
        }
        rafRef.current = requestAnimationFrame(updatePlayhead);
      }
      rafRef.current = requestAnimationFrame(updatePlayhead);

      await new Promise((resolve) => {
        source.onended = resolve;
      });
    } catch (e) {
      console.error("Playback error:", e);
    } finally {
      if (source && sourceRef.current === source) {
        sourceRef.current = null;
        cancelAnimationFrame(rafRef.current);
        setPlayCell(null);
      }
      setIsPlaying(false);
    }
  }

  function handleImport(notes) {
    setNotes(notes);
    setComposedPhonemes([]);
    requestAnimationFrame(() => {
      const wrap = document.querySelector(".piano-roll-wrap");
      if (!wrap || notes.length === 0) return;
      wrap.scrollLeft = 0;
      const firstNote = notes.reduce((a, b) => (a.startCell < b.startCell ? a : b));
      const y = 22 + 1 + (37 - firstNote.pitch) * (22 + 1);
      wrap.scrollTop = Math.max(0, y - 20);
    });
  }

  function handleStop() {
    cancelAnimationFrame(rafRef.current);
    setPlayCell(null);
    if (sourceRef.current) {
      stopAudio(sourceRef.current);
      sourceRef.current = null;
    }
    reset();
    setIsPlaying(false);
  }

  function handleIncreaseRes() {
    setCellMs((prev) => {
      const idx = RESOLUTIONS.indexOf(prev);
      return idx < RESOLUTIONS.length - 1 ? RESOLUTIONS[idx + 1] : prev;
    });
  }

  function handleDecreaseRes() {
    setCellMs((prev) => {
      const idx = RESOLUTIONS.indexOf(prev);
      return idx > 0 ? RESOLUTIONS[idx - 1] : prev;
    });
  }

  function handleExport() {
    if (!isReady) return;
    const text = notes.length === 0 ? "No notes in piano roll." : compileToDectalk(notes, bpm);
    const samples = speak(text);
    const blob = exportWav(samples, 11025);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "decstudio-export.wav";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <div class="app">
      {isMobile && !dismissedWarning && (
        <div class="mobile-warning">
          <span>This website was made for desktop. The experience on mobile will be limited.</span>
          <button type="button" class="btn btn-sm" onClick={() => setDismissedWarning(true)}>
            ×
          </button>
        </div>
      )}
      <header class="app-header">
        <h1>decstudio</h1>
      </header>
      <div class="app-body">
        <PhonemePalette composed={composedPhonemes} onToggle={togglePhoneme} onComposedChange={handleComposedChange} />
        <PhonemeHelper onComposedChange={handleComposedChange} />
        <Transport
          onPlay={handlePlay}
          onStop={handleStop}
          onExport={handleExport}
          isPlaying={isPlaying}
          isReady={isReady}
          compiledString={compiledString}
          onImportNotes={handleImport}
          cellMs={cellMs}
          bpm={bpm}
          onIncreaseRes={handleIncreaseRes}
          onDecreaseRes={handleDecreaseRes}
        />
        <hr />
        <PianoRoll
          notes={notes}
          gridCols={gridCols}
          onToggleNote={toggleNote}
          onUpdateNote={updateNote}
          onFinalizeNote={handleFinalizeNote}
          playheadCell={playCell}
        />
      </div>
      <footer class="app-footer">
        Made by <a href="https://codeberg.org/jvbf">João Fonsaka</a> | <a href="https://codeberg.org/jvbf/decstudio">Source code</a>
      </footer>
    </div>
  );
}
