"use client";
// All progress lives in one localStorage entry, so the app works instantly and offline.
// When you sign in, lib/sync.ts mirrors this document to your account (Supabase).
import { useSyncExternalStore } from "react";
import type { Level } from "./core";
import { addDays, LEVELS, today } from "./core";
import type { Card, Grade } from "./srs";
import { clampRetention, DEFAULT_RETENTION, schedule } from "./srs";

const KEY = "gf2";

export type Settings = {
  level: Level;
  examDate: string; // YYYY-MM-DD or ""
  newPerDay: number;
  rate: number; // speech rate for listening
  voice: string; // preferred voice name, "" = auto
  sound: boolean; // short sound effects in lessons and games
  dailyXp: number; // daily XP goal
  playSource: string; // word pool for games: "mine", a level or a deck id
  retention: number; // FSRS target: chance of still knowing a word when it comes back
};

export type Attempt = {
  score: number;
  max: number;
  at: string; // day
  answers?: Record<string, string>;
  text?: string; // writing / notes
  seconds?: number;
};

export type Day = { reviews: number; learned: number; grammar: number; test: number; xp?: number };

export type CheckResult = { score: number; max: number; best: number; tries: number };

export type GrammarStat = { right: number; total: number; wrong: string[]; at: string };

/** One wrong answer: day, category (exercise kind or "grammar:<topic>"), word/item id, what was given, what was right. */
export type Mistake = { d: string; k: string; w: string; g: string; a: string };

export type State = {
  v: 3;
  settings: Settings;
  cards: Record<string, Card>;
  grammar: Record<string, GrammarStat>;
  attempts: Record<string, Attempt>; // key: testId/moduleId
  days: Record<string, Day>;
  checks: Record<string, CheckResult>; // key: day
  best: Record<string, number>; // game high scores
  onboarded: boolean;
  /** Last answers in lessons and games, "1" right / "0" wrong, newest last. Drives difficulty. */
  recent: string;
  /** Last answers per category ("article", "plural", "grammar:wenn-wann", …), "1"/"0", newest last. */
  perf: Record<string, string>;
  /** The latest wrong answers, oldest first (the B1 Tutor reads these too). */
  mistakes: Mistake[];
  /** When settings were last changed (ms). The newer settings win when devices merge. */
  settingsAt: number;
  /** Set on reset or restore (ms). A newer epoch replaces older data instead of merging with it. */
  epoch: number;
};

export const DEFAULT_SETTINGS: Settings = {
  level: "B1",
  examDate: "",
  newPerDay: 10,
  rate: 0.92,
  voice: "",
  sound: true,
  dailyXp: 50,
  playSource: "",
  retention: DEFAULT_RETENTION,
};

export const DEFAULT_STATE: State = {
  v: 3,
  settings: DEFAULT_SETTINGS,
  cards: {},
  grammar: {},
  attempts: {},
  days: {},
  checks: {},
  best: {},
  onboarded: false,
  recent: "",
  perf: {},
  mistakes: [],
  settingsAt: 0,
  epoch: 0,
};

// ── Validation ───────────────────────────────────────────────────────────
// Anything read from storage, a file or the server goes through normalize(), so a
// damaged or hand-edited document can never crash the app.

const MAX_KEYS = 20000;
const RECENT_LEN = 40;
const PERF_LEN = 30;
const MISTAKES_LEN = 150;

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => !!x && typeof x === "object" && !Array.isArray(x);
const isDay = (x: unknown): x is string => typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x);
function num(x: unknown, fallback: number, lo = -Infinity, hi = Infinity): number {
  return typeof x === "number" && Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : fallback;
}
const int = (x: unknown, fallback: number, lo = 0, hi = 1e9) => Math.round(num(x, fallback, lo, hi));
const str = (x: unknown, fallback: string, max = 200) => (typeof x === "string" ? x.slice(0, max) : fallback);

function entries(x: unknown): [string, unknown][] {
  return isObj(x) ? Object.entries(x).slice(0, MAX_KEYS) : [];
}

function mapValues<T>(x: unknown, fn: (v: unknown, k: string) => T | null): Record<string, T> {
  const out: Record<string, T> = {};
  for (const [k, v] of entries(x)) {
    if (k.length > 120) continue;
    const t = fn(v, k);
    if (t !== null) out[k] = t;
  }
  return out;
}

