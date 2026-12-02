"use client";
// The whole pathway on /plan: one small square per study day, grouped by level (B1 → B2 → C1).
// Tap a square to see that day's tasks; days up to today can be ticked.
import { useState } from "react";
import { Flag, X } from "lucide-react";
import { cn, today } from "@/lib/core";
import { pathMap, pathStatus, SKILL_LABEL, useCoach, type CoachDoc, type MapDay, type PathLevel } from "@/lib/coach";
import { TaskTick, TickError } from "./CoachCard";

const LEVELS: PathLevel[] = ["B1", "B2", "C1"];

const SQUARE: Record<MapDay["state"], string> = {
  done: "bg-good text-white dark:text-bg",
  debt: "bg-bad-soft text-bad ring-1 ring-inset ring-bad/45",
  today: "bg-accent-soft text-accent-ink ring-2 ring-accent",
  next: "bg-accent-soft text-accent-ink ring-1 ring-accent",
  future: "bg-surface-2 text-muted",
};

const STATE_LABEL: Record<MapDay["state"], string> = { done: "done", debt: "still open", today: "today", next: "next", future: "coming up" };

function fmtDate(d: string): string {
  if (!d) return "";
  return new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
}

function Square({ m, open, onClick }: { m: MapDay; open: boolean; onClick?: () => void }) {
  const exam = m.skill === "exam";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={open}
      aria-label={`Day ${m.day}, ${fmtDate(m.date)}: ${m.theme} — ${STATE_LABEL[m.state]}, ${m.done} of ${m.total} tasks`}
      title={`Day ${m.day} · ${m.theme}`}
      className={cn(
        "tabular relative grid h-7 w-7 place-items-center rounded-[6px] text-[10px] font-medium transition-transform active:scale-95",
        SQUARE[m.state],
        exam && m.state === "future" && "text-ink ring-1 ring-inset ring-ink/35",
        open && "outline-2 outline-offset-2 outline-ink",
      )}
    >
      {exam ? <Flag size={13} strokeWidth={2.5} /> : m.day}
      {m.skill === "mock" && <span aria-hidden className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border border-surface bg-accent" />}
    </button>
  );
}

function Legend() {
  const item = (cls: string, label: string, inner?: React.ReactNode) => (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden className={cn("relative grid h-3.5 w-3.5 place-items-center rounded-[4px]", cls)}>
        {inner}
      </span>
      {label}
    </span>
  );
  return (
    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted">
      {item(SQUARE.done, "done")}
      {item(SQUARE.debt, "still open")}
      {item(SQUARE.today, "today")}
      {item(SQUARE.future, "coming up")}
      {item(SQUARE.future, "mock exam", <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-accent" />)}
      {item("text-ink", "exam day", <Flag size={11} strokeWidth={2.5} />)}
    </div>
  );
}

export function PathMap({ doc }: { doc: CoachDoc }) {
  const coach = useCoach();
  const [open, setOpen] = useState<number | null>(null);
  const day = today();
  const map = pathMap(doc, day);
  const focusDay = pathStatus(doc, day).focus?.day ?? 0;
  const groups = LEVELS.map((lv) => ({ lv, days: map.filter((m) => m.level === lv) })).filter((g) => g.days.length);

  return (
    <div>
      {groups.map(({ lv, days }) => {
        const done = days.reduce((n, m) => n + m.done, 0);
        const total = days.reduce((n, m) => n + m.total, 0);
        const exam = days.find((m) => m.skill === "exam");
        const sel = days.find((m) => m.day === open);
        return (
          <section key={lv} className="mt-4 first:mt-0" aria-label={`${lv} pathway`}>
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
              <h3 className="text-sm font-semibold">
                {lv} <span className="font-normal text-muted">· days {days[0].day}–{days[days.length - 1].day}</span>
              </h3>
              <span className="tabular text-xs text-muted">
                {done}/{total} tasks{exam?.date ? ` · exam ${exam.state === "future" ? "≈ " : ""}${fmtDate(exam.date)}` : ""}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {days.map((m) => (
                <Square key={m.day} m={m} open={open === m.day} onClick={() => setOpen(open === m.day ? null : m.day)} />
              ))}
            </div>
            {sel && <DayPanel doc={doc} m={sel} editable={sel.day <= focusDay} saving={coach.saving} onClose={() => setOpen(null)} />}
          </section>
        );
      })}
      <Legend />
    </div>
  );
}

function DayPanel({ doc, m, editable, saving, onClose }: { doc: CoachDoc; m: MapDay; editable: boolean; saving: string[]; onClose: () => void }) {
  const d = doc.plan.days.find((x) => x.day === m.day);
  if (!d) return null;
  return (
    <div className="mt-3 rounded-lg border border-line bg-surface-2 p-2.5 sm:p-3">
      <div className="flex items-start justify-between gap-2 px-1.5">
        <div className="min-w-0">
          <div className="text-xs text-muted">
            Day {m.day}
            {m.date && ` · ${fmtDate(m.date)}`}
            {m.state === "future" && m.date && " (if no more rest days)"} · {SKILL_LABEL[m.skill]}
          </div>
          <div className="font-medium leading-snug">{m.theme}</div>
        </div>
        <button type="button" onClick={onClose} aria-label="Close day" className="-m-1 shrink-0 rounded-md p-1 text-muted hover:bg-surface hover:text-ink">
          <X size={16} />
        </button>
      </div>
      <ul className="mt-1">
        {d.tasks.map((t) => (
          <TaskTick key={t.id} task={t} done={!!doc.state.done[t.id]} busy={saving.includes(t.id)} readOnly={!editable} />
        ))}
      </ul>
      {!editable && <p className="mt-1 px-1.5 text-xs text-muted">A day still ahead — its ticks open when you get there.</p>}
      {editable && <TickError ids={d.tasks.map((t) => t.id)} />}
    </div>
  );
}
