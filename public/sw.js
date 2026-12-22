// Offline copy of the app shell.
//  · /_next/static files never change under the same name: served from the cache.
//  · Pages come from the network, and from the cache when there is no network (or it is very slow).
//  · Account pages and everything on other origins (Supabase) are never touched or stored.
const CACHE = "gf-v1";
const PAGES = ["/", "/words", "/words/learn", "/words/review", "/grammar", "/play", "/check", "/schreiben", "/plan"];
const PRIVATE = /^\/(account|auth)(\/|$)/;
const SLOW = 4000;
const MAX_FILES = 300;

self.addEventListener("install", (e) => {
  self.skipWaiting();
  if (self.navigator.connection?.saveData) return;
  e.waitUntil(precache());
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith("gf-") && k !== CACHE) await caches.delete(k);
      await self.clients.claim();
    })(),
  );
});

async function precache() {
  const cache = await caches.open(CACHE);
  const files = new Set();
  for (const page of PAGES) {
    try {
      const res = await fetch(page);
      if (!res.ok || res.redirected) continue;
      const html = await res.clone().text();
      for (const m of html.matchAll(/\/_next\/static\/[^"'\\ )]+/g)) files.add(m[0]);
      await cache.put(page, res);
    } catch {
      /* this page is cached on the next visit instead */
    }
  }
  for (const f of files) {
    if (await cache.match(f)) continue;
    try {
      const res = await fetch(f);
      if (res.ok) await cache.put(f, res);
    } catch {
      /* cached when it is used */
    }
  }
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || PRIVATE.test(url.pathname)) return;
  if (url.pathname.startsWith("/_next/static/")) e.respondWith(asset(req));
  else if (req.mode === "navigate") e.respondWith(page(e, url.pathname));
});

async function asset(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) {
    await cache.put(req, res.clone());
    void trim(cache);
  }
  return res;
}

async function page(e, path) {
  const cache = await caches.open(CACHE);
  const net = fetch(e.request).then(async (res) => {
    if (res.ok && !res.redirected) await cache.put(path, res.clone());
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  const cached = await cache.match(path);
  if (!cached) return net.catch(async () => (await cache.match("/")) ?? Response.error());
  return Promise.race([net.catch(() => cached), new Promise((r) => setTimeout(() => r(cached), SLOW))]);
}

/** Files of old versions pile up with every release: drop the oldest ones. */
async function trim(cache) {
  const files = (await cache.keys()).filter((r) => new URL(r.url).pathname.startsWith("/_next/static/"));
  for (const r of files.slice(0, Math.max(0, files.length - MAX_FILES))) await cache.delete(r);
}
