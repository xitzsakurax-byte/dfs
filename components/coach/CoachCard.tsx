"use client";
// Today's personal plan: the pathway day from the B1 Tutor (tick its tasks here; the Mac
// writes them into the widget), plus what to do on the website to support it. Shown on
// Today and on /plan.
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BookOpenText, CalendarCheck, Check, Coffee, Gamepad2, Layers, Loader2, PenLine, Route, TriangleAlert } from "lucide-react";
import { cn, today } from "@/lib/core";
import { examGaps, keptDebts, pathMap, pathStatus, PASS, recommendations, SKILL_LABEL, skillOf, tickTask, useCoach, type CoachDoc, type PlanTask, type Rec } from "@/lib/coach";
import { updateSettings, type State } from "@/lib/store";

const REC_ICON = { grammar: BookOpenText, words: Layers, play: Gamepad2, write: PenLine, check: CalendarCheck } as const;

export function RecList({ recs }: { recs: Rec[] }) {
  return (
    <ul className="space-y-2">
      {recs.map((r) => {
        const Icon = REC_ICON[r.kind];
        return (
          <li key={r.key}>
            <Link
              href={r.href}
              onClick={() => r.playSource && updateSettings({ playSource: r.playSource })}
              className="group flex items-start gap-3 rounded-lg border border-line bg-surface p-3 transition-colors hover:border-ink/25 hover:bg-surface-2"
            >
              <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent-soft text-accent-ink">
                <Icon size={15} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="font-medium">{r.title}</span>
                  <span className="shrink-0 text-xs text-muted">~{r.minutes} min</span>
                </span>
                <span className="mt-0.5 block text-sm leading-snug text-ink-2">{r.why}</span>
              </span>
              <ArrowRight size={15} className="mt-2 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** One pathway task as a tick box. The tick is saved to the account and reaches the Mac. */
export function TaskTick({
  task,
  done,
  busy,
  readOnly,
  prefix,
  onTick,
}: {
  task: PlanTask;
  done: boolean;
  busy: boolean;
  readOnly?: boolean;
  prefix?: string;
  onTick?: (id: string) => void;
}) {
  const box = (
    <span
      aria-hidden
      className={cn(
        "mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border transition-colors",
        done ? "border-good bg-good text-white dark:text-bg" : "border-line-strong bg-surface",
        readOnly && !done && "border-dashed",
      )}
    >
      {busy ? <Loader2 size={12} className="animate-spin" /> : done ? <Check size={13} strokeWidth={3} /> : null}
    </span>
  );
  const text = (
    <span className={cn("min-w-0", done && "text-muted line-through")}>
      {prefix && <span className="tabular text-muted">{prefix} · </span>}
      {task.title}
      {task.detail && <span className="text-muted"> · {task.detail}</span>}
    </span>
  );
  if (readOnly) return <li className="flex items-start gap-2.5 px-1.5 py-1.5 text-sm">{box}{text}</li>;
  return (
    <li>
      <button
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-busy={busy || undefined}
        disabled={busy}
        onClick={() => {
          onTick?.(task.id);
          void tickTask(task.id, !done);
        }}
        className="flex w-full items-start gap-2.5 rounded-md px-1.5 py-1.5 text-left text-sm transition-colors hover:bg-surface disabled:cursor-progress"
      >
        {box}
        {text}
      </button>
    </li>
  );
}

/** The last failed tick, shown under the list that holds that task. */
export function TickError({ ids }: { ids: string[] }) {
  const { tickError, tickErrorFor } = useCoach();
  if (!tickError || !tickErrorFor || !ids.includes(tickErrorFor)) return null;
  return (
    <p role="alert" className="mt-2 flex items-center gap-1.5 text-sm text-bad">
      <TriangleAlert size={14} className="shrink-0" /> {tickError}
    </p>
  );
}

const DEBTS_SHOWN = 4;

export function PathLine({ doc }: { doc: CoachDoc }) {
  const coach = useCoach();
  const [allDebts, setAllDebts] = useState(false);
  // Debts ticked here stay in the list (struck through) so a wrong tap can be undone in place.
  const [kept, setKept] = useState<string[]>([]);
  const day = today();
  const p = pathStatus(doc, day);
  const focus = p.focus;
  const level = (focus && pathMap(doc, day).find((m) => m.day === focus.day)?.level) || "B1";
  const rows = keptDebts(doc, p.debts, kept);
  const debts = allDebts ? rows : rows.slice(0, DEBTS_SHOWN);
  const keep = (id: string) => setKept((k) => (k.includes(id) ? k : [...k, id]));
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Route size={16} className="text-accent" />
          {level} pathway ·{" "}
          {!p.started ? "starts soon" : p.finished ? "finished" : p.isRest ? `rest day — next: day ${focus?.day}` : `day ${p.dayNo} of ${doc.plan.days.length}`}
        </div>
        <span className="tabular text-xs text-muted">
          {p.doneCount}/{p.total} tasks done
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
        <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${(p.doneCount / Math.max(1, p.total)) * 100}%` }} />
      </div>
      {focus && (
        <div className="mt-3 rounded-lg bg-surface-2 p-2.5 sm:p-3">
          <div className="flex items-center gap-1.5 px-1.5 text-xs font-medium uppercase tracking-wider text-muted">
            {p.isRest && <Coffee size={13} />}
            {p.focusIsToday ? "Today in the B1 Tutor" : "Next in the B1 Tutor"} · {focus.theme}
          </div>
          <ul className="mt-1">
            {focus.tasks.map((t) => (
              <TaskTick key={t.id} task={t} done={!!doc.state.done[t.id]} busy={coach.saving.includes(t.id)} />
            ))}
          </ul>
        </div>
      )}
      {rows.length > 0 && (
        <div className={cn("mt-2 rounded-lg p-2.5 sm:p-3", p.debts.length ? "bg-bad-soft" : "bg-good-soft")}>
          <div className={cn("flex items-center gap-1.5 px-1.5 text-xs font-medium uppercase tracking-wider", p.debts.length ? "text-bad" : "text-good")}>
            {p.debts.length ? (
              <>
                <TriangleAlert size={13} /> Still open · do these first ({p.debts.length})
              </>
            ) : (
              <>
                <Check size={13} strokeWidth={3} /> All caught up
              </>
            )}
          </div>
          <ul className="mt-1">
            {debts.map((d) => (
              <TaskTick key={d.task.id} task={d.task} prefix={`Day ${d.day}`} done={!!doc.state.done[d.task.id]} busy={coach.saving.includes(d.task.id)} onTick={keep} />
            ))}
          </ul>
          {rows.length > DEBTS_SHOWN && (
            <button type="button" onClick={() => setAllDebts(!allDebts)} className={cn("mt-1 px-1.5 text-sm underline underline-offset-2", p.debts.length ? "text-bad" : "text-good")}>
              {allDebts ? "Show fewer" : `Show all ${rows.length}`}
            </button>
          )}
        </div>
      )}
      <TickError ids={[...(focus?.tasks.map((t) => t.id) ?? []), ...debts.map((d) => d.task.id)]} />
    </div>
  );
}

export function ExamGapLine({ doc }: { doc: CoachDoc }) {
  const gaps = examGaps(doc);
  if (!gaps.length) return null;
  const name = { lesen: "Lesen", hoeren: "Hören", schreiben: "Schreiben", sprechen: "Sprechen" } as const;
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {gaps.map((g) => (
        <div key={g.skill} className={cn("rounded-lg border p-2.5", g.gap > 0 ? "border-bad/30 bg-bad-soft" : "border-good/30 bg-good-soft")}>
          <div className="text-[11px] font-medium uppercase tracking-wider text-muted">{name[g.skill]}</div>
          <div className="tabular text-lg font-semibold">
            {g.score}
            <span className="text-xs font-normal text-muted">/100</span>
          </div>
          <div className={cn("text-xs", g.gap > 0 ? "text-bad" : "text-good")}>{g.gap > 0 ? `${g.gap} to ${PASS}` : "passed"}</div>
        </div>
      ))}
    </div>
  );
}

/** The pathway on Today. `skip` holds the pages the daily steps already link to. */
export function CoachCard({ doc, state, skip }: { doc: CoachDoc | null; state: State; skip: string[] }) {
  const recs = recommendations(doc, state, today()).filter((r) => !skip.includes(r.href));
  if (!doc && !recs.length) return null;
  return (
    <section className="mt-4 rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold">{doc ? "B1 Tutor pathway" : "Picked from your mistakes"}</h2>
        <Link href="/plan" className="inline-flex items-center gap-1 text-sm text-ink-2 hover:text-ink">
          Full plan <ArrowRight size={14} />
        </Link>
      </div>
      {doc && (
        <div className={cn(recs.length > 0 && "mb-4")}>
          <PathLine doc={doc} />
        </div>
      )}
      {doc && recs.length > 0 && <div className="mb-2 text-xs font-medium uppercase tracking-wider text-muted">Extra practice{doc.plan.days.length ? ` for ${skillLabel(doc)}` : ""}</div>}
      <RecList recs={recs} />
    </section>
  );
}

function skillLabel(doc: CoachDoc): string {
  const p = pathStatus(doc, today());
  if (!p.focus) return "your pathway";
  return SKILL_LABEL[skillOf(p.focus.theme)];
}
