"use client";
// Renders one exercise (lesson, daily check). Answers are checked automatically —
// no self-grading. The parent owns the flow and shows <Feedback> after an answer.
import { useEffect, useRef, useState } from "react";
import { Check, Lightbulb, Snail, Volume2, X } from "lucide-react";
import { cn, norm } from "@/lib/core";
import { DECK_BY_ID, headword } from "@/lib/data/words";
import { KIND_LABEL, check, solution, type Ex, type Verdict } from "@/lib/exercises";
import { say } from "@/lib/speech";
import { useStore } from "@/lib/store";
import { articleOf, nounInfo } from "@/lib/wordtools";
import { Button, Pill, SpeakButton } from "@/components/ui";

export type Answered = { given: string; verdict: Verdict } | null;

const ART_TONE = { der: "text-der", die: "text-die", das: "text-das" } as const;

/** A German headword with its article coloured by gender (der blue, die red, das green). */
export function Gendered({ de, className }: { de: string; className?: string }) {
  const a = articleOf(de);
  if (!a) return <span className={className}>{de}</span>;
  const rest = de.slice(a.length);
  return (
    <span className={className}>
      <span className={cn("font-semibold", ART_TONE[a])}>{a}</span>
      {rest}
    </span>
  );
}

function useSpeak() {
  const rate = useStore((s) => s.settings.rate);
  const voice = useStore((s) => s.settings.voice);
  return (text: string, slow = false) => say(text, slow ? rate * 0.7 : rate, voice);
}

