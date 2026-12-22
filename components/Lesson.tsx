"use client";
// Duolingo-style lesson: new words are introduced, then every word is quizzed with
// automatically checked exercises. Mistakes come back at the end of the lesson.
// Spaced repetition runs underneath: each word is graded once all its steps are done.
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Flame, Gamepad2, Sparkles, Trophy, X } from "lucide-react";
import { cn, pct, seededShuffle, today } from "@/lib/core";
import type { Level } from "@/lib/core";
import { DECK_BY_ID, WORD_BY_ID, wordsForLevel, wordsOfLevel, type Word } from "@/lib/data/words";
import "@/lib/personal";
import { adaptLevel, answerInfo, check, exerciseFor, make, type Ex } from "@/lib/exercises";
import { sfx } from "@/lib/sfx";
import { isLeech, stability, type Card } from "@/lib/srs";
import { preferredKinds } from "@/lib/coach";
import { addXp, getState, gradeLesson, learnedToday, recentAccuracy, recordAnswer, useHydrated, useStore } from "@/lib/store";
import { Bar, Button, ButtonLink } from "@/components/ui";
import { ExerciseView, Feedback, type Answered } from "@/components/Exercise";

const NEW_PER_LESSON = 5;
const REVIEWS_PER_LESSON = 12;
const XP_RIGHT = 10;

type Step = { uid: number; ex: Ex; wordId: string };
type Track = { mistakes: number; pending: number; isNew: boolean; typo?: boolean };
type Plan = { steps: Step[]; tracks: Record<string, Track>; practice: boolean; newCount: number; reviewCount: number };

let uidSeq = 1;
const step = (ex: Ex, w: Word): Step => ({ uid: uidSeq++, ex, wordId: w.id });

/** How well a word is known, from its FSRS stability: 1 shaky, 2 getting there, 3 solid. */
function strength(c: Card): 1 | 2 | 3 {
  if (isLeech(c)) return 1;
  const st = stability(c);
  return st < 4 ? 1 : st < 21 ? 2 : 3;
}

/**
 * New words allowed in this lesson. Reviews come first: when many are waiting, fewer new
 * words are added so the daily load can't snowball (the main reason people quit SRS).
 */
function newAllowance(dueCount: number, perDay: number, learned: number, pinned: boolean): number {
  const left = pinned ? NEW_PER_LESSON : Math.max(0, perDay - learned);
  if (dueCount >= 100) return 0;
  const cap = dueCount >= 50 ? Math.ceil(NEW_PER_LESSON / 2) : NEW_PER_LESSON;
  return Math.min(cap, left);
}

function buildPlan(deck: string | null, level: Level | null, forcePractice = false): Plan {
  const s = getState();
  const day = today();
  const acc = recentAccuracy(s.recent);
  const prefer = preferredKinds(s);
  const deckIds = deck ? new Set((DECK_BY_ID[deck]?.words ?? []).map((w) => w.id)) : null;
  const inDeck = (id: string) => (!deckIds || deckIds.has(id)) && (!level || WORD_BY_ID[id]?.level === level);
  const dueAll = Object.entries(s.cards).filter(([id, c]) => c.due <= day && inDeck(id) && WORD_BY_ID[id]);
  const due = dueAll
    .sort((a, b) => a[1].due.localeCompare(b[1].due))
    .slice(0, 60)
    .map(([id]) => id);
  const reviews = seededShuffle(due, day + Date.now()).slice(0, REVIEWS_PER_LESSON);
  const pool = deck ? (DECK_BY_ID[deck]?.words ?? []) : level ? wordsOfLevel(level) : wordsForLevel(s.settings.level);
  const allowance = newAllowance(dueAll.length, s.settings.newPerDay, learnedToday(s.days, day), !!deck || !!level);
  const fresh = forcePractice ? [] : pool.filter((w) => !s.cards[w.id]).slice(0, allowance);

  const tracks: Record<string, Track> = {};
  let practice = false;
  let reviewWords: { w: Word; lv: 1 | 2 | 3; leech: boolean }[] = reviews.map((id) => {
    const c = s.cards[id];
    return { w: WORD_BY_ID[id], lv: adaptLevel(strength(c), acc), leech: isLeech(c) };
  });

  if (forcePractice || (!fresh.length && !reviewWords.length)) {
    // Nothing scheduled: practise learned words (weakest first) without touching the schedule.
    practice = true;
    const learned = Object.entries(s.cards)
      .filter(([id]) => inDeck(id) && WORD_BY_ID[id])
      .sort((a, b) => a[1].ivl - b[1].ivl || b[1].lapses - a[1].lapses)
      .slice(0, 40);
    reviewWords = seededShuffle(learned, String(Date.now()))
      .slice(0, 10)
      .map(([id, c]) => ({ w: WORD_BY_ID[id], lv: adaptLevel(strength(c), acc), leech: false }));
  }

  // A leech (forgotten again and again) is taught again right before it is tested,
  // so each review is a group of steps that stays together when the lesson is shuffled.
  const reviewGroups: Step[][] = reviewWords.map(({ w, lv, leech }) => {
    tracks[w.id] = { mistakes: 0, pending: leech ? 2 : 1, isNew: false };
    const test = step(exerciseFor(w, lv, undefined, prefer), w);
    return leech ? [step({ kind: "intro", w }, w), test] : [test];
  });

  const steps: Step[] = [];
  const seconds: Step[][] = [];
  let r = 0;
  for (let i = 0; i < fresh.length; i += 2) {
    const pair = fresh.slice(i, i + 2);
    for (const w of pair) steps.push(step({ kind: "intro", w }, w));
    for (const w of pair) {
      const m = make(w, "meaning") ?? make(w, "recall");
      if (m) steps.push(step(m, w));
      const second = exerciseFor(w, adaptLevel(1, acc), "meaning", prefer);
      seconds.push([step(second, w)]);
      tracks[w.id] = { mistakes: 0, pending: (m ? 2 : 1) + 1, isNew: true };
    }
    for (let k = 0; k < 2 && r < reviewGroups.length; k++) steps.push(...reviewGroups[r++]);
  }
  // The rest of the reviews, mixed with each new word's second exercise (interleaving).
  const tail = seededShuffle([...reviewGroups.slice(r), ...seconds], String(Date.now()));
  steps.push(...tail.flat());
  return { steps, tracks, practice, newCount: fresh.length, reviewCount: reviewWords.length };
}

