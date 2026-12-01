"use client";
// Account actions used by the Account pages. Every function returns { ok, message } instead
// of throwing, so the UI always has something sensible to show.
import { createClient } from "@supabase/supabase-js";
import { today } from "./core";
import { getState, normalize, replaceState } from "./store";
import { authMessage, supabase, SUPABASE_KEY, SUPABASE_URL } from "./supabase";
import { getEngine, startSync } from "./sync";

export type Result = { ok: boolean; message: string };
const ok = (message = ""): Result => ({ ok: true, message });
const fail = (e: unknown): Result => ({ ok: false, message: authMessage(e) });

function origin(): string {
  return window.location.origin;
}

export async function signIn(email: string, password: string): Promise<Result & { needsMfa?: boolean }> {
  try {
    await startSync();
    const { error } = await supabase().auth.signInWithPassword({ email: email.trim(), password });
    if (error) return fail(error);
    const needsMfa = await mfaNeeded();
    return { ok: true, message: "", needsMfa };
  } catch (e) {
    return fail(e);
  }
}

export async function signUp(email: string, password: string): Promise<Result & { signedIn?: boolean }> {
  try {
    await startSync();
    const { data, error } = await supabase().auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: `${origin()}/auth/callback` },
    });
    if (error) return fail(error);
    // With email confirmation on, there is no session until the link is opened.
    return { ok: true, message: "", signedIn: !!data.session };
  } catch (e) {
    return fail(e);
  }
}

export async function resendConfirmation(email: string): Promise<Result> {
  try {
    const { error } = await supabase().auth.resend({ type: "signup", email: email.trim(), options: { emailRedirectTo: `${origin()}/auth/callback` } });
    return error ? fail(error) : ok("Sent. Check your inbox and spam folder.");
  } catch (e) {
    return fail(e);
  }
}

