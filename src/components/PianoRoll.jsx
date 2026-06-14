import { memo } from "preact/compat";
import { useMemo, useRef } from "preact/hooks";

const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const ROWS = 37;
const CELL_W = 28;
const CELL_H = 22;
const LABEL_W = 50;
const SNAP = 1;
const MIN_DUR = 1;
const GAP = 1;

const PHONEME_COLORS = { _: "#555" };

function pitchLabel(pitch) {
  const midi = pitch + 35;
  const name = NOTE_NAMES[midi % 12];
  const oct = Math.floor(midi / 12) - 1;
  return `${name}${oct}`;
}

function noteColor(phoneme) {
  if (PHONEME_COLORS[phoneme]) return PHONEME_COLORS[phoneme];
  const h = [...phoneme].reduce((a, c) => a + c.charCodeAt(0), 0);
  return `hsl(${(h * 37) % 360}, 55%, 45%)`;
}

function autoScrollX(ev, margin = 40) {
  const wrap = document.querySelector(".piano-roll-wrap");
  if (!wrap) return;
  const rect = wrap.getBoundingClientRect();
  const rightDist = rect.right - ev.clientX;
  const leftDist = ev.clientX - rect.left;

  if (rightDist < margin) {
    wrap.scrollLeft += Math.round(((margin - rightDist) / margin) * 10) + 2;
  } else if (leftDist < margin) {
    wrap.scrollLeft -= Math.round(((margin - leftDist) / margin) * 10) + 2;
  }
}

function snap(v) {
  return Math.round(v / SNAP) * SNAP;
}

function rowY(pitch) {
  return 22 + 1 + (37 - pitch) * (CELL_H + 1);
}

function cellX(col) {
  return LABEL_W + 1 + col * (CELL_W + 1);
}

function noteWidth(dur) {
  return dur * CELL_W + (dur - 1) * 1;
}

function isNatural(pitch) {
  const midi = pitch + 35;
  return !NOTE_NAMES[midi % 12].includes("#");
}

const GridBackground = memo(function GridBackground({ cols }) {
  const cells = [];

  for (let col = 0; col <= cols; col++) {
    cells.push(
      <div key={`h-${col}`} class="grid-hdr" style={{ width: CELL_W, height: 22 }}>
        {col > 0 && col % 4 === 0 ? col / 4 : ""}
      </div>,
    );
  }

  for (let row = ROWS - 1; row >= 0; row--) {
    const pitch = row + 1;
    const natural = isNatural(pitch);
    cells.push(
      <div
        key={`l-${row}`}
        class="grid-lbl"
        style={{
          width: LABEL_W,
          height: CELL_H,
          background: natural ? "#e0d4b8" : "#d4c5a9",
        }}
      >
        {pitchLabel(pitch)}
      </div>,
    );

    for (let col = 0; col < cols; col++) {
      cells.push(
        <div
          key={`bg-${row}-${col}`}
          class="grid-cell"
          style={{
            width: CELL_W,
            height: CELL_H,
            background: row % 2 === 0 ? "#e8dcc0" : "#e0d4b8",
          }}
        />,
      );
    }
  }

  return cells;
});

