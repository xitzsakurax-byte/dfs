"use client";
// One line on /plan that says how fresh the plan is: when the Mac's sync job last checked in,
// when the tutor files were last sent, and ticks made here that the Mac has not picked up yet.
import { useEffect, useState } from "react";
import { Laptop, RefreshCw } from "lucide-react";
import { cn } from "@/lib/core";
import { checkCoach, syncInfo, useCoach, type CoachDoc } from "@/lib/coach";

export function SyncLine({ doc }: { doc: CoachDoc }) {
  const { live } = useCoach();
  const [clock, setClock] = useState(() => Date.now());
  const [busy, setBusy] = useState(false);

  // Refresh the "… min ago" words; the timer stops with the page.
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === "visible") setClock(Date.now());
    }, 30_000);
    return () => clearInterval(t);
  }, []);

  const now = Math.max(clock, live?.checkedAt ?? 0);
  const info = syncInfo(doc, live, now);
  const parts = [info.mac ?? (live ? "The Mac has not checked in yet" : "Checking the Mac…"), info.files, info.waiting].filter(Boolean);

  return (
    <div className="mt-3 flex items-start gap-2 text-xs text-muted" aria-live="polite">
      <Laptop size={14} className={cn("mt-px shrink-0", info.asleep ? "text-bad" : info.mac ? "text-good" : "")} />
      <p className="min-w-0 flex-1 leading-relaxed">
        {parts.join(" · ")}. Ticks sync both ways with the B1 Pathway widget.
      </p>
      <button
        type="button"
        aria-label="Check for changes now"
        title="Check for changes now"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          await checkCoach();
          setClock(Date.now());
          setBusy(false);
        }}
        className="-m-1.5 shrink-0 rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-ink disabled:opacity-50"
      >
        <RefreshCw size={14} className={cn(busy && "animate-spin")} />
      </button>
    </div>
  );
}
