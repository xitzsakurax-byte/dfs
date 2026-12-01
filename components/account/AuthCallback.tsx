"use client";
// Landing page for links in auth emails (confirm sign-up, reset password). The link carries a
// one-time code; it is exchanged for a session here, in the browser that asked for it (PKCE).
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { authMessage, supabase } from "@/lib/supabase";
import { safeNext } from "@/lib/password";
import { startSync } from "@/lib/sync";
import { ButtonLink, Card } from "@/components/ui";

export function AuthCallback() {
  const params = useSearchParams();
  const router = useRouter();
  const [error, setError] = useState("");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const code = params.get("code");
    const next = safeNext(params.get("next"));
    const linkError = params.get("error_description") || params.get("error");
    (async () => {
      try {
        if (linkError) throw new Error(linkError);
        if (!code) throw new Error("This link is incomplete. Request a new one.");
        await startSync();
        const { error: e } = await supabase().auth.exchangeCodeForSession(code);
        if (e) throw e;
        router.replace(next);
      } catch (e) {
        const msg = authMessage(e);
        setError(
          /different browser|already been used/.test(msg)
            ? "This link was opened in a different browser than the one you signed up in, or it was already used. If you were confirming your email, it is probably confirmed now — just sign in."
            : msg,
        );
      }
    })();
  }, [params, router]);

  return (
    <div className="mx-auto max-w-md py-16">
      <Card className="p-6 text-center">
        {error ? (
          <>
            <h1 className="text-lg font-semibold">That link didn&apos;t work</h1>
            <p className="mt-2 text-sm text-ink-2">{error}</p>
            <ButtonLink href="/account" className="mt-5">
              Go to sign in
            </ButtonLink>
          </>
        ) : (
          <p className="text-sm text-muted">Signing you in…</p>
        )}
      </Card>
    </div>
  );
}