export function normCard(x: unknown): Card | null {
  if (!isObj(x) || !isDay(x.due) || !isDay(x.last)) return null;
  const c: Card = {
    due: x.due,
    ivl: int(x.ivl, 1, 0, 3650),
    reps: int(x.reps, 0),
    lapses: int(x.lapses, 0),
    last: x.last,
  };
  if (typeof x.s === "number" && Number.isFinite(x.s) && x.s > 0) c.s = Math.min(x.s, 36500);
  if (typeof x.d === "number" && Number.isFinite(x.d)) c.d = num(x.d, 5, 1, 10);
  if (typeof x.st === "number") c.st = int(x.st, 2, 0, 3);
  if (typeof x.ease === "number" && Number.isFinite(x.ease)) c.ease = num(x.ease, 2.5, 1.3, 5);
  return c;
}

function normSettings(x: unknown): Settings {
  const s = isObj(x) ? x : {};
  const d = DEFAULT_SETTINGS;
  return {
    level: LEVELS.includes(s.level as Level) ? (s.level as Level) : d.level,
    examDate: isDay(s.examDate) ? s.examDate : "",
    newPerDay: int(s.newPerDay, d.newPerDay, 0, 50),
    rate: num(s.rate, d.rate, 0.5, 1.5),
    voice: str(s.voice, ""),
    sound: typeof s.sound === "boolean" ? s.sound : d.sound,
    dailyXp: int(s.dailyXp, d.dailyXp, 10, 1000),
    playSource: str(s.playSource, "", 60),
    retention: clampRetention(typeof s.retention === "number" ? s.retention : d.retention),
  };
}

function normAttempt(x: unknown): Attempt | null {
  if (!isObj(x) || !isDay(x.at)) return null;
  const a: Attempt = { score: num(x.score, 0, 0, 1e6), max: num(x.max, 0, 0, 1e6), at: x.at };
  if (isObj(x.answers)) a.answers = mapValues(x.answers, (v) => (typeof v === "string" ? v.slice(0, 2000) : null));
  if (typeof x.text === "string") a.text = x.text.slice(0, 20000);
  if (typeof x.seconds === "number") a.seconds = int(x.seconds, 0, 0, 1e6);
  return a;
}

function normMistake(x: unknown): Mistake | null {
  if (!isObj(x) || !isDay(x.d) || typeof x.k !== "string") return null;
  return { d: x.d, k: x.k.slice(0, 60), w: str(x.w, "", 120), g: str(x.g, "", 200), a: str(x.a, "", 200) };
}

/** Turn anything (old versions, damaged data, server copies) into a valid State. */
export function normalize(raw: unknown): State {
  const p = isObj(raw) ? raw : {};
  return {
    v: 3,
    settings: normSettings(p.settings),
    cards: mapValues(p.cards, normCard),
    grammar: mapValues(p.grammar, (g) =>
      isObj(g)
        ? {
            right: int(g.right, 0),
            total: int(g.total, 0),
            wrong: Array.isArray(g.wrong) ? g.wrong.filter((w): w is string => typeof w === "string").slice(0, 500) : [],
            at: isDay(g.at) ? g.at : "",
          }
        : null,
    ),
    attempts: mapValues(p.attempts, normAttempt),
    days: mapValues(p.days, (d, k) =>
      isDay(k) && isObj(d)
        ? { reviews: int(d.reviews, 0), learned: int(d.learned, 0), grammar: int(d.grammar, 0), test: int(d.test, 0), xp: int(d.xp, 0) }
        : null,
    ),
    checks: mapValues(p.checks, (c, k) =>
      isDay(k) && isObj(c) ? { score: int(c.score, 0), max: int(c.max, 0), best: int(c.best, 0), tries: int(c.tries, 0) } : null,
    ),
    best: mapValues(p.best, (b) => (typeof b === "number" && Number.isFinite(b) ? Math.max(0, Math.round(b)) : null)),
    onboarded: p.onboarded === true,
    recent: typeof p.recent === "string" ? p.recent.replace(/[^01]/g, "").slice(-RECENT_LEN) : "",
    perf: mapValues(p.perf, (v) => (typeof v === "string" ? v.replace(/[^01]/g, "").slice(-PERF_LEN) : null)),
    mistakes: Array.isArray(p.mistakes) ? p.mistakes.map(normMistake).filter((m): m is Mistake => m !== null).slice(-MISTAKES_LEN) : [],
    settingsAt: int(p.settingsAt, 0, 0, 1e14),
    epoch: int(p.epoch, 0, 0, 1e14),
  };
}

