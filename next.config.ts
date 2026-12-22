import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
const SUPABASE = "https://npgavfxcunjpzxnuhoqx.supabase.co";

// Content Security Policy: scripts, styles and fonts only from this site; network calls only to
// this site and the project's Supabase; no framing, no plugins. Next.js needs inline scripts
// for hydration on statically rendered pages, hence 'unsafe-inline' (React escapes all text).
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  `connect-src 'self' ${SUPABASE} ${SUPABASE.replace("https://", "wss://")}${isDev ? " ws:" : ""}`,
  "media-src 'self' blob: data:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      // The service worker must always be checked for a new version.
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
      // Auth pages never get cached by shared caches.
      { source: "/(account|auth)/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
};

export default nextConfig;
