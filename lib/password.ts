// Password rules, checked in the browser before anything is sent. They follow NIST SP 800-63B:
// length matters most, common and guessable passwords are refused, no forced symbol soup.
// Supabase enforces the same minimum (10 characters, letters and digits) on the server.

export const MIN_PASSWORD = 10;
export const MAX_PASSWORD = 72; // bcrypt (used by Supabase Auth) ignores anything longer

const COMMON = new Set(
  [
    "password", "password1", "password12", "password123", "passwort", "passwort1", "passwort123",
    "1234567890", "12345678910", "qwertyuiop", "qwerty1234", "qwerty12345", "1q2w3e4r5t", "1qaz2wsx3edc",
    "iloveyou12", "abc1234567", "abcdef1234", "letmein123", "welcome123", "admin12345", "football12",
    "monkey1234", "dragon1234", "sunshine12", "princess12", "baseball12", "superman12", "trustno123",
    "germanforge", "germanforge1", "deutsch123", "deutschland", "deutschland1", "hallo12345", "goethe1234",
    "matkhau123", "anhyeuem123", "vietnam123", "123456789a", "a123456789", "aa12345678", "zxcvbnm123",
  ].map((s) => s.toLowerCase()),
);

export type PasswordCheck = { ok: boolean; problems: string[]; strength: 0 | 1 | 2 | 3 };

export function checkPassword(pw: string, email = ""): PasswordCheck {
  const problems: string[] = [];
  const lower = pw.toLowerCase();
  if (pw.length < MIN_PASSWORD) problems.push(`At least ${MIN_PASSWORD} characters`);
  if (pw.length > MAX_PASSWORD) problems.push(`At most ${MAX_PASSWORD} characters`);
  if (!/[a-zA-ZäöüÄÖÜß]/.test(pw) || !/\d/.test(pw)) problems.push("Use letters and numbers");
  if (COMMON.has(lower)) problems.push("This password is too common");
  if (/^(.)\1+$/.test(pw) || /^(?:0123456789|1234567890|abcdefghij)/.test(lower)) problems.push("Too easy to guess");
  const local = email.split("@")[0]?.toLowerCase() ?? "";
  if (local.length >= 4 && lower.includes(local)) problems.push("Don't use your email in the password");

  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z0-9]/].filter((r) => r.test(pw)).length;
  let strength: 0 | 1 | 2 | 3 = 0;
  if (!problems.length) strength = pw.length >= 16 || (pw.length >= 12 && classes >= 3) ? 3 : pw.length >= 12 || classes >= 3 ? 2 : 1;
  return { ok: problems.length === 0, problems, strength };
}

export function validEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) && email.length <= 254;
}

/** Only same-site paths are allowed after login, so a crafted link can't send people elsewhere. */
export function safeNext(next: string | null | undefined, fallback = "/account"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\") || next.includes("://")) return fallback;
  return next;
}
