export function compileToDectalk(notes, bpm = 120) {
  const cellMs = 60000 / bpm / 4;
  const sorted = [...notes].sort((a, b) => a.startCell - b.startCell || a.pitch - b.pitch);

  const parts = [];
  for (let i = 0; i < sorted.length; i++) {
    const note = sorted[i];
    const durMs = Math.round(note.duration * cellMs);
    if (durMs <= 0) continue;

    if (note.phoneme === '_') {
      parts.push(`_<${durMs}>`);
    } else {
      parts.push(`${note.phoneme}<${durMs},${note.pitch}>`);
    }

    if (i < sorted.length - 1) {
      const next = sorted[i + 1];
      const gap = (next.startCell - (note.startCell + note.duration)) * cellMs;
      if (gap > 0) {
        parts.push(`_<${Math.round(Math.min(gap, 200))}>`);
      } else {
        parts.push(`_<63>`);
      }
    }
  }

  return `[:PHONE ON][${parts.join('')}].`;
}
