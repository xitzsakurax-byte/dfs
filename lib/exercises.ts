// Exercise generation for lessons, games and the daily check.
// Every exercise is built from a word's dictionary line and example sentence, so the
// whole vocabulary (topic + formal decks) doubles as grammar practice.

import { DECK_BY_ID, PERSONAL_DECK, WORDS, checkTyped, headword, type Word } from "./data/words";
import type { GItem } from "./data/grammar";
import { grammarOk } from "./data/grammar";
import { norm } from "./core";
import {
  PREP_COMBOS,
  articleOf,
  caseGoverned,
  gapOf,
  nounInfo,
  pluralDistractors,
  posOf,
  prepGap,
  prepInfo,
  tilesOf,
  type Article,
  type Gap,
} from "./wordtools";

export type Ex =
  | { kind: "intro"; w: Word }
  | { kind: "meaning"; w: Word; options: string[]; answer: string }
  | { kind: "recall"; w: Word; options: string[]; answer: string }
  | { kind: "listen"; w: Word; options: string[]; answer: string }
  | { kind: "article"; w: Word; noun: string; answer: Article }
  | { kind: "plural"; w: Word; noun: string; options: string[]; answer: string }
  | { kind: "prep"; w: Word; stem: string; sentence: string | null; options: string[]; answer: string }
  | { kind: "case"; w: Word; prep: string; options: string[]; answer: string }
  | { kind: "gap"; w: Word; gap: Gap; options: string[]; answer: string }
  | { kind: "type"; w: Word }
  | { kind: "dictation"; w: Word }
  | { kind: "build"; w: Word; tiles: string[]; answer: string; end: string }
  | { kind: "grammar"; topic: string; index: number; item: GItem; options: string[] | null };

export type ExKind = Ex["kind"];

export const KIND_LABEL: Record<ExKind, string> = {
  intro: "New word",
  meaning: "What does it mean?",
  recall: "Choose the German",
  listen: "Listen and choose",
  article: "der, die or das?",
  plural: "Choose the plural",
  prep: "Which preposition?",
  case: "Which case?",
  gap: "Fill the gap",
  type: "Type the German",
  dictation: "Type what you hear",
  build: "Build the sentence",
  grammar: "Grammar",
};

