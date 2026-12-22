"use client";
// /schreiben — the Goethe B1 Schreiben trainer: memorise a frame (fill the fixed words),
// then write under time with the Schreiben-Check catching your error groups as you type.
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, RotateCcw, Timer, X } from "lucide-react";
import { cn } from "@/lib/core";
import { CHECKLIST, FRAMES, type Frame } from "@/lib/data/schreiben";
import { TOPIC_BY_ID } from "@/lib/data/grammar";
import { checkText, DRILL_FOR, GROUP_LABEL, wordCount, type Finding } from "@/lib/schreibcheck";
import { recordAnswer, recordGrammar, saveAttempt, useHydrated, useStore } from "@/lib/store";
import { PageSkeleton, Button, Card, PageHead, Pill, Segmented } from "@/components/ui";

type Tab = "frame" | "write";

export function SchreibenTrainer() {
  const hydrated = useHydrated();
  const [teil, setTeil] = useState<"1" | "2" | "3">("1");
  const [tab, setTab] = useState<Tab>("frame");
  const frame = FRAMES[Number(teil) - 1];
  if (!hydrated) return <PageSkeleton />;
  return (
    <div className="mx-auto max-w-3xl">
      <PageHead eyebrow="Schreiben" title="Schreiben trainer">
        Schreiben is where the points are: every content point answered, the right register, the right length. First make a frame automatic, then write under time
        — the check catches your known error groups as you type.
      </PageHead>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Segmented value={teil} onChange={setTeil} options={[{ value: "1", label: "Teil 1" }, { value: "2", label: "Teil 2" }, { value: "3", label: "Teil 3" }]} />
        <Segmented value={tab} onChange={setTab} options={[{ value: "frame", label: "Learn the frame" }, { value: "write", label: "Write & check" }]} />
      </div>
      <Card className="mb-5 p-4 text-sm">
        <div className="font-medium">{frame.title}</div>
        <p className="mt-1 text-ink-2 de">{frame.task}</p>
        <div className="mt-2 flex flex-wrap gap-2 text-xs">
          <Pill>~{frame.words} words</Pill>
          <Pill>{frame.minutes} min</Pill>
          <Pill>{frame.points} points</Pill>
          <Pill tone="accent">{frame.register === "Forum" ? "Forum" : frame.register === "du" ? "du-Mail" : "Sie-Mail"}</Pill>
        </div>
      </Card>
      {tab === "frame" ? <FrameDrill key={teil} frame={frame} /> : <Writer key={teil} frame={frame} />}
    </div>
  );
}

// ── Learn the frame: type the fixed words line by line ─────────────────

