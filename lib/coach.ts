"use client";
// The personal coach. It joins two sources:
//  1. the B1 Tutor on the owner's computer (Claude Code project): the pathway (B1 → B2 → C1), the
//     error log, the Schreiben error groups, vocab.md and the session log — pushed to Supabase
//     (gf_coach, owner-only) by a background job on the Mac whenever a tutor file changes;
//  2. what this website sees: every answer per category and every mistake (lib/store.ts).
// From both it computes today's pathway task, the error groups to drill first, and a short
// list of things to do now. Everything recomputes after every lesson, game, check or drill.
import { useSyncExternalStore } from "react";
import { addDays, norm, slug } from "./core";
import { DECKS, DECK_BY_ID, PERSONAL_DECK, WORDS, WORD_BY_ID, type Deck, type Word } from "./data/words";
import { TOPIC_BY_ID } from "./data/grammar";
import type { State } from "./store";
import { DRILL_FOR, type FindingKind } from "./schreibcheck";

// ── Types ─────────────────────────────────────────────────────────────

export type PlanTask = { id: string; title: string; detail: string; minutes: number; mode: string };
export type PlanDay = { day: number; theme: string; tasks: PlanTask[] };
export type ErrLog = { date: string; where: string; type: string; wrong: string; right: string };
export type ErrGroup = { n: string; group: string; rule: string; seen: string };
export type VocabRow = { de: string; vi: string; ex: string; src: string; quiz: string };
export type Exam = { date: string; lesen: number | null; hoeren: number | null; schreiben: number | null; sprechen: number | null };

export type CoachDoc = {
  plan: { start: string; days: PlanDay[] };
  state: { done: Record<string, number>; rest: string[] };
  errors: { log: ErrLog[]; groups: ErrGroup[]; minor: string[] };
  vocab: VocabRow[];
  progress: { date: string; task: string; result: string; note: string }[];
  /** The tutor's note on the next session ("Buổi tiếp theo …" in progress.md). */
  next: string;
  exam: Exam | null;
  /** When the Mac last sent the tutor files. */
  pushedAt: string;
  /** Last change of the document (a push or a tick on the website). */
  updatedAt: string;
};

export const MY_DECK = PERSONAL_DECK;
export const PASS = 60;

// ── Validation ────────────────────────────────────────────────────────

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => !!x && typeof x === "object" && !Array.isArray(x);
const str = (x: unknown, max = 400) => (typeof x === "string" ? x.slice(0, max) : "");
const arr = (x: unknown, max = 2000) => (Array.isArray(x) ? x.slice(0, max) : []);
const isDay = (x: unknown): x is string => typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x);
const score = (x: unknown) => (typeof x === "number" && x >= 0 && x <= 100 ? Math.round(x) : null);

