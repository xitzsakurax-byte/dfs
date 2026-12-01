// Grammar facts derived from a word's dictionary line: article, plural, preposition + case,
// a gap in its example sentence, and word tiles for sentence building.
// Everything here is pure and deterministic so games can be generated on the fly.

import type { Word } from "./data/words";
import { headword } from "./data/words";

export type Article = "der" | "die" | "das";
export type Pos = "noun" | "verb" | "adj" | "phrase";

const ARTICLE_RE = /^(der|die|das) ([A-ZÄÖÜ][A-Za-zÄÖÜäöüß-]*)(?:, (.+))?$/;

/** Strip "(…)" notes such as "(Pl.)", "(fällt durch)" or "(um + A)". */
function stripNotes(de: string): { base: string; notes: string } {
  const notes = Array.from(de.matchAll(/\(([^)]*)\)/g))
    .map((m) => m[1])
    .join(" ");
  return { base: de.replace(/\s*\([^)]*\)/g, "").trim(), notes };
}

export type NounInfo = { article: Article; noun: string; plural: string | null; pluralOnly: boolean };

/** Single-word nouns with an article, e.g. "der Vertrag, ¨-e". Multi-word phrases return null. */
export function nounInfo(de: string): NounInfo | null {
  const { base, notes } = stripNotes(de);
  const m = base.match(ARTICLE_RE);
  if (!m) return null;
  const [, article, noun, rest] = m;
  const pluralOnly = /\bPl\./.test(notes);
  // "der Kellner, - / die Kellnerin, -nen": the plural note is the part before the slash.
  const note = rest ? rest.split(" / ")[0].trim() : "";
  return { article: article as Article, noun, plural: note ? pluralForm(noun, note) : null, pluralOnly };
}

export function articleOf(de: string): Article | null {
  const n = nounInfo(de);
  return n && !n.pluralOnly ? n.article : null;
}

const VOWEL_UMLAUT: Record<string, string> = { a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" };

/** Umlaut the last a/o/u (au → äu) of a noun: Vertrag → Verträg, Lebenslauf → Lebensläuf. */
export function umlaut(noun: string): string | null {
  for (let i = noun.length - 1; i >= 0; i--) {
    const c = noun[i];
    if (c === "u" && i > 0 && (noun[i - 1] === "a" || noun[i - 1] === "A")) {
      return noun.slice(0, i - 1) + (noun[i - 1] === "A" ? "Äu" : "äu") + noun.slice(i + 1);
    }
    if (c === "u" && i > 0 && noun[i - 1] === "e") return null; // eu: no umlaut
    if (VOWEL_UMLAUT[c]) return noun.slice(0, i) + VOWEL_UMLAUT[c] + noun.slice(i + 1);
  }
  return null;
}

const SUFFIXES = new Set(["", "e", "en", "n", "er", "s", "se", "nen", "ten", "ien"]);

/** Turn a dictionary plural note ("-en", "¨-e", "-", "Stipendien", "-daten") into the plural word. */
export function pluralForm(noun: string, note: string): string | null {
  if (note === "-" || note === "–") return noun;
  const um = note.startsWith("¨");
  const n = um ? note.slice(1) : note;
  if (n.startsWith("-")) {
    const suf = n.slice(1);
    if (SUFFIXES.has(suf)) {
      const stem = um ? umlaut(noun) : noun;
      return stem ? stem + suf : null;
    }
    // Partial replacement: "das Geburtsdatum, -daten" → Geburtsdaten.
    if (!um && suf.length >= 4) {
      const probe = suf.slice(0, 3).toLowerCase();
      const at = noun.toLowerCase().lastIndexOf(probe);
      if (at > 0) return noun.slice(0, at) + suf;
    }
    return null;
  }
  // A full plural word, e.g. "Stipendien", "Konten", "Visa".
  if (/^[A-ZÄÖÜ][a-zäöüß]+$/.test(n)) return n;
  return null;
}

/** Plausible wrong plurals for a multiple-choice question. */
export function pluralDistractors(noun: string, right: string): string[] {
  const u = umlaut(noun);
  // Only offer an umlaut where it is plausible: in the last syllables of the word.
  const um = u && [...u].findIndex((c, i) => c !== noun[i]) >= noun.length - 6 ? u : null;
  let cands: (string | null)[];
  if (/(ung|heit|keit|schaft|ion|tät|ur|ik|ei|enz|anz|ie)$/.test(noun)) {
    cands = [noun, noun + "s", noun + "e"];
  } else if (/in$/.test(noun)) {
    cands = [noun, noun + "en", noun + "s", noun + "e"];
  } else if (/e$/.test(noun)) {
    cands = [noun, noun + "s", noun + "r"];
  } else if (/(er|el|en|chen|lein)$/.test(noun)) {
    cands = [noun, noun + "n", noun + "s", um, noun + "e"];
  } else {
    cands = [noun + "e", noun + "en", noun + "er", noun + "s", um ? um + "e" : null, um ? um + "er" : null, noun];
  }
  return Array.from(new Set(cands.filter((x): x is string => !!x && x !== right)));
}

// ── Prepositions & cases ─────────────────────────────────────────────────

export const PREPS = ["an", "auf", "aus", "bei", "für", "gegen", "in", "mit", "nach", "über", "um", "unter", "von", "vor", "zu", "zwischen"];
const PREP_RE = new RegExp(`(?:^|[\\s(])(${PREPS.join("|")}) \\+ ([AD])\\)?`);

export type PrepInfo = { prep: string; kase: "A" | "D"; stem: string };

/** "sich bewerben (um + A)" / "warten auf + A" → { prep: "um", kase: "A", stem: "sich bewerben" }. */
export function prepInfo(de: string): PrepInfo | null {
  const m = de.match(PREP_RE);
  if (!m) return null;
  const stem = de
    .replace(/\s*\([^)]*\)/g, "")
    .replace(new RegExp(`\\s+(${PREPS.join("|")}) \\+ [AD]\\b`), "")
    .replace(/,.*$/, "")
    .trim();
  return { prep: m[1], kase: m[2] as "A" | "D", stem };
}

