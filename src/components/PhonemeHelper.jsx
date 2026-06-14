import { useMemo, useState } from "preact/hooks";
import { convertWord } from "../lib/g2p.js";

export function PhonemeHelper({ onComposedChange }) {
  const [query, setQuery] = useState("");

  const result = useMemo(() => {
    const q = query
      .trim()
      .toLowerCase()
      .replace(/[^a-z]/g, "");
    if (!q) return null;
    const phonemes = convertWord(q);
    return phonemes.length > 0 ? { word: q, phonemes } : null;
  }, [query]);

  function handleSelect(r) {
    onComposedChange(r.phonemes);
    setQuery("");
  }

  return (
    <div class="section">
      <div class="section-title">Phoneme Helper</div>
      <div class="section-body">
        <div style={{ marginTop: "6px", display: "flex", alignItems: "center", gap: "8px" }}>
          <span class="palette-label" style={{ marginRight: 0 }}>
            Word
          </span>
          <input
            type="text"
            value={query}
            onInput={(e) => setQuery(e.target.value)}
            placeholder="type a word..."
            class="composed-input"
          />
        </div>
        {query.trim().length > 0 && (
          <div class="helper-results">
            {result ? (
              <button type="button" class="btn btn-sm helper-result" onClick={() => handleSelect(result)}>
                <span class="helper-word">{result.word}</span>
                <span class="helper-arrow">→</span>
                <span class="helper-phonemes">{result.phonemes.join(" ")}</span>
              </button>
            ) : (
              <div class="helper-empty">No phonemes generated.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
