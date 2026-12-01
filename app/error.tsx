"use client";
// Shown if a page crashes. Progress is saved after every answer, so nothing is lost.
import { useEffect } from "react";
import Link from "next/link";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <p className="de text-4xl font-semibold">Hoppla!</p>
      <p className="mt-3 text-ink-2">Something went wrong on this page. Your progress is saved — nothing was lost.</p>
      <div className="mt-6 flex justify-center gap-3">
        <button onClick={reset} className="rounded-lg bg-btn px-4 py-2 text-sm font-medium text-btn-ink">
          Try again
        </button>
        <Link href="/" className="rounded-lg border border-line-strong px-4 py-2 text-sm">
          Back to today
        </Link>
      </div>
    </div>
  );
}