export function Lesson({ deck, level = null }: { deck: string | null; level?: Level | null }) {
  const hydrated = useHydrated();
  const dailyXp = useStore((s) => s.settings.dailyXp);
  const xpNow = useStore((s) => s.days[today()]?.xp ?? 0);
  const [plan, setPlan] = useState<Plan | null>(() => (typeof window === "undefined" ? null : buildPlan(deck, level)));
  const [pos, setPos] = useState(0);
  const [answered, setAnswered] = useState<Answered>(null);
  const [stats, setStats] = useState({ right: 0, wrong: 0, xp: 0, combo: 0, bestCombo: 0 });

  const cur = plan?.steps[pos];

  const restart = useCallback(
    (practice = false) => {
      setPlan(buildPlan(deck, level, practice));
      setPos(0);
      setAnswered(null);
      setStats({ right: 0, wrong: 0, xp: 0, combo: 0, bestCombo: 0 });
    },
    [deck, level],
  );

  const onAnswer = useCallback(
    (given: string) => {
      if (!plan || !cur || answered) return;
      const verdict = check(cur.ex, given);
      const id = cur.wordId;
      const t = plan.tracks[id];
      const setTrack = (next: Track) => setPlan((p) => (p ? { ...p, tracks: { ...p.tracks, [id]: next } } : p));
      if (cur.ex.kind === "intro") {
        // Intro cards just move on.
        if (t) setTrack({ ...t, pending: t.pending - 1 });
        setPos((p) => p + 1);
        return;
      }
      recordAnswer(verdict.ok, answerInfo(cur.ex, given));
      if (verdict.ok) {
        sfx.right();
        if (t) {
          const next = { ...t, pending: t.pending - 1, typo: t.typo || !!verdict.note };
          if (next.pending === 0 && !plan.practice) gradeLesson(id, next.mistakes, next.typo);
          setTrack(next);
        }
        addXp(XP_RIGHT);
        setStats((s) => {
          const combo = s.combo + 1;
          return { ...s, right: s.right + 1, xp: s.xp + XP_RIGHT, combo, bestCombo: Math.max(s.bestCombo, combo) };
        });
      } else {
        sfx.wrong();
        const w = WORD_BY_ID[id];
        // Bring the word back at the end with an easier exercise.
        const retry = step(exerciseFor(w, 1, cur.ex.kind), w);
        setPlan((p) => (p ? { ...p, steps: [...p.steps, retry], tracks: t ? { ...p.tracks, [id]: { ...t, mistakes: t.mistakes + 1 } } : p.tracks } : p));
        setStats((s) => ({ ...s, wrong: s.wrong + 1, combo: 0 }));
      }
      setAnswered({ given, verdict });
    },
    [plan, cur, answered],
  );

  const next = useCallback(() => {
    setAnswered(null);
    setPos((p) => {
      const n = p + 1;
      if (plan && n >= plan.steps.length) sfx.done();
      return n;
    });
  }, [plan]);

  const progress = plan && plan.steps.length ? (pos / plan.steps.length) * 100 : 0;
  const deckName = deck ? DECK_BY_ID[deck]?.title : level ? `${level} words` : null;

  const summary = useMemo(() => {
    if (!plan || cur) return null;
    const total = stats.right + stats.wrong;
    return { acc: pct(stats.right, total), total };
  }, [plan, cur, stats]);

  // The plan is built in the browser; render the placeholder until hydration has finished.
  if (!plan || !hydrated) return <div className="py-24 text-center text-muted">Loading…</div>;

  if (!plan.steps.length) {
    return (
      <div className="mx-auto max-w-md py-12 text-center rise">
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-good-soft text-good">
          <Trophy size={24} />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">All caught up</h1>
        <p className="mt-2 text-ink-2">No reviews are due and today&apos;s new words are done. Learn a new deck, or keep your streak going with a game.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <ButtonLink href="/words" variant="secondary">
            Decks
          </ButtonLink>
          <ButtonLink href="/play">
            <Gamepad2 size={16} /> Play
          </ButtonLink>
        </div>
      </div>
    );
  }

  if (summary) {
    const goalHit = xpNow >= dailyXp;
    return (
      <div className="mx-auto max-w-md py-10 text-center rise">
        <div className="pop mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-accent-soft text-accent">
          <Sparkles size={28} />
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">{plan.practice ? "Practice done" : "Lesson complete!"}</h1>
        <p className="mt-2 text-ink-2">
          {plan.newCount > 0 && `${plan.newCount} new word${plan.newCount === 1 ? "" : "s"} · `}
          {plan.reviewCount} {plan.practice ? "practised" : "reviewed"}
        </p>
        <div className="mt-7 grid grid-cols-3 gap-2.5">
          <div className="rounded-xl border-2 border-xp/40 bg-xp-soft p-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-xp">XP</div>
            <div className="tabular mt-1 text-2xl font-semibold">+{stats.xp}</div>
          </div>
          <div className="rounded-xl border-2 border-good/40 bg-good-soft p-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-good">Accuracy</div>
            <div className="tabular mt-1 text-2xl font-semibold">{summary.acc}%</div>
          </div>
          <div className="rounded-xl border-2 border-accent/40 bg-accent-soft p-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-accent-ink">Best combo</div>
            <div className="tabular mt-1 text-2xl font-semibold">{stats.bestCombo}</div>
          </div>
        </div>
        <div className="mt-6 text-left">
          <div className="mb-1.5 flex justify-between text-xs text-muted">
            <span>Daily goal</span>
            <span className="tabular">
              {Math.min(xpNow, dailyXp)} / {dailyXp} XP
            </span>
          </div>
          <Bar value={(xpNow / dailyXp) * 100} tone={goalHit ? "good" : "accent"} />
          {goalHit && <p className="mt-2 text-sm font-medium text-good">Daily goal reached. Tschüss — or one more round?</p>}
        </div>
        <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button size="lg" onClick={() => restart()}>
            Next lesson
          </Button>
          <ButtonLink href="/play" variant="secondary" size="lg">
            <Gamepad2 size={16} /> Play a game
          </ButtonLink>
          <ButtonLink href="/" variant="ghost" size="lg">
            Today
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl pb-44">
      <div className="mb-7 flex items-center gap-3">
        <Link href="/words" className="text-muted hover:text-ink" aria-label="Leave lesson">
          <X size={22} />
        </Link>
        <div className="flex-1">
          <div className="h-3.5 w-full overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-good transition-[width] duration-500" style={{ width: `${Math.max(3, progress)}%` }} />
          </div>
        </div>
        <div className={cn("flex items-center gap-1 text-sm font-semibold tabular", stats.combo >= 3 ? "text-accent" : "text-muted")} title="Answers in a row">
          <Flame size={18} className={stats.combo >= 3 ? "pop" : ""} key={stats.combo} />
          {stats.combo}
        </div>
      </div>
      {(plan.practice || deckName) && (
        <p className="-mt-4 mb-5 text-xs text-muted">
          {plan.practice ? "Practice — your review schedule is not changed" : deckName}
        </p>
      )}

      <div key={cur!.uid} className="rise">
        <ExerciseView ex={cur!.ex} answered={answered} onAnswer={onAnswer} />
      </div>

      {cur!.ex.kind === "intro" && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
          <div className="mx-auto max-w-xl px-4 py-4 sm:px-6">
            <IntroContinue onGo={() => onAnswer("")} />
          </div>
        </div>
      )}

      {answered && <Feedback ex={cur!.ex} answered={answered} onNext={next} />}
    </div>
  );
}

function IntroContinue({ onGo }: { onGo: () => void }) {
  // Enter / Space continue from an intro card.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onGo();
      }
    };
    const t = setTimeout(() => window.addEventListener("keydown", onKey), 50);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [onGo]);
  return (
    <Button size="lg" className="w-full" onClick={onGo}>
      Got it <span className="text-xs opacity-60">Enter</span>
    </Button>
  );
}