/** Markdown from the tutor files → plain text for display. */
export function plain(s: string): string {
  return s
    .replace(/\*\*|__|`/g, "")
    .replace(/(^|[^\w])\*([^*]+)\*/g, "$1$2")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeCoach(raw: unknown): CoachDoc | null {
  if (!isObj(raw)) return null;
  const plan = isObj(raw.plan) ? raw.plan : {};
  const start = isDay(plan.start) ? plan.start : null;
  if (!start) return null;
  const days: PlanDay[] = arr(plan.days, 400)
    .filter(isObj)
    .map((d) => ({
      day: typeof d.day === "number" ? Math.round(d.day) : 0,
      theme: str(d.theme, 120),
      tasks: arr(d.tasks, 10)
        .filter(isObj)
        .map((t) => ({ id: str(t.id, 40), title: str(t.title, 200), detail: str(t.detail, 300), minutes: typeof t.minutes === "number" ? t.minutes : 0, mode: str(t.mode, 20) }))
        .filter((t) => t.id),
    }))
    .filter((d) => d.day > 0)
    .sort((a, b) => a.day - b.day);
  const st = isObj(raw.state) ? raw.state : {};
  const done: Record<string, number> = {};
  if (isObj(st.done)) for (const [k, v] of Object.entries(st.done)) if (typeof v === "number") done[k.slice(0, 40)] = v;
  const rest = arr(st.rest, 400).filter(isDay);
  const er = isObj(raw.errors) ? raw.errors : {};
  const exam = isObj(raw.exam)
    ? { date: str(raw.exam.date, 20), lesen: score(raw.exam.lesen), hoeren: score(raw.exam.hoeren), schreiben: score(raw.exam.schreiben), sprechen: score(raw.exam.sprechen) }
    : null;
  return {
    plan: { start, days },
    state: { done, rest },
    errors: {
      log: arr(er.log, 1000)
        .filter(isObj)
        .map((r) => ({ date: str(r.date, 20), where: plain(str(r.where)), type: plain(str(r.type)), wrong: plain(str(r.wrong)), right: plain(str(r.right)) })),
      groups: arr(er.groups, 40)
        .filter(isObj)
        .map((g) => ({ n: str(g.n, 4), group: plain(str(g.group)), rule: plain(str(g.rule, 600)), seen: plain(str(g.seen, 600)) })),
      minor: arr(er.minor, 40).map((m) => plain(str(m, 600))).filter(Boolean),
    },
    vocab: arr(raw.vocab, 3000)
      .filter(isObj)
      .map((v) => ({ de: plain(str(v.de, 120)), vi: plain(str(v.vi, 200)), ex: plain(str(v.ex, 300)), src: plain(str(v.src, 60)), quiz: str(v.quiz, 20) }))
      .filter((v) => v.de && v.vi),
    progress: arr(raw.progress, 1000)
      .filter(isObj)
      .map((r) => ({ date: str(r.date, 20), task: plain(str(r.task)), result: plain(str(r.result)), note: plain(str(r.note, 600)) })),
    next: plain(str(raw.next, 600)),
    exam,
    pushedAt: str(raw.pushed_at ?? raw.pushedAt, 40),
    updatedAt: str(raw.updated_at ?? raw.updatedAt, 40),
  };
}

// ── The pathway (same rules as the B1 Pathway widget) ────────────────

export type Skill = "lesen" | "hoeren" | "schreiben" | "sprechen" | "review" | "mock" | "exam" | "rest" | "final" | "other";

/** What a pathway day trains, from its theme ("MT2 · Hören", "Bù & ôn", "Thi thử B1 · …"). */
export function skillOf(theme: string): Skill {
  const t = theme.toLowerCase();
  if (/ngày thi|exam day|prüfungstag/.test(t)) return "exam";
  if (/^chữa/.test(t)) return "review"; // going over a mock exam
  if (/thi thử|probeprüfung/.test(t)) return "mock";
  if (/tổng kết|summary|→ b2/.test(t)) return "final";
  if (/^nghỉ|· nghỉ|\brest\b/.test(t)) return "rest";
  if (/schreiben/.test(t)) return "schreiben";
  if (/hören|horen/.test(t)) return "hoeren";
  if (/sprechen/.test(t)) return "sprechen";
  if (/lesen/.test(t)) return "lesen";
  // "MT10 · Schreiben · MOCK FINAL" trains Schreiben; a bare "Mock" day is a mock exam.
  if (/\bmock\b/.test(t)) return "mock";
  if (/ôn|bù|review|wiederhol|sổ lỗi/.test(t)) return "review";
  return "other";
}

export const SKILL_LABEL: Record<Skill, string> = {
  lesen: "Lesen",
  hoeren: "Hören",
  schreiben: "Schreiben",
  sprechen: "Sprechen",
  review: "review",
  mock: "the mock exam",
  exam: "exam day",
  rest: "a light day",
  final: "your review",
  other: "your pathway",
};

export type PathLevel = "B1" | "B2" | "C1";

/** Which exam a pathway day works towards. */
export function levelOf(theme: string, prev: PathLevel = "B1"): PathLevel {
  if (/\bC1\b/.test(theme)) return "C1";
  if (/\bB2\b/.test(theme)) return "B2";
  if (/\bB1\b/.test(theme)) return "B1";
  return prev;
}

export type PathStatus = {
  started: boolean;
  isRest: boolean;
  finished: boolean;
  /** Study days completed or under way (rest days don't count). */
  dayNo: number;
  /** The day to focus on: today's, or the next one on a rest day. */
  focus: PlanDay | null;
  focusIsToday: boolean;
  debts: { day: number; task: PlanTask }[];
  doneCount: number;
  total: number;
};

/**
 * Study day N = start + (N−1) + rest days before it. A day that was neither studied nor marked
 * as rest still counts, and its unfinished tasks become debts.
 */
export function pathStatus(doc: CoachDoc, day: string): PathStatus {
  const { start, days } = doc.plan;
  const rest = new Set(doc.state.rest);
  const done = doc.state.done;
  const total = days.reduce((n, d) => n + d.tasks.length, 0);
  const doneCount = days.reduce((n, d) => n + d.tasks.filter((t) => done[t.id]).length, 0);
  if (day < start) {
    return { started: false, isRest: false, finished: false, dayNo: 0, focus: days[0] ?? null, focusIsToday: false, debts: [], doneCount, total };
  }
  let n = 0;
  for (let d = start; d <= day; d = addDays(d, 1)) if (!rest.has(d)) n += 1;
  const isRest = rest.has(day);
  const last = days.length ? days[days.length - 1].day : 0;
  const focusNo = isRest ? n + 1 : n;
  const focus = days.find((d) => d.day === Math.min(focusNo, last)) ?? null;
  const debtUntil = isRest ? n : n - 1;
  const debts = days
    .filter((d) => d.day <= debtUntil)
    .flatMap((d) => d.tasks.filter((t) => !done[t.id]).map((task) => ({ day: d.day, task })));
  return { started: true, isRest, finished: n > last && debts.length === 0, dayNo: n, focus, focusIsToday: !isRest && n <= last, debts, doneCount, total };
}

/**
 * The open debts plus the earlier tasks ticked in this view (`kept`), in plan order, so a task
 * stays where it was ticked and a wrong tap can be undone in place.
 */
export function keptDebts(doc: CoachDoc, debts: PathStatus["debts"], kept: string[]): PathStatus["debts"] {
  const open = new Set(debts.map((d) => d.task.id));
  const extra = new Set(kept.filter((id) => !open.has(id) && doc.state.done[id]));
  if (!extra.size) return debts;
  const out: PathStatus["debts"] = [];
  for (const d of doc.plan.days) for (const t of d.tasks) if (open.has(t.id) || extra.has(t.id)) out.push({ day: d.day, task: t });
  return out;
}

export type MapDay = {
  day: number;
  theme: string;
  level: PathLevel;
  skill: Skill;
  /** Calendar date (yyyy-mm-dd). Future dates assume no further rest days. */
  date: string;
  done: number;
  total: number;
  state: "done" | "debt" | "today" | "next" | "future";
};

/** Every pathway day with its date and state, for the map on /plan. */
export function pathMap(doc: CoachDoc, day: string): MapDay[] {
  const p = pathStatus(doc, day);
  const rest = new Set(doc.state.rest);
  const done = doc.state.done;
  let date = doc.plan.start;
  let level: PathLevel = "B1";
  let studyNo = 0;
  const dateOf = new Map<number, string>();
  const last = doc.plan.days.length ? doc.plan.days[doc.plan.days.length - 1].day : 0;
  for (let guard = 0; studyNo < last && guard < 2000; guard++, date = addDays(date, 1)) {
    if (rest.has(date)) continue;
    studyNo += 1;
    dateOf.set(studyNo, date);
  }
  return doc.plan.days.map((d) => {
    level = levelOf(d.theme, level);
    const n = d.tasks.filter((t) => done[t.id]).length;
    const total = d.tasks.length;
    const focus = p.focus?.day === d.day;
    const state: MapDay["state"] =
      total > 0 && n === total ? "done" : focus ? (p.focusIsToday ? "today" : "next") : p.started && d.day < (p.focus?.day ?? 0) ? "debt" : "future";
    return { day: d.day, theme: d.theme, level, skill: skillOf(d.theme), date: dateOf.get(d.day) ?? "", done: n, total, state };
  });
}

// ── Error profile ─────────────────────────────────────────────────────

/** Which Fehlertraining drill trains each of the six Schreiben error groups (by number). */
const GROUP_TOPIC: Record<string, string> = { "1": "sie-gross", "2": "konnektor-stellung", "3": "wenn-wann", "4": "genus-basis", "5": "reflexiv", "6": "nicht-nur" };

/** Which drill fits a line of the Lesen error log (its "type" column). */
export function topicForLog(type: string): string {
  const t = type.toLowerCase();
  if (/gần giống|false friend|ähnlich/.test(t)) return "falsche-freunde";
  if (/relativ/.test(t)) return "relativsaetze";
  if (/nicht … sondern|nicht ... sondern|sondern/.test(t)) return "nicht-nur";
  return "lesen-fallen";
}

function topicForMinor(text: string): string | null {
  const t = text.toLowerCase();
  if (/umlaut/.test(t)) return "umlaute";
  if (/obwohl/.test(t)) return "obwohl-aber";
  if (/tiếng anh|english/.test(t)) return "falsche-freunde";
  return null;
}

export type FocusTopic = { topic: string; title: string; reasons: string[]; answered: number; acc: number | null; weight: number };

function acc(s: string | undefined): number | null {
  if (!s || s.length < 5) return null;
  let ok = 0;
  for (const c of s) if (c === "1") ok += 1;
  return ok / s.length;
}

/** The drills that matter most for the owner, most important first. */
export function focusTopics(doc: CoachDoc | null, state: State): FocusTopic[] {
  const w = new Map<string, { weight: number; reasons: string[] }>();
  const add = (topic: string, weight: number, reason: string) => {
    if (!TOPIC_BY_ID[topic]) return;
    const cur = w.get(topic) ?? { weight: 0, reasons: [] };
    cur.weight += weight;
    if (!cur.reasons.includes(reason)) cur.reasons.push(reason);
    w.set(topic, cur);
  };
  if (doc) {
    // The error log lists the groups by how much they cost: 1 first.
    for (const g of doc.errors.groups) if (GROUP_TOPIC[g.n]) add(GROUP_TOPIC[g.n], 6 + (7 - Number(g.n)) * 0.5, `Schreiben error group ${g.n} in your error log`);
    for (const r of doc.errors.log) add(topicForLog(r.type), 1.5, `Lesen: ${r.type}`);
    for (const m of doc.errors.minor) {
      const t = topicForMinor(m);
      if (t) add(t, 2.5, "Repeated in your Schreiben texts");
    }
  }
  // What this website saw: grammar drills with many mistakes count, mastered ones fade.
  for (const [topic, g] of Object.entries(state.grammar)) {
    if (!TOPIC_BY_ID[topic] || g.total < 4) continue;
    const a = g.right / g.total;
    if (a < 0.75) add(topic, (0.75 - a) * 12, `Only ${Math.round(a * 100)}% right here`);
  }
  for (const m of state.mistakes.slice(-60)) if (m.k.startsWith("grammar:")) add(m.k.slice(8), 0.4, "Recent mistakes on the website");
  // Mistakes the Schreiben-Check found in texts written here.
  for (const [k, s] of Object.entries(state.perf)) {
    if (!k.startsWith("write:")) continue;
    const misses = (s.slice(-5).match(/0/g) ?? []).length;
    const topic = DRILL_FOR[k.slice(6) as FindingKind];
    if (misses && topic) add(topic, 2 + misses * 1.5, "Found in your Schreiben texts here");
  }
  return [...w.entries()]
    .map(([topic, v]) => {
      const p = state.perf[`grammar:${topic}`];
      const a = acc(p);
      const answered = state.grammar[topic]?.total ?? 0;
      let weight = v.weight;
      if (a !== null && a >= 0.9 && (p?.length ?? 0) >= 10) weight *= 0.3; // mastered lately
      if (!answered) weight += 1; // never practised here yet
      return { topic, title: TOPIC_BY_ID[topic].title, reasons: v.reasons.slice(0, 3), answered, acc: a, weight };
    })
    .sort((a, b) => b.weight - a.weight);
}

export type KindStat = { k: string; label: string; acc: number; n: number };

const KIND_LABEL: Record<string, string> = {
  article: "der / die / das",
  plural: "plurals",
  prep: "prepositions + case",
  case: "case after prepositions",
  gap: "word in context",
  type: "spelling (typing)",
  dictation: "dictation",
  build: "word order",
  listen: "listening",
  meaning: "meaning",
  recall: "recalling the German word",
};

/** Exercise types with the most mistakes lately (at least 6 answers, under 80 % right). */
export function weakKinds(state: State): KindStat[] {
  return Object.entries(state.perf)
    .filter(([k, s]) => KIND_LABEL[k] && s.length >= 6)
    .map(([k, s]) => ({ k, label: KIND_LABEL[k], acc: acc(s) ?? 1, n: s.length }))
    .filter((x) => x.acc < 0.8)
    .sort((a, b) => a.acc - b.acc);
}

// ── Personal words from vocab.md ──────────────────────────────────────

/** vocab.md writes cases as "(vor + Dat.)"; the games read "(vor + D)". */
function toDe(de: string): string {
  return de
    .replace(/\+\s*Dat\.?/g, "+ D")
    .replace(/\+\s*Akk\.?/g, "+ A")
    .replace(/\+\s*Gen\.?/g, "+ G")
    .trim();
}

export function personalWords(doc: CoachDoc | null): Word[] {
  if (!doc) return [];
  const byKey = new Map<string, Word>();
  for (const w of WORDS) if (w.deck !== MY_DECK) byKey.set(norm(w.de), w);
  const out: Word[] = [];
  const seen = new Set<string>();
  for (const v of doc.vocab) {
    const de = toDe(v.de);
    const key = norm(de);
    if (!de || seen.has(key)) continue;
    seen.add(key);
    // A word the app already has keeps its card, so it is learned only once.
    const existing = byKey.get(key);
    if (existing) {
      out.push(existing);
      continue;
    }
    const ex = /[.!?…]$/.test(v.ex) ? v.ex : v.ex ? v.ex + "." : de + ".";
    out.push({ id: `${MY_DECK}:${slug(de)}`, deck: MY_DECK, de, en: v.vi, ex, level: "B1" });
  }
  return out;
}

/** Add (or refresh) the "My words" deck in the word registries, first in line for lessons. */
export function registerPersonalDeck(doc: CoachDoc | null) {
  const words = personalWords(doc);
  const i = DECKS.findIndex((d) => d.id === MY_DECK);
  if (i >= 0) {
    for (const w of DECKS[i].words) if (w.deck === MY_DECK) delete WORD_BY_ID[w.id];
    DECKS.splice(i, 1);
    for (let j = WORDS.length - 1; j >= 0; j--) if (WORDS[j].deck === MY_DECK) WORDS.splice(j, 1);
    delete DECK_BY_ID[MY_DECK];
  }
  if (!words.length) return;
  const deck: Deck = {
    id: MY_DECK,
    title: "My words (B1 Tutor)",
    de: "Meine Wörter",
    blurb: "Every word you didn't know in your B1 Tutor sessions (vocab.md), with your own meanings and the sentence it came from.",
    typing: true,
    group: "core",
    words,
  };
  DECKS.unshift(deck);
  DECK_BY_ID[MY_DECK] = deck;
  for (const w of words) {
    if (w.deck !== MY_DECK) continue;
    WORDS.push(w);
    WORD_BY_ID[w.id] = w;
  }
}

// ── What to do now ────────────────────────────────────────────────────

export type Rec = { key: string; title: string; why: string; href: string; minutes: number; kind: "grammar" | "words" | "play" | "write" | "check"; playSource?: string };

const KIND_GAME: Record<string, { href: string; title: string }> = {
  article: { href: "/play/artikel", title: "Der · die · das sprint" },
  plural: { href: "/play/plural", title: "Plural drill" },
  prep: { href: "/play/praep", title: "Prepositions & cases" },
  case: { href: "/play/praep", title: "Prepositions & cases" },
  build: { href: "/play/satzbau", title: "Sentence builder" },
  listen: { href: "/play/hoeren", title: "Listening quiz" },
  dictation: { href: "/play/diktat", title: "Dictation" },
  type: { href: "/play/diktat", title: "Dictation (spelling)" },
  gap: { href: "/play/luecke", title: "Fill the gap" },
};

export function examGaps(doc: CoachDoc | null): { skill: "lesen" | "hoeren" | "schreiben" | "sprechen"; score: number; gap: number }[] {
  if (!doc?.exam) return [];
  return (["schreiben", "lesen", "hoeren", "sprechen"] as const)
    .map((k) => ({ skill: k, score: doc.exam![k] ?? -1 }))
    .filter((x) => x.score >= 0)
    .map((x) => ({ ...x, gap: Math.max(0, PASS - x.score) }))
    .sort((a, b) => b.gap - a.gap);
}

/**
 * Three or four things for today, in order. The pathway day sets the theme, the biggest exam
 * gap always gets a slot (Schreiben, while it is under 60), and the website's own error
 * statistics add the exercise type that fails most.
 */
export function recommendations(doc: CoachDoc | null, state: State, day: string): Rec[] {
  const recs: Rec[] = [];
  const push = (r: Rec) => {
    if (!recs.some((x) => x.key === r.key || x.href === r.href)) recs.push(r);
  };
  const focus = focusTopics(doc, state);
  const topicRec = (t: FocusTopic, why?: string): Rec => ({
    key: `topic:${t.topic}`,
    title: t.title,
    why: why ?? t.reasons[0] ?? "One of your error groups",
    href: `/grammar/${t.topic}`,
    minutes: 5,
    kind: "grammar",
  });
  const myWords = DECK_BY_ID[MY_DECK]?.words.length ?? 0;
  const myLearned = myWords ? DECK_BY_ID[MY_DECK].words.filter((w) => state.cards[w.id]).length : 0;
  const status = doc ? pathStatus(doc, day) : null;
  const skill = status?.focus ? skillOf(status.focus.theme) : null;

  const schreibenTopics = focus.filter((t) => ["sie-gross", "konnektor-stellung", "wenn-wann", "genus-basis", "reflexiv", "nicht-nur", "obwohl-aber", "umlaute"].includes(t.topic));
  const lesenTopics = focus.filter((t) => ["lesen-fallen", "falsche-freunde", "relativsaetze"].includes(t.topic));

  // 1 · Support for today's pathway task.
  if (skill === "schreiben") {
    push({ key: "write", title: "Schreiben trainer: frame + check", why: `Today's pathway task is ${status!.focus!.theme}. Warm up with the frame, then write and let the check catch your error groups.`, href: "/schreiben", minutes: 15, kind: "write" });
    if (schreibenTopics[0]) push(topicRec(schreibenTopics[0]));
  } else if (skill === "lesen") {
    if (lesenTopics[0]) push(topicRec(lesenTopics[0], `Today: ${status!.focus!.theme}. ${lesenTopics[0].reasons[0] ?? ""}`.trim()));
    if (myWords && myLearned < myWords)
      push({ key: "mywords", title: "Your words from vocab.md", why: `${myWords - myLearned} of your ${myWords} book words are still new — learn a few before reading.`, href: `/words/learn?deck=${MY_DECK}`, minutes: 6, kind: "words" });
  } else if (skill === "hoeren") {
    push({ key: "hoeren", title: "Listening quiz", why: `Today: ${status!.focus!.theme}. Train your ear with your own words first.`, href: "/play/hoeren", minutes: 4, kind: "play", playSource: myWords ? MY_DECK : undefined });
    push({ key: "diktat", title: "Dictation", why: "Hearing and spelling the same words makes them stick.", href: "/play/diktat", minutes: 4, kind: "play", playSource: myWords ? MY_DECK : undefined });
  } else if (skill === "sprechen") {
    const lv = levelOf(status!.focus!.theme);
    push({ key: "sprechen", title: `Sprechen practice (${lv})`, why: `Today: ${status!.focus!.theme}. Speak the exam parts out loud with the timer, then compare with the model answer.`, href: `/tests/goethe-${lv.toLowerCase()}-1/sprechen`, minutes: 15, kind: "write" });
    if (myWords) push({ key: "mywords-review", title: "Vocab quiz: your words", why: "Your Sprechen day ends with the vocab quiz in the B1 Tutor — warm up with the same words here.", href: `/words/learn?deck=${MY_DECK}`, minutes: 8, kind: "words" });
  } else if (skill === "mock" || skill === "exam") {
    push({ key: "check", title: "Daily check", why: skill === "exam" ? "Exam day: a calm 6-minute warm-up on your weakest words and grammar, nothing new." : "Mock exam day: a short warm-up, then the full test in the B1 Tutor.", href: "/check", minutes: 6, kind: "check" });
    if (schreibenTopics[0]) push(topicRec(schreibenTopics[0], `Last look before you write: ${schreibenTopics[0].reasons[0] ?? ""}`.trim()));
  } else if (skill === "review" || skill === "final" || skill === "rest") {
    if (myWords) push({ key: "mywords-review", title: "Vocab quiz: your words", why: skill === "rest" ? "A light day — a few of your own words keeps them fresh." : "Review day in your pathway — the same quiz the B1 Tutor runs, checked automatically.", href: `/words/learn?deck=${MY_DECK}`, minutes: 8, kind: "words" });
    if (skill !== "rest") push({ key: "check", title: "Daily check", why: "15 questions on your weakest words and grammar.", href: "/check", minutes: 6, kind: "check" });
  }

  // 2 · The biggest exam gap always gets a slot (Schreiben until it reaches 60).
  const gaps = examGaps(doc);
  const top = gaps[0];
  if (top?.skill === "schreiben" && top.gap > 0) {
    const t = schreibenTopics.find((x) => !recs.some((r) => r.key === `topic:${x.topic}`));
    if (t) push(topicRec(t, `Schreiben: ${top.score}/100 in the exam, ${top.gap} points short of ${PASS}. ${t.reasons[0] ?? ""}`.trim()));
    else push({ key: "write", title: "Schreiben trainer", why: `Schreiben: ${top.score}/100, ${top.gap} points short of ${PASS}.`, href: "/schreiben", minutes: 15, kind: "write" });
  } else if (!doc && schreibenTopics[0]) {
    push(topicRec(schreibenTopics[0]));
  }

  // 3 · The exercise type that fails most on this website.
  const wk = weakKinds(state)[0];
  if (wk && KIND_GAME[wk.k]) {
    const g = KIND_GAME[wk.k];
    push({ key: `kind:${wk.k}`, title: g.title, why: `${Math.round(wk.acc * 100)}% right on ${wk.label} in your last ${wk.n} answers.`, href: g.href, minutes: 3, kind: "play" });
  }

  // 4 · Fill up: a lesson, then the next error drill.
  if (recs.length < 3) push({ key: "lesson", title: "Words lesson", why: "Reviews first, then a few new words — checked for you.", href: "/words/learn", minutes: 6, kind: "words" });
  if (recs.length < 3 && focus[0]) push(topicRec(focus[0]));
  return recs.slice(0, 4);
}

