"use client";
// Everything for a signed-in learner: sync status, security, backups, signing out, deleting.
import { useCallback, useEffect, useState } from "react";
import { CloudCheck, Download, History, KeyRound, LogOut, RefreshCw, ShieldCheck, Smartphone, Trash2 } from "lucide-react";
import { cn } from "@/lib/core";
import {
  changePassword,
  confirmTotp,
  deleteAccount,
  disableTotp,
  downloadProgress,
  listSnapshots,
  restoreSnapshot,
  signOut,
  startTotp,
  totpFactor,
  type Enrollment,
  type Snapshot,
} from "@/lib/account";
import { checkPassword } from "@/lib/password";
import { getEngine, useSyncStatus, type User } from "@/lib/sync";
import { useStore } from "@/lib/store";
import { Button, Card, Pill } from "@/components/ui";
import { CodeInput, Field, Notice, StrengthMeter } from "./Field";

function Section({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) {
  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-3 flex items-center gap-2.5">
        <Icon size={18} className="text-muted" />
        <h2 className="text-base font-semibold">{title}</h2>
      </div>
      {children}
    </Card>
  );
}

function ago(ms: number): string {
  if (!ms) return "never";
  const s = Math.round((Date.now() - ms) / 1000);
  if (s < 10) return "just now";
  if (s < 60) return `${s} s ago`;
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return new Date(ms).toLocaleDateString();
}

export function AccountPanel({ user }: { user: User }) {
  const status = useSyncStatus();
  const words = useStore((s) => Object.keys(s.cards).length);
  const days = useStore((s) => Object.keys(s.days).length);
  const email = user.email ?? "";
  const [, tick] = useState(0);

  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 30000);
    return () => clearInterval(t);
  }, []);

  const tone = status.state === "synced" ? "good" : status.state === "error" ? "bad" : status.state === "mfa" ? "accent" : "plain";
  const label = { local: "Not syncing", syncing: "Syncing…", synced: "Synced", offline: "Offline", error: "Sync problem", mfa: "Code needed" }[status.state];

  return (
    <div className="space-y-5">
      <Section icon={CloudCheck} title="Your account">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="truncate text-[15px] font-medium">{email}</div>
            <div className="mt-0.5 text-xs text-muted">
              {words} words · {days} active days · last synced {ago(status.at)}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Pill tone={tone}>{label}</Pill>
            <Button size="sm" variant="secondary" onClick={() => void getEngine()?.run()} disabled={status.state === "syncing"}>
              <RefreshCw size={14} className={cn(status.state === "syncing" && "animate-spin")} /> Sync now
            </Button>
          </div>
        </div>
        {status.message && status.state !== "synced" && (
          <div className="mt-3">
            <Notice tone={status.state === "error" ? "bad" : "plain"}>{status.message}</Notice>
          </div>
        )}
        {status.imported && (
          <div className="mt-3 flex items-start justify-between gap-3 rounded-lg bg-good-soft px-3.5 py-2.5 text-sm text-good">
            <span>The progress that was on this device is now saved in your account.</span>
            <button className="shrink-0 underline" onClick={() => getEngine()?.clearImported()}>
              OK
            </button>
          </div>
        )}
        <p className="mt-4 text-xs leading-relaxed text-muted">
          Everything is saved on this device first, so lessons never wait for the internet, then copied to your account within seconds. Sign in on another phone or
          computer and your words follow you.
        </p>
      </Section>

      <PasswordSection email={email} />
      <TwoFactorSection />
      <BackupSection />
      <SessionSection />
      <DeleteSection email={email} />
    </div>
  );
}

