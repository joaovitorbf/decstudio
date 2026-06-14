const VOWELS = new Set(["a", "e", "i", "o", "u"]);

function isVowel(ch) {
  return VOWELS.has(ch);
}

const VOICED_TH = new Set([
  "the",
  "this",
  "that",
  "these",
  "those",
  "them",
  "they",
  "their",
  "there",
  "then",
  "than",
  "though",
  "thus",
]);

const IRREGULAR = {
  the: ["dh", "ax"],
  are: ["ar"],
  of: ["ah", "v"],
  was: ["w", "aa", "z"],
  were: ["w", "er"],
  one: ["w", "ah", "n"],
  once: ["w", "ah", "n", "s"],
  two: ["t", "uw"],
  been: ["b", "ih", "n"],
  does: ["d", "ah", "z"],
  says: ["s", "eh", "z"],
  said: ["s", "eh", "d"],
  love: ["l", "ah", "v"],
  some: ["s", "ah", "m"],
  come: ["k", "ah", "m"],
  give: ["g", "ih", "v"],
  live: ["l", "ih", "v"],
  have: ["hx", "ae", "v"],
  move: ["m", "uw", "v"],
  lose: ["l", "uw", "z"],
  gone: ["g", "ao", "n"],
  done: ["d", "ah", "n"],
  none: ["n", "ah", "n"],
  what: ["w", "ah", "t"],
  want: ["w", "aa", "n", "t"],
  where: ["w", "eh", "r"],
  there: ["dh", "eh", "r"],
  here: ["hx", "iy", "r"],
  hear: ["hx", "iy", "r"],
  heart: ["hx", "ar", "t"],
  word: ["w", "er", "d"],
  world: ["w", "er", "l", "d"],
  work: ["w", "er", "k"],
  warm: ["w", "or", "m"],
  door: ["d", "or"],
  know: ["n", "ow"],
  write: ["r", "ay", "t"],
  hour: ["aw", "r"],
  build: ["b", "ih", "l", "d"],
  woman: ["w", "uh", "m", "ax", "n"],
  women: ["w", "ih", "m", "ax", "n"],
  people: ["p", "iy", "p", "ax", "l"],
  could: ["k", "uh", "d"],
  would: ["w", "uh", "d"],
  should: ["sh", "uh", "d"],
  through: ["th", "r", "uw"],
  though: ["dh", "ow"],
  thought: ["th", "ao", "t"],
  rough: ["r", "ah", "f"],
  enough: ["iy", "n", "ah", "f"],
  cough: ["k", "ao", "f"],
  laugh: ["l", "ae", "f"],
  again: ["ax", "g", "eh", "n"],
  sugar: ["sh", "uh", "g", "ax", "r"],
  busy: ["b", "ih", "z", "iy"],
  me: ["m", "iy"],
  he: ["hx", "iy"],
  she: ["sh", "iy"],
  we: ["w", "iy"],
  be: ["b", "iy"],
  friend: ["f", "r", "eh", "n", "d"],
  together: ["t", "uw", "g", "eh", "dh", "ax", "r"],
  forever: ["f", "or", "eh", "v", "ax", "r"],
  question: ["k", "w", "eh", "s", "ch", "ax", "n"],
  picture: ["p", "ih", "k", "ch", "ax", "r"],
  nature: ["n", "ey", "ch", "ax", "r"],
  creature: ["k", "r", "iy", "ch", "ax", "r"],
  feature: ["f", "iy", "ch", "ax", "r"],
  future: ["f", "y", "uw", "ch", "ax", "r"],
  century: ["s", "eh", "n", "ch", "ax", "r", "iy"],
  actually: ["ae", "k", "ch", "ax", "w", "ax", "l", "iy"],
  adventure: ["ae", "d", "v", "eh", "n", "ch", "ax", "r"],
  measure: ["m", "eh", "zh", "ax", "r"],
  pleasure: ["p", "l", "eh", "zh", "ax", "r"],
  treasure: ["t", "r", "eh", "zh", "ax", "r"],
  vision: ["v", "ih", "zh", "ax", "n"],
  decision: ["d", "iy", "s", "ih", "zh", "ax", "n"],
  television: ["t", "eh", "l", "ax", "v", "ih", "zh", "ax", "n"],
  occasion: ["ax", "k", "ey", "zh", "ax", "n"],

  pretty: ["p", "r", "ih", "t", "iy"],
  beautiful: ["b", "y", "uw", "t", "ax", "f", "ax", "l"],
  tongue: ["t", "ah", "ng"],
  guard: ["g", "ar", "d"],
  guest: ["g", "eh", "s", "t"],
  guide: ["g", "ay", "d"],
  height: ["hx", "ay", "t"],
  weight: ["w", "ey", "t"],
  veil: ["v", "ey", "l"],
  neighbor: ["n", "ey", "b", "ax", "r"],
  youth: ["y", "uw", "th"],
  truth: ["t", "r", "uw", "th"],
  month: ["m", "ah", "n", "th"],
  mouth: ["m", "aw", "th"],
  south: ["s", "aw", "th"],
  north: ["n", "or", "th"],
  earth: ["er", "th"],
  early: ["er", "l", "iy"],
  learn: ["l", "er", "n"],
  water: ["w", "ao", "t", "ax", "r"],
  answer: ["ae", "n", "s", "ax", "r"],
  little: ["l", "ih", "t", "ax", "l"],
  battle: ["b", "ae", "t", "ax", "l"],
  bottle: ["b", "aa", "t", "ax", "l"],
  castle: ["k", "ae", "s", "ax", "l"],
  whistle: ["w", "ih", "s", "ax", "l"],
  gentle: ["jh", "eh", "n", "t", "ax", "l"],
  able: ["ey", "b", "ax", "l"],
  table: ["t", "ey", "b", "ax", "l"],
  purple: ["p", "er", "p", "ax", "l"],
  circle: ["s", "er", "k", "ax", "l"],
  apple: ["ae", "p", "ax", "l"],
  trouble: ["t", "r", "ah", "b", "ax", "l"],
  double: ["d", "ah", "b", "ax", "l"],
  couple: ["k", "ah", "p", "ax", "l"],
};