/** The exercise kinds a lesson should prefer for this learner (their weakest). */
export function preferredKinds(state: State): string[] {
  return weakKinds(state)
    .slice(0, 2)
    .map((k) => k.k);
}

// ── Loading (Supabase, cached for offline use) ───────────────────────

const CACHE = "gf2:coach";

/** What the website knows about the Mac side of the sync. */
export type Live = { agentSeen: string | null; pending: number; checkedAt: number };

/** "just now", "4 min ago", "3 h ago", "2 days ago". */
export function timeAgo(then: number, now: number): string {
  const s = Math.max(0, Math.round((now - then) / 1000));
  if (s < 45) return "just now";
  const m = Math.max(1, Math.round(s / 60));
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 36) return `${h} h ago`;
  return `${Math.round(h / 24)} days ago`;
}

/** The Mac's job runs at least every 30 min (Low Power Mode); longer means asleep or offline. */
export const MAC_ASLEEP_AFTER = 35 * 60_000;

export type SyncInfo = { mac: string | null; asleep: boolean; files: string | null; waiting: string | null };

/** The words of the sync line on /plan. */
export function syncInfo(doc: CoachDoc, live: Live | null, now: number): SyncInfo {
  const seen = live?.agentSeen ? Date.parse(live.agentSeen) : NaN;
  const pushed = doc.pushedAt ? Date.parse(doc.pushedAt) : NaN;
  const asleep = Number.isFinite(seen) && now - seen > MAC_ASLEEP_AFTER;
  const n = live?.pending ?? 0;
  return {
    mac: !Number.isFinite(seen) ? null : asleep ? `Mac last checked in ${timeAgo(seen, now)} — asleep or offline` : `Mac checked in ${timeAgo(seen, now)}`,
    asleep,
    files: Number.isFinite(pushed) ? `tutor files sent ${timeAgo(pushed, now)}` : null,
    waiting: n
      ? `${n} tick${n === 1 ? "" : "s"} waiting for the Mac` + (asleep ? " (it picks them up when it wakes)" : " (it picks them up within 2 min on the charger, 10 on battery)")
      : null,
  };
}

