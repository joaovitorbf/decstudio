const PHONEME_GROUPS = [
  { label: 'Vowels', phonemes: ['iy', 'ih', 'ey', 'eh', 'ae', 'aa', 'ay', 'aw', 'ah', 'ao', 'ow', 'oy', 'uh', 'uw'] },
  { label: 'Consonants', phonemes: ['d', 'r', 'm', 'f', 's', 'l', 't', 'n', 'b', 'p', 'k', 'g', 'v', 'z', 'sh', 'ch', 'jh', 'w', 'yx', 'hx'] },
  { label: 'Other', phonemes: ['_'] },
];

export function PhonemePalette({ composed, onToggle }) {
  const counts = {};
  for (const ph of composed) {
    counts[ph] = (counts[ph] || 0) + 1;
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
          <button
            onClick={() => onToggle('__pop__')}
            class="btn btn-sm"
            disabled={composed.length === 0}
            title="Click to remove last phoneme"
            style={{ fontFamily: 'Courier New, monospace', fontSize: '15px', padding: '2px 8px' }}
          >
            {composed.length > 0 ? composed.join('') : <span class="composed-none">none</span>}
          </button>
          {composed.length > 1 && (
            <span class="composed-breakdown">
              {composed.map((ph, i) => `${ph}${i < composed.length - 1 ? ' + ' : ''}`).join('')}
            </span>
          )}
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