export const PREP_COMBOS = [
  "an + A", "an + D", "auf + A", "auf + D", "aus + D", "bei + D", "für + A", "gegen + A", "in + A", "in + D",
  "mit + D", "nach + D", "über + A", "um + A", "unter + D", "von + D", "vor + D", "zu + D",
];

/** Prepositions that govern one case, from lines like "aufgrund (+ G)" or "laut (+ D)". */
export function caseGoverned(de: string): { prep: string; kase: "G" | "D" | "A" } | null {
  const m = de.match(/^([a-zäöüß]+) \(\+ ([GDA])(?:,[^)]*)?\)$/);
  if (!m) return null;
  return { prep: m[1], kase: m[2] as "G" | "D" | "A" };
}

const CONTRACTIONS: Record<string, string> = {
  am: "an", ans: "an", aufs: "auf", beim: "bei", fürs: "für", im: "in", ins: "in", ums: "um", vom: "von", vorm: "vor", zum: "zu", zur: "zu", übers: "über",
};

/** The example sentence with the word's preposition blanked out, or null. */
export function prepGap(ex: string, prep: string): string | null {
  const toks = ex.split(" ");
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i].replace(/[.,!?;:]$/, "").toLowerCase();
    if (t === prep || CONTRACTIONS[t] === prep) {
      const trail = toks[i].match(/[.,!?;:]$/)?.[0] ?? "";
      toks[i] = "___" + trail;
      return toks.join(" ");
    }
  }
  return null;
}

// ── Parts of speech, gaps and sentence tiles ─────────────────────────────

export function posOf(w: Word): Pos {
  if (/…|\.$|\?$|,$/.test(w.de) || /^[A-ZÄÖÜ]/.test(w.de) && !nounInfo(w.de)) return "phrase";
  if (nounInfo(w.de)) return "noun";
  const h = headword(w.de).replace(/^sich /, "");
  if (h.includes(" ")) return "phrase";
  if (/(en|ern|eln)$/.test(h) && !/(lich|ig|isch|bar|sam|haft)$/.test(h)) return "verb";
  return "adj";
}

/** The word's key token, used to find it in its own example sentence. */
function keyToken(w: Word): string | null {
  const n = nounInfo(w.de);
  if (n) return n.noun;
  const h = headword(w.de).replace(/^sich /, "");
  if (h.includes(" ")) return null;
  return h;
}

export type Gap = { before: string; token: string; after: string };

/** Locate the word inside its example sentence (inflected forms included where safe). */
export function gapOf(w: Word): Gap | null {
  if (!w.ex) return null;
  const key = keyToken(w);
  if (!key || key.length < 3) return null;
  const k = key.toLowerCase();
  const stem = k.length > 6 ? k.slice(0, -2) : k.length > 4 ? k.slice(0, -1) : k;
  const toks = w.ex.split(" ");
  for (let i = 0; i < toks.length; i++) {
    const raw = toks[i];
    const m = raw.match(/^([„“"(]*)(.*?)([.,!?;:“”")]*)$/);
    if (!m) continue;
    const core = m[2];
    const c = core.toLowerCase();
    const hit = c === k || (stem.length >= 4 && (c.startsWith(stem) || (stem.length >= 5 && c.startsWith("ge" + stem)))) || (stem.length < 4 && c === k);
    if (hit && core.length <= key.length + 4) {
      return {
        before: toks.slice(0, i).join(" ") + (i > 0 ? " " : "") + m[1],
        token: core,
        after: m[3] + (i < toks.length - 1 ? " " + toks.slice(i + 1).join(" ") : ""),
      };
    }
  }
  return null;
}

/** Word tiles for the sentence builder: 4–11 words, final punctuation removed. */
export function tilesOf(ex: string): { tiles: string[]; end: string } | null {
  if (!ex || /[„“"…:;()]/.test(ex)) return null;
  const end = ex.match(/[.!?]$/)?.[0] ?? "";
  const body = end ? ex.slice(0, -1) : ex;
  const tiles = body.split(" ").filter(Boolean);
  if (tiles.length < 4 || tiles.length > 11) return null;
  return { tiles, end };
}

export const ARTICLE_TONE: Record<Article, string> = { der: "text-der", die: "text-die", das: "text-das" };