function FrameDrill({ frame }: { frame: Frame }) {
  const lines = frame.lines.filter((l) => l.blanks.length);
  const [i, setI] = useState(0);
  const [vals, setVals] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const first = useRef<HTMLInputElement>(null);
  const line = lines[i];

  useEffect(() => {
    first.current?.focus();
  }, [i]);

  if (!line) {
    return (
      <Card className="p-6 text-center">
        <div className="text-lg font-semibold">
          Frame done: {score.right}/{score.total} words right
        </div>
        <p className="mt-1 text-sm text-ink-2">Do it again until every word comes without thinking — then switch to “Write & check”.</p>
        <div className="mt-4 flex justify-center gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              setI(0);
              setVals([]);
              setChecked(false);
              setScore({ right: 0, total: 0 });
            }}
          >
            <RotateCcw size={15} /> Again
          </Button>
        </div>
        <FullFrame frame={frame} />
      </Card>
    );
  }

  // Split the line into text and blanks (each blank word once, in order).
  const parts: (string | { blank: number })[] = [];
  let rest = line.text;
  line.blanks.forEach((b, bi) => {
    const at = rest.search(new RegExp(`(^|[^\\wäöüßÄÖÜ])${b}(?=[^\\wäöüßÄÖÜ]|$)`));
    if (at < 0) return;
    const start = rest[at] === b[0] ? at : at + 1;
    parts.push(rest.slice(0, start), { blank: bi });
    rest = rest.slice(start + b.length);
  });
  parts.push(rest);

  function submit() {
    if (checked) {
      setI((x) => x + 1);
      setVals([]);
      setChecked(false);
      return;
    }
    let right = 0;
    line.blanks.forEach((b, bi) => {
      const ok = (vals[bi] ?? "").trim() === b; // exact: capital letters and umlauts count
      if (ok) right += 1;
      recordAnswer(ok, { k: "grammar:schreiben-rahmen", w: `teil${frame.teil}:${b}`, g: vals[bi] ?? "", a: b });
    });
    recordGrammar("schreiben-rahmen", `teil${frame.teil}#${i}`, right === line.blanks.length);
    setScore((s) => ({ right: s.right + right, total: s.total + line.blanks.length }));
    setChecked(true);
  }

  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-3 flex justify-between text-xs text-muted">
        <span>
          Line {i + 1} / {lines.length}
        </span>
        {line.note && <span className="max-w-[70%] text-right">{line.note}</span>}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <p className="de text-lg leading-loose">
          {parts.map((p, pi) =>
            typeof p === "string" ? (
              <span key={pi}>{p}</span>
            ) : (
              <span key={pi} className="inline-flex flex-col align-baseline">
                <input
                  ref={p.blank === 0 ? first : undefined}
                  value={vals[p.blank] ?? ""}
                  disabled={checked}
                  onChange={(e) => setVals((v) => Object.assign([...v], { [p.blank]: e.target.value }))}
                  className={cn(
                    "mx-1 inline-block w-36 rounded-md border bg-surface px-2 py-0.5 text-center",
                    !checked && "border-line-strong",
                    checked && (vals[p.blank] ?? "").trim() === line.blanks[p.blank] && "border-good text-good",
                    checked && (vals[p.blank] ?? "").trim() !== line.blanks[p.blank] && "border-bad text-bad",
                  )}
                  autoCapitalize="off"
                  autoComplete="off"
                  spellCheck={false}
                  aria-label={`Missing word ${p.blank + 1}`}
                />
                {checked && (vals[p.blank] ?? "").trim() !== line.blanks[p.blank] && <span className="text-center text-xs text-good">{line.blanks[p.blank]}</span>}
              </span>
            ),
          )}
        </p>
        <div className="mt-5 flex justify-end">
          <Button type="submit">{checked ? "Next line" : "Check"}</Button>
        </div>
      </form>
    </Card>
  );
}