type Snapshot = {
  doc: CoachDoc | null;
  status: "none" | "loading" | "ready" | "error";
  version: number;
  live: Live | null;
  /** Task ids whose tick is being saved. */
  saving: string[];
  tickError: string | null;
  /** The task the error belongs to, so only the list showing it says so. */
  tickErrorFor: string | null;
};
let snap: Snapshot = { doc: null, status: "none", version: 0, live: null, saving: [], tickError: null, tickErrorFor: null };
const listeners = new Set<() => void>();
const SERVER: Snapshot = { doc: null, status: "none", version: 0, live: null, saving: [], tickError: null, tickErrorFor: null };

function set(next: Partial<Snapshot>) {
  snap = { ...snap, ...next, version: snap.version + 1 };
  for (const l of listeners) l();
}

function cache(doc: CoachDoc | null) {
  try {
    if (doc) localStorage.setItem(CACHE, JSON.stringify(doc));
    else localStorage.removeItem(CACHE);
  } catch {
    /* storage full */
  }
}

/** Show the last copy straight away (works offline), then refresh from the account. */
export async function loadCoach(): Promise<void> {
  if (typeof window === "undefined") return;
  if (!snap.doc) {
    try {
      const cached = normalizeCoach(JSON.parse(localStorage.getItem(CACHE) ?? "null"));
      if (cached) {
        registerPersonalDeck(cached);
        set({ doc: cached, status: "loading" });
      }
    } catch {
      /* no cache */
    }
  }
  if (!snap.doc) set({ status: "loading" });
  try {
    const { supabase } = await import("./supabase");
    const { data, error } = await supabase().from("gf_coach").select("data, updated_at").maybeSingle();
    if (error) throw error;
    const doc = data ? normalizeCoach({ ...(data.data as object), updated_at: data.updated_at }) : null;
    registerPersonalDeck(doc);
    cache(doc);
    set({ doc, status: doc ? "ready" : "none" });
  } catch {
    set({ status: snap.doc ? "ready" : "error" });
  }
}

