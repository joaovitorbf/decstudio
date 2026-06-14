import { useState, useEffect, useRef, useMemo } from "preact/hooks";
import { PhonemePalette } from "./components/PhonemePalette.jsx";
import { PianoRoll } from "./components/PianoRoll.jsx";
import { Transport } from "./components/Transport.jsx";
import { initDECtalk, speak, reset } from "./lib/dectalk.js";
import { playInt16Audio, stopAudio } from "./lib/audio.js";
import { compileToDectalk } from "./lib/compile.js";

export function App() {
  const [notes, setNotes] = useState([]);
  const [composedPhonemes, setComposedPhonemes] = useState([]);
  const currentPhoneme = composedPhonemes.join('');
  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const sourceRef = useRef(null);
  const previewSourceRef = useRef(null);
  const prevComposedLengthRef = useRef(0);
  const compiledString = useMemo(() => compileToDectalk(notes, 120), [notes]);

  useEffect(() => {
    initDECtalk()
      .then(() => setIsReady(true))
      .catch((e) => console.error("DECtalk init failed:", e));
  }, []);

  useEffect(() => {
    if (previewSourceRef.current) {
      stopAudio(previewSourceRef.current);
      previewSourceRef.current = null;
    }
    if (composedPhonemes.length > prevComposedLengthRef.current && composedPhonemes.length > 0 && isReady && !isPlaying) {
      const phonemeStr = composedPhonemes.join('');
      const previewText = `[:PHONE ON][${phonemeStr}<200,25>].`;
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
    prevComposedLengthRef.current = composedPhonemes.length;
  }, [composedPhonemes, isReady, isPlaying]);

  function overlaps(a, b) {
    return a.startCell < b.startCell + b.duration && a.startCell + a.duration > b.startCell;
  }

  function togglePhoneme(ph) {
    if (ph === null) {
      setComposedPhonemes([]);
      return;
    }
    if (ph === '__pop__') {
      setComposedPhonemes((prev) => prev.slice(0, -1));
      return;
    }
    setComposedPhonemes((prev) => [...prev, ph]);
  }

  function toggleNote(pitch, startCell, duration = 1) {
    setNotes((prev) => {
      const idx = prev.findIndex(
        (n) => n.pitch === pitch && n.startCell === startCell
      );
      if (idx !== -1) {
        return prev.filter((_, i) => i !== idx);
      }
      const newNote = { startCell, duration };
      if (prev.some((n) => overlaps(n, newNote))) return prev;
      return [
        ...prev,
        {
          id: `${pitch}-${startCell}-${Date.now()}`,
          phoneme: currentPhoneme,
          pitch,
          startCell,
          duration,
        },
      ];
    });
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

  async function handlePlay() {
    if (!isReady || isPlaying) return;
    setIsPlaying(true);
    try {
      let samples;
      if (notes.length === 0) {
        samples = speak("Hello world!");
      } else {
        const text = compileToDectalk(notes, 120);
        samples = speak(text);
      }
      const source = playInt16Audio(samples, 11025);
      sourceRef.current = source;
      await new Promise((resolve) => { source.onended = resolve; });
    } catch (e) {
      console.error("Playback error:", e);
    } finally {
      setIsPlaying(false);
      sourceRef.current = null;
    }
  }

  function handleStop() {
    if (sourceRef.current) {
      stopAudio(sourceRef.current);
      sourceRef.current = null;
    }
    reset();
    setIsPlaying(false);
  }

  return (
    <div style={{ background: "#111", color: "#ccc", minHeight: "100vh", fontFamily: "system-ui, sans-serif" }}>
      <header style={{ padding: "12px 16px", borderBottom: "1px solid #333" }}>
        <h1 style={{ margin: 0, fontSize: "20px", color: "#eee" }}>decstudio</h1>
      </header>
      <div style={{ padding: "8px 16px" }}>
        <PhonemePalette composed={composedPhonemes} onToggle={togglePhoneme} />
        <Transport
          onPlay={handlePlay}
          onStop={handleStop}
          isPlaying={isPlaying}
          isReady={isReady}
          compiledString={compiledString}
        />
        <PianoRoll
          notes={notes}
          onToggleNote={toggleNote}
          onUpdateNote={updateNote}
        />
      </div>
    </div>
  );
}
