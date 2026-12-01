"use client";
// Choose a new password after opening the reset link (which signed this browser in).
import { useState } from "react";
import { setNewPassword } from "@/lib/account";
import { checkPassword } from "@/lib/password";
import { useAuth } from "@/lib/sync";
import { Button, ButtonLink, Card, PageHead } from "@/components/ui";
import { Field, Notice, StrengthMeter } from "./Field";

export function ResetPassword() {
  const { ready, user } = useAuth();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const c = checkPassword(pw, user?.email ?? "");
    if (!c.ok) return setMsg({ ok: false, text: c.problems.join(". ") + "." });
    if (pw !== pw2) return setMsg({ ok: false, text: "The two passwords are not the same." });
    setBusy(true);
    const r = await setNewPassword(pw);
    setBusy(false);
    setMsg({ ok: r.ok, text: r.message });
    if (r.ok) {
      setPw("");
      setPw2("");
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <PageHead eyebrow="Konto" title="New password" />
      <Card className="p-6">
        {!ready ? (
          <p className="text-sm text-muted">Loading…</p>
        ) : !user ? (
          <>
            <p className="text-sm text-ink-2">Open the reset link from your email in this browser first. Links expire after an hour.</p>
            <ButtonLink href="/account" className="mt-4">
              Request a new link
            </ButtonLink>
          </>
        ) : msg?.ok ? (
          <>
            <Notice tone="good">{msg.text}</Notice>
            <ButtonLink href="/" className="mt-4">
              Continue learning
            </ButtonLink>
          </>
        ) : (
          <form onSubmit={submit} className="space-y-4" noValidate>
            <p className="text-sm text-ink-2">For {user.email}</p>
            <div>
              <Field label="New password" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
              <StrengthMeter password={pw} email={user.email ?? ""} />
            </div>
            <Field label="Repeat new password" type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} />
            {msg && <Notice tone="bad">{msg.text}</Notice>}
            <Button type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save new password"}
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
