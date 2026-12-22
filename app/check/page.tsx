"use client";
// Daily check (Tageskontrolle): 15 auto-checked questions mixing your weakest words,
// grammar drawn from those words (articles, plurals, prepositions, word order) and grammar topics.
import Link from "next/link";
import { useCallback, useState } from "react";
import { ArrowLeft, CalendarCheck, Check, RotateCcw, X } from "lucide-react";
import { addDays, cn, pct, seededShuffle, today, type Level } from "@/lib/core";
import { TOPICS, itemId } from "@/lib/data/grammar";
import { WORD_BY_ID, headword, wordsForLevel, type Word } from "@/lib/data/words";
import "@/lib/personal";
import { answerInfo, check, exerciseFor, grammarEx, make, solution, type Ex, type ExKind } from "@/lib/exercises";
import { sfx } from "@/lib/sfx";
import { addXp, getState, markDue, recordAnswer, recordGrammar, saveCheck, useHydrated, useStore } from "@/lib/store";
import { PageSkeleton, Bar, Button, ButtonLink, Card, PageHead } from "@/components/ui";
import { ExerciseView, Feedback, type Answered } from "@/components/Exercise";

const RANK: Record<Level, number> = { B1: 1, B2: 2, C1: 3 };
const XP_RIGHT = 5;

function buildCheck(): Ex[] {
  const s = getState();
  const day = today();
  const seed = `${day}-${s.checks[day]?.tries ?? 0}`;
  const level = s.settings.level;

  // Words: weakest learned words first; before enough are learned, preview the level's words.
  const learned = Object.entries(s.cards)
    .filter(([id]) => WORD_BY_ID[id])
    .sort((a, b) => a[1].ivl - b[1].ivl || b[1].lapses - a[1].lapses)
    .map(([id]) => WORD_BY_ID[id]);
  const base: Word[] = learned.length >= 12 ? learned.slice(0, 60) : learned.concat(wordsForLevel(level).slice(0, 150));
  const words = seededShuffle(base, seed);

  const used = new Set<string>();
  const take = (kind: ExKind, fallback = true): Ex | null => {
    for (const w of words) {
      if (used.has(w.id)) continue;
      const ex = make(w, kind) ?? (fallback ? exerciseFor(w, 2) : null);
      if (ex && ex.kind !== "intro") {
        used.add(w.id);
        return ex;
      }
    }
    return null;
  };

  const vocab = (["meaning", "recall", "gap", "type", "listen", "gap"] as ExKind[]).map((k) => take(k));
  const fromWords = (["article", "plural", "prep", "build"] as ExKind[]).map((k) => take(k, false) ?? take(k === "prep" ? "case" : "article", false));

  // Grammar topics at or below the level, weakest topics first.
  const topics = TOPICS.filter((t) => RANK[t.level] <= RANK[level]);
  const ranked = seededShuffle(topics, seed).sort((a, b) => {
    const ga = s.grammar[a.id];
    const gb = s.grammar[b.id];
    const acc = (g?: { right: number; total: number }) => (g && g.total ? g.right / g.total : 0.6);
    return acc(ga) - acc(gb);
  });
  const grammar = ranked.slice(0, 5).map((t) => {
    const wrong = s.grammar[t.id]?.wrong ?? [];
    const idx = wrong.length ? Number(wrong[0].split("#")[1]) : seededShuffle(t.items.map((_, i) => i), seed + t.id)[0];
    return grammarEx(t.id, idx, t.items[idx]);
  });

  const all = [...vocab, ...fromWords, ...grammar].filter((x): x is Ex => !!x);
  return seededShuffle(all, seed + "order");
}

