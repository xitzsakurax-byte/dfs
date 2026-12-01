"use client";
// Sign in, create an account, reset a password, and the two-factor step.
import { useState } from "react";
import { Mail, ShieldCheck } from "lucide-react";
import { checkPassword, validEmail } from "@/lib/password";
import { resendConfirmation, sendPasswordReset, signIn, signOut, signUp, verifyMfa } from "@/lib/account";
import { hasProgress, useStore } from "@/lib/store";
import { Button, Card, Segmented } from "@/components/ui";
import { CodeInput, Field, Notice, StrengthMeter } from "./Field";

type Mode = "signin" | "signup" | "forgot" | "sent" | "mfa";

export function AuthForms({ initialMfa = false }: { initialMfa?: boolean }) {
  const [mode, setMode] = useState<Mode>(initialMfa ? "mfa" : "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const localProgress = useStore((s) => hasProgress(s));

  function go(m: Mode) {
    setMode(m);
    setError("");
    setInfo("");
  }

  async function onSignIn(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!validEmail(email)) return setError("Enter a valid email address.");
    if (!password) return setError("Enter your password.");
    setBusy(true);
    setError("");
    const r = await signIn(email, password);
    setBusy(false);
    setPassword("");
    if (!r.ok) return setError(r.message);
    if (r.needsMfa) go("mfa");
  }

  async function onSignUp(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!validEmail(email)) return setError("Enter a valid email address.");
    const pc = checkPassword(password, email);
    if (!pc.ok) return setError(pc.problems.join(". ") + ".");
    if (password !== password2) return setError("The two passwords are not the same.");
    setBusy(true);
    setError("");
    const r = await signUp(email, password);
    setBusy(false);
    if (!r.ok) return setError(r.message);
    setPassword("");
    setPassword2("");
    if (!r.signedIn) go("sent");
  }

  async function onForgot(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!validEmail(email)) return setError("Enter a valid email address.");
    setBusy(true);
    setError("");
    const r = await sendPasswordReset(email);
    setBusy(false);
    if (r.ok) setInfo(r.message);
    else setError(r.message);
  }

  async function onMfa(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (code.replace(/\s/g, "").length !== 6) return setError("Enter the 6-digit code.");
    setBusy(true);
    setError("");
    const r = await verifyMfa(code);
    setBusy(false);
    setCode("");
    if (!r.ok) setError(r.message);
  }

  async function onResend() {
    setBusy(true);
    const r = await resendConfirmation(email);
    setBusy(false);
    if (r.ok) setInfo(r.message);
    else setError(r.message);
  }

  if (mode === "mfa") {
    return (
      <Card className="p-6">
        <div className="mb-4 flex items-center gap-2.5">
          <ShieldCheck size={20} className="text-good" />
          <h2 className="text-lg font-semibold">Two-factor check</h2>
        </div>
        <p className="mb-4 text-sm text-ink-2">Open your authenticator app and enter the current code for GermanForge.</p>
        <form onSubmit={onMfa} className="space-y-4">
          <CodeInput value={code} onChange={setCode} autoFocus />
          <Notice tone="bad">{error}</Notice>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={busy}>
              {busy ? "Checking…" : "Verify"}
            </Button>
            <Button type="button" variant="ghost" onClick={() => void signOut("local", true).then(() => go("signin"))}>
              Use another account
            </Button>
          </div>
        </form>
      </Card>
    );
  }

  if (mode === "sent") {
    return (
      <Card className="p-6">
        <div className="mb-3 flex items-center gap-2.5">
          <Mail size={20} className="text-accent" />
          <h2 className="text-lg font-semibold">Check your email</h2>
        </div>
        <p className="text-sm leading-relaxed text-ink-2">
          If <b>{email}</b> is new here, a confirmation link is on its way. Open it in <b>this browser</b> and you are in. No email after a few minutes? Check
          spam, or send it again.
        </p>
        <div className="mt-4 space-y-3">
          <Notice tone="good">{info}</Notice>
          <Notice tone="bad">{error}</Notice>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={onResend} disabled={busy}>
              Send again
            </Button>
            <Button variant="ghost" onClick={() => go("signin")}>
              Back to sign in
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      {mode !== "forgot" && (
        <Segmented
          className="mb-6"
          value={mode}
          onChange={(m) => go(m)}
          options={[
            { value: "signin", label: "Sign in" },
            { value: "signup", label: "Create account" },
          ]}
        />
      )}

      {mode === "signin" && (
        <form onSubmit={onSignIn} className="space-y-4" noValidate>
          <Field label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Field label="Password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <Notice tone="bad">{error}</Notice>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button type="submit" disabled={busy} className="min-w-28">
              {busy ? "Signing in…" : "Sign in"}
            </Button>
            <button type="button" onClick={() => go("forgot")} className="text-sm text-muted underline-offset-4 hover:text-ink hover:underline">
              Forgot password?
            </button>
          </div>
        </form>
      )}

      {mode === "signup" && (
        <form onSubmit={onSignUp} className="space-y-4" noValidate>
          <Field label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <div>
            <Field label="Password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <StrengthMeter password={password} email={email} />
          </div>
          <Field label="Repeat password" type="password" autoComplete="new-password" value={password2} onChange={(e) => setPassword2(e.target.value)} required />
          {localProgress && <Notice>The progress already on this device will be added to your new account.</Notice>}
          <Notice tone="bad">{error}</Notice>
          <Button type="submit" disabled={busy}>
            {busy ? "Creating…" : "Create account"}
          </Button>
        </form>
      )}

      {mode === "forgot" && (
        <form onSubmit={onForgot} className="space-y-4" noValidate>
          <h2 className="text-lg font-semibold">Reset your password</h2>
          <p className="text-sm text-ink-2">We email you a link. Open it in this browser to choose a new password.</p>
          <Field label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Notice tone="good">{info}</Notice>
          <Notice tone="bad">{error}</Notice>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={busy}>
              {busy ? "Sending…" : "Send reset link"}
            </Button>
            <Button type="button" variant="ghost" onClick={() => go("signin")}>
              Back
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}
