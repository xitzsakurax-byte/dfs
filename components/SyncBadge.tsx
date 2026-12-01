"use client";
// Starts background sync once per page load and shows its state in the header.
import Link from "next/link";
import { useEffect } from "react";
import { Cloud, CloudAlert, CloudCheck, CloudOff, LoaderCircle, LogIn, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/core";
import { startSync, useAuth, useSyncStatus } from "@/lib/sync";

export function SyncBadge({ className }: { className?: string }) {
  const { ready, user } = useAuth();
  const status = useSyncStatus();

  useEffect(() => {
    void startSync().catch(() => {
      /* without Supabase the app keeps working on this device only */
    });
  }, []);

  if (!ready) return <span className={cn("inline-block h-8 w-8", className)} aria-hidden />;

  if (!user) {
    return (
      <Link
        href="/account"
        className={cn("inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-sm text-muted hover:bg-surface-2 hover:text-ink", className)}
      >
        <LogIn size={16} /> <span>Sign in</span>
      </Link>
    );
  }

  const view = {
    local: { Icon: Cloud, tone: "text-muted", label: "Account" },
    syncing: { Icon: LoaderCircle, tone: "text-muted animate-spin", label: "Syncing…" },
    synced: { Icon: CloudCheck, tone: "text-good", label: "Synced" },
    offline: { Icon: CloudOff, tone: "text-muted", label: "Offline — saved on this device" },
    error: { Icon: CloudAlert, tone: "text-bad", label: "Sync problem — open Account" },
    mfa: { Icon: ShieldAlert, tone: "text-accent", label: "Two-factor code needed" },
  }[status.state];
  const { Icon } = view;

  return (
    <Link
      href="/account"
      title={view.label}
      aria-label={`Account: ${view.label}`}
      className={cn("inline-grid h-8 w-8 place-items-center rounded-md hover:bg-surface-2", className)}
    >
      <Icon size={18} className={view.tone} />
    </Link>
  );
}
