// Spaced repetition on whole days in Vietnam time, scheduled by FSRS (Free Spaced
// Repetition Scheduler, via ts-fsrs). FSRS models each word's memory with a stability
// (days until recall drops to the target) and a difficulty, and fits real review data
// better than the older SM-2 / Anki formula. Cards saved by the SM-2 version of the app
// are converted on their next review.
import { createEmptyCard, fsrs, Rating, State, type Card as FsrsCard, type FSRS } from "ts-fsrs";
import { addDays } from "./core";

export type Grade = 0 | 1 | 2 | 3; // again, hard, good, easy

export type Card = {
  due: string; // YYYY-MM-DD
  ivl: number; // days until the next review
  reps: number;
  lapses: number;
  last: string; // day of the last review
  s?: number; // FSRS stability in days
  d?: number; // FSRS difficulty, 1 (easy) … 10 (hard)
  st?: number; // FSRS state: 0 new, 1 learning, 2 review, 3 relearning
  ease?: number; // SM-2 ease, only on cards from the old scheduler
};

export const DEFAULT_RETENTION = 0.9;
export const RETENTION_CHOICES = [0.85, 0.9, 0.95] as const;
export const MAX_INTERVAL = 365;

const RATING: Record<Grade, Rating.Again | Rating.Hard | Rating.Good | Rating.Easy> = {
  0: Rating.Again,
  1: Rating.Hard,
  2: Rating.Good,
  3: Rating.Easy,
};

const schedulers = new Map<number, FSRS>();
function scheduler(retention: number): FSRS {
  const r = clampRetention(retention);
  let f = schedulers.get(r);
  if (!f) {
    // Whole-day scheduling: no minute-level learning steps, no random fuzz (deterministic).
    f = fsrs({ request_retention: r, maximum_interval: MAX_INTERVAL, enable_fuzz: false, enable_short_term: false });
    schedulers.set(r, f);
  }
  return f;
}

export function clampRetention(r: number | undefined): number {
  if (typeof r !== "number" || !Number.isFinite(r)) return DEFAULT_RETENTION;
  return Math.min(0.97, Math.max(0.8, Math.round(r * 100) / 100));
}

/** Noon UTC on a calendar day, so day arithmetic never crosses a date line. */
function at(day: string): Date {
  return new Date(day + "T12:00:00Z");
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Turn a stored card into an FSRS card, converting SM-2 cards on the way. */
function toFsrs(card: Card): FsrsCard {
  const last = at(card.last);
  const due = at(card.due);
  if (typeof card.s === "number" && typeof card.d === "number" && card.s > 0) {
    return {
      due,
      stability: card.s,
      difficulty: clamp(card.d, 1, 10),
      elapsed_days: 0,
      scheduled_days: card.ivl,
      learning_steps: 0,
      reps: card.reps,
      lapses: card.lapses,
      state: (card.st ?? State.Review) as State,
      last_review: last,
    };
  }
  // SM-2 card: its interval is a fair stability estimate; a low ease means a hard word.
  const ease = typeof card.ease === "number" ? card.ease : 2.5;
  return {
    due,
    stability: Math.max(0.5, card.ivl || 0.5),
    difficulty: clamp(11 - (ease - 1.3) * 5, 1, 10),
    elapsed_days: 0,
    scheduled_days: card.ivl,
    learning_steps: 0,
    reps: Math.max(1, card.reps),
    lapses: card.lapses,
    state: card.reps > 0 ? State.Review : State.Relearning,
    last_review: last,
  };
}

const round = (n: number, p = 4) => Math.round(n * 10 ** p) / 10 ** p;

export function schedule(card: Card | undefined, grade: Grade, day: string, retention = DEFAULT_RETENTION): Card {
  const now = at(day);
  const input = card ? toFsrs(card) : createEmptyCard(now);
  const { card: out } = scheduler(retention).next(input, now, RATING[grade]);
  const ivl = clamp(Math.round(out.scheduled_days) || 1, 1, MAX_INTERVAL);
  return {
    due: addDays(day, ivl),
    ivl,
    reps: out.reps,
    lapses: out.lapses,
    last: day,
    s: round(out.stability),
    d: round(out.difficulty),
    st: out.state,
  };
}

/** Stability in days: how long the word stays in memory at the target retention. */
export function stability(card: Card | undefined): number {
  if (!card) return 0;
  return typeof card.s === "number" ? card.s : card.ivl;
}

/** A card counts as "known" once its interval reaches three weeks. */
export function isMature(card: Card | undefined): boolean {
  return !!card && card.ivl >= 21;
}

/** A word forgotten again and again: it gets re-taught instead of only re-tested. */
export function isLeech(card: Card | undefined): boolean {
  return !!card && card.lapses >= 4;
}

export function previewLabel(card: Card | undefined, grade: Grade, day: string, retention = DEFAULT_RETENTION): string {
  const next = schedule(card, grade, day, retention);
  if (grade === 0) return "1d";
  if (next.ivl < 30) return `${next.ivl}d`;
  if (next.ivl < 365) return `${Math.round(next.ivl / 30)}mo`;
  return "1y";
}
