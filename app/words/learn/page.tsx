"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { LEVELS, type Level } from "@/lib/core";
import { Lesson } from "@/components/Lesson";

function LessonWithParams() {
  const params = useSearchParams();
  const deck = params.get("deck");
  const lv = params.get("level");
  const level = LEVELS.includes(lv as Level) ? (lv as Level) : null;
  return <Lesson key={`${deck ?? "all"}-${level ?? ""}`} deck={deck} level={level} />;
}

export default function LearnPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-muted">Loading…</div>}>
      <LessonWithParams />
    </Suspense>
  );
}