let checking = false;

/**
 * A few bytes from the server (gf_coach_status): when the Mac last checked in, ticks it has not
 * picked up yet, and whether the document changed. The whole document is fetched only then.
 */
export async function checkCoach(): Promise<void> {
  if (typeof window === "undefined" || !snap.doc || checking) return;
  checking = true;
  try {
    const { supabase } = await import("./supabase");
    const { data, error } = await supabase().rpc("gf_coach_status");
    if (error) throw error;
    const st = (data ?? {}) as { updated_at?: string; agent_seen?: string | null; pending?: number };
    set({ live: { agentSeen: st.agent_seen ?? null, pending: Number(st.pending) || 0, checkedAt: Date.now() } });
    if (st.updated_at && snap.doc && Date.parse(st.updated_at) !== Date.parse(snap.doc.updatedAt)) await loadCoach();
  } catch {
    /* offline or signed out: the next check tries again */
  } finally {
    checking = false;
  }
}

export const LIVE_EVERY = 60_000;
let liveOn = false;

/**
 * Keep the plan in step with the Mac while the page is visible: a tiny status call every minute
 * and when the tab comes back. Nothing runs while the tab is hidden (no battery, no server load).
 */
export function startCoachLive() {
  if (liveOn || typeof window === "undefined") return;
  liveOn = true;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const stop = () => {
    if (timer) clearTimeout(timer);
    timer = null;
  };
  const schedule = () => {
    stop();
    if (document.visibilityState === "visible") timer = setTimeout(tick, LIVE_EVERY);
  };
  const tick = async () => {
    await checkCoach();
    schedule();
  };
  const wake = () => {
    if (document.visibilityState !== "visible") return stop();
    if (Date.now() - (snap.live?.checkedAt ?? 0) > 15_000) void tick();
    else if (!timer) schedule();
  };
  document.addEventListener("visibilitychange", wake);
  window.addEventListener("focus", wake);
  window.addEventListener("online", wake);
  void tick();
}

