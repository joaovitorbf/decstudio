import { parsePhonemes } from './phonemes.js';

export function compileToDectalk(notes, bpm = 120) {
  const cellMs = 60000 / bpm / 4;
  const sorted = [...notes].sort((a, b) => a.startCell - b.startCell || a.pitch - b.pitch);

  const parts = [];
  for (let i = 0; i < sorted.length; i++) {
    const note = sorted[i];
    const durMs = Math.round(note.duration * cellMs);
    if (durMs <= 0) continue;

    parts.push(`${note.phoneme}<${durMs},${note.pitch}>`);

    if (i < sorted.length - 1) {
      const next = sorted[i + 1];
      const gap = (next.startCell - (note.startCell + note.duration)) * cellMs;
      if (gap > 0) {
        parts.push(`_<${Math.round(gap)}>`);
      }
    }
  }

  return `[:PHONE ON][${parts.join('')}]`;
}

export function parseFromDectalk(str, bpm = 120) {
  const cellMs = 60000 / bpm / 4;
  const prefix = '[:PHONE ON][';
  if (!str.startsWith(prefix) || !str.endsWith(']')) {
    throw new Error('String must start with "[:PHONE ON][" and end with "]"');
  }
  const inner = str.slice(prefix.length, -1);
  const segmentRe = /([a-z_]+)<(\d+)(?:,(\d+))?>/g;
  const notes = [];
  let currentCell = 0;
  let match;

  while ((match = segmentRe.exec(inner)) !== null) {
    const phoneme = match[1];
    const durMs = parseInt(match[2], 10);
    const pitchStr = match[3];
    const duration = Math.round(durMs / cellMs);
    if (duration <= 0) continue;

    if (pitchStr !== undefined) {
      const pitch = parseInt(pitchStr, 10);
      if (parsePhonemes(phoneme) === null) {
        throw new Error(`Invalid phoneme: "${phoneme}"`);
      }
      notes.push({
        id: `${phoneme}-${currentCell}-${pitch}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        phoneme,
        pitch,
        startCell: currentCell,
        duration,
      });
    }

    currentCell += duration;
  }

  return notes;
}