export default function CheckPage() {
  const hydrated = useHydrated();
  const checks = useStore((s) => s.checks);
  const [run, setRun] = useState(0);
  const [phase, setPhase] = useState<"start" | "play" | "done">("start");
  const [exercises, setExercises] = useState<Ex[]>([]);
  const [pos, setPos] = useState(0);
  const [answered, setAnswered] = useState<Answered>(null);
  const [right, setRight] = useState(0);
  const [log, setLog] = useState<{ ex: Ex; ok: boolean; given: string }[]>([]);
  const ex = exercises[pos];

  const onAnswer = useCallback(
    (given: string) => {
      if (!ex || answered) return;
      const verdict = check(ex, given);
      recordAnswer(verdict.ok, answerInfo(ex, given));
      if (verdict.ok) {
        sfx.right();
        setRight((r) => r + 1);
        addXp(XP_RIGHT);
      } else {
        sfx.wrong();
        if (ex.kind !== "grammar" && getState().cards[ex.w.id]) markDue(ex.w.id);
      }
      if (ex.kind === "grammar") recordGrammar(ex.topic, itemId(ex.topic, ex.index), verdict.ok);
      setLog((l) => [...l, { ex, ok: verdict.ok, given }]);
      setAnswered({ given, verdict });
    },
    [ex, answered],
  );

  const next = useCallback(() => {
    setAnswered(null);
    if (pos + 1 >= exercises.length) {
      saveCheck(right, exercises.length);
      sfx.done();
      setPhase("done");
      return;
    }
    setPos((p) => p + 1);
  }, [pos, exercises.length, right]);

  function start() {
    setExercises(buildCheck());
    setLog([]);
    setPos(0);
    setRight(0);
    setAnswered(null);
    setRun((r) => r + 1);
    setPhase("play");
  }

  if (!hydrated) return <PageSkeleton />;

  const day = today();
  const week = Array.from({ length: 7 }, (_, i) => addDays(day, i - 6));

  if (phase === "start" || phase === "done") {
    const res = checks[day];
    const misses = phase === "done" ? log.filter((x) => !x.ok) : [];
    return (
      <div className="mx-auto max-w-2xl rise">
        <Link href="/" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
          <ArrowLeft size={15} /> Today
        </Link>
        <PageHead eyebrow="Tageskontrolle" title={phase === "done" ? "Check complete" : "Daily check"}>
          {phase === "done"
            ? `${right} of ${exercises.length} right (${pct(right, exercises.length)}%). Missed words come back in your next lesson.`
            : "15 questions, about five minutes: your weakest words, grammar built from them (articles, plurals, prepositions, word order) and your weakest grammar topics. Every answer is checked for you."}
        </PageHead>

        {phase === "done" && misses.length > 0 && (
          <Card className="mb-6 divide-y divide-line">
            <div className="px-5 py-3 text-sm font-medium">To review</div>
            {misses.map((m, i) => (
              <div key={i} className="flex items-start gap-3 px-5 py-3 text-sm">
                <X size={16} className="mt-0.5 shrink-0 text-bad" />
                <div className="min-w-0">
                  <div className="de text-[15px]">
                    {m.ex.kind === "grammar" ? m.ex.item.q.replace("___", `[${m.ex.item.a}]`) : <span className="font-medium">{solution(m.ex)}</span>}
                  </div>
                  <div className="text-muted">
                    {m.ex.kind === "grammar" ? m.ex.item.x : `${headword(m.ex.w.de)} — ${m.ex.w.en}`} · you: <span className="de">{m.given || "—"}</span>
                  </div>
                </div>
              </div>
            ))}
          </Card>
        )}

        <Card className="mb-6 p-5">
          <div className="mb-3 text-sm font-medium">Last 7 days</div>
          <div className="grid grid-cols-7 gap-2">
            {week.map((d) => {
              const c = checks[d];
              const p = c ? pct(c.best, c.max) : 0;
              return (
                <div key={d} className="text-center">
                  <div className="mx-auto flex h-20 w-full max-w-10 items-end overflow-hidden rounded-md bg-surface-2">
                    <div className={cn("w-full rounded-md", p >= 80 ? "bg-good" : p >= 50 ? "bg-accent" : "bg-bad")} style={{ height: c ? `${Math.max(8, p)}%` : 0 }} />
                  </div>
                  <div className="tabular mt-1 text-[11px] text-muted">{c ? `${c.best}/${c.max}` : "–"}</div>
                  <div className="text-[11px] text-muted">{new Intl.DateTimeFormat("en-GB", { weekday: "short" }).format(new Date(d + "T12:00:00Z"))}</div>
                </div>
              );
            })}
          </div>
          {res && (
            <p className="mt-4 text-sm text-ink-2">
              Today: first try {res.score}/{res.max}, best {res.best}/{res.max} ({res.tries} {res.tries === 1 ? "try" : "tries"}).
            </p>
          )}
          <Bar value={res ? pct(res.best, res.max) : 0} tone="good" className="mt-3" />
        </Card>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button size="lg" onClick={start} className="sm:w-56">
            {res ? (
              <>
                <RotateCcw size={16} /> New check
              </>
            ) : (
              <>
                <CalendarCheck size={16} /> Start the check
              </>
            )}
          </Button>
          {phase === "done" && (
            <ButtonLink href="/words/learn" variant="secondary" size="lg">
              Review missed words
            </ButtonLink>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl pb-44">
      <div className="mb-7 flex items-center gap-3">
        <button type="button" onClick={() => setPhase("start")} className="text-muted hover:text-ink" aria-label="Stop the check">
          <X size={22} />
        </button>
        <Bar value={(pos / Math.max(1, exercises.length)) * 100} tone="good" className="h-3.5 flex-1" />
        <span className="inline-flex items-center gap-1 text-sm font-semibold tabular text-good">
          <Check size={16} /> {right}
        </span>
        <span className="tabular text-sm text-muted">
          {pos + 1}/{exercises.length}
        </span>
      </div>
      {ex && (
        <div key={`${run}-${pos}`} className="rise">
          <ExerciseView ex={ex} answered={answered} onAnswer={onAnswer} />
        </div>
      )}
      {ex && answered && <Feedback ex={ex} answered={answered} onNext={next} cta={pos + 1 >= exercises.length ? "Finish" : "Continue"} />}
    </div>
  );
}
