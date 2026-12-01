"use client";
// Today's personal plan: the B1 Pathway day from the B1 Tutor, plus what to do on the
// website to support it. Shown on Today and on /plan.
import Link from "next/link";
import { ArrowRight, BookOpenText, CalendarCheck, Coffee, Gamepad2, Layers, PenLine, Route, TriangleAlert } from "lucide-react";
import { cn, today } from "@/lib/core";
import { examGaps, pathStatus, PASS, recommendations, skillOf, type CoachDoc, type Rec } from "@/lib/coach";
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

export function PathLine({ doc }: { doc: CoachDoc }) {
  const day = today();
  const p = pathStatus(doc, day);
  const focus = p.focus;
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Route size={16} className="text-accent" />
          B1 Pathway ·{" "}
          {!p.started ? "starts soon" : p.finished ? "finished" : p.isRest ? `rest day — next: day ${focus?.day}` : `day ${p.dayNo} of ${doc.plan.days.length}`}
        </div>
        <span className="tabular text-xs text-muted">
          {p.doneCount}/{p.total} tasks done
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
        <div className="h-full rounded-full bg-accent" style={{ width: `${(p.doneCount / Math.max(1, p.total)) * 100}%` }} />
      </div>
      {focus && (
        <div className="mt-3 rounded-lg bg-surface-2 p-3">
          <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted">
            {p.isRest && <Coffee size={13} />}
            {p.focusIsToday ? "Today in the B1 Tutor" : "Next in the B1 Tutor"} · {focus.theme}
          </div>
          <ul className="mt-1.5 space-y-1 text-sm">
            {focus.tasks.map((t) => (
              <li key={t.id} className={cn("flex gap-2", !!doc.state.done[t.id] && "text-muted line-through")}>
                <span>{doc.state.done[t.id] ? "✓" : "○"}</span>
                <span>
                  {t.title} <span className="text-muted">· {t.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {p.debts.length > 0 && (
        <div className="mt-2 flex items-start gap-2 rounded-lg bg-bad-soft p-3 text-sm text-bad">
          <TriangleAlert size={15} className="mt-0.5 shrink-0" />
          <span>
            Still open: {p.debts.map((d) => d.task.title).join(" · ")} — do these first in the B1 Tutor.
          </span>
        </div>
      )}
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

/** The card on Today. Without B1 Tutor data it still personalises from this website's mistakes. */
export function CoachCard({ doc, state }: { doc: CoachDoc | null; state: State }) {
  const recs = recommendations(doc, state, today());
  if (!doc && !recs.length) return null;
  return (
    <section className="mb-6 rounded-2xl border border-accent/30 bg-surface p-4 shadow-card sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold">Your plan for today</h2>
        <Link href="/plan" className="inline-flex items-center gap-1 text-sm text-ink-2 hover:text-ink">
          Full plan <ArrowRight size={14} />
        </Link>
      </div>
      {doc && (
        <div className="mb-4 space-y-3">
          <PathLine doc={doc} />
        </div>
      )}
      <div className="mb-2 text-xs font-medium uppercase tracking-wider text-muted">On the website{doc?.plan.days.length ? ` · supports ${skillLabel(doc)}` : ""}</div>
      <RecList recs={recs} />
    </section>
  );
}

function skillLabel(doc: CoachDoc): string {
  const p = pathStatus(doc, today());
  if (!p.focus) return "your pathway";
  return { lesen: "Lesen", hoeren: "Hören", schreiben: "Schreiben", review: "review", final: "your review" }[skillOf(p.focus.theme)];
}
