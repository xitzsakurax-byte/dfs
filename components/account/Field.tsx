"use client";
import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/core";
import { checkPassword } from "@/lib/password";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string };

export function Field({ label, hint, className, type = "text", ...rest }: InputProps) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPw = type === "password";
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={isPw && show ? "text" : type}
          className={cn(
            "h-11 w-full rounded-lg border border-line-strong bg-surface px-3 text-[15px] outline-none transition-colors focus:border-ink",
            isPw && "pr-11",
          )}
          {...rest}
        />
        {isPw && (
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted hover:text-ink"
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        )}
      </div>
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function StrengthMeter({ password, email }: { password: string; email?: string }) {
  if (!password) return null;
  const c = checkPassword(password, email);
  const label = ["Too weak", "OK", "Good", "Strong"][c.strength];
  const tone = ["bg-bad", "bg-accent", "bg-good", "bg-good"][c.strength];
  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <div key={i} className={cn("h-1 flex-1 rounded-full", c.ok && i < c.strength ? tone : !c.ok && i === 0 ? "bg-bad" : "bg-surface-2")} />
        ))}
      </div>
      <p className={cn("mt-1 text-xs", c.ok ? "text-muted" : "text-bad")}>{c.ok ? label : c.problems.join(" · ")}</p>
    </div>
  );
}

export function Notice({ tone = "plain", children }: { tone?: "plain" | "good" | "bad"; children: React.ReactNode }) {
  if (!children) return null;
  const t = { plain: "border-line bg-surface-2 text-ink-2", good: "border-transparent bg-good-soft text-good", bad: "border-transparent bg-bad-soft text-bad" }[tone];
  return (
    <div role={tone === "bad" ? "alert" : "status"} className={cn("rounded-lg border px-3.5 py-2.5 text-sm", t)}>
      {children}
    </div>
  );
}

export function CodeInput({ value, onChange, autoFocus }: { value: string; onChange: (v: string) => void; autoFocus?: boolean }) {
  return (
    <Field
      label="6-digit code from your authenticator app"
      inputMode="numeric"
      autoComplete="one-time-code"
      pattern="[0-9 ]*"
      maxLength={7}
      autoFocus={autoFocus}
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/[^\d ]/g, ""))}
      className="max-w-xs"
    />
  );
}