// ── Store ────────────────────────────────────────────────────────────────

let state: State = DEFAULT_STATE;
let loaded = false;
let revision = 0;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  let raw: string | null = null;
  try {
    // The first version of the app wrote germanforge_* keys; they are not used any more.
    for (const k of Object.keys(localStorage)) {
      if (k.startsWith("germanforge_")) localStorage.removeItem(k);
    }
    raw = localStorage.getItem(KEY);
    if (raw) state = normalize(JSON.parse(raw));
  } catch {
    // Keep the unreadable copy instead of silently losing it, then start clean.
    try {
      if (raw) localStorage.setItem(`${KEY}:corrupt-${Date.now()}`, raw);
    } catch {
      /* storage blocked */
    }
    state = DEFAULT_STATE;
  }
}

let saving = false;

/** One answer changes the document several times (card, XP, statistics): write it once. */
function persist() {
  if (saving) return;
  saving = true;
  queueMicrotask(write);
}

function write() {
  saving = false;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: keep working in memory */
  }
}

function emit() {
  for (const l of listeners) l();
}

export function getState(): State {
  load();
  return state;
}

/** Increases on every local change; the sync engine uses it to know what is unsaved. */
export function getRevision(): number {
  return revision;
}

export function setState(fn: (s: State) => State) {
  load();
  const next = fn(state);
  if (next === state) return;
  state = next;
  revision += 1;
  persist();
  emit();
}

/** Replace the whole document (sync, restore, sign-out). Counts as a local change. */
export function replaceState(next: State) {
  setState(() => normalize(next));
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      // Another tab changed the data.
      loaded = false;
      load();
      revision += 1;
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

/** Listen to every change (used by the sync engine). Returns an unsubscribe function. */
export function onStateChange(l: () => void): () => void {
  return subscribe(l);
}

/** Read the store. Returns the defaults during SSR and hydration, then the saved state. */
export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => select(getState()),
    () => select(DEFAULT_STATE),
  );
}

const noop = () => () => {};
/** True once the component runs in the browser after hydration. */
export function useHydrated(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}

// ── Mutations ────────────────────────────────────────────────────────────

function bump(s: State, field: keyof Day, n = 1): State {
  const d = today();
  const cur = s.days[d] ?? { reviews: 0, learned: 0, grammar: 0, test: 0, xp: 0 };
  return { ...s, days: { ...s.days, [d]: { ...cur, [field]: (cur[field] ?? 0) + n } } };
}

export function updateSettings(patch: Partial<Settings>) {
  setState((s) => ({ ...s, settings: normSettings({ ...s.settings, ...patch }), onboarded: true, settingsAt: Date.now() }));
}

/** Self-graded review (classic cards): the learner's own grade goes straight to FSRS. */
export function gradeCard(id: string, grade: Grade) {
  setState((s) => {
    const prev = s.cards[id];
    const next = schedule(prev, grade, today(), s.settings.retention);
    const withCard = { ...s, cards: { ...s.cards, [id]: next } };
    return bump(withCard, prev ? "reviews" : "learned");
  });
}

function capInterval(c: Card, day: string, max: number): Card {
  return c.ivl > max ? { ...c, ivl: max, due: addDays(day, max) } : c;
}

/**
 * Grade a word after a lesson, where answers are checked automatically.
 * - New word: clean → good, with mistakes → again. Its first review is at most two days away,
 *   because one lesson is only a first encounter.
 * - Review: clean → good, only a small typo → hard, any real mistake → again. The word was
 *   relearned in the lesson, so it comes back tomorrow (successive relearning).
 */