function Options({
  options,
  answer,
  answered,
  onPick,
  de = true,
  cols = 2,
}: {
  options: string[];
  answer: string;
  answered: Answered;
  onPick: (o: string) => void;
  de?: boolean;
  cols?: 1 | 2 | 3;
}) {
  useEffect(() => {
    if (answered) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      const n = Number(e.key);
      if (n >= 1 && n <= options.length) onPick(options[n - 1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answered, options, onPick]);

  return (
    <div className={cn("grid gap-2.5", cols === 2 && "sm:grid-cols-2", cols === 3 && "grid-cols-3")}>
      {options.map((o, i) => {
        const isAns = norm(o) === norm(answer);
        const chosen = answered && norm(answered.given) === norm(o);
        return (
          <button
            key={o}
            type="button"
            disabled={!!answered}
            onClick={() => onPick(o)}
            className={cn(
              "flex min-h-14 items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-[17px] transition-colors",
              de && "de",
              !answered && "border-line-strong bg-surface hover:border-ink/40 hover:bg-surface-2 active:scale-[0.99]",
              answered && isAns && "border-good bg-good-soft text-good",
              answered && chosen && !isAns && "shake border-bad bg-bad-soft text-bad",
              answered && !chosen && !isAns && "border-line opacity-45",
            )}
          >
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-line font-sans text-xs text-muted">{i + 1}</span>
            <span className="min-w-0 flex-1">{o}</span>
          </button>
        );
      })}
    </div>
  );
}

function Prompt({ children }: { children: React.ReactNode }) {
  return <p className="mb-4 text-sm font-medium text-muted">{children}</p>;
}

export function ExerciseView({ ex, answered, onAnswer }: { ex: Ex; answered: Answered; onAnswer: (given: string) => void }) {
  const speak = useSpeak();
  const [typed, setTyped] = useState("");
  const [picked, setPicked] = useState<number[]>([]);
  const [hint, setHint] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Read the word aloud where hearing it is part of the exercise.
  useEffect(() => {
    if (ex.kind === "intro" || ex.kind === "meaning" || ex.kind === "listen" || ex.kind === "dictation") speak(headword(ex.w.de));
    if (ex.kind === "type" || ex.kind === "dictation") inputRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ex]);

  const label = KIND_LABEL[ex.kind];

  if (ex.kind === "intro") {
    const w = ex.w;
    const n = nounInfo(w.de);
    return (
      <div className="pop">
        <div className="mb-5 flex items-center gap-2">
          <Pill tone="accent">New word</Pill>
          <Pill>{w.level}</Pill>
          <Pill>{DECK_BY_ID[w.deck]?.de}</Pill>
        </div>
        <div className="flex items-center gap-2">
          <Gendered de={headword(w.de)} className="de text-[34px] font-medium leading-tight sm:text-[40px]" />
          <SpeakButton text={headword(w.de)} size={20} />
        </div>
        {w.de !== headword(w.de) && (!n || w.de.includes("(")) && <p className="de mt-1 text-muted">{w.de}</p>}
        {n?.plural && !n.pluralOnly && <p className="mt-1 text-sm text-muted">Plural: die {n.plural}</p>}
        <p className="mt-4 text-xl text-ink-2">{w.en}</p>
        {w.ex && (
          <div className="mt-6 flex items-start gap-2 rounded-xl bg-surface-2/70 p-4">
            <p className="de flex-1 text-[17px] leading-relaxed">{w.ex}</p>
            <SpeakButton text={w.ex} />
          </div>
        )}
        {articleOf(w.de) && (
          <p className="mt-4 text-xs text-muted">
            Colours: <span className="font-semibold text-der">der</span> · <span className="font-semibold text-die">die</span> · <span className="font-semibold text-das">das</span> — learn the article together with the noun.
          </p>
        )}
      </div>
    );
  }

  if (ex.kind === "meaning") {
    return (
      <div>
        <Prompt>{label}</Prompt>
        <div className="mb-7 flex items-center gap-2">
          <Gendered de={headword(ex.w.de)} className="de text-3xl font-medium leading-tight sm:text-4xl" />
          <SpeakButton text={headword(ex.w.de)} size={20} />
        </div>
        <Options options={ex.options} answer={ex.answer} answered={answered} onPick={onAnswer} de={false} />
      </div>
    );
  }

  if (ex.kind === "recall") {
    return (
      <div>
        <Prompt>{label}</Prompt>
        <p className="mb-7 text-2xl font-semibold tracking-tight sm:text-3xl">{ex.w.en}</p>
        <Options options={ex.options} answer={ex.answer} answered={answered} onPick={onAnswer} />
      </div>
    );
  }

  if (ex.kind === "listen") {
    return (
      <div>
        <Prompt>{label}</Prompt>
        <div className="mb-7 flex items-center gap-3">
          <button
            type="button"
            onClick={() => speak(headword(ex.w.de))}
            className="grid h-20 w-20 place-items-center rounded-2xl bg-accent text-white shadow-card transition-transform active:scale-95 dark:text-bg"
            aria-label="Play again"
          >
            <Volume2 size={34} />
          </button>
          <button
            type="button"
            onClick={() => speak(headword(ex.w.de), true)}
            className="grid h-12 w-12 place-items-center rounded-xl border border-line-strong text-ink-2 hover:bg-surface-2"
            aria-label="Play slowly"
            title="Slowly"
          >
            <Snail size={20} />
          </button>
          {answered && <Gendered de={headword(ex.w.de)} className="de ml-2 text-2xl font-medium" />}
        </div>
        <Options options={ex.options} answer={ex.answer} answered={answered} onPick={onAnswer} de={false} />
      </div>
    );
  }

  if (ex.kind === "article") {
    return (
      <div>
        <Prompt>{label}</Prompt>
        <p className="de mb-1 text-4xl font-medium">
          {answered ? <span className={cn("font-semibold", ART_TONE[ex.answer])}>{ex.answer} </span> : <span className="text-muted">___ </span>}
          {ex.noun}
        </p>
        <p className="mb-7 text-ink-2">{ex.w.en}</p>
        <div className="grid grid-cols-3 gap-2.5">
          {(["der", "die", "das"] as const).map((a, i) => {
            const isAns = a === ex.answer;
            const chosen = answered?.given === a;
            return (
              <button
                key={a}
                type="button"
                disabled={!!answered}
                onClick={() => onAnswer(a)}
                className={cn(
                  "de rounded-xl border-2 py-5 text-2xl font-semibold transition-colors",
                  ART_TONE[a],
                  !answered && "border-line-strong bg-surface hover:bg-surface-2",
                  answered && isAns && "border-good bg-good-soft",
                  answered && chosen && !isAns && "shake border-bad bg-bad-soft",
                  answered && !chosen && !isAns && "border-line opacity-40",
                )}
              >
                {a}
                <span className="mt-1 block font-sans text-[11px] font-normal text-muted">{i + 1}</span>
              </button>
            );
          })}
        </div>
        <ArticleKeys answered={answered} onAnswer={onAnswer} />
      </div>
    );
  }

  if (ex.kind === "plural") {
    const a = articleOf(ex.w.de);
    return (
      <div>
        <Prompt>{label}</Prompt>
        <p className="de text-3xl font-medium">
          {a && <span className={cn("font-semibold", ART_TONE[a])}>{a}</span>} {ex.noun} <span className="text-muted">→</span> <span className="font-semibold text-die">die</span> …?
        </p>
        <p className="mb-7 mt-1 text-ink-2">{ex.w.en}</p>
        <Options options={ex.options} answer={ex.answer} answered={answered} onPick={onAnswer} />
      </div>
    );
  }

  if (ex.kind === "prep") {
    return (
      <div>
        <Prompt>{label}</Prompt>
        <p className="de text-3xl font-medium">
          {ex.stem} <span className="text-muted">___</span>
        </p>
        <p className="mt-1 text-ink-2">{ex.w.en}</p>
        {ex.sentence && <p className="de mt-4 rounded-xl bg-surface-2/70 p-4 text-[17px] leading-relaxed">{answered ? ex.w.ex : ex.sentence}</p>}
        <div className="mt-6">
          <Options options={ex.options} answer={ex.answer} answered={answered} onPick={onAnswer} />
        </div>
      </div>
    );
  }

  if (ex.kind === "case") {
    return (
      <div>
        <Prompt>{label}</Prompt>
        <p className="de text-3xl font-medium">
          {ex.prep} <span className="text-muted">+ ?</span>
        </p>
        <p className="mb-7 mt-1 text-ink-2">{ex.w.en}</p>
        <Options options={ex.options} answer={ex.answer} answered={answered} onPick={onAnswer} de={false} cols={3} />
      </div>
    );
  }

  if (ex.kind === "gap") {
    return (
      <div>
        <Prompt>{label}</Prompt>
        <p className="de mb-3 text-[22px] leading-relaxed">
          {ex.gap.before}
          <span
            className={cn(
              "mx-0.5 inline-block min-w-20 border-b-2 px-1 text-center font-medium",
              !answered && "border-ink/30 text-transparent",
              answered && (answered.verdict.ok ? "border-good text-good" : "border-bad text-bad"),
            )}
          >
            {answered ? ex.answer : "·"}
          </span>
          {ex.gap.after}
        </p>
        {hint ? (
          <p className="mb-5 text-sm text-ink-2">Hint: {ex.w.en}</p>
        ) : (
          !answered && (
            <button type="button" onClick={() => setHint(1)} className="mb-5 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
              <Lightbulb size={14} /> Hint
            </button>
          )
        )}
        <Options options={ex.options} answer={ex.answer} answered={answered} onPick={onAnswer} />
      </div>
    );
  }

  if (ex.kind === "dictation") {
    const noun = nounInfo(ex.w.de);
    return (
      <div>
        <Prompt>{label}{noun ? " (with the article)" : ""}</Prompt>
        <div className="mb-6 flex items-center gap-3">
          <button
            type="button"
            onClick={() => speak(headword(ex.w.de))}
            className="grid h-20 w-20 place-items-center rounded-2xl bg-accent text-white shadow-card transition-transform active:scale-95 dark:text-bg"
            aria-label="Play again"
          >
            <Volume2 size={34} />
          </button>
          <button
            type="button"
            onClick={() => speak(headword(ex.w.de), true)}
            className="grid h-12 w-12 place-items-center rounded-xl border border-line-strong text-ink-2 hover:bg-surface-2"
            aria-label="Play slowly"
            title="Slowly"
          >
            <Snail size={20} />
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!answered && typed.trim()) onAnswer(typed.trim());
          }}
        >
          <input
            ref={inputRef}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            disabled={!!answered}
            lang="de"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder="Write what you hear"
            className={cn(
              "de w-full rounded-xl border-2 bg-bg px-4 py-3 text-xl outline-none",
              !answered && "border-line-strong focus:border-ink/50",
              answered && (answered.verdict.ok ? "border-good bg-good-soft" : "shake border-bad bg-bad-soft"),
            )}
          />
          <div className="mt-3 flex justify-end">
            <Umlauts onKey={(c) => setTyped((t) => t + c)} disabled={!!answered} />
          </div>
          {!answered && (
            <Button type="submit" size="lg" className="mt-5 w-full" disabled={!typed.trim()}>
              Check <span className="text-xs opacity-60">Enter</span>
            </Button>
          )}
        </form>
      </div>
    );
  }

  if (ex.kind === "type") {
    const target = headword(ex.w.de);
    const noun = nounInfo(ex.w.de);
    const shown = hint ? target.slice(0, (noun ? noun.article.length + 1 : 0) + hint) + "…" : "";
    return (
      <div>
        <Prompt>{label}{noun ? " (with the article)" : ""}</Prompt>
        <p className="mb-6 text-2xl font-semibold tracking-tight sm:text-3xl">{ex.w.en}</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!answered && typed.trim()) onAnswer(typed.trim());
          }}
        >
          <input
            ref={inputRef}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            disabled={!!answered}
            lang="de"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder={noun ? "z. B. die Bewerbung" : "Type in German"}
            className={cn(
              "de w-full rounded-xl border-2 bg-bg px-4 py-3 text-xl outline-none",
              !answered && "border-line-strong focus:border-ink/50",
              answered && (answered.verdict.ok ? "border-good bg-good-soft" : "shake border-bad bg-bad-soft"),
            )}
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            {!answered ? (
              <button type="button" onClick={() => setHint((h) => Math.min(h + 1, target.length))} className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
                <Lightbulb size={14} /> {hint ? <span className="de">{shown}</span> : "Hint"}
              </button>
            ) : (
              <span />
            )}
            <Umlauts onKey={(c) => setTyped((t) => t + c)} disabled={!!answered} />
          </div>
          {!answered && (
            <Button type="submit" size="lg" className="mt-5 w-full" disabled={!typed.trim()}>
              Check <span className="text-xs opacity-60">Enter</span>
            </Button>
          )}
        </form>
      </div>
    );
  }

  if (ex.kind === "build") {
    const chosen = picked.map((i) => ex.tiles[i]);
    const current = chosen.join(" ");
    return (
      <div>
        <Prompt>{label}</Prompt>
        <p className="mb-4 text-sm text-ink-2">
          Uses <Gendered de={headword(ex.w.de)} className="de font-medium" /> — {ex.w.en}
        </p>
        <div
          className={cn(
            "de mb-5 flex min-h-24 flex-wrap content-start gap-2 rounded-xl border-2 border-dashed p-3 text-[17px]",
            !answered && "border-line-strong",
            answered && (answered.verdict.ok ? "border-good bg-good-soft" : "border-bad bg-bad-soft"),
          )}
        >
          {chosen.length === 0 && <span className="self-center px-1 text-sm text-muted">Tap the words in the right order</span>}
          {picked.map((ti, k) => (
            <button
              key={`${ti}-${k}`}
              type="button"
              disabled={!!answered}
              onClick={() => setPicked((p) => p.filter((_, j) => j !== k))}
              className="pop rounded-lg border border-line-strong bg-surface px-3 py-1.5 shadow-card"
            >
              {ex.tiles[ti]}
            </button>
          ))}
          {chosen.length > 0 && <span className="self-end text-muted">{ex.end}</span>}
        </div>
        <div className="de flex flex-wrap gap-2 text-[17px]">
          {ex.tiles.map((t, i) => {
            const used = picked.includes(i);
            return (
              <button
                key={i}
                type="button"
                disabled={used || !!answered}
                onClick={() => setPicked((p) => [...p, i])}
                className={cn("rounded-lg border px-3 py-1.5 transition-opacity", used ? "border-line bg-surface-2 text-transparent" : "border-line-strong bg-surface shadow-card hover:bg-surface-2")}
              >
                {t}
              </button>
            );
          })}
        </div>
        {!answered && (
          <Button size="lg" className="mt-6 w-full" disabled={picked.length !== ex.tiles.length} onClick={() => onAnswer(current)}>
            Check
          </Button>
        )}
      </div>
    );
  }

  // grammar
  const parts = ex.item.q.split("___");
  return (
    <div>
      <Prompt>{label}</Prompt>
      <p className="de mb-6 text-[22px] leading-relaxed">
        {parts.map((p, i) => (
          <span key={i}>
            {p}
            {i < parts.length - 1 && (
              <span
                className={cn(
                  "mx-1 inline-block min-w-16 border-b-2 px-1 text-center font-medium",
                  !answered && "border-ink/30 text-transparent",
                  answered && (answered.verdict.ok ? "border-good text-good" : "border-bad text-bad"),
                )}
              >
                {answered ? ex.item.a : "·"}
              </span>
            )}
          </span>
        ))}
      </p>
      {ex.options ? (
        <Options options={ex.options} answer={ex.item.a} answered={answered} onPick={onAnswer} />
      ) : (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!answered && typed.trim()) onAnswer(typed.trim());
          }}
        >
          <input
            autoFocus
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            disabled={!!answered}
            lang="de"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder="Type the missing part"
            className="de h-12 min-w-0 flex-1 rounded-xl border-2 border-line-strong bg-bg px-4 text-lg outline-none focus:border-ink/50"
          />
          {!answered && (
            <Button type="submit" size="lg">
              Check
            </Button>
          )}
        </form>
      )}
    </div>
  );
}