function PasswordSection({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [next2, setNext2] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const pc = checkPassword(next, email);
    if (!pc.ok) return setMsg({ ok: false, text: pc.problems.join(". ") + "." });
    if (next !== next2) return setMsg({ ok: false, text: "The two new passwords are not the same." });
    setBusy(true);
    const r = await changePassword(email, current, next);
    setBusy(false);
    setMsg({ ok: r.ok, text: r.message });
    if (r.ok) {
      setCurrent("");
      setNext("");
      setNext2("");
      setOpen(false);
    }
  }

  return (
    <Section icon={KeyRound} title="Password">
      {!open ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-2">At least 10 characters with letters and numbers. A long phrase is easiest to remember.</p>
          <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
            Change password
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label="Current password" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
          <div>
            <Field label="New password" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
            <StrengthMeter password={next} email={email} />
          </div>
          <Field label="Repeat new password" type="password" autoComplete="new-password" value={next2} onChange={(e) => setNext2(e.target.value)} />
          <div className="flex gap-2">
            <Button type="submit" disabled={busy || !current}>
              {busy ? "Saving…" : "Save password"}
            </Button>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
      {msg && (
        <div className="mt-3">
          <Notice tone={msg.ok ? "good" : "bad"}>{msg.text}</Notice>
        </div>
      )}
    </Section>
  );
}

function TwoFactorSection() {
  const [factor, setFactor] = useState<{ id: string; name: string } | null | undefined>(undefined);
  const [enroll, setEnroll] = useState<Enrollment | null>(null);
  const [disabling, setDisabling] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const refresh = useCallback(async () => setFactor(await totpFactor()), []);
  useEffect(() => {
    let live = true;
    void totpFactor().then((f) => live && setFactor(f));
    return () => {
      live = false;
    };
  }, []);

  async function begin() {
    setBusy(true);
    setMsg(null);
    const r = await startTotp();
    setBusy(false);
    if (r.enrollment) setEnroll(r.enrollment);
    else setMsg({ ok: false, text: r.message });
  }

  async function confirm(e: React.FormEvent) {
    e.preventDefault();
    if (!enroll) return;
    setBusy(true);
    const r = await confirmTotp(enroll.factorId, code);
    setBusy(false);
    setCode("");
    setMsg({ ok: r.ok, text: r.message });
    if (r.ok) {
      setEnroll(null);
      await refresh();
    }
  }

  async function turnOff(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const r = await disableTotp(code);
    setBusy(false);
    setCode("");
    setMsg({ ok: r.ok, text: r.message });
    if (r.ok) {
      setDisabling(false);
      await refresh();
    }
  }

  return (
    <Section icon={ShieldCheck} title="Two-factor sign-in">
      {factor === undefined ? (
        <p className="text-sm text-muted">Checking…</p>
      ) : enroll ? (
        <form onSubmit={confirm} className="space-y-4">
          <p className="text-sm text-ink-2">
            Scan this code with an authenticator app (Google Authenticator, Microsoft Authenticator, 1Password, iPhone Passwords…), then type the 6-digit code it
            shows.
          </p>
          <div className="flex flex-wrap items-start gap-5">
            {/* Supabase returns the QR code as an SVG data URL. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={enroll.qr} alt="QR code for your authenticator app" width={168} height={168} className="rounded-lg border border-line bg-white p-2" />
            <div className="min-w-0 flex-1 space-y-2 text-sm">
              <div className="text-xs text-muted">Can&apos;t scan? Enter this key by hand:</div>
              <code className="block break-all rounded-md bg-surface-2 px-2.5 py-2 font-mono text-[13px]">{enroll.secret}</code>
              <a href={enroll.uri} className="inline-flex items-center gap-1.5 text-sm text-ink-2 underline-offset-4 hover:underline">
                <Smartphone size={14} /> Open in an authenticator app on this phone
              </a>
            </div>
          </div>
          <CodeInput value={code} onChange={setCode} />
          <div className="flex gap-2">
            <Button type="submit" disabled={busy || code.replace(/\s/g, "").length !== 6}>
              {busy ? "Checking…" : "Turn on"}
            </Button>
            <Button type="button" variant="ghost" onClick={() => setEnroll(null)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : factor ? (
        disabling ? (
          <form onSubmit={turnOff} className="space-y-4">
            <p className="text-sm text-ink-2">Enter a current code to turn two-factor sign-in off.</p>
            <CodeInput value={code} onChange={setCode} autoFocus />
            <div className="flex gap-2">
              <Button type="submit" variant="secondary" disabled={busy || code.replace(/\s/g, "").length !== 6}>
                {busy ? "Checking…" : "Turn off"}
              </Button>
              <Button type="button" variant="ghost" onClick={() => setDisabling(false)}>
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-2">
              <Pill tone="good">On</Pill> <span className="ml-1">Signing in needs your password and a code from {factor.name}.</span>
            </p>
            <Button size="sm" variant="ghost" onClick={() => setDisabling(true)}>
              Turn off
            </Button>
          </div>
        )
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-md text-sm text-ink-2">Add a code from your phone to every sign-in. Even if someone learns your password, they can&apos;t get in.</p>
          <Button size="sm" variant="secondary" onClick={begin} disabled={busy}>
            Set up
          </Button>
        </div>
      )}
      {msg && (
        <div className="mt-3">
          <Notice tone={msg.ok ? "good" : "bad"}>{msg.text}</Notice>
        </div>
      )}
    </Section>
  );
}

function BackupSection() {
  const [snaps, setSnaps] = useState<Snapshot[] | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function load() {
    setErr("");
    try {
      setSnaps(await listSnapshots());
    } catch {
      setErr("Could not load backups. Check your connection.");
    }
  }

  async function restore(day: string) {
    if (!window.confirm(`Go back to your progress as it was at the start of ${day}? Everything learned since then is replaced on all your devices.`)) return;
    setBusy(day);
    const r = await restoreSnapshot(day);
    setBusy("");
    setMsg({ ok: r.ok, text: r.message });
  }

  return (
    <Section icon={History} title="Backups">
      <p className="text-sm text-ink-2">Your account keeps a copy of your progress from the start of each day for 30 days. If something ever looks wrong, go back to one.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={load}>
          <History size={14} /> {snaps ? "Refresh" : "Show backups"}
        </Button>
        <Button size="sm" variant="secondary" onClick={downloadProgress}>
          <Download size={14} /> Download a copy
        </Button>
      </div>
      {err && (
        <div className="mt-3">
          <Notice tone="bad">{err}</Notice>
        </div>
      )}
      {snaps && (
        <ul className="mt-4 divide-y divide-line rounded-lg border border-line">
          {snaps.length === 0 && <li className="px-3.5 py-3 text-sm text-muted">No backups yet — the first one is made tomorrow.</li>}
          {snaps.map((s) => (
            <li key={s.day} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm">
              <span className="tabular">{s.day}</span>
              <Button size="sm" variant="ghost" onClick={() => restore(s.day)} disabled={!!busy}>
                {busy === s.day ? "Restoring…" : "Restore"}
              </Button>
            </li>
          ))}
        </ul>
      )}
      {msg && (
        <div className="mt-3">
          <Notice tone={msg.ok ? "good" : "bad"}>{msg.text}</Notice>
        </div>
      )}
    </Section>
  );
}

function SessionSection() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function out(scope: "local" | "global") {
    setBusy(true);
    let r = await signOut(scope);
    if (!r.ok && r.unsaved) {
      if (!window.confirm(`${r.message} Sign out anyway and lose it?`)) {
        setBusy(false);
        return;
      }
      r = await signOut(scope, true);
    }
    setBusy(false);
    setMsg(r.message);
  }

  return (
    <Section icon={LogOut} title="Sign out">
      <p className="text-sm text-ink-2">Signing out saves your progress to your account and clears it from this device.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => out("local")} disabled={busy}>
          <LogOut size={14} /> Sign out
        </Button>
        <Button size="sm" variant="ghost" onClick={() => out("global")} disabled={busy}>
          Sign out on all devices
        </Button>
      </div>
      {msg && (
        <div className="mt-3">
          <Notice>{msg}</Notice>
        </div>
      )}
    </Section>
  );
}

function DeleteSection({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (typed !== "DELETE") return;
    setBusy(true);
    const r = await deleteAccount(email, password);
    setBusy(false);
    setPassword("");
    setMsg({ ok: r.ok, text: r.message });
  }

  return (
    <Section icon={Trash2} title="Delete account">
      {!open ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-2">Removes your account and every saved copy of your progress. This cannot be undone.</p>
          <Button size="sm" variant="ghost" className="text-bad" onClick={() => setOpen(true)}>
            Delete…
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <p className="text-sm text-ink-2">
            Download a copy first if you might want your progress back. Type <b>DELETE</b> and your password to confirm.
          </p>
          <Field label="Type DELETE" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
          <Field label="Password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <div className="flex gap-2">
            <Button type="submit" variant="secondary" className="text-bad" disabled={busy || typed !== "DELETE" || !password}>
              {busy ? "Deleting…" : "Delete my account"}
            </Button>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
      {msg && (
        <div className="mt-3">
          <Notice tone={msg.ok ? "good" : "bad"}>{msg.text}</Notice>
        </div>
      )}
    </Section>
  );
}
