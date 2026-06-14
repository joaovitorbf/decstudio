const PHONEME_GROUPS = [
  { label: 'Vowels', phonemes: ['iy', 'ih', 'ey', 'eh', 'ae', 'aa', 'ay', 'aw', 'ah', 'ao', 'ow', 'oy', 'uh', 'uw'] },
  { label: 'Consonants', phonemes: ['d', 'r', 'm', 'f', 's', 'l', 't', 'n', 'b', 'p', 'k', 'g', 'v', 'z', 'sh', 'ch', 'jh', 'w', 'yx', 'hx'] },
  { label: 'Other', phonemes: ['_'] },
];

const btnBase = {
  padding: '4px 10px',
  margin: '2px',
  border: '1px solid #555',
  borderRadius: '4px',
  background: '#222',
  color: '#ccc',
  cursor: 'pointer',
  fontSize: '13px',
  fontFamily: 'monospace',
};

const btnActive = {
  ...btnBase,
  border: '2px solid #4af',
  background: '#1a3a5c',
  color: '#8cf',
  fontWeight: 'bold',
};

export function PhonemePalette({ composed, onToggle }) {
  const counts = {};
  for (const ph of composed) {
    counts[ph] = (counts[ph] || 0) + 1;
  }

  return (
    <div style={{ padding: '8px 0', borderBottom: '1px solid #333', background: '#111' }}>
      {PHONEME_GROUPS.map((group) => (
        <div key={group.label} style={{ marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '2px', flexWrap: 'wrap' }}>
          <span style={{ color: '#888', fontSize: '11px', marginRight: '6px', minWidth: '80px' }}>{group.label}</span>
          {group.phonemes.map((ph) => {
            const c = counts[ph] || 0;
            return (
              <button key={ph} style={c ? btnActive : btnBase} onClick={() => onToggle(ph)}>
                {ph}{c > 0 ? ` ×${c}` : ''}
              </button>
            );
          })}
        </div>
      ))}
      <div style={{ marginTop: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ color: '#888', fontSize: '11px', minWidth: '80px' }}>Composed</span>
        <button
          onClick={() => onToggle('__pop__')}
          style={{
            ...btnBase,
            fontFamily: 'monospace',
            fontSize: '15px',
            color: '#8cf',
            padding: '2px 8px',
            background: '#1a1a1a',
            borderRadius: '4px',
            border: '1px solid #333',
            cursor: composed.length > 0 ? 'pointer' : 'default',
          }}
          disabled={composed.length === 0}
          title="Click to remove last phoneme"
        >
          {composed.length > 0 ? composed.join('') : <span style={{ color: '#666' }}>none</span>}
        </button>
        {composed.length > 1 && (
          <span style={{ fontSize: '11px', color: '#666' }}>
            {composed.map((ph, i) => `${ph}${i < composed.length - 1 ? ' + ' : ''}`).join('')}
          </span>
        )}
        {composed.length > 0 && (
          <button
            onClick={() => onToggle(null)}
            style={{
              ...btnBase,
              padding: '2px 8px',
              fontSize: '11px',
              borderColor: '#a44',
              color: '#a44',
            }}
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