function NoteBlock({ note, onToggleNote, onUpdateNote, onFinalizeNote }) {
  const y = rowY(note.pitch);
  const x = cellX(note.startCell);
  const w = noteWidth(note.duration);
  const color = noteColor(note.phoneme);

  function handleMouseDown(e) {
    e.stopPropagation();
    const r = document.querySelector("[data-grid]").getBoundingClientRect();
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const resizeEdge = relX < 8 ? "left" : relX > noteWidth(note.duration) - 8 ? "right" : null;

    if (resizeEdge === "left") {
      const end = note.startCell + note.duration;
      const onMove = (ev) => {
        const r2 = document.querySelector("[data-grid]").getBoundingClientRect();
        const col = Math.max(0, Math.floor((ev.clientX - r2.left - LABEL_W - 1) / (CELL_W + 1)));
        const newStart = Math.min(snap(col), end - MIN_DUR);
        onUpdateNote(note.id, { startCell: newStart, duration: end - newStart });
        autoScrollX(ev);
      };
      const onUp = () => {
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onUp);
        onFinalizeNote?.(note.id);
      };
      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onUp);
      return;
    }

    if (resizeEdge === "right") {
      const startCell = note.startCell;
      const onMove = (ev) => {
        const r2 = document.querySelector("[data-grid]").getBoundingClientRect();
        const col = Math.max(0, Math.floor((ev.clientX - r2.left - LABEL_W - 1) / (CELL_W + 1)));
        const newDur = Math.max(MIN_DUR, snap(col + 1 - startCell));
        onUpdateNote(note.id, { duration: newDur });
        autoScrollX(ev);
      };
      const onUp = () => {
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onUp);
        onFinalizeNote?.(note.id);
      };
      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onUp);
      return;
    }

    const startCol = Math.floor((e.clientX - r.left - LABEL_W - 1) / (CELL_W + 1));
    const startPitchRow = Math.floor((e.clientY - r.top - 22 - 1) / (CELL_H + 1));
    const offsetX = startCol - note.startCell;
    const offsetY = ROWS - startPitchRow - note.pitch;
    const startX = e.clientX;
    const startY = e.clientY;
    let dragged = false;

    const onMove = (ev) => {
      if (Math.abs(ev.clientX - startX) > 3 || Math.abs(ev.clientY - startY) > 3) {
        dragged = true;
      }
      if (!dragged) return;
      const r2 = document.querySelector("[data-grid]").getBoundingClientRect();
      const col = Math.floor((ev.clientX - r2.left - LABEL_W - 1) / (CELL_W + 1));
      const pitchRow = Math.floor((ev.clientY - r2.top - 22 - 1) / (CELL_H + 1));
      const newStartCell = Math.max(0, col - offsetX);
      const newPitch = Math.max(1, Math.min(ROWS, ROWS - pitchRow - offsetY));
      onUpdateNote(note.id, { startCell: newStartCell, pitch: newPitch });
      autoScrollX(ev);
    };

    const onUp = () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
      if (!dragged) {
        onToggleNote(note.pitch, note.startCell);
      } else {
        onFinalizeNote?.(note.id);
      }
    };

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onToggleNote(note.pitch, note.startCell);
    }
  }

  return (
    <button
      type="button"
      data-note
      tabIndex={0}
      onMouseDown={handleMouseDown}
      onKeyDown={handleKeyDown}
      class="note-block"
      style={{
        left: x,
        top: y,
        width: w,
        height: CELL_H,
        background: color,
      }}
    >
      <span class="note-text">{note.phoneme}</span>
      <span class="resize-handle resize-handle-left" />
      <span class="resize-handle resize-handle-right" />
    </button>
  );
}

export function PianoRoll({ notes, gridCols = 64, onToggleNote, onUpdateNote, onFinalizeNote, playheadCell }) {
  const gridRef = useRef(null);

  function handleGridClick(e) {
    if (e.target.closest("[data-note]")) return;
    const rect = gridRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const col = Math.floor((x - LABEL_W - 1) / (CELL_W + 1));
    if (col < 0) return;
    const pitchRow = Math.floor((y - 22 - 1) / (CELL_H + 1));
    if (pitchRow < 0 || pitchRow >= ROWS) return;
    const pitch = ROWS - pitchRow;
    const start = snap(col);
    onToggleNote(pitch, start, MIN_DUR);
  }

  const gridStyle = useMemo(
    () => ({
      display: "grid",
      gridTemplateColumns: `${LABEL_W}px repeat(${gridCols}, ${CELL_W}px)`,
      gridTemplateRows: `${22}px repeat(${ROWS}, ${CELL_H}px)`,
      gap: `${GAP}px`,
      background: "#d4c5a9",
      width: "fit-content",
      position: "relative",
    }),
    [gridCols],
  );

  return (
    <div class="section piano-section">
      <div class="section-title">Piano Roll</div>
      <div class="section-body" style={{ padding: "4px" }}>
        <div class="piano-roll-wrap">
          <div
            ref={gridRef}
            style={gridStyle}
            role="grid"
            aria-label="Piano roll"
            tabIndex={0}
            data-grid
            onClick={handleGridClick}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                handleGridClick(e);
              }
            }}
          >
            <GridBackground cols={gridCols} />
            {notes.map((note) => (
              <NoteBlock
                key={note.id}
                note={note}
                onToggleNote={onToggleNote}
                onUpdateNote={onUpdateNote}
                onFinalizeNote={onFinalizeNote}
              />
            ))}
            {playheadCell !== null && (
              <div
                class="playhead"
                style={{
                  left: LABEL_W + 1 + playheadCell * (CELL_W + 1),
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