export function shuffle<T>(arr: T[]): T[] {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function sample<T>(arr: T[], n: number): T[] {
  return shuffle(arr).slice(0, n);
}

/** German as shown in options: the headword with article, no plural note. */
export function display(w: Word): string {
  return posOf(w) === "phrase" ? w.de : headword(w.de);
}

/** Other words that make good wrong answers: same deck and part of speech first. */
function distractors(w: Word, n: number, keep: (x: Word) => boolean = () => true): Word[] {
  const pos = posOf(w);
  // Words from the owner's own deck carry Vietnamese meanings: only mix them with each other.
  const own = w.deck === PERSONAL_DECK;
  const ok = (x: Word) => x.id !== w.id && norm(x.en) !== norm(w.en) && display(x) !== display(w) && keep(x) && (!own || x.deck === PERSONAL_DECK);
  const deck = DECK_BY_ID[w.deck]?.words ?? [];
  const near = deck.filter((x) => ok(x) && posOf(x) === pos);
  let out = sample(near, n);
  if (out.length < n) {
    const far = WORDS.filter((x) => ok(x) && posOf(x) === pos && x.level === w.level && !out.includes(x));
    out = out.concat(sample(far, n - out.length));
  }
  if (out.length < n) out = out.concat(sample(WORDS.filter((x) => ok(x) && !out.includes(x)), n - out.length));
  return out;
}

function uniq(arr: string[]): string[] {
  const seen = new Set<string>();
  return arr.filter((s) => {
    const k = norm(s);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function capLike(s: string, model: string): string {
  if (!s) return s;
  const up = model[0] === model[0]?.toUpperCase() && model[0] !== model[0]?.toLowerCase();
  return up ? s[0].toUpperCase() + s.slice(1) : s;
}

// ── Builders ─────────────────────────────────────────────────────────────

export function make(w: Word, kind: ExKind): Ex | null {
  switch (kind) {
    case "intro":
      return { kind, w };
    case "meaning":
    case "listen": {
      const opts = uniq([w.en, ...distractors(w, 5).map((x) => x.en)]).slice(0, 4);
      return opts.length >= 3 ? { kind, w, options: shuffle(opts), answer: w.en } : null;
    }
    case "recall": {
      const opts = uniq([display(w), ...distractors(w, 5).map(display)]).slice(0, 4);
      return opts.length >= 3 ? { kind, w, options: shuffle(opts), answer: display(w) } : null;
    }
    case "article": {
      const a = articleOf(w.de);
      const n = nounInfo(w.de);
      return a && n ? { kind, w, noun: n.noun, answer: a } : null;
    }
    case "plural": {
      const n = nounInfo(w.de);
      if (!n?.plural || n.pluralOnly) return null;
      const wrong = sample(pluralDistractors(n.noun, n.plural), 3);
      if (wrong.length < 2) return null;
      return { kind, w, noun: n.noun, options: shuffle([n.plural, ...wrong]), answer: n.plural };
    }
    case "prep": {
      const p = prepInfo(w.de);
      if (!p) return null;
      const answer = `${p.prep} + ${p.kase}`;
      const wrong = sample(
        PREP_COMBOS.filter((c) => c !== answer),
        3,
      );
      return { kind, w, stem: p.stem, sentence: w.ex ? prepGap(w.ex, p.prep) : null, options: shuffle([answer, ...wrong]), answer };
    }
    case "case": {
      const c = caseGoverned(w.de);
      if (!c) return null;
      return { kind, w, prep: headword(w.de), options: ["Akkusativ", "Dativ", "Genitiv"], answer: { A: "Akkusativ", D: "Dativ", G: "Genitiv" }[c.kase] };
    }
    case "gap": {
      const g = gapOf(w);
      if (!g) return null;
      const others = distractors(w, 8, (x) => !!gapOf(x))
        .map((x) => gapOf(x)!.token)
        .map((t) => capLike(t, g.token))
        .filter((t) => norm(t) !== norm(g.token));
      const opts = uniq([g.token, ...others]).slice(0, 4);
      return opts.length >= 3 ? { kind, w, gap: g, options: shuffle(opts), answer: g.token } : null;
    }
    case "type": {
      const deck = DECK_BY_ID[w.deck];
      if (!deck?.typing || posOf(w) === "phrase" || headword(w.de).length > 32) return null;
      return { kind, w };
    }
    case "dictation": {
      if (posOf(w) === "phrase" || headword(w.de).length > 28) return null;
      return { kind, w };
    }
    case "build": {
      const t = tilesOf(w.ex);
      if (!t) return null;
      return { kind, w, tiles: shuffleTiles(t.tiles), answer: t.tiles.join(" "), end: t.end };
    }
    default:
      return null;
  }
}

/** Shuffle tiles, making sure the result is not already the answer. */
function shuffleTiles(tiles: string[]): string[] {
  for (let i = 0; i < 6; i++) {
    const s = shuffle(tiles);
    if (s.join(" ") !== tiles.join(" ")) return s;
  }
  return tiles.slice().reverse();
}

export function grammarEx(topic: string, index: number, item: GItem): Ex {
  return { kind: "grammar", topic, index, item, options: item.o ? shuffle([item.a, ...item.o]) : null };
}

/**
 * Keep practice in the "desirable difficulty" zone. Research on optimal training difficulty
 * (Wilson et al., 2019, "The Eighty Five Percent Rule") suggests learning is fastest at roughly
 * 85 % accuracy: when recent answers are almost all right, exercises get harder (more typing
 * and sentence building); when many are wrong, they get easier (more recognition).
 */
export function adaptLevel(level: 1 | 2 | 3, accuracy: number | null): 1 | 2 | 3 {
  if (accuracy === null) return level;
  if (accuracy >= 0.92) return Math.min(3, level + 1) as 1 | 2 | 3;
  if (accuracy < 0.75) return Math.max(1, level - 1) as 1 | 2 | 3;
  return level;
}

/**
 * Pick an exercise that fits how well the word is known.
 * level 0 = brand new, 1 = shaky, 2 = getting there, 3 = well known.
 */
export function exerciseFor(w: Word, level: 0 | 1 | 2 | 3, avoid?: ExKind, prefer: string[] = []): Ex {
  const plans: ExKind[][] = [
    ["meaning"],
    ["recall", "listen", "article", "meaning", "gap"],
    ["gap", "article", "plural", "prep", "case", "listen", "recall", "type"],
    ["type", "gap", "build", "prep", "case", "plural", "recall"],
  ];
  const kinds = shuffle(plans[level]).filter((k) => k !== avoid);
  // The learner's weakest exercise types come first most of the time (personal plan).
  const preferred = level > 0 && Math.random() < 0.6 ? kinds.filter((k) => prefer.includes(k)) : [];
  // Grammar-bearing exercises first when the word carries that information.
  const special = kinds.filter((k) => k === "prep" || k === "case");
  for (const k of [...preferred, ...special, ...kinds]) {
    const ex = make(w, k);
    if (ex) return ex;
  }
  return make(w, "meaning") ?? make(w, "recall") ?? { kind: "intro", w };
}

// ── Checking ─────────────────────────────────────────────────────────────

export type Verdict = { ok: boolean; note?: string };

export function check(ex: Ex, given: string): Verdict {
  switch (ex.kind) {
    case "intro":
      return { ok: true };
    case "dictation":
    case "type": {
      const r = checkTyped(given, ex.w.de);
      if (r === "right") return { ok: true };
      if (r === "close") return { ok: true, note: "Small typo — check the spelling." };
      if (r === "article") return { ok: false, note: "Wrong article. Learn the article with the noun." };
      return { ok: false };
    }
    case "build":
      return { ok: norm(given) === norm(ex.answer) };
    case "grammar":
      return { ok: grammarOk(ex.item, given, norm) };
    default:
      return { ok: norm(given) === norm(ex.answer) };
  }
}

/** The answer shown after a mistake. */
export function solution(ex: Ex): string {
  switch (ex.kind) {
    case "intro":
    case "type":
    case "dictation":
      return headword(ex.w.de);
    case "article":
      return `${ex.answer} ${ex.noun}`;
    case "plural":
      return `die ${ex.answer}`;
    case "build":
      return ex.answer + ex.end;
    case "grammar":
      return ex.item.a;
    case "prep":
      return `${ex.stem} ${ex.answer}`;
    default:
      return ex.answer;
  }
}

/** What to remember about an answer for the personal plan (category, item, given, right). */
export function answerInfo(ex: Ex, given: string): { k: string; w: string; g: string; a: string } {
  if (ex.kind === "grammar") return { k: `grammar:${ex.topic}`, w: `${ex.topic}#${ex.index}`, g: given, a: ex.item.a };
  return { k: ex.kind, w: ex.w.id, g: given, a: solution(ex) };
}

export function wordOf(ex: Ex): Word | null {
  return ex.kind === "grammar" ? null : ex.w;
}
