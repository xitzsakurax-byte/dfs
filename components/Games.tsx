"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, Clock, Flame, RotateCcw, Trophy, X, Zap } from "lucide-react";
import { cn, hash } from "@/lib/core";
import { headword, type Word } from "@/lib/data/words";
import "@/lib/personal";
import { answerInfo, check, make, shuffle, type Ex } from "@/lib/exercises";
import { GAME_BY_ID, defaultSource, poolFor, sourceLabel, type GameDef, type GameId } from "@/lib/games";
import { sfx } from "@/lib/sfx";
import { addXp, getState, recordAnswer, saveBest, useHydrated, useStore } from "@/lib/store";
import { articleOf, nounInfo, type Article } from "@/lib/wordtools";
import { Button, ButtonLink } from "@/components/ui";
import { ExerciseView, Feedback, Gendered, type Answered } from "@/components/Exercise";

type Result = { score: number; max?: number; xp: number; detail: string };

export function GameRunner({ id }: { id: GameId }) {
  const hydrated = useHydrated();
  const game = GAME_BY_ID[id];
  const best = useStore((s) => s.best[id] ?? 0);
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [prevBest, setPrevBest] = useState(0);

  const pool = useMemo(() => {
    if (!hydrated) return [];
    const s = getState();
    return poolFor(game, defaultSource(s), s);
    // A new round draws a fresh pool.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, game, round]);

  const finish = useCallback(
    (r: Result) => {
      setPrevBest(getState().best[id] ?? 0);
      saveBest(id, r.score);
      addXp(r.xp);
      sfx.done();
      setResult(r);
    },
    [id],
  );

  if (!hydrated) return <div className="py-24 text-center text-muted">Loading…</div>;

  const source = sourceLabel(defaultSource(getState()));

  if (result) {
    const record = result.score > prevBest && result.score > 0;
    return (
      <div className="mx-auto max-w-md py-10 text-center rise">
        <div className={cn("pop mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full", record ? "bg-accent-soft text-accent" : "bg-good-soft text-good")}>
          <Trophy size={28} />
        </div>
        <p className="text-sm text-muted">{game.de}</p>
        <h1 className="text-3xl font-semibold tracking-tight">{record ? "New best!" : "Well played"}</h1>
        <div className="mt-6 grid grid-cols-3 gap-2.5">
          <div className="rounded-xl border-2 border-accent/40 bg-accent-soft p-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-accent-ink">Score</div>
            <div className="tabular mt-1 text-2xl font-semibold">
              {result.score}
              {result.max ? <span className="text-base text-muted">/{result.max}</span> : null}
            </div>
          </div>
          <div className="rounded-xl border-2 border-line-strong bg-surface p-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">Best</div>
            <div className="tabular mt-1 text-2xl font-semibold">{Math.max(best, result.score)}</div>
          </div>
          <div className="rounded-xl border-2 border-xp/40 bg-xp-soft p-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-xp">XP</div>
            <div className="tabular mt-1 text-2xl font-semibold">+{result.xp}</div>
          </div>
        </div>
        <p className="mt-4 text-sm text-ink-2">{result.detail}</p>
        <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button
            size="lg"
            onClick={() => {
              setResult(null);
              setRound((r) => r + 1);
            }}
          >
            <RotateCcw size={16} /> Play again
          </Button>
          <ButtonLink href="/play" variant="secondary" size="lg">
            All games
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl pb-44">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/play" className="text-muted hover:text-ink" aria-label="Back to games">
          <ArrowLeft size={20} />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="font-semibold leading-tight">{game.title}</div>
          <div className="text-xs text-muted">
            {game.de} · {source} · best {best}
          </div>
        </div>
      </div>
      {id === "match" && <MatchGame key={round} pool={pool} onDone={finish} />}
      {id === "artikel" && <ArticleRush key={round} pool={pool} seconds={game.seconds ?? 60} onDone={finish} />}
      {id === "blitz" && <BlitzGame key={round} pool={pool} seconds={game.seconds ?? 60} onDone={finish} />}
      {game.kinds && <RoundGame key={round} game={game} pool={pool} onDone={finish} />}
    </div>
  );
}

// ── Timer helper ─────────────────────────────────────────────────────────

function useCountdown(seconds: number, running: boolean, onEnd: () => void) {
  const [left, setLeft] = useState(seconds);
  const end = useRef(onEnd);
  useEffect(() => {
    end.current = onEnd;
  });
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setLeft((l) => {
        if (l <= 1) {
          clearInterval(t);
          setTimeout(() => end.current(), 0);
          return 0;
        }
        return l - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running]);
  return left;
}

function TimerBar({ left, total, score, combo }: { left: number; total: number; score: number; combo: number }) {
  return (
    <div className="mb-6">
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className={cn("inline-flex items-center gap-1 font-semibold tabular", left <= 10 ? "text-bad" : "text-ink")}>
          <Clock size={16} /> {left}s
        </span>
        <span className={cn("inline-flex items-center gap-1 font-semibold tabular", combo >= 5 ? "text-accent" : "text-muted")}>
          <Flame size={16} /> ×{1 + Math.floor(combo / 5)}
        </span>
        <span className="inline-flex items-center gap-1 font-semibold tabular text-ink">
          <Zap size={16} className="text-accent" /> {score}
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full rounded-full bg-accent transition-[width] duration-1000 ease-linear" style={{ width: `${(left / total) * 100}%` }} />
      </div>
    </div>
  );
}

function StartCard({ title, children, onStart }: { title: string; children: React.ReactNode; onStart: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onStart]);
  return (
    <div className="rounded-2xl border border-line bg-surface p-6 text-center shadow-card rise">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="mt-2 text-ink-2">{children}</div>
      <Button size="lg" className="mt-6 w-full" onClick={onStart}>
        Start <span className="text-xs opacity-60">Enter</span>
      </Button>
    </div>
  );
}

// ── Match pairs ──────────────────────────────────────────────────────────

const BOARDS = 4;
const PAIRS = 5;

function MatchGame({ pool, onDone }: { pool: Word[]; onDone: (r: Result) => void }) {
  const boards = useMemo(() => {
    const words = shuffle(pool);
    const out: Word[][] = [];
    const usedEn = new Set<string>();
    let i = 0;
    for (let b = 0; b < BOARDS; b++) {
      const board: Word[] = [];
      while (board.length < PAIRS && i < words.length) {
        const w = words[i++];
        if (usedEn.has(w.en)) continue;
        usedEn.add(w.en);
        board.push(w);
      }
      if (board.length) out.push(board);
    }
    return out;
  }, [pool]);
  const [b, setB] = useState(0);
  const [left, setLeft] = useState<Word[]>(() => shuffle(boards[0] ?? []));
  const [right, setRight] = useState<Word[]>(() => shuffle(boards[0] ?? []));
  const [done, setDone] = useState<Set<string>>(new Set());
  const [sel, setSel] = useState<{ side: "l" | "r"; id: string } | null>(null);
  const [bad, setBad] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [matched, setMatched] = useState(0);
  const [secs, setSecs] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSecs((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const pick = (side: "l" | "r", id: string) => {
    if (done.has(id)) return;
    if (!sel || sel.side === side) {
      sfx.tap();
      setSel({ side, id });
      return;
    }
    if (sel.id === id) {
      sfx.right();
      const nextDone = new Set(done).add(id);
      setDone(nextDone);
      setSel(null);
      setMatched((m) => m + 1);
      if (nextDone.size === left.length) {
        const nb = b + 1;
        if (nb >= boards.length) {
          const total = matched + 1;
          const score = Math.max(0, total * 10 - mistakes * 3);
          onDone({ score, xp: Math.round(score / 2), detail: `${total} pairs in ${secs}s with ${mistakes} mistake${mistakes === 1 ? "" : "s"}.` });
          return;
        }
        setTimeout(() => {
          setB(nb);
          setLeft(shuffle(boards[nb]));
          setRight(shuffle(boards[nb]));
          setDone(new Set());
        }, 350);
      }
    } else {
      sfx.wrong();
      setMistakes((m) => m + 1);
      setBad(side + id);
      setTimeout(() => setBad(null), 400);
      setSel(null);
    }
  };

  if (!boards.length) return <p className="text-muted">Not enough words yet.</p>;

  const tile = (side: "l" | "r", w: Word) => {
    const isDone = done.has(w.id);
    const isSel = sel?.side === side && sel.id === w.id;
    return (
      <button
        key={side + w.id}
        type="button"
        disabled={isDone}
        onClick={() => pick(side, w.id)}
        className={cn(
          "min-h-16 w-full rounded-xl border-2 px-3 py-2 text-left text-[15px] leading-snug transition-all",
          side === "l" && "de text-[16px]",
          isDone && "border-good/30 bg-good-soft text-good opacity-50",
          !isDone && isSel && "border-accent bg-accent-soft",
          !isDone && !isSel && "border-line-strong bg-surface hover:bg-surface-2",
          bad === side + w.id && "shake border-bad bg-bad-soft",
        )}
      >
        {side === "l" ? <Gendered de={headword(w.de)} /> : w.en}
      </button>
    );
  };

  return (
    <div>
      <div className="mb-5 flex items-center justify-between text-sm text-muted">
        <span>
          Board {b + 1} / {boards.length}
        </span>
        <span className="tabular">
          {matched} matched · {mistakes} mistakes · {secs}s
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <div className="space-y-2.5">{left.map((w) => tile("l", w))}</div>
        <div className="space-y-2.5">{right.map((w) => tile("r", w))}</div>
      </div>
    </div>
  );
}

// ── Der · die · das sprint ───────────────────────────────────────────────

const ART_TONE = { der: "text-der", die: "text-die", das: "text-das" } as const;

function ArticleRush({ pool, seconds, onDone }: { pool: Word[]; seconds: number; onDone: (r: Result) => void }) {
  const deck = useMemo(() => shuffle(pool), [pool]);
  const [running, setRunning] = useState(false);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [stats, setStats] = useState({ right: 0, wrong: 0 });
  const [flash, setFlash] = useState<{ ok: boolean; a: Article } | null>(null);
  const missed = useRef<string[]>([]);
  const finished = useRef(false);

  const end = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    const miss = missed.current.slice(0, 4).join(", ");
    onDone({
      score,
      xp: Math.min(60, score),
      detail: `${stats.right} right, ${stats.wrong} wrong.${miss ? ` Review: ${miss}.` : ""}`,
    });
  }, [score, stats, onDone]);
  const left = useCountdown(seconds, running, end);

  const w = deck[i % Math.max(1, deck.length)];
  const answer = w ? articleOf(w.de) : null;

  const choose = useCallback(
    (a: Article) => {
      if (!running || !w || !answer || flash) return;
      const ok = a === answer;
      recordAnswer(ok, { k: "article", w: w.id, g: a, a: answer });
      if (ok) {
        sfx.right();
        setScore((s) => s + 1 + Math.floor(combo / 5));
        setCombo((c) => c + 1);
        setStats((s) => ({ ...s, right: s.right + 1 }));
      } else {
        sfx.wrong();
        setCombo(0);
        setStats((s) => ({ ...s, wrong: s.wrong + 1 }));
        missed.current.push(`${answer} ${nounInfo(w.de)?.noun}`);
      }
      setFlash({ ok, a: answer });
      setTimeout(
        () => {
          setFlash(null);
          setI((x) => x + 1);
        },
        ok ? 180 : 750,
      );
    },
    [running, w, answer, flash, combo],
  );

  useEffect(() => {
    if (!running) return;
    const onKey = (e: KeyboardEvent) => {
      const a = ({ "1": "der", "2": "die", "3": "das", j: "der", k: "die", l: "das", ArrowLeft: "der", ArrowDown: "die", ArrowRight: "das" } as Record<string, Article>)[e.key];
      if (a) {
        e.preventDefault();
        choose(a);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [running, choose]);

  if (!running)
    return (
      <StartCard title="Der · die · das" onStart={() => setRunning(true)}>
        Choose the article for as many nouns as you can in {seconds} seconds. Every 5 in a row raises the multiplier. Keys: 1 2 3 or ← ↓ →.
      </StartCard>
    );

  const noun = w ? nounInfo(w.de)?.noun : "";
  return (
    <div>
      <TimerBar left={left} total={seconds} score={score} combo={combo} />
      <div className={cn("rounded-2xl border-2 bg-surface p-8 text-center shadow-card", flash ? (flash.ok ? "border-good" : "shake border-bad") : "border-line")} key={i}>
        <p className="de text-4xl font-medium">
          {flash ? <span className={cn("font-semibold", ART_TONE[flash.a])}>{flash.a} </span> : null}
          {noun}
        </p>
        <p className="mt-2 text-ink-2">{w?.en}</p>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-2.5">
        {(["der", "die", "das"] as const).map((a, k) => (
          <button
            key={a}
            type="button"
            onClick={() => choose(a)}
            className={cn("de rounded-xl border-2 border-line-strong bg-surface py-6 text-3xl font-semibold transition-transform active:scale-95 hover:bg-surface-2", ART_TONE[a])}
          >
            {a}
            <span className="mt-1 block font-sans text-[11px] font-normal text-muted">{k + 1}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Lightning round (true / false) ───────────────────────────────────────

function BlitzGame({ pool, seconds, onDone }: { pool: Word[]; seconds: number; onDone: (r: Result) => void }) {
  const cards = useMemo(() => {
    const words = shuffle(pool);
    return words.map((w, k) => {
      const truth = hash(w.id) % 2 === 0;
      const other = words[(k + 7) % words.length];
      const en = truth || other.en === w.en ? w.en : other.en;
      return { w, en, truth: en === w.en };
    });
  }, [pool]);
  const [running, setRunning] = useState(false);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [stats, setStats] = useState({ right: 0, wrong: 0 });
  const [flash, setFlash] = useState<boolean | null>(null);
  const finished = useRef(false);

  const end = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    onDone({ score, xp: Math.min(60, score), detail: `${stats.right} right, ${stats.wrong} wrong.` });
  }, [score, stats, onDone]);
  const left = useCountdown(seconds, running, end);
  const c = cards[i % Math.max(1, cards.length)];

  const answer = useCallback(
    (yes: boolean) => {
      if (!running || !c || flash !== null) return;
      const ok = yes === c.truth;
      if (ok) {
        sfx.right();
        setScore((s) => s + 1 + Math.floor(combo / 5));
        setCombo((x) => x + 1);
        setStats((s) => ({ ...s, right: s.right + 1 }));
      } else {
        sfx.wrong();
        setCombo(0);
        setStats((s) => ({ ...s, wrong: s.wrong + 1 }));
      }
      setFlash(ok);
      setTimeout(
        () => {
          setFlash(null);
          setI((x) => x + 1);
        },
        ok ? 160 : 900,
      );
    },
    [running, c, flash, combo],
  );

  useEffect(() => {
    if (!running) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "1" || e.key === "j") answer(true);
      if (e.key === "ArrowLeft" || e.key === "2" || e.key === "f") answer(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [running, answer]);

  if (!running)
    return (
      <StartCard title="Lightning round" onStart={() => setRunning(true)}>
        Does the German word mean what it says? Answer as many as you can in {seconds} seconds. Keys: → true, ← false.
      </StartCard>
    );

  return (
    <div>
      <TimerBar left={left} total={seconds} score={score} combo={combo} />
      <div className={cn("rounded-2xl border-2 bg-surface p-7 text-center shadow-card", flash === null ? "border-line" : flash ? "border-good" : "shake border-bad")} key={i}>
        <Gendered de={headword(c.w.de)} className="de text-3xl font-medium" />
        <p className="my-3 text-muted">means</p>
        <p className="text-xl font-semibold">{c.en}</p>
        {flash === false && <p className="mt-3 text-sm text-bad">{c.truth ? "It does." : `No — it means “${c.w.en}”.`}</p>}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2.5">
        <button type="button" onClick={() => answer(false)} className="flex items-center justify-center gap-2 rounded-xl border-2 border-bad/40 bg-bad-soft py-5 text-lg font-semibold text-bad active:scale-95">
          <X size={20} /> False
        </button>
        <button type="button" onClick={() => answer(true)} className="flex items-center justify-center gap-2 rounded-xl border-2 border-good/40 bg-good-soft py-5 text-lg font-semibold text-good active:scale-95">
          <Check size={20} /> True
        </button>
      </div>
    </div>
  );
}

// ── Round games built on lesson exercises ────────────────────────────────

function RoundGame({ game, pool, onDone }: { game: GameDef; pool: Word[]; onDone: (r: Result) => void }) {
  const exercises = useMemo(() => {
    const out: Ex[] = [];
    for (const w of shuffle(pool)) {
      const kinds = shuffle(game.kinds ?? []);
      for (const k of kinds) {
        const ex = make(w, k);
        if (ex) {
          out.push(ex);
          break;
        }
      }
      if (out.length >= (game.rounds ?? 10)) break;
    }
    return out;
  }, [game, pool]);
  const [pos, setPos] = useState(0);
  const [answered, setAnswered] = useState<Answered>(null);
  const [right, setRight] = useState(0);
  const [combo, setCombo] = useState(0);
  const wrongs = useRef<string[]>([]);
  const ex = exercises[pos];

  const onAnswer = useCallback(
    (given: string) => {
      if (!ex || answered) return;
      const verdict = check(ex, given);
      recordAnswer(verdict.ok, answerInfo(ex, given));
      if (verdict.ok) {
        sfx.right();
        setRight((r) => r + 1);
        setCombo((c) => c + 1);
      } else {
        sfx.wrong();
        setCombo(0);
        if (ex.kind !== "grammar") wrongs.current.push(headword(ex.w.de));
      }
      setAnswered({ given, verdict });
    },
    [ex, answered],
  );

  const next = useCallback(() => {
    setAnswered(null);
    if (pos + 1 >= exercises.length) {
      const miss = wrongs.current.slice(0, 4).join(", ");
      onDone({ score: right, max: exercises.length, xp: right * 5, detail: miss ? `To review: ${miss}.` : "No mistakes — ausgezeichnet!" });
      return;
    }
    setPos((p) => p + 1);
  }, [pos, exercises.length, right, onDone]);

  if (!exercises.length) return <p className="text-muted">Not enough words for this game yet.</p>;

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-surface-2">
          <div className="h-full rounded-full bg-good transition-[width] duration-500" style={{ width: `${Math.max(3, (pos / exercises.length) * 100)}%` }} />
        </div>
        <span className={cn("inline-flex items-center gap-1 text-sm font-semibold tabular", combo >= 3 ? "text-accent" : "text-muted")}>
          <Flame size={16} /> {combo}
        </span>
        <span className="tabular text-sm text-muted">
          {pos + 1}/{exercises.length}
        </span>
      </div>
      <div key={pos} className="rise">
        <ExerciseView ex={ex} answered={answered} onAnswer={onAnswer} />
      </div>
      {answered && <Feedback ex={ex} answered={answered} onNext={next} cta={pos + 1 >= exercises.length ? "Finish" : "Continue"} />}
    </div>
  );
}