export function gradeLesson(id: string, mistakes: number, typo = false) {
  setState((s) => {
    const prev = s.cards[id];
    const day = today();
    const grade: Grade = mistakes ? 0 : typo ? 1 : 2;
    let next = schedule(prev, grade, day, s.settings.retention);
    if (!prev) next = capInterval(next, day, mistakes ? 1 : 2);
    else if (mistakes) next = capInterval(next, day, 1);
    const withCard = { ...s, cards: { ...s.cards, [id]: next } };
    return bump(withCard, prev ? "reviews" : "learned");
  });
}

/** A word missed in the daily check comes back in the next lesson. */
export function markDue(id: string) {
  setState((s) => {
    const c = s.cards[id];
    if (!c) return s;
    return { ...s, cards: { ...s.cards, [id]: { ...c, due: today() } } };
  });
}

export type AnswerInfo = { k: string; w?: string; g?: string; a?: string };

/**
 * Remember an answer. The last 40 set the difficulty; per-category results and the list of
 * mistakes feed the personal plan (lib/coach.ts) and the B1 Tutor.
 */
export function recordAnswer(ok: boolean, info?: AnswerInfo) {
  setState((s) => {
    const next: State = { ...s, recent: (s.recent + (ok ? "1" : "0")).slice(-RECENT_LEN) };
    if (!info) return next;
    next.perf = { ...s.perf, [info.k]: ((s.perf[info.k] ?? "") + (ok ? "1" : "0")).slice(-PERF_LEN) };
    if (!ok) {
      const m: Mistake = { d: today(), k: info.k.slice(0, 60), w: (info.w ?? "").slice(0, 120), g: (info.g ?? "").slice(0, 200), a: (info.a ?? "").slice(0, 200) };
      next.mistakes = [...s.mistakes, m].slice(-MISTAKES_LEN);
    }
    return next;
  });
}

export function addXp(n: number) {
  if (n > 0) setState((s) => bump(s, "xp", n));
}

export function saveBest(game: string, score: number) {
  setState((s) => (score > (s.best[game] ?? 0) ? { ...s, best: { ...s.best, [game]: score } } : s));
}

export function saveCheck(score: number, max: number) {
  setState((s) => {
    const d = today();
    const prev = s.checks[d];
    const next: CheckResult = prev
      ? { ...prev, best: Math.max(prev.best, score), tries: prev.tries + 1 }
      : { score, max, best: score, tries: 1 };
    return { ...s, checks: { ...s.checks, [d]: next } };
  });
}

export function recordGrammar(topic: string, itemId: string, ok: boolean) {
  setState((s) => {
    const g = s.grammar[topic] ?? { right: 0, total: 0, wrong: [], at: "" };
    const wrong = ok ? g.wrong.filter((w) => w !== itemId) : Array.from(new Set([...g.wrong, itemId]));
    const next = { right: g.right + (ok ? 1 : 0), total: g.total + 1, wrong, at: today() };
    return bump({ ...s, grammar: { ...s.grammar, [topic]: next } }, "grammar");
  });
}

export function saveAttempt(key: string, a: Omit<Attempt, "at">, items: number) {
  setState((s) => bump({ ...s, attempts: { ...s.attempts, [key]: { ...a, at: today() } } }, "test", items));
}

/** Start over. The new epoch makes the reset win over older copies on other devices. */
export function resetAll() {
  setState(() => ({ ...DEFAULT_STATE, epoch: Date.now() }));
}

export function exportJSON(): string {
  return JSON.stringify(getState(), null, 2);
}

/** Load a backup file. It replaces the current progress everywhere (new epoch). */
export function importJSON(raw: string): boolean {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!isObj(parsed) || (parsed.v !== 2 && parsed.v !== 3) || !isObj(parsed.cards)) return false;
    setState(() => ({ ...normalize(parsed), epoch: Date.now() }));
    return true;
  } catch {
    return false;
  }
}

// ── Merging two copies (devices) ─────────────────────────────────────────

function newerCard(a: Card, b: Card): Card {
  if (a.last !== b.last) return a.last > b.last ? a : b;
  if (a.reps + a.lapses !== b.reps + b.lapses) return a.reps + a.lapses > b.reps + b.lapses ? a : b;
  return a.due >= b.due ? a : b;
}

