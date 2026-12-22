"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenText, ClipboardCheck, Gamepad2, House, Layers, UserRound } from "lucide-react";
import { cn } from "@/lib/core";
import { Offline } from "@/components/Offline";
import { SyncBadge } from "@/components/SyncBadge";

const NAV = [
  { href: "/", label: "Today", icon: House },
  { href: "/words", label: "Words", icon: Layers },
  { href: "/grammar", label: "Grammar", icon: BookOpenText },
  { href: "/play", label: "Play", icon: Gamepad2 },
  { href: "/tests", label: "Tests", icon: ClipboardCheck },
  { href: "/me", label: "Me", icon: UserRound },
];

function active(path: string, href: string) {
  return href === "/" ? path === "/" : path === href || path.startsWith(href + "/");
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname() ?? "/";
  const focus =
    /^\/tests\/[^/]+\/[^/]+/.test(path) ||
    path.startsWith("/words/review") ||
    path.startsWith("/words/learn") ||
    path.startsWith("/check") ||
    path.startsWith("/auth/") ||
    /^\/play\/[^/]+/.test(path);

  return (
    <div className="flex min-h-dvh flex-col">
      <Offline />
      <header className="sticky top-0 z-40 border-b border-line bg-bg">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5" aria-label="GermanForge home">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-btn text-[13px] font-bold text-btn-ink">
              G
            </span>
            <span className="text-[15px] font-semibold tracking-tight">GermanForge</span>
          </Link>
          <nav className="hidden items-center gap-0.5 md:flex" aria-label="Main">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm transition-colors",
                  active(path, n.href) ? "bg-surface-2 font-medium text-ink" : "text-muted hover:text-ink",
                )}
              >
                {n.label}
              </Link>
            ))}
            {[
              { href: "/schreiben", label: "Schreiben" },
              { href: "/plan", label: "My plan" },
            ].map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={cn("hidden whitespace-nowrap rounded-md px-3 py-1.5 text-sm transition-colors lg:block", active(path, n.href) ? "bg-surface-2 font-medium text-ink" : "text-muted hover:text-ink")}
              >
                {n.label}
              </Link>
            ))}
            <SyncBadge className="ml-1" />
          </nav>
          <div className="flex items-center gap-1 md:hidden">
            <Link href="/plan" className="px-2 text-sm text-muted hover:text-ink">
              My plan
            </Link>
            <SyncBadge />
          </div>
        </div>
      </header>

      <main className={cn("mx-auto w-full max-w-5xl flex-1 px-4 pt-6 sm:px-6 sm:pt-10", focus ? "pb-16" : "pb-28 md:pb-16")}>
        {children}
      </main>

      <footer className="hidden border-t border-line md:block">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6 text-xs text-muted">
          <span>GermanForge · Goethe-Zertifikat B1–C1 · saved on this device, synced when you sign in</span>
          <span>
            <Link href="/exams" className="underline">
              Exam guide
            </Link>{" "}
            · Original practice material in the official Goethe exam format. Not affiliated with the Goethe-Institut.
          </span>
        </div>
      </footer>

      {!focus && (
        <nav
          aria-label="Main"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          <div className="mx-auto grid max-w-md grid-cols-6">
            {NAV.map((n) => {
              const on = active(path, n.href);
              const Icon = n.icon;
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={cn("flex flex-col items-center gap-0.5 pb-2 pt-1.5 text-[11px]", on ? "text-ink" : "text-muted")}
                >
                  <span className={cn("grid h-7 w-12 place-items-center rounded-full transition-colors", on && "bg-accent-soft text-accent-ink")}>
                    <Icon size={20} strokeWidth={on ? 2.2 : 1.7} />
                  </span>
                  <span className={on ? "font-medium" : ""}>{n.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
