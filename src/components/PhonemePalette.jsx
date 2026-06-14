import { PHONEME_GROUPS, parsePhonemes } from "../lib/phonemes.js";

export function PhonemePalette({ composed, onToggle, onComposedChange }) {
  const counts = {};
  for (const ph of composed) {
    counts[ph] = (counts[ph] || 0) + 1;
  }

  const composedStr = composed.join("");

  function handleInput(e) {
    const parsed = parsePhonemes(e.target.value);
    if (parsed !== null) {
      onComposedChange(parsed);
    }
  }

  return (
    <div class="section">
      <div class="section-title">Phoneme Palette</div>
      <div class="section-body">
        {PHONEME_GROUPS.map((group) => (
          <div key={group.label} class="palette-group">
            <span class="palette-label">{group.label}</span>
            {group.phonemes.map((ph) => {
              const c = counts[ph] || 0;
              return (
                <button key={ph} type="button" class={`btn btn-sm${c ? " active" : ""}`} onClick={() => onToggle(ph)}>
                  {ph}
                  {c > 0 ? ` x${c}` : ""}
                </button>
              );
            })}
          </div>
        ))}
        <div style={{ marginTop: "6px", display: "flex", alignItems: "center", gap: "8px" }}>
          <span class="palette-label" style={{ marginRight: 0 }}>
            Composed
          </span>
          <input
            type="text"
            value={composedStr}
            onInput={handleInput}
            placeholder="type phonemes..."
            class="composed-input"
          />
          {composed.length > 0 && (
            <button type="button" onClick={() => onToggle(null)} class="btn btn-sm btn-danger">
              Clear
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
