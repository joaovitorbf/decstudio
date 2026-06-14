const PHONEME_GROUPS = [
  { label: 'Vowels', phonemes: ['iy', 'ih', 'ey', 'eh', 'ae', 'aa', 'ay', 'aw', 'ah', 'ao', 'ow', 'oy', 'uh', 'uw'] },
  { label: 'Consonants', phonemes: ['d', 'r', 'm', 'f', 's', 'l', 't', 'n', 'b', 'p', 'k', 'g', 'v', 'z', 'sh', 'ch', 'jh', 'w', 'yx', 'hx'] },
  { label: 'Other', phonemes: ['_'] },
];

const ALL_PHONEMES = PHONEME_GROUPS.flatMap(g => g.phonemes);
const SORTED_PHONEMES = [...ALL_PHONEMES].sort((a, b) => b.length - a.length);

function parsePhonemes(input) {
  const s = input.replace(/\s+/g, '');
  const result = [];
  let i = 0;
  while (i < s.length) {
    let matched = false;
    for (const ph of SORTED_PHONEMES) {
      if (s.slice(i, i + ph.length) === ph) {
        result.push(ph);
        i += ph.length;
        matched = true;
        break;
      }
    }
    if (!matched) return null;
  }
  return result;
}

export function PhonemePalette({ composed, onToggle, onComposedChange }) {
  const counts = {};
  for (const ph of composed) {
    counts[ph] = (counts[ph] || 0) + 1;
  }

  const composedStr = composed.join('');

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
                <button key={ph} class={'btn btn-sm' + (c ? ' active' : '')} onClick={() => onToggle(ph)}>
                  {ph}{c > 0 ? ` x${c}` : ''}
                </button>
              );
            })}
          </div>
        ))}
        <div style={{ marginTop: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span class="palette-label" style={{ marginRight: 0 }}>Composed</span>
          <input
            type="text"
            value={composedStr}
            onInput={handleInput}
            placeholder="type phonemes..."
            class="composed-input"
          />
          {composed.length > 0 && (
            <button
              onClick={() => onToggle(null)}
              class="btn btn-sm btn-danger"
            >
              Clear
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