function mergeRecords<T>(a: Record<string, T>, b: Record<string, T>, pick: (x: T, y: T) => T): Record<string, T> {
  const out: Record<string, T> = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = k in out ? pick(out[k], v) : v;
  return out;
}

/**
 * Combine progress from two devices without losing anything:
 * each word keeps its most recent review, counters keep the higher value,
 * and the newer settings win. A reset or restore (newer epoch) replaces the older copy.
 */
export function merge(a: State, b: State): State {
  if (a.epoch !== b.epoch) return a.epoch > b.epoch ? a : b;
  return {
    v: 3,
    settings: a.settingsAt >= b.settingsAt ? a.settings : b.settings,
    settingsAt: Math.max(a.settingsAt, b.settingsAt),
    epoch: a.epoch,
    cards: mergeRecords(a.cards, b.cards, newerCard),
    grammar: mergeRecords(a.grammar, b.grammar, (x, y) => (x.total >= y.total ? x : y)),
    attempts: mergeRecords(a.attempts, b.attempts, (x, y) => (x.at !== y.at ? (x.at > y.at ? x : y) : x.score >= y.score ? x : y)),
    days: mergeRecords(a.days, b.days, (x, y) => ({
      reviews: Math.max(x.reviews, y.reviews),
      learned: Math.max(x.learned, y.learned),
      grammar: Math.max(x.grammar, y.grammar),
      test: Math.max(x.test, y.test),
      xp: Math.max(x.xp ?? 0, y.xp ?? 0),
    })),
    checks: mergeRecords(a.checks, b.checks, (x, y) => {
      const base = x.tries >= y.tries ? x : y;
      return { ...base, best: Math.max(x.best, y.best) };
    }),
    best: mergeRecords(a.best, b.best, Math.max),
    onboarded: a.onboarded || b.onboarded,
    recent: a.recent.length >= b.recent.length ? a.recent : b.recent,
    perf: mergeRecords(a.perf, b.perf, (x, y) => (x.length >= y.length ? x : y)),
    mistakes: mergeMistakes(a.mistakes, b.mistakes),
  };
}

function mergeMistakes(a: Mistake[], b: Mistake[]): Mistake[] {
  const seen = new Set<string>();
  const out: Mistake[] = [];
  for (const m of [...a, ...b]) {
    const k = `${m.d}|${m.k}|${m.w}|${m.g}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(m);
  }
  const key = (m: Mistake) => `${m.d}|${m.k}|${m.w}|${m.g}`;
  return out.sort((x, y) => key(x).localeCompare(key(y))).slice(-MISTAKES_LEN);
}

/** Stable comparison of two documents (key order does not matter). */
export function sameState(a: State, b: State): boolean {
  return stableJSON(a) === stableJSON(b);
}

function stableJSON(x: unknown): string {
  if (Array.isArray(x)) return "[" + x.map(stableJSON).join(",") + "]";
  if (isObj(x))
    return (
      "{" +
      Object.keys(x)
        .sort()
        .map((k) => JSON.stringify(k) + ":" + stableJSON(x[k]))
        .join(",") +
      "}"
    );
  return JSON.stringify(x) ?? "null";
}

export function hasProgress(s: State): boolean {
  return Object.keys(s.cards).length > 0 || Object.keys(s.days).length > 0 || Object.keys(s.attempts).length > 0;
}

// ── Derived values ───────────────────────────────────────────────────────

export function streak(days: State["days"], day: string): number {
  const active = (d: string) => {
    const x = days[d];
    return !!x && x.reviews + x.learned + x.grammar + x.test + (x.xp ?? 0) > 0;
  };
  let n = 0;
  let cur = active(day) ? day : addDays(day, -1);
  while (active(cur)) {
    n += 1;
    cur = addDays(cur, -1);
  }
  return n;
}

export function learnedToday(days: State["days"], day: string): number {
  return days[day]?.learned ?? 0;
}

export function xpToday(days: State["days"], day: string): number {
  return days[day]?.xp ?? 0;
}

/** Share of right answers among the last ones (null until there are enough to judge). */
export function recentAccuracy(recent: string): number | null {
  if (recent.length < 12) return null;
  let ok = 0;
  for (const c of recent) if (c === "1") ok += 1;
  return ok / recent.length;
}
