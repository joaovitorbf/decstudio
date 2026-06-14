export const PHONEME_GROUPS = [
  {
    label: "Vowels",
    phonemes: [
      "iy",
      "ih",
      "ey",
      "eh",
      "ae",
      "aa",
      "ay",
      "aw",
      "ah",
      "ao",
      "ow",
      "oy",
      "uh",
      "uw",
      "rr",
      "yu",
      "ax",
      "ix",
      "ir",
      "er",
      "ar",
      "or",
      "ur",
    ],
  },
  {
    label: "Consonants",
    phonemes: [
      "d",
      "r",
      "m",
      "f",
      "s",
      "l",
      "t",
      "n",
      "b",
      "p",
      "k",
      "g",
      "v",
      "z",
      "sh",
      "ch",
      "jh",
      "th",
      "dh",
      "zh",
      "ng",
      "w",
      "yx",
      "hx",
      "rx",
      "lx",
      "nx",
      "el",
      "dz",
      "en",
      "dx",
      "tx",
      "q",
      "df",
      "tz",
      "cz",
    ],
  },
  { label: "Other", phonemes: ["_"] },
];

export const ALL_PHONEMES = PHONEME_GROUPS.flatMap((g) => g.phonemes);
export const SORTED_PHONEMES = [...ALL_PHONEMES].sort((a, b) => b.length - a.length);

export function parsePhonemes(input) {
  const s = input.replace(/\s+/g, "");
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
