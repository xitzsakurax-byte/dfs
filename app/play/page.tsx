"use client";
import Link from "next/link";
import { ArrowRight, Blocks, CalendarCheck, Copy, Flame, Headphones, Link2, Palette, PenLine, Puzzle, TextCursorInput, Zap } from "lucide-react";
import { cn, today } from "@/lib/core";
import { DECKS } from "@/lib/data/words";
import "@/lib/personal";
import { GAMES, defaultSource, poolFor, type GameId } from "@/lib/games";
import { getState, streak, updateSettings, useHydrated, useStore, xpToday } from "@/lib/store";
import { Bar, Card, PageHead, Pill, Segmented } from "@/components/ui";

const ICON: Record<GameId, typeof Zap> = {
  match: Puzzle,
  artikel: Palette,
  blitz: Zap,
  hoeren: Headphones,
  diktat: PenLine,
  luecke: TextCursorInput,
  praep: Link2,
  plural: Copy,
  satzbau: Blocks,
};

const SKILL_TONE = { Vocabulary: "accent", Grammar: "good", Listening: "plain" } as const;

export default function PlayPage() {
  const hydrated = useHydrated();
  const s = useStore((st) => st);
  const day = hydrated ? today() : "";
  const xp = hydrated ? xpToday(s.days, day) : 0;
  const goal = s.settings.dailyXp;
  const st = hydrated ? streak(s.days, day) : 0;
  const source = hydrated ? defaultSource(s) : "B1";
  const learned = Object.keys(s.cards).length;
  const check = hydrated ? s.checks[day] : undefined;
  const quick = ["mine", "B1", "B2", "C1", "formal"] as const;
  const isQuick = (quick as readonly string[]).includes(source);

  return (
    <div>
      <PageHead eyebrow="Spiele" title="Play">
        Short games built from the same words and grammar you study — two minutes each, every answer checked for you. Good for days when a full lesson feels like too much.
      </PageHead>

      <div className="mb-8 grid gap-3 sm:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div className="text-sm font-medium">Daily goal</div>
            <div className="flex items-center gap-1 text-sm text-muted">
              <Flame size={15} className={st > 0 ? "text-accent" : ""} /> {st} day streak
            </div>
          </div>
          <div className="tabular mt-2 text-3xl font-semibold">
            {xp} <span className="text-base font-normal text-muted">/ {goal} XP</span>
          </div>
          <Bar value={(xp / goal) * 100} tone={xp >= goal ? "good" : "accent"} className="mt-3 h-2" />
        </Card>
        <Link href="/check" className="group rounded-xl border-2 border-accent/40 bg-accent-soft p-5 transition-colors hover:border-accent">
          <div className="flex items-center gap-2 text-sm font-medium text-accent-ink">
            <CalendarCheck size={16} /> Daily check
          </div>
          <div className="mt-2 text-lg font-semibold">{check ? `Today: ${check.best}/${check.max}` : "15 questions · words + grammar"}</div>
          <div className="mt-1 inline-flex items-center gap-1 text-sm text-ink-2">
            {check ? "Try to beat it" : "Take today's check"} <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </div>
        </Link>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight">Words to play with</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            value={isQuick ? source : ("" as string)}
            onChange={(v) => updateSettings({ playSource: v })}
            options={[
              { value: "mine", label: `Mine${hydrated ? ` (${learned})` : ""}` },
              { value: "B1", label: "B1" },
              { value: "B2", label: "B2" },
              { value: "C1", label: "C1" },
              { value: "formal", label: "Formal" },
            ]}
          />
          <select
            value={isQuick ? "" : source}
            onChange={(e) => e.target.value && updateSettings({ playSource: e.target.value })}
            className="h-9 rounded-lg border border-line-strong bg-surface px-2 text-sm"
            aria-label="Choose a deck"
          >
            <option value="">One deck…</option>
            {DECKS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </select>
        </div>
      </div>
      {hydrated && source === "mine" && learned < 20 && (
        <p className="-mt-2 mb-4 text-sm text-muted">You have learned {learned} words so far — games top up with words from your level.</p>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {GAMES.map((g) => {
          const Icon = ICON[g.id];
          const best = s.best[g.id] ?? 0;
          const n = hydrated ? poolFor(g, source, getState(), 0).length : 0;
          return (
            <Link
              key={g.id}
              href={`/play/${g.id}`}
              className="group flex flex-col rounded-xl border border-line bg-surface p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-ink/25"
            >
              <div className="flex items-start justify-between gap-3">
                <div className={cn("grid h-11 w-11 place-items-center rounded-xl", g.skill === "Grammar" ? "bg-good-soft text-good" : g.skill === "Listening" ? "bg-xp-soft text-xp" : "bg-accent-soft text-accent")}>
                  <Icon size={22} />
                </div>
                <Pill tone={SKILL_TONE[g.skill]}>{g.skill}</Pill>
              </div>
              <div className="mt-3 font-semibold">{g.title}</div>
              <div className="de text-sm text-muted">{g.de}</div>
              <p className="mt-2 flex-1 text-sm leading-snug text-ink-2">{g.blurb}</p>
              <div className="mt-3 flex items-center justify-between text-xs text-muted">
                <span>{hydrated ? `${n} words` : ""}</span>
                <span className="tabular">{best ? `Best ${best}` : "Not played yet"}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