function ArticleKeys({ answered, onAnswer }: { answered: Answered; onAnswer: (a: string) => void }) {
  useEffect(() => {
    if (answered) return;
    const onKey = (e: KeyboardEvent) => {
      const a = ({ "1": "der", "2": "die", "3": "das", j: "der", k: "die", l: "das" } as Record<string, string>)[e.key];
      if (a) onAnswer(a);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answered, onAnswer]);
  return null;
}

export function Umlauts({ onKey, disabled }: { onKey: (c: string) => void; disabled?: boolean }) {
  return (
    <div className="flex gap-1">
      {["ä", "ö", "ü", "ß"].map((c) => (
        <button
          key={c}
          type="button"
          disabled={disabled}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onKey(c)}
          className="de h-8 w-8 rounded-md border border-line-strong bg-surface text-[15px] hover:bg-surface-2 disabled:opacity-40"
        >
          {c}
        </button>
      ))}
    </div>
  );
}

/** Bottom sheet after an answer: green or red, the solution, the example, Continue. */
export function Feedback({ ex, answered, onNext, cta = "Continue" }: { ex: Ex; answered: NonNullable<Answered>; onNext: () => void; cta?: string }) {
  const ok = answered.verdict.ok;
  const w = ex.kind === "grammar" ? null : ex.w;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        onNext();
      }
    };
    // Defer so the Enter that submitted the answer does not also continue.
    const t = setTimeout(() => window.addEventListener("keydown", onKey), 50);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [onNext]);

  return (
    <div className={cn("slide-up fixed inset-x-0 bottom-0 z-50 border-t-2 pb-[env(safe-area-inset-bottom)]", ok ? "border-good/40 bg-good-soft" : "border-bad/40 bg-bad-soft")}>
      <div className="mx-auto flex max-w-xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-end sm:px-6">
        <div className="min-w-0 flex-1">
          <div className={cn("flex items-center gap-2 text-lg font-semibold", ok ? "text-good" : "text-bad")}>
            <span className={cn("grid h-7 w-7 place-items-center rounded-full text-white", ok ? "bg-good" : "bg-bad")}>{ok ? <Check size={16} strokeWidth={3} /> : <X size={16} strokeWidth={3} />}</span>
            {ok ? pickPraise(ex) : "Not quite"}
          </div>
          {answered.verdict.note && <p className="mt-1 text-sm text-ink-2">{answered.verdict.note}</p>}
          {!ok && (
            <p className="mt-1 text-[15px] text-ink">
              Correct: <span className="de font-medium">{solution(ex)}</span>
            </p>
          )}
          {ex.kind === "grammar" && <p className="mt-1 text-sm leading-relaxed text-ink-2">{ex.item.x}</p>}
          {w && ex.kind !== "build" && (
            <div className="mt-1 flex items-start gap-1 text-sm text-ink-2">
              <span className="min-w-0">
                <span className="de font-medium text-ink">{headword(w.de)}</span> — {w.en}
                {w.ex && ex.kind !== "prep" && (
                  <>
                    <br />
                    <span className="de text-[15px]">{w.ex}</span>
                  </>
                )}
              </span>
              {w.ex && <SpeakButton text={w.ex} className="-mt-1.5 h-7 w-7" size={14} />}
            </div>
          )}
          {w && ex.kind === "build" && (
            <div className="mt-1 flex items-center gap-1 text-sm">
              <span className="de text-[15px] text-ink">{w.ex}</span>
              <SpeakButton text={w.ex} className="h-7 w-7" size={14} />
            </div>
          )}
        </div>
        <Button size="lg" onClick={onNext} className={cn("w-full shrink-0 sm:w-40", ok ? "bg-good text-white dark:text-bg" : "bg-bad text-white dark:text-bg")}>
          {cta}
        </Button>
      </div>
    </div>
  );
}

const PRAISE = ["Richtig!", "Super!", "Genau!", "Prima!", "Sehr gut!", "Toll!"];
function pickPraise(ex: Ex): string {
  const k = ex.kind === "grammar" ? ex.item.q.length : ex.w.id.length + ex.kind.length;
  return PRAISE[k % PRAISE.length];
}

export { check };
