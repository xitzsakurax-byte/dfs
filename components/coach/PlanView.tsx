"use client";
// /plan — everything the personal coach knows: pathway, exam gaps, error profile,
// your words from vocab.md, and what the website noticed (which the B1 Tutor reads too).
import Link from "next/link";
import { useEffect } from "react";
import { BookOpenText, Eye, Layers, LogIn, PenLine, Route } from "lucide-react";
import { cn, today } from "@/lib/core";
import { focusTopics, loadCoach, MY_DECK, recommendations, useCoach, weakKinds, topicForLog } from "@/lib/coach";
import { TOPIC_BY_ID } from "@/lib/data/grammar";
import { DECK_BY_ID, WORD_BY_ID } from "@/lib/data/words";
import { useHydrated, useStore } from "@/lib/store";
import { startSync, useAuth } from "@/lib/sync";
import { Bar, ButtonLink, Card, PageHead, Pill } from "@/components/ui";
import { ExamGapLine, PathLine, RecList } from "./CoachCard";

function H({ icon: Icon, children }: { icon: React.ElementType; children: React.ReactNode }) {
  return (
    <h2 className="mb-3 mt-8 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-muted">
      <Icon size={15} /> {children}
    </h2>
  );
}

export function PlanView() {
  const hydrated = useHydrated();
  const { ready, user } = useAuth();
  const coach = useCoach();
  const s = useStore((st) => st);

  useEffect(() => {
    void startSync().catch(() => {});
  }, []);

  if (!hydrated) return <div className="py-24" />;
  const doc = coach.doc;
  const day = today();
  const recs = recommendations(doc, s, day);
  const focus = focusTopics(doc, s);
  const weak = weakKinds(s);
  const myDeck = DECK_BY_ID[MY_DECK];
  const myLearned = myDeck ? myDeck.words.filter((w) => s.cards[w.id]).length : 0;
  const mistakes = s.mistakes.slice(-12).reverse();

  return (
    <div className="mx-auto max-w-3xl">
      <PageHead eyebrow="Mein Plan" title="Your personal plan">
        Built from your B1 Tutor (pathway, error log, vocab.md) and from every answer you give here. It updates after each lesson, game, check and drill.
      </PageHead>

      {!ready ? null : !user ? (
        <Card className="mb-6 flex flex-wrap items-center justify-between gap-3 p-4">
          <span className="text-sm text-ink-2">Sign in to load your B1 Tutor pathway, error log and words. Until then the plan uses this browser&apos;s answers only.</span>
          <ButtonLink href="/account" size="sm">
            <LogIn size={14} /> Sign in
          </ButtonLink>
        </Card>
      ) : !doc && coach.status !== "loading" ? (
        <Card className="mb-6 p-4 text-sm text-ink-2">
          No B1 Tutor data yet. In the B1 Tutor (Claude Code), ask: <span className="font-medium text-ink">“đồng bộ lên web”</span> — it runs <code className="rounded bg-surface-2 px-1">tools/web_sync.py</code> and sends your pathway, error log and words here.
          <button className="ml-2 underline" onClick={() => void loadCoach()}>
            Check again
          </button>
        </Card>
      ) : null}

      {doc && (
        <>
          <Card className="p-4 sm:p-5">
            <PathLine doc={doc} />
            <p className="mt-3 text-xs text-muted">Synced from the B1 Tutor {doc.pushedAt ? new Date(doc.pushedAt).toLocaleString() : ""}. Tick tasks in the B1 Pathway widget or tell the tutor; the website follows.</p>
          </Card>
          {doc.exam && (
            <>
              <H icon={Route}>Exam result{doc.exam.date ? ` · ${doc.exam.date}` : ""}</H>
              <ExamGapLine doc={doc} />
              <p className="mt-2 text-xs text-muted">60 points per module to pass. The plan gives the biggest gap a slot every day.</p>
            </>
          )}
        </>
      )}

      <H icon={PenLine}>Do now</H>
      <RecList recs={recs} />

      <H icon={BookOpenText}>Your error groups</H>
      <div className="grid gap-2 sm:grid-cols-2">
        {focus.slice(0, 10).map((t) => (
          <Link key={t.topic} href={`/grammar/${t.topic}`} className="rounded-xl border border-line bg-surface p-3.5 shadow-card transition-colors hover:border-ink/25">
            <div className="flex items-start justify-between gap-2">
              <span className="font-medium leading-snug">{t.title}</span>
              {t.acc !== null ? <Pill tone={t.acc >= 0.85 ? "good" : t.acc >= 0.65 ? "plain" : "bad"}>{Math.round(t.acc * 100)}%</Pill> : <Pill>new</Pill>}
            </div>
            <div className="mt-1 text-xs text-muted">{t.reasons.join(" · ")}</div>
          </Link>
        ))}
        {!focus.length && <p className="text-sm text-muted">No error groups yet — they appear after your first drills or once the B1 Tutor is synced.</p>}
      </div>

      {doc && doc.errors.groups.length > 0 && (
        <details className="mt-3 rounded-xl border border-line bg-surface p-4 text-sm">
          <summary className="cursor-pointer font-medium">The six Schreiben error groups from your error log</summary>
          <ol className="mt-3 space-y-2.5">
            {doc.errors.groups.map((g) => (
              <li key={g.n}>
                <div className="font-medium">
                  {g.n}. {g.group}
                </div>
                <div className="text-ink-2">{g.rule}</div>
                <div className="text-xs text-muted">{g.seen}</div>
              </li>
            ))}
          </ol>
        </details>
      )}

      {doc && doc.errors.log.length > 0 && (
        <details className="mt-3 rounded-xl border border-line bg-surface p-4 text-sm">
          <summary className="cursor-pointer font-medium">Lesen traps you fell into ({doc.errors.log.length})</summary>
          <ul className="mt-3 divide-y divide-line">
            {doc.errors.log.map((r, i) => (
              <li key={i} className="py-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-medium">{r.type}</span>
                  <Link href={`/grammar/${topicForLog(r.type)}`} className="text-xs text-ink-2 underline">
                    drill: {TOPIC_BY_ID[topicForLog(r.type)]?.title}
                  </Link>
                </div>
                <div className="text-xs text-muted">
                  {r.date} · {r.where}
                </div>
                <div className="mt-0.5">
                  <span className="text-bad">{r.wrong}</span> → <span className="text-good">{r.right}</span>
                </div>
              </li>
            ))}
          </ul>
        </details>
      )}

      {myDeck && (
        <>
          <H icon={Layers}>Your words (vocab.md)</H>
          <Card className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-medium">
                  {myLearned} of {myDeck.words.length} learned here
                </div>
                <div className="text-xs text-muted">Your meanings and the sentence from the book. Words the app already had keep one card.</div>
              </div>
              <ButtonLink href={`/words/learn?deck=${MY_DECK}`} size="sm">
                Learn your words
              </ButtonLink>
            </div>
            <Bar value={(myLearned / Math.max(1, myDeck.words.length)) * 100} tone="good" className="mt-3" />
          </Card>
        </>
      )}

      <H icon={Eye}>What the website noticed</H>
      <Card className="p-4 text-sm">
        {weak.length ? (
          <ul className="mb-3 space-y-1.5">
            {weak.slice(0, 5).map((k) => (
              <li key={k.k} className="flex items-center justify-between gap-3">
                <span>{k.label}</span>
                <span className={cn("tabular", k.acc < 0.6 ? "text-bad" : "text-ink-2")}>
                  {Math.round(k.acc * 100)}% of last {k.n}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mb-3 text-muted">No weak exercise type yet — under 80 % right on at least 6 answers shows up here.</p>
        )}
        {mistakes.length > 0 && (
          <>
            <div className="mb-1.5 text-xs font-medium uppercase tracking-wider text-muted">Latest mistakes</div>
            <ul className="divide-y divide-line">
              {mistakes.map((m, i) => {
                const w = WORD_BY_ID[m.w];
                const label = w ? w.de : m.k.startsWith("grammar:") ? (TOPIC_BY_ID[m.k.slice(8)]?.title ?? m.k) : m.w;
                return (
                  <li key={i} className="flex flex-wrap items-baseline justify-between gap-x-3 py-1.5">
                    <span className="de">{label}</span>
                    <span className="text-xs">
                      <span className="text-bad line-through">{m.g || "—"}</span> → <span className="text-good">{m.a}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        )}
        <p className="mt-3 text-xs text-muted">Your B1 Tutor reads these mistakes too, so it can start a session with exactly what went wrong here.</p>
      </Card>
    </div>
  );
}
