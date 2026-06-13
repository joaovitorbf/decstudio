const PHONEME_GROUPS = [
  { label: 'Vowels', phonemes: ['iy', 'ih', 'ey', 'eh', 'ae', 'aa', 'ay', 'aw', 'ah', 'ao', 'ow', 'oy', 'uh', 'uw'] },
  { label: 'Consonants', phonemes: ['d', 'r', 'm', 'f', 's', 'l', 't', 'n', 'b', 'p', 'k', 'g', 'v', 'z', 'sh', 'ch', 'jh', 'w', 'yx', 'hx'] },
  { label: 'Other', phonemes: ['_'] },
];

const btnStyle = (active) => ({
  padding: '4px 10px',
  margin: '2px',
  border: active ? '2px solid #4af' : '1px solid #555',
  borderRadius: '4px',
  background: active ? '#1a3a5c' : '#222',
  color: active ? '#8cf' : '#ccc',
  cursor: 'pointer',
  fontSize: '13px',
  fontFamily: 'monospace',
  fontWeight: active ? 'bold' : 'normal',
});

export function PhonemePalette({ selected, onSelect }) {
  return (
    <div style={{ padding: '8px 0', borderBottom: '1px solid #333', background: '#111' }}>
      {PHONEME_GROUPS.map((group) => (
        <div key={group.label} style={{ marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '2px', flexWrap: 'wrap' }}>
          <span style={{ color: '#888', fontSize: '11px', marginRight: '6px', minWidth: '80px' }}>{group.label}</span>
          {group.phonemes.map((ph) => (
            <button key={ph} style={btnStyle(selected === ph)} onClick={() => onSelect(ph)}>
              {ph}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