const MULTIGRAPHS = {
  tion: ["sh", "ax", "n"],
  sion: ["zh", "ax", "n"],
  ture: ["ch", "ax", "r"],
  sure: ["zh", "ax", "r"],
  tch: ["ch"],
  dge: ["jh"],
  igh: ["ay"],
};

const DIGRAPHS = {
  sh: ["sh"],
  ch: ["ch"],
  ph: ["f"],
  wh: ["w"],
  qu: ["k", "w"],
  ng: ["ng"],
  kn: ["n"],
  wr: ["r"],
  gn: ["n"],
  ps: ["s"],
  ck: ["k"],

  ai: ["ey"],
  ay: ["ey"],
  ea: ["iy"],
  ee: ["iy"],
  ei: ["iy"],
  ie: ["iy"],
  oa: ["ow"],
  oo: ["uw"],
  ou: ["aw"],
  ow: ["ow"],
  oi: ["oy"],
  oy: ["oy"],
  au: ["ao"],
  aw: ["ao"],

  ew: ["y", "uw"],
};

const R_DIGRAPHS = new Set(["ar", "er", "ir", "or", "ur"]);

const SINGLE = {
  b: ["b"],
  d: ["d"],
  f: ["f"],
  h: ["hx"],
  j: ["jh"],
  k: ["k"],
  l: ["l"],
  m: ["m"],
  n: ["n"],
  p: ["p"],
  r: ["r"],
  t: ["t"],
  v: ["v"],
  w: ["w"],
  z: ["z"],
};

const SHORT = { a: ["ae"], e: ["eh"], i: ["ih"], o: ["aa"], u: ["ah"] };
const LONG = { a: ["ey"], e: ["iy"], i: ["ay"], o: ["ow"], u: ["y", "uw"] };

function markSilent(word) {
  const skip = new Array(word.length).fill(false);
  const n = word.length;

  // Silent final 'e' preceded by consonant(s) + vowel (VCe pattern)
  if (
    n >= 2 &&
    word[n - 1] === "e" &&
    word[n - 2] !== "l" &&
    word[n - 2] !== "r" &&
    word[n - 2] !== "c" &&
    word[n - 2] !== "g"
  ) {
    let cc = 0;
    for (let j = n - 2; j >= 0 && !isVowel(word[j]); j--) cc++;
    if (cc >= 1) {
      const vi = n - 1 - cc - 1;
      if (vi >= 0 && isVowel(word[vi])) skip[n - 1] = true;
    }
  }

  // Silent 'b' after 'm' at end
  if (n >= 2 && word[n - 1] === "b" && word[n - 2] === "m") skip[n - 1] = true;

  // Silent 'l' in "alf", "alk", "alm", "olf", "olk" patterns
  for (let i = 1; i < n - 1; i++) {
    if (word[i] === "l" && (word[i + 1] === "f" || word[i + 1] === "k" || word[i + 1] === "m")) {
      if (word[i - 1] === "a" || word[i - 1] === "o") skip[i] = true;
    }
  }

  return skip;
}

function isVCe(word, vi) {
  const r = word.slice(vi + 1);
  if (r.length < 2 || r[r.length - 1] !== "e") return false;
  const mid = r.slice(0, -1);
  if (mid.length < 1 || mid.length > 3) return false;
  if ([...mid].some(isVowel)) return false;
  if (mid.length >= 2) {
    const tail = mid.slice(-2);
    if (tail === "nc" || tail === "ng") return false;
  }
  return true;
}

