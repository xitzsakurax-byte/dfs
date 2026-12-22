"use client";
import Link from "next/link";
import { ArrowRight, BookOpenText, CalendarCheck, Check, ClipboardCheck, CloudUpload, Flame, Gamepad2, Layers } from "lucide-react";
import { LEVELS, addDays, cn, daysBetween, pct, today, type Level } from "@/lib/core";
import { TOPICS, TOPIC_BY_ID } from "@/lib/data/grammar";
import { focusTopics, useCoach } from "@/lib/coach";
import { CoachCard } from "@/components/coach/CoachCard";
import { TESTS } from "@/lib/data/tests";
import { MODULE_LABEL } from "@/lib/data/tests/types";
import { WORD_COUNT } from "@/lib/data/word-count";
import { hasProgress, learnedToday, streak, updateSettings, useHydrated, useStore, xpToday, type State } from "@/lib/store";
import { useAuth } from "@/lib/sync";
import { Button, ButtonLink, Card, Eyebrow, PageSkeleton, Ring } from "@/components/ui";

const LEVEL_RANK: Record<Level, number> = { B1: 1, B2: 2, C1: 3 };

type StepInfo = { key: string; icon: typeof Layers; title: string; detail: string; href: string; cta: string; minutes: number; done: boolean };

function StepRow({ step, next }: { step: StepInfo; next: boolean }) {
  const Icon = step.icon;
  return (
    <li>
      <Link href={step.href} className="group flex items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-surface-2 sm:px-5">
        <span
          className={cn(
            "grid h-9 w-9 shrink-0 place-items-center rounded-full",
            step.done ? "bg-good-soft text-good" : next ? "bg-accent-soft text-accent-ink" : "bg-surface-2 text-ink-2",
          )}
        >
          {step.done ? <Check size={16} strokeWidth={2.6} aria-label="Done" /> : <Icon size={17} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className={cn("block font-medium leading-snug", step.done && "text-muted")}>{step.title}</span>
          <span className="block truncate text-sm text-muted">{step.detail}</span>
        </span>
        <span className="hidden text-sm font-medium text-ink-2 group-hover:text-ink sm:inline">{step.cta}</span>
        <ArrowRight size={16} className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
      </Link>
    </li>
  );
}

/** The last seven days as dots: filled when something was learned. */
function Week({ days, day }: { days: State["days"]; day: string }) {
  return (
    <ol className="flex gap-1.5 sm:gap-2" aria-label="Last seven days">
      {Array.from({ length: 7 }, (_, i) => addDays(day, i - 6)).map((d) => {
        const on = streak({ [d]: days[d] }, d) > 0;
        const name = new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" });
        return (
          <li key={d} className="flex flex-col items-center gap-1" aria-label={`${name}: ${on ? "practised" : "no practice"}`}>
            <span className={cn("grid h-6 w-6 place-items-center rounded-full", on ? "bg-accent text-white dark:text-bg" : d === day ? "border-2 border-dashed border-accent/60" : "bg-surface-2")}>
              {on && <Check size={12} strokeWidth={3} aria-hidden />}
            </span>
            <span className={cn("text-[11px]", d === day ? "font-medium text-ink" : "text-muted")}>{name.slice(0, 2)}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Onboarding() {
  return (
    <Card className="mx-auto max-w-xl p-6 sm:p-8 rise">
      <Eyebrow>Welcome</Eyebrow>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Which Goethe exam are you preparing for?</h1>
      <p className="mt-2 text-ink-2">Your daily plan, new words and practice tests will follow this level. You can change it any time under Me.</p>
      <div className="mt-6 grid grid-cols-3 gap-3">
        {LEVELS.map((lv) => (
          <button key={lv} onClick={() => updateSettings({ level: lv })} className="rounded-xl border border-line-strong bg-surface py-5 text-center transition-colors hover:border-ink hover:bg-surface-2">
            <div className="text-2xl font-semibold">{lv}</div>
            <div className="mt-1 text-xs text-muted">Goethe-Zertifikat</div>
          </button>
        ))}
      </div>
      <p className="mt-6 text-xs text-muted">No account needed. Progress is saved in this browser; you can back it up under Me.</p>
    </Card>
  );
}

export default function Today() {
  const hydrated = useHydrated();
  const s = useStore((st) => st);
  const coach = useCoach();

  if (!hydrated) return <PageSkeleton />;
  if (!s.onboarded) return <Onboarding />;

  const day = today();
  const level = s.settings.level;
  const due = Object.values(s.cards).filter((c) => c.due <= day).length;
  // Same rule as the lesson: a big review backlog pauses new words so the load can't snowball.
  const newLeft = due >= 100 ? 0 : Math.max(0, s.settings.newPerDay - learnedToday(s.days, day));
  const todayLog = s.days[day];
  const st = streak(s.days, day);
  const learned = Object.keys(s.cards).length;
  const known = Object.values(s.cards).filter((c) => c.ivl >= 21).length;
  const countdown = s.settings.examDate ? daysBetween(day, s.settings.examDate) : null;
  const xp = xpToday(s.days, day);
  const goal = s.settings.dailyXp;
  const checkToday = s.checks[day];

  // Grammar suggestion: weakest practised topic at or below level, otherwise the next untouched one.
  const eligible = TOPICS.filter((t) => LEVEL_RANK[t.level] <= LEVEL_RANK[level] && t.group !== "fehler");
  const practised = eligible.filter((t) => s.grammar[t.id]?.total);
  const weakest = practised
    .map((t) => ({ t, acc: pct(s.grammar[t.id].right, s.grammar[t.id].total), wrong: s.grammar[t.id].wrong.length }))
    .filter((x) => x.acc < 85 || x.wrong > 0)
    .sort((a, b) => a.acc - b.acc)[0];
  const untouched = eligible.find((t) => !s.grammar[t.id]?.total);
  // Personal plan first: the error group that matters most right now.
  const focusPick = focusTopics(coach.doc, s)[0];
  const grammarPick = (focusPick && TOPIC_BY_ID[focusPick.topic]) || weakest?.t || untouched || eligible[0];
  const grammarWhy = focusPick ? focusPick.reasons[0] : weakest ? `Your weakest topic so far (${weakest.acc}%)` : `${grammarPick.en} · ${grammarPick.level}`;

  // Exam suggestion: first module of the level's tests that has not been attempted.
  const levelTests = TESTS.filter((t) => t.level === level);
  let examPick: { href: string; label: string } | null = null;
  for (const t of levelTests) {
    const m = t.modules.find((mm) => !s.attempts[`${t.id}/${mm.id}`]);
    if (m) {
      examPick = { href: `/tests/${t.id}/${m.id}`, label: `${t.exam} · ${t.title} · ${MODULE_LABEL[m.id]}` };
      break;
    }
  }

  const attempts = Object.values(s.attempts).filter((a) => a.max > 0);
  const avg = attempts.length ? Math.round(attempts.reduce((n, a) => n + pct(a.score, a.max), 0) / attempts.length) : null;

  const steps: StepInfo[] = [
    {
      key: "words",
      icon: Layers,
      title: "Words lesson",
      detail: due + newLeft > 0 ? `${due} to review · ${newLeft} new${due >= 100 ? " (paused until reviews are down)" : ""}` : "All done for today",
      href: "/words/learn",
      cta: due + newLeft > 0 ? "Start" : "Practise",
      minutes: 6,
      done: due + newLeft === 0,
    },
    {
      key: "grammar",
      icon: BookOpenText,
      title: grammarPick.title,
      detail: grammarWhy,
      href: `/grammar/${grammarPick.id}`,
      cta: "Drill",
      minutes: 5,
      done: (todayLog?.grammar ?? 0) >= 10,
    },
    {
      key: "check",
      icon: CalendarCheck,
      title: "Daily check",
      detail: checkToday ? `Today: ${checkToday.best}/${checkToday.max}. Missed words return in your next lesson` : "15 questions on your weakest words and grammar",
      href: "/check",
      cta: checkToday ? "Retake" : "Check",
      minutes: 6,
      done: !!checkToday,
    },
    {
      key: "exam",
      icon: ClipboardCheck,
      title: "Exam practice",
      detail: examPick ? examPick.label : `All ${level} modules tried. Retake the weakest one`,
      href: examPick ? examPick.href : "/tests",
      cta: "Start",
      minutes: 0,
      done: (todayLog?.test ?? 0) > 0,
    },
  ];
  const next = steps.find((x) => !x.done);
  const doneSteps = steps.filter((x) => x.done).length;

  return (
    <div className="rise">
      <section className="rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm text-muted">
              {new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date())}
            </p>
            <h1 className="mt-1 text-[28px] font-semibold leading-tight tracking-tight sm:text-[36px]">
              {countdown !== null && countdown > 0 ? `${countdown} ${countdown === 1 ? "day" : "days"} to ${level}` : countdown === 0 ? "Exam day. Viel Erfolg!" : `Goethe ${level}`}
            </h1>
            <p className="mt-1.5 flex items-center gap-1.5 text-[15px] text-ink-2">
              <Flame size={16} className={st > 0 ? "text-accent" : "text-muted"} />
              {st > 0 ? `${st} day streak` : "Practise today to start a streak"}
            </p>
          </div>
          <Ring value={(xp / goal) * 100} tone={xp >= goal ? "good" : "accent"} label={`${xp} of ${goal} XP today`}>
            <div className="tabular text-xl font-semibold leading-none">{xp}</div>
            <div className="mt-1 text-[11px] text-muted">of {goal} XP</div>
          </Ring>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-5">
          <Week days={s.days} day={day} />
          <ButtonLink href={next ? next.href : "/play"} size="lg" className="w-full sm:w-auto">
            <span className="truncate">{next ? `Start: ${next.title}` : "All done. Play a round"}</span>
            {next && next.minutes > 0 && <span className="shrink-0 font-normal opacity-70">{next.minutes} min</span>}
            <ArrowRight size={17} className="shrink-0" />
          </ButtonLink>
        </div>
      </section>

      <section className="mt-4 overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
        <div className="flex items-center justify-between px-4 pb-2 pt-4 sm:px-5">
          <h2 className="text-base font-semibold">Today</h2>
          <span className="tabular text-sm text-muted">
            {doneSteps} of {steps.length} done
          </span>
        </div>
        <ol className="divide-y divide-line">
          {steps.map((x) => (
            <StepRow key={x.key} step={x} next={x === next} />
          ))}
        </ol>
      </section>

      <CoachCard doc={coach.doc} state={s} skip={steps.map((x) => x.href)} />

      <Link
        href="/play"
        className="group mt-4 flex items-center gap-4 rounded-2xl bg-accent-soft p-4 sm:p-5"
      >
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface text-accent">
          <Gamepad2 size={18} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-medium">Low on focus? Play for two minutes</div>
          <div className="truncate text-sm text-muted">Match pairs, der/die/das sprint, dictation and 6 more</div>
        </div>
        <ArrowRight size={16} className="text-muted transition-transform group-hover:translate-x-0.5" />
      </Link>

      <SavePrompt progress={hasProgress(s)} />

      <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Words learned", value: learned, hint: `of ${WORD_COUNT}` },
          { label: "Known for good", value: known, hint: "next review 3+ weeks away" },
          { label: "Grammar answers", value: Object.values(s.grammar).reduce((n, g) => n + g.total, 0), hint: "all time" },
          { label: "Test average", value: avg === null ? "–" : `${avg}`, hint: avg === null ? "no test yet" : "points / 100" },
        ].map((x) => (
          <Card key={x.label} className="p-4">
            <div className="text-xs text-muted">{x.label}</div>
            <div className="tabular mt-1 text-2xl font-semibold">{x.value}</div>
            <div className="mt-0.5 text-xs text-muted">{x.hint}</div>
          </Card>
        ))}
      </div>

      {!s.settings.examDate && (
        <Card className="mt-6 flex flex-wrap items-center justify-between gap-3 p-4">
          <p className="text-sm text-ink-2">Set your exam date to see a countdown.</p>
          <Link href="/me">
            <Button size="sm" variant="secondary">
              Set date
            </Button>
          </Link>
        </Card>
      )}
    </div>
  );
}

/** A gentle nudge to create an account once there is progress worth keeping. */
function SavePrompt({ progress }: { progress: boolean }) {
  const { ready, user } = useAuth();
  if (!ready || user || !progress) return null;
  return (
    <Link
      href="/account"
      className="mt-3 flex items-center gap-4 rounded-xl border border-line bg-surface p-4 transition-colors hover:bg-surface-2 sm:p-5"
    >
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-good-soft text-good">
        <CloudUpload size={18} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-medium">Keep your progress safe</div>
        <div className="text-sm text-muted">Right now it lives only in this browser. Create a free account to back it up and learn on any device.</div>
      </div>
      <ArrowRight size={16} className="text-muted" />
    </Link>
  );
}
