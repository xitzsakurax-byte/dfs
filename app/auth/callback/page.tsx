import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCallback } from "@/components/account/AuthCallback";

export const metadata: Metadata = { title: "Signing in", robots: { index: false } };

export default function CallbackPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-muted">Signing you in…</div>}>
      <AuthCallback />
    </Suspense>
  );
}
