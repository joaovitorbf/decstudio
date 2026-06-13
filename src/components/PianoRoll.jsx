const NOTE_NAMES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const ROWS = 37;
const COLS = 64;
const CELL_W = 28;
const CELL_H = 22;
const LABEL_W = 50;

const PHONEME_COLORS = {
  '_': '#444',
};

function pitchLabel(pitch) {
  const midi = pitch + 35;
  const name = NOTE_NAMES[midi % 12];
  const oct = Math.floor(midi / 12) - 1;
  return `${name}${oct}`;
}

function noteColor(phoneme) {
  if (PHONEME_COLORS[phoneme]) return PHONEME_COLORS[phoneme];
  const h = [...phoneme].reduce((a, c) => a + c.charCodeAt(0), 0);
  return `hsl(${h * 37 % 360}, 70%, 50%)`;
}

export function PianoRoll({ notes, selectedPhoneme: _selectedPhoneme, onToggleNote }) {
  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: `${LABEL_W}px repeat(${COLS}, ${CELL_W}px)`,
    gridTemplateRows: `repeat(${ROWS}, ${CELL_H}px)`,
    gap: '1px',
    background: '#1a1a1a',
    width: 'fit-content',
  };

  const cellStyle = (row, col) => {
    const hasNote = notes.some(n => n.pitch === row + 1 && n.startCell === col);
    const bg = hasNote ? noteColor(notes.find(n => n.pitch === row + 1 && n.startCell === col).phoneme) : (row % 2 === 0 ? '#222' : '#1a1a1a');
    return {
      width: CELL_W,
      height: CELL_H,
      background: bg,
      border: 'none',
      cursor: 'crosshair',
    };
  };

  const labelStyle = (row) => ({
    width: LABEL_W,
    height: CELL_H,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingRight: '6px',
    fontSize: '10px',
    fontFamily: 'monospace',
    color: row % 2 === 0 ? '#aaa' : '#555',
    background: '#111',
    borderBottom: '1px solid #222',
    userSelect: 'none',
  });

  const headerStyle = () => ({
    width: CELL_W,
    height: 20,
    fontSize: '9px',
    color: '#555',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#111',
    fontFamily: 'monospace',
  });

  const cells = [];
  for (let col = 0; col <= COLS; col++) {
    cells.push(
      <div key={`h-${col}`} style={headerStyle()}>
        {col > 0 && col % 4 === 0 ? col / 4 : ''}
      </div>
    );
  }

  for (let row = ROWS - 1; row >= 0; row--) {
    const pitch = row + 1;
    cells.push(
      <div key={`l-${row}`} style={labelStyle(row)}>
        {pitchLabel(pitch)}
      </div>
    );
    for (let col = 0; col < COLS; col++) {
      cells.push(
        <button
          key={`c-${row}-${col}`}
          style={cellStyle(row, col)}
          onClick={() => onToggleNote(pitch, col)}
          aria-label={`${pitchLabel(pitch)} column ${col}`}
        />
      );
    }
  }

  return (
    <div style={{ overflow: 'auto', maxHeight: '70vh' }}>
      <div style={gridStyle}>{cells}</div>
    </div>
  );
}