function FullFrame({ frame }: { frame: Frame }) {
  return (
    <div className="mt-6 rounded-lg bg-surface-2 p-4 text-left">
      <div className="mb-2 text-xs font-medium uppercase tracking-wider text-muted">The whole frame</div>
      <div className="de space-y-1 text-[15px]">
        {frame.lines.map((l, i) => (
          <p key={i}>{l.text}</p>
        ))}
      </div>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink-2">
        {frame.tips.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
}

// ── Write & check ──────────────────────────────────────────────────────

function Writer({ frame }: { frame: Frame }) {
  const key = `schreiben/teil${frame.teil}`;
  const saved = useStore((s) => s.attempts[key]?.text ?? "");
  const [text, setText] = useState(saved);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [submitted, setSubmitted] = useState<Finding[] | null>(null);
  const [showSample, setShowSample] = useState(false);
  const findings = useMemo(() => checkText({ text, teil: frame.teil }), [text, frame.teil]);
  const words = wordCount(text);
  const left = startedAt ? Math.max(0, frame.minutes * 60 - Math.floor((now - startedAt) / 1000)) : frame.minutes * 60;

  useEffect(() => {
    if (!startedAt) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [startedAt]);

  function submit() {
    const found = checkText({ text, teil: frame.teil });
    setSubmitted(found);
    // Every rule that could fire counts as one answer for the personal plan.
    const kinds = new Set(found.map((f) => f.kind));
    for (const k of ["sie", "inversion", "wenn", "genus", "reflexiv", "nichtnur", "obwohl", "umlaut", "english", "verbend"] as const) {
      const hit = found.find((f) => f.kind === k);
      recordAnswer(!kinds.has(k), { k: `write:${k}`, w: `teil${frame.teil}`, g: hit?.excerpt ?? "", a: hit?.fix ?? hit?.msg ?? "" });
    }
    saveAttempt(key, { score: Math.max(0, 10 - found.length), max: 10, text, seconds: startedAt ? Math.round((Date.now() - startedAt) / 1000) : undefined }, 1);
  }

  const prompt = `Bitte korrigiere meinen Text für Goethe B1 Schreiben ${frame.title}. Aufgabe: ${frame.task}\nBewerte Erfüllung, Kohärenz, Wortschatz und Strukturen (je /10) und korrigiere Satz für Satz. Achte besonders auf: Sie-Großschreibung, Wortstellung nach und/aber/denn, wenn/wann + Verb am Ende, Genus (der Sport, das Thema), Reflexivpronomen, nicht nur … sondern auch.\n\nMein Text:\n${text}`;

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className={cn("tabular", words >= frame.words ? "text-good" : "text-ink-2")}>
            {words} / {frame.words} words
          </span>
          <span className="flex items-center gap-2">
            <Timer size={15} className="text-muted" />
            <span className={cn("tabular", left < 120 && startedAt ? "text-bad" : "text-ink-2")}>
              {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
            </span>
            {!startedAt && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setStartedAt(Date.now());
                  setNow(Date.now());
                }}
              >
                Start timer
              </Button>
            )}
          </span>
        </div>
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setSubmitted(null);
            if (!startedAt && e.target.value.length === 1) {
              setStartedAt(Date.now());
              setNow(Date.now());
            }
          }}
          rows={12}
          lang="de"
          spellCheck={false}
          placeholder={frame.lines.map((l) => l.text).join("\n")}
          className="de w-full resize-y rounded-lg border border-line-strong bg-surface p-3 text-[16px] leading-relaxed outline-none focus:border-ink"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <Button onClick={submit} disabled={!text.trim()}>
            <Check size={15} /> Hand in
          </Button>
          <Button variant="secondary" onClick={() => void navigator.clipboard?.writeText(prompt)} disabled={!text.trim()}>
            <Copy size={15} /> Copy for the B1 Tutor
          </Button>
          <Button variant="ghost" onClick={() => setShowSample((v) => !v)}>
            {showSample ? "Hide" : "Show"} a model text
          </Button>
        </div>
      </Card>

      <Card className="p-4">
        <div className="mb-2 text-sm font-medium">{submitted ? "Check result" : "Live check"}</div>
        {(submitted ?? findings).length === 0 ? (
          <p className="text-sm text-good">{text.trim() ? "Nothing from your error groups found. Now read it once more with the checklist below." : "Start writing — the check runs as you type."}</p>
        ) : (
          <ul className="space-y-2">
            {(submitted ?? findings).map((f, i) => {
              const drill = DRILL_FOR[f.kind];
              return (
                <li key={i} className="flex flex-wrap items-start gap-2 text-sm">
                  <Pill tone={f.kind === "form" ? "accent" : "bad"}>{f.group ? `${f.group} · ` : ""}{GROUP_LABEL[f.kind]}</Pill>
                  <span className="min-w-0 flex-1">
                    {f.msg}
                    {f.excerpt && <span className="de mt-0.5 block text-xs text-muted">„{f.excerpt}“</span>}
                  </span>
                  {drill && TOPIC_BY_ID[drill] && (
                    <Link href={`/grammar/${drill}`} className="text-xs text-ink-2 underline">
                      drill
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {submitted && <p className="mt-3 text-xs text-muted">Saved. Your B1 Tutor can read this text and the findings — ask it to correct the text in detail.</p>}
      </Card>

      {showSample && (
        <Card className="p-4">
          <div className="mb-2 text-xs font-medium uppercase tracking-wider text-muted">Model text</div>
          <p className="de whitespace-pre-line text-[15px] leading-relaxed">{frame.sample}</p>
        </Card>
      )}

      <Card className="p-4">
        <div className="mb-2 text-sm font-medium">20-second check before you hand in</div>
        <ul className="space-y-1 text-sm text-ink-2">
          {CHECKLIST.map((c) => (
            <li key={c} className="flex gap-2">
              <X size={14} className="mt-1 shrink-0 text-muted" /> {c}
            </li>
          ))}
        </ul>
      </Card>
      <p className="text-xs text-muted">Your last handed-in text per Teil stays in your account, so the B1 Tutor can review it.</p>
    </div>
  );
}
