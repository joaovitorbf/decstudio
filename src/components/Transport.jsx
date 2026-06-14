import { useEffect, useState } from "preact/hooks";
import { parseFromDectalk } from "../lib/compile.js";
import songs from "../lib/songs.json";

export function Transport({
  onPlay,
  onStop,
  isPlaying,
  isReady,
  compiledString,
  onImportNotes,
  onExport,
  cellMs,
  bpm,
  onIncreaseRes,
  onDecreaseRes,
}) {
  const [editValue, setEditValue] = useState(compiledString);
  const [importError, setImportError] = useState(null);

  useEffect(() => {
    setEditValue(compiledString);
  }, [compiledString]);

  function handleImport() {
    try {
      const notes = parseFromDectalk(editValue, bpm);
      onImportNotes(notes);
      setImportError(null);
    } catch (e) {
      setImportError(e.message);
      setEditValue(compiledString);
    }
  }

  function handleSongSelect(e) {
    const data = e.target.value;
    if (!data) return;
    setEditValue(data);
    try {
      const notes = parseFromDectalk(data, bpm);
      onImportNotes(notes);
      setImportError(null);
    } catch (err) {
      setImportError(err.message);
    }
    e.target.value = "";
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      handleImport();
    }
  }

  return (
    <div class="section">
      <div class="section-title">Transport</div>
      <div class="section-body">
        <div
          class="transport-controls"
          style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "6px" }}
        >
          <button type="button" onClick={onPlay} disabled={!isReady || isPlaying} class="btn btn-primary">
            {isPlaying ? "Playing..." : "Play"}
          </button>
          <button type="button" onClick={onStop} disabled={!isPlaying} class="btn btn-danger">
            Stop
          </button>
          <button
            type="button"
            onClick={onExport}
            disabled={!isReady || isPlaying}
            class="btn btn-sm"
            style={{ marginLeft: "8px" }}
          >
            Export WAV
          </button>
          <span style={{ marginLeft: "12px", fontFamily: '"Courier New", Courier, monospace', fontSize: "12px" }}>
            Res: {cellMs}ms
          </span>
          <button type="button" class="btn btn-sm" onClick={onIncreaseRes} disabled={cellMs <= 10}>
            +
          </button>
          <button type="button" class="btn btn-sm" onClick={onDecreaseRes} disabled={cellMs >= 100}>
            −
          </button>
          <select class="song-select" onChange={handleSongSelect} style={{ marginLeft: "12px" }}>
            <option value="">Song examples...</option>
            {songs.map((s) => (
              <option key={s.name} value={s.data}>
                {s.name}
              </option>
            ))}
          </select>
          <span class={`status ${isReady ? "status-ready" : "status-notready"}`} style={{ marginLeft: "12px" }}>
            {isReady ? "DECtalk ready" : "Initializing DECtalk..."}
          </span>
        </div>
        <div>
          <textarea
            class="compiled-box compiled-textarea"
            value={editValue}
            onInput={(e) => setEditValue(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={3}
            spellcheck={false}
            placeholder="[:PHONE ON][...]"
          />
          <div style={{ display: "flex", gap: "8px", marginTop: "4px", alignItems: "center" }}>
            <button type="button" class="btn btn-sm" onClick={handleImport}>
              Import
            </button>
            <span style={{ fontSize: "11px", color: "#666" }}>
              Edit string, then click Import or press Ctrl+Enter to load
            </span>
            {importError && <span style={{ fontSize: "11px", color: "#a33" }}>Error: {importError}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