/** Tick (or untick) a pathway task here; the Mac writes it into state.json for the widget. */
export async function tickTask(id: string, done: boolean): Promise<boolean> {
  const doc = snap.doc;
  if (!doc || snap.saving.includes(id)) return false;
  const before = doc.state.done;
  const optimistic = { ...before };
  if (done) optimistic[id] = Date.now() / 1000;
  else delete optimistic[id];
  set({ doc: { ...doc, state: { ...doc.state, done: optimistic } }, saving: [...snap.saving, id], tickError: null, tickErrorFor: null });
  try {
    const { supabase } = await import("./supabase");
    const { data, error } = await supabase().rpc("gf_coach_tick", { p_task: id, p_done: done });
    if (error) throw error;
    const res = (data ?? {}) as { done?: Record<string, unknown>; updated_at?: string; already?: boolean };
    const cur = snap.doc;
    if (cur) {
      const fresh = normalizeCoach({ ...cur, state: { ...cur.state, done: res.done ?? cur.state.done }, updated_at: res.updated_at ?? cur.updatedAt });
      if (fresh) {
        cache(fresh);
        set({ doc: fresh, live: snap.live && !res.already ? { ...snap.live, pending: snap.live.pending + 1 } : snap.live });
      }
    }
    return true;
  } catch (e) {
    const cur = snap.doc;
    const back = cur ? { ...cur.state.done } : {};
    if (id in before) back[id] = before[id];
    else delete back[id];
    const msg = e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e);
    set({
      doc: cur ? { ...cur, state: { ...cur.state, done: back } } : cur,
      tickError: /fetch|network|offline/i.test(msg) ? "You seem to be offline — the tick was not saved." : "Could not save the tick. Try again in a moment.",
      tickErrorFor: id,
    });
    return false;
  } finally {
    set({ saving: snap.saving.filter((x) => x !== id) });
  }
}

/** Forget the coach data on this device (signing out). */
export function clearCoach() {
  cache(null);
  registerPersonalDeck(null);
  set({ doc: null, status: "none", live: null, saving: [], tickError: null, tickErrorFor: null });
}

// Development only: show a cached pack without signing in (used to test the plan pages).
if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
  (window as unknown as { __gfCoachFromCache?: () => boolean }).__gfCoachFromCache = () => {
    const cached = normalizeCoach(JSON.parse(localStorage.getItem(CACHE) ?? "null"));
    registerPersonalDeck(cached);
    set({ doc: cached, status: cached ? "ready" : "none" });
    return !!cached;
  };
}

export function useCoach(): Snapshot {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => snap,
    () => SERVER,
  );
}