function syllables(word) {
  let c = 0,
    p = false;
  for (const ch of word) {
    const v = isVowel(ch);
    if (v && !p) c++;
    p = v;
  }
  return Math.max(c, 1);
}

function hC({ next }) {
  return next === "e" || next === "i" || next === "y" ? ["s"] : ["k"];
}

function hG({ next }) {
  return next === "e" || next === "i" || next === "y" ? ["jh"] : ["g"];
}

function hS({ next, next2, prev }) {
  if (next === "i" && next2 === "o") return ["zh"];
  if (prev && isVowel(prev) && next && isVowel(next)) return ["z"];
  return ["s"];
}

function hX({ atStart }) {
  return atStart ? ["z"] : ["k", "s"];
}

function hY({ atStart, atEnd, next, word }) {
  if (atStart) return ["y"];
  if (atEnd) return syllables(word) <= 1 ? ["ay"] : ["iy"];
  if (next && isVowel(next)) return ["y"];
  return ["ih"];
}

function hVowel(ch, { word, idx, next, next2, atEnd }) {
  if (isVCe(word, idx)) {
    return LONG[ch];
  }
  if (next === "r") {
    if (next2 && isVowel(next2)) return SHORT[ch];
    const m = { a: ["ar"], e: ["er"], i: ["er"], o: ["or"], u: ["er"] };
    return m[ch] || SHORT[ch];
  }
  if (atEnd) {
    if (ch === "e") return []; // silent final e (softens c/g or VCe)
    const m = { a: ["ax"], o: ["ow"], i: ["ay"], u: ["uw"] };
    return m[ch] || SHORT[ch];
  }
  if (next && isVowel(next)) return null;
  return SHORT[ch];
}

export function convertWord(word) {
  const s = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!s) return [];
  if (IRREGULAR[s]) return [...IRREGULAR[s]];

  const skip = markSilent(s);
  const out = [];
  let i = 0;

  while (i < s.length) {
    if (skip[i]) {
      i++;
      continue;
    }

    const nxt = i + 1 < s.length ? s[i + 1] : "";
    const nxt2 = i + 2 < s.length ? s[i + 2] : "";
    const pr = i > 0 ? s[i - 1] : "";
    const rem = s.slice(i + 1);
    const allSkipped = rem.length > 0 && [...rem].every((_, j) => skip[i + 1 + j]);
    const atEnd = i + 1 >= s.length || allSkipped;

    const ch = s[i];
    const ctx = { word: s, idx: i, atStart: i === 0, atEnd, prev: pr, next: nxt, next2: nxt2 };

    // Suffix "-le" at end of word (syllabic l)
    if (ch === "l" && nxt === "e" && pr && !isVowel(pr)) {
      const after = i + 2;
      if (after >= s.length || [...s.slice(after)].every((_, j) => skip[after + j])) {
        out.push("ax", "l");
        i += 2;
        continue;
      }
    }

    // Voiced "th"
    if (s[i] === "t" && nxt === "h" && VOICED_TH.has(s)) {
      out.push("dh");
      i += 2;
      continue;
    }

    // Multi-letter patterns (4 then 3 chars)
    let matched = false;
    for (const len of [4, 3]) {
      if (i + len <= s.length) {
        const sub = s.slice(i, i + len);
        if (!skip.slice(i, i + len).some(Boolean) && MULTIGRAPHS[sub]) {
          out.push(...MULTIGRAPHS[sub]);
          i += len;
          matched = true;
          break;
        }
      }
    }
    if (matched) continue;

    // Digraph (skip r-controlled when r starts a new syllable)
    if (i + 2 <= s.length) {
      const di = s.slice(i, i + 2);
      if (!skip.slice(i, i + 2).some(Boolean) && DIGRAPHS[di]) {
        out.push(...DIGRAPHS[di]);
        i += 2;
        continue;
      }
      if (!skip.slice(i, i + 2).some(Boolean) && R_DIGRAPHS.has(di) && !(nxt2 && isVowel(nxt2))) {
        const R = { ar: ["ar"], er: ["er"], ir: ["er"], or: ["or"], ur: ["er"] };
        out.push(...(R[di] || SHORT[s[i]]));
        i += 2;
        continue;
      }
    }

    // Single letter
    let r = null;
    if (ch === "c") r = hC(ctx);
    else if (ch === "g") r = hG(ctx);
    else if (ch === "s") r = hS(ctx);
    else if (ch === "x") r = hX(ctx);
    else if (ch === "y") r = hY(ctx);
    else if (isVowel(ch)) r = hVowel(ch, ctx);
    else r = SINGLE[ch] || null;

    if (r) out.push(...r);
    i++;
  }

  return out;
}
