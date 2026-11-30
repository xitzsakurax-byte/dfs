"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Lesson } from "@/components/Lesson";

function LessonWithParams() {
  const params = useSearchParams();
  const deck = params.get("deck");
  return <Lesson key={deck ?? "all"} deck={deck} />;
}

export default function LearnPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-muted">Loading…</div>}>
      <LessonWithParams />
    </Suspense>
  );
}
