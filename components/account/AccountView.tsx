"use client";
import { Cloud, Lock, Smartphone } from "lucide-react";
import { startSync, useAuth, useSyncStatus } from "@/lib/sync";
import { useEffect } from "react";
import { PageHead } from "@/components/ui";
import { AccountPanel } from "./AccountPanel";
import { AuthForms } from "./AuthForms";

export function AccountView() {
  const { ready, user } = useAuth();
  const status = useSyncStatus();

  useEffect(() => {
    void startSync().catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-xl">
      <PageHead eyebrow="Konto" title={user ? "Account" : "Save your progress"}>
        {!user && "Sign in to keep your words, streak and test results safe and use them on every device."}
      </PageHead>
      {!ready ? (
        <div className="py-16 text-center text-muted">Loading…</div>
      ) : !user ? (
        <>
          <AuthForms />
          <ul className="mt-6 grid gap-3 text-sm text-ink-2 sm:grid-cols-3">
            <li className="flex gap-2">
              <Cloud size={16} className="mt-0.5 shrink-0 text-muted" /> Progress syncs in the background — lessons never wait for the internet.
            </li>
            <li className="flex gap-2">
              <Smartphone size={16} className="mt-0.5 shrink-0 text-muted" /> Learn on your phone, continue on your laptop.
            </li>
            <li className="flex gap-2">
              <Lock size={16} className="mt-0.5 shrink-0 text-muted" /> Only you can read your data. Two-factor sign-in available.
            </li>
          </ul>
          <p className="mt-6 text-xs text-muted">No account needed to learn — without one, progress stays in this browser only.</p>
        </>
      ) : status.state === "mfa" ? (
        <AuthForms initialMfa />
      ) : (
        <AccountPanel user={user} />
      )}
    </div>
  );
}
