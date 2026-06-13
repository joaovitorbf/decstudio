import { useRef } from "preact/hooks";

const NOTE_NAMES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const ROWS = 37;
const COLS = 64;
const CELL_W = 28;
const CELL_H = 22;
const LABEL_W = 50;
const SNAP = 1;
const MIN_DUR = 1;
const GAP = 1;

const PHONEME_COLORS = { '_': '#444' };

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

function snap(v) {
  return Math.round(v / SNAP) * SNAP;
}

export function PianoRoll({ notes, selectedPhoneme, onToggleNote, onUpdateNote }) {
  const gridRef = useRef(null);

  function rowY(pitch) {
    return 22 + 1 + (37 - pitch) * (CELL_H + 1);
  }

  function cellX(col) {
    return LABEL_W + 1 + col * (CELL_W + 1);
  }

  function noteWidth(dur) {
    return dur * CELL_W + (dur - 1) * 1;
  }

  function handleGridClick(e) {
    if (e.target.closest('[data-note]')) return;
    const rect = gridRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const col = Math.floor((x - LABEL_W - 1) / (CELL_W + 1));
    if (col < 0 || col >= COLS) return;
    const pitchRow = Math.floor((y - 22 - 1) / (CELL_H + 1));
    if (pitchRow < 0 || pitchRow >= ROWS) return;
    const pitch = ROWS - pitchRow;
    const snapped = snap(col);
    const start = Math.min(snapped, COLS - MIN_DUR);
    onToggleNote(pitch, start, MIN_DUR);
  }

  const gridOuterStyle = {
    overflow: 'auto',
    maxHeight: '70vh',
  };

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: `${LABEL_W}px repeat(${COLS}, ${CELL_W}px)`,
    gridTemplateRows: `${22}px repeat(${ROWS}, ${CELL_H}px)`,
    gap: `${GAP}px`,
    background: '#1a1a1a',
    width: 'fit-content',
    position: 'relative',
  };

  const bgStyle = (row, col) => ({
    width: CELL_W,
    height: CELL_H,
    background: row % 2 === 0 ? '#222' : '#1a1a1a',
    border: 'none',
  });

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
    borderBottom: '1px solid #333',
    userSelect: 'none',
  });

  const cells = [];

  for (let col = 0; col <= COLS; col++) {
    cells.push(
      <div key={`h-${col}`} style={{
        width: CELL_W,
        height: 22,
        fontSize: '9px',
        color: '#555',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#111',
        fontFamily: 'monospace',
      }}>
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
        <div key={`bg-${row}-${col}`} style={bgStyle(row, col)} />
      );
    }
  }

  return (
    <div style={gridOuterStyle}>
      <div
        ref={gridRef}
        style={gridStyle}
        onClick={handleGridClick}
      >
        {cells}
        {notes.map(note => {
          const y = rowY(note.pitch);
          const x = cellX(note.startCell);
          const w = noteWidth(note.duration);
          const color = noteColor(note.phoneme);

          return (
            <div
              key={note.id}
              data-note
              onMouseDown={(e) => {
                e.stopPropagation();
                const rect = gridRef.current.getBoundingClientRect();
                const startX = e.clientX;
                const startY = e.clientY;
                let dragged = false;
                const origStart = note.startCell;
                const origPitch = note.pitch;

                const onMove = (ev) => {
                  if (Math.abs(ev.clientX - startX) > 3 || Math.abs(ev.clientY - startY) > 3) {
                    dragged = true;
                  }
                  if (!dragged) return;
                  const col = Math.max(0, Math.min(COLS - 1, Math.floor((ev.clientX - rect.left - LABEL_W - 1) / (CELL_W + 1))));
                  const pitchRow = Math.max(0, Math.min(ROWS - 1, Math.floor((ev.clientY - rect.top - 22 - 1) / (CELL_H + 1))));
                  const newStart = Math.min(col, COLS - note.duration);
                  onUpdateNote(note.id, { startCell: newStart, pitch: ROWS - pitchRow });
                };

                const onUp = () => {
                  document.removeEventListener('mousemove', onMove);
                  document.removeEventListener('mouseup', onUp);
                  if (!dragged) {
                    onToggleNote(note.pitch, note.startCell);
                  }
                };

                document.addEventListener('mousemove', onMove);
                document.addEventListener('mouseup', onUp);
              }}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: w,
                height: CELL_H,
                background: color,
                borderRadius: '3px',
                cursor: 'grab',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '9px',
                color: '#fff',
                zIndex: 1,
                userSelect: 'none',
              }}
            >
              <span style={{ pointerEvents: 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {note.phoneme}
              </span>
              <div
                style={{
                  position: 'absolute', left: 0, top: 0, bottom: 0, width: 5, cursor: 'ew-resize', zIndex: 2,
                  borderRight: '1px solid rgba(0,0,0,0.3)',
                }}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  const end = note.startCell + note.duration;
                  const onMove = (ev) => {
                    const rect = gridRef.current.getBoundingClientRect();
                    const col = Math.max(0, Math.floor((ev.clientX - rect.left - LABEL_W - 1) / (CELL_W + 1)));
                    const newStart = Math.min(snap(col), end - MIN_DUR);
                    onUpdateNote(note.id, { startCell: newStart, duration: end - newStart });
                  };
                  const onUp = () => {
                    document.removeEventListener('mousemove', onMove);
                    document.removeEventListener('mouseup', onUp);
                  };
                  document.addEventListener('mousemove', onMove);
                  document.addEventListener('mouseup', onUp);
                }}
              />
              <div
                style={{
                  position: 'absolute', right: 0, top: 0, bottom: 0, width: 5, cursor: 'ew-resize', zIndex: 2,
                  borderLeft: '1px solid rgba(0,0,0,0.3)',
                }}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  const startCell = note.startCell;
                  const onMove = (ev) => {
                    const rect = gridRef.current.getBoundingClientRect();
                    const col = Math.min(COLS - 1, Math.max(0, Math.floor((ev.clientX - rect.left - LABEL_W - 1) / (CELL_W + 1))));
                    const newDur = Math.max(MIN_DUR, snap(col + 1 - startCell));
                    onUpdateNote(note.id, { duration: Math.min(newDur, COLS - startCell) });
                  };
                  const onUp = () => {
                    document.removeEventListener('mousemove', onMove);
                    document.removeEventListener('mouseup', onUp);
                  };
                  document.addEventListener('mousemove', onMove);
                  document.addEventListener('mouseup', onUp);
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}