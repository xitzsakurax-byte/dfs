"use client";
// Browser-only Supabase client. The URL and publishable key are public by design:
// every table is protected by row level security, so the key alone reads nothing.
// The secret key is never used by this app.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://npgavfxcunjpzxnuhoqx.supabase.co";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_d2e71F3nbuTC7HOX5AVHjw_BUqAs16H";

let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  if (typeof window === "undefined") throw new Error("Supabase is only used in the browser");
  client ??= createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: {
      flowType: "pkce", // email links carry a one-time code, never tokens
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false, // /auth/callback exchanges the code itself and reports errors
      storageKey: "gf-auth",
    },
  });
  return client;
}

/** Plain-language messages for the errors people actually hit. */
export function authMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : typeof err === "string" ? err : "";
  const code = (err as { code?: string } | null)?.code ?? "";
  const m = raw.toLowerCase();
  if (code === "invalid_credentials" || m.includes("invalid login credentials")) return "Wrong email or password.";
  if (code === "email_not_confirmed" || m.includes("email not confirmed"))
    return "Please confirm your email first — open the link we sent you, then sign in.";
  if (code === "user_already_exists" || m.includes("already registered")) return "An account with this email already exists. Sign in instead.";
  if (code === "weak_password" || m.includes("password should")) return "That password is too weak. Use at least 10 characters with letters and numbers.";
  if (code === "over_request_rate_limit" || code === "over_email_send_rate_limit" || m.includes("rate limit") || m.includes("too many"))
    return "Too many attempts. Please wait a few minutes and try again.";
  if (m.includes("private") && m.includes("sign-ups are closed")) return "This GermanForge is private — only its owner can create an account.";
  if (m.includes("email address not authorized") || m.includes("not authorized"))
    return "This email can't receive messages from the app yet (the project only sends to approved addresses). Use the owner's email, or ask for custom email sending to be set up.";
  if (code === "mfa_verification_failed" || m.includes("invalid totp") || m.includes("invalid code")) return "That code is not right. Check the time on your phone and try the newest code.";
  if (m.includes("code verifier") || m.includes("auth code") || code === "bad_code_verifier" || code === "flow_state_not_found")
    return "This link was opened in a different browser or has already been used. Request a new one from this browser.";
  if (m.includes("expired") || code === "otp_expired") return "This link has expired. Request a new one.";
  if (m.includes("same_password") || code === "same_password") return "The new password must be different from the old one.";
  if (m.includes("failed to fetch") || m.includes("network") || m.includes("load failed")) return "No connection. Check your internet and try again.";
  return raw || "Something went wrong. Please try again.";
}