export async function sendPasswordReset(email: string): Promise<Result> {
  try {
    const { error } = await supabase().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${origin()}/auth/callback?next=/account/reset`,
    });
    // The same answer whether or not the address has an account (no account fishing).
    return error && !/not found|no user/i.test(error.message) ? fail(error) : ok("If an account exists for this email, a reset link is on its way. Open it in this browser.");
  } catch (e) {
    return fail(e);
  }
}

export async function mfaNeeded(): Promise<boolean> {
  const { data, error } = await supabase().auth.mfa.getAuthenticatorAssuranceLevel();
  return !error && !!data && data.nextLevel === "aal2" && data.currentLevel !== "aal2";
}

/** The verified authenticator app factor, if the user has turned two-factor on. */
export async function totpFactor(): Promise<{ id: string; name: string } | null> {
  const { data, error } = await supabase().auth.mfa.listFactors();
  if (error || !data) return null;
  const f = data.totp.find((x) => x.status === "verified");
  return f ? { id: f.id, name: f.friendly_name ?? "Authenticator app" } : null;
}

export async function verifyMfa(code: string): Promise<Result> {
  try {
    const f = await totpFactor();
    if (!f) return { ok: false, message: "No authenticator app is set up for this account." };
    const { error } = await supabase().auth.mfa.challengeAndVerify({ factorId: f.id, code: code.replace(/\s/g, "") });
    if (error) return fail(error);
    void getEngine()?.run();
    return ok();
  } catch (e) {
    return fail(e);
  }
}

export type Enrollment = { factorId: string; qr: string; secret: string; uri: string };

export async function startTotp(): Promise<Result & { enrollment?: Enrollment }> {
  try {
    const sb = supabase();
    // Drop half-finished setups first, so a new QR code always works.
    const { data: list } = await sb.auth.mfa.listFactors();
    for (const f of list?.all ?? []) if (f.factor_type === "totp" && f.status !== "verified") await sb.auth.mfa.unenroll({ factorId: f.id });
    const { data, error } = await sb.auth.mfa.enroll({ factorType: "totp", friendlyName: `Authenticator ${today()}`, issuer: "GermanForge" });
    if (error || !data) return fail(error);
    return { ok: true, message: "", enrollment: { factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret, uri: data.totp.uri } };
  } catch (e) {
    return fail(e);
  }
}

export async function confirmTotp(factorId: string, code: string): Promise<Result> {
  try {
    const { error } = await supabase().auth.mfa.challengeAndVerify({ factorId, code: code.replace(/\s/g, "") });
    return error ? fail(error) : ok("Two-factor sign-in is on.");
  } catch (e) {
    return fail(e);
  }
}

export async function disableTotp(code: string): Promise<Result> {
  try {
    const f = await totpFactor();
    if (!f) return ok();
    const sb = supabase();
    // Turning it off needs a fresh code, so a stolen session alone can't remove it.
    const v = await sb.auth.mfa.challengeAndVerify({ factorId: f.id, code: code.replace(/\s/g, "") });
    if (v.error) return fail(v.error);
    const { error } = await sb.auth.mfa.unenroll({ factorId: f.id });
    if (error) return fail(error);
    await sb.auth.refreshSession();
    return ok("Two-factor sign-in is off.");
  } catch (e) {
    return fail(e);
  }
}

/**
 * Check a password without touching the current session: a throwaway client signs in,
 * then signs that extra session out again.
 */
export async function verifyPassword(email: string, password: string): Promise<boolean> {
  const tmp = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "gf-verify" },
  });
  const { error } = await tmp.auth.signInWithPassword({ email, password });
  if (error) return false;
  await tmp.auth.signOut({ scope: "local" }).catch(() => {});
  return true;
}

export async function changePassword(email: string, current: string, next: string): Promise<Result> {
  try {
    if (!(await verifyPassword(email, current))) return { ok: false, message: "Your current password is not right." };
    const { error } = await supabase().auth.updateUser({ password: next });
    return error ? fail(error) : ok("Password changed. Other devices stay signed in until they sign out.");
  } catch (e) {
    return fail(e);
  }
}

/** Set a new password after opening a reset link (the link signed you in for this). */
export async function setNewPassword(next: string): Promise<Result> {
  try {
    const { error } = await supabase().auth.updateUser({ password: next });
    return error ? fail(error) : ok("Your new password is saved.");
  } catch (e) {
    return fail(e);
  }
}

/** Save what's left, then sign out and clear this device. */
export async function signOut(scope: "local" | "global", force = false): Promise<Result & { unsaved?: boolean }> {
  try {
    const engine = await startSync();
    await engine.run();
    if (engine.hasUnsaved() && !force) {
      return { ok: false, unsaved: true, message: "Some progress on this device is not saved to your account yet (no connection)." };
    }
    const { error } = await supabase().auth.signOut({ scope });
    if (error && scope === "global") return fail(error);
    if (error) await supabase().auth.signOut({ scope: "local" });
    engine.clearLocal();
    (await import("./coach")).clearCoach();
    return ok(scope === "global" ? "Signed out on every device." : "Signed out.");
  } catch (e) {
    return fail(e);
  }
}

export type Snapshot = { day: string; version: number };

export async function listSnapshots(): Promise<Snapshot[]> {
  const { data, error } = await supabase().from("gf_snapshots").select("day, version").order("day", { ascending: false }).limit(31);
  if (error) throw error;
  return (data ?? []).map((r) => ({ day: String(r.day), version: Number(r.version) }));
}

/** Put the account back to how it was at the start of a day. Replaces progress on every device. */
export async function restoreSnapshot(day: string): Promise<Result> {
  try {
    const { data, error } = await supabase().from("gf_snapshots").select("data").eq("day", day).maybeSingle();
    if (error) return fail(error);
    if (!data) return { ok: false, message: "That backup is no longer available." };
    replaceState({ ...normalize(data.data), epoch: Date.now() });
    await getEngine()?.run();
    return ok(`Restored your progress from ${day}.`);
  } catch (e) {
    return fail(e);
  }
}

export async function deleteAccount(email: string, password: string): Promise<Result> {
  try {
    if (!(await verifyPassword(email, password))) return { ok: false, message: "That password is not right." };
    const { error } = await supabase().rpc("gf_delete_account");
    if (error) return fail(error);
    await supabase().auth.signOut({ scope: "local" }).catch(() => {});
    getEngine()?.clearLocal();
    (await import("./coach")).clearCoach();
    return ok("Your account and its saved progress are deleted.");
  } catch (e) {
    return fail(e);
  }
}

export function downloadProgress() {
  const blob = new Blob([JSON.stringify(getState(), null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `germanforge-backup-${today()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}
