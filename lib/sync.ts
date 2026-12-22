"use client";
// Keeps the local progress document and the signed-in account in step.
//
// Local-first: every answer is saved to this device instantly; the cloud copy follows a few
// seconds later in the background, so the app never waits on the network (the first version
// of the app did, and felt slow). Each save names the server version it builds on; if another
// device saved in between, the server answers with its copy, both are merged without losing
// anything, and the save is retried.
import { useSyncExternalStore } from "react";
import {
  DEFAULT_STATE,
  getRevision,
  getState,
  hasProgress,
  merge,
  normalize,
  onStateChange,
  replaceState,
  sameState,
  type State,
} from "./store";

// ── Ports (real Supabase in the browser, fakes in tests) ─────────────────

export type Remote = { data: unknown; version: number };
export type SaveResult = { ok: true; version: number } | { ok: false; version: number; data: unknown };

export type SyncApi = {
  pull(): Promise<Remote | null>;
  /** Only the version number of the server copy (null: no copy yet). A few bytes. */
  head(): Promise<number | null>;
  save(doc: State, base: number, device: string): Promise<SaveResult>;
  needsMfa(): Promise<boolean>;
};

export type StoreApi = {
  get(): State;
  revision(): number;
  replace(s: State): void;
  onChange(fn: () => void): () => void;
};

export type Meta = { uid: string | null; version: number; dirty: boolean; at: number };

export type MetaStorage = {
  read(): Meta;
  write(m: Meta): void;
  backup(key: string, value: string): void;
};

export type SyncStatus = {
  state: "local" | "syncing" | "synced" | "offline" | "error" | "mfa";
  at: number; // last successful sync (ms)
  message?: string;
  imported?: boolean; // this device's progress was just added to the account
};

export type User = { id: string; email: string | null };

const EMPTY_META: Meta = { uid: null, version: 0, dirty: false, at: 0 };
const RETRY = [3000, 10000, 30000, 60000, 120000];

export function isNetworkError(e: unknown): boolean {
  const m = (e instanceof Error ? e.message : String((e as { message?: string } | null)?.message ?? e)).toLowerCase();
  return m.includes("failed to fetch") || m.includes("network") || m.includes("load failed") || m.includes("fetch failed") || m.includes("timeout");
}

// ── Engine ───────────────────────────────────────────────────────────────

export function createSyncEngine(api: SyncApi, store: StoreApi, meta: MetaStorage, opts: { device: string; debounceMs?: number; maxWaitMs?: number }) {
  // Each save sends the whole document, so a lesson is saved in a few batches, not per answer.
  // Leaving or hiding the page saves at once; until then the answers are safe on this device.
  const debounceMs = opts.debounceMs ?? 12_000;
  const maxWaitMs = opts.maxWaitMs ?? 60_000;
  let waitingSince = 0;
  let user: User | null = null;
  let status: SyncStatus = { state: "local", at: meta.read().at };
  const statusListeners = new Set<() => void>();
  let running: Promise<void> | null = null;
  let again = false;
  let applying = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let failures = 0;

  function setStatus(next: Partial<SyncStatus>) {
    status = { ...status, ...next };
    for (const l of statusListeners) l();
  }

  function apply(s: State) {
    applying = true;
    try {
      store.replace(s);
    } finally {
      applying = false;
    }
  }

  function schedule(ms: number) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      void run();
    }, ms);
  }

  // Every local change marks the document unsaved and schedules a background save.
  const offChange = store.onChange(() => {
    if (applying) return;
    const m = meta.read();
    if (!m.dirty) meta.write({ ...m, dirty: true });
    if (!user) return;
    waitingSince ||= Date.now();
    schedule(Math.max(0, Math.min(debounceMs, waitingSince + maxWaitMs - Date.now())));
  });

  async function push(doc: State, base: number, uid: string): Promise<void> {
    for (let attempt = 0; attempt < 5; attempt++) {
      const rev = store.revision();
      const res = await api.save(doc, base, opts.device);
      if (res.ok) {
        const unchanged = store.revision() === rev;
        meta.write({ uid, version: res.version, dirty: !unchanged, at: Date.now() });
        if (!unchanged) again = true; // more answers arrived while saving
        return;
      }
      // Another device saved first: merge its copy into ours and try again on top of it.
      const merged = merge(store.get(), normalize(res.data));
      if (!sameState(merged, store.get())) apply(merged);
      base = res.version;
      doc = merged;
      meta.write({ ...meta.read(), uid, version: base });
    }
    throw new Error("Could not save: the account kept changing on another device. Try again.");
  }

  async function once(): Promise<void> {
    const u = user;
    if (!u) return;
    if (await api.needsMfa()) {
      setStatus({ state: "mfa", message: "Enter your two-factor code to sync." });
      return;
    }
    setStatus({ state: "syncing", message: undefined });
    let m = meta.read();
    waitingSince = 0;
    if (m.uid === u.id && m.version > 0) {
      // This device already has a synced copy: send what is new (the server answers with its
      // copy if another device saved in between), or just ask whether anything changed.
      if (m.dirty) {
        await push(store.get(), m.version, u.id);
        if (user?.id === u.id) setStatus({ state: "synced", at: Date.now() });
        return;
      }
      if ((await api.head()) === m.version) {
        if (user?.id !== u.id) return;
        meta.write({ ...meta.read(), at: Date.now() });
        setStatus({ state: "synced", at: Date.now() });
        return;
      }
    }
    const remote = await api.pull();
    if (user?.id !== u.id) return; // signed out or switched account meanwhile

    let imported = false;
    if (m.uid && m.uid !== u.id) {
      // This device holds someone else's progress: keep a backup, then load this account.
      meta.backup(`gf2:backup-${m.uid}-${Date.now()}`, JSON.stringify(store.get()));
      apply(remote ? normalize(remote.data) : { ...DEFAULT_STATE });
      m = { uid: u.id, version: remote?.version ?? 0, dirty: false, at: m.at };
      meta.write(m);
      if (remote) {
        meta.write({ ...m, at: Date.now() });
        setStatus({ state: "synced", at: Date.now(), imported: false });
        return;
      }
    } else if (!m.uid) {
      // First sign-in on this device: whatever was learned here goes into the account.
      imported = hasProgress(store.get());
    }

    if (remote && m.uid === u.id && remote.version === m.version && !m.dirty) {
      meta.write({ ...m, at: Date.now() });
      setStatus({ state: "synced", at: Date.now() });
      return;
    }

    const server = remote ? normalize(remote.data) : null;
    let local = store.get();
    // Importing a device's progress: a reset done on this device before signing in must not
    // wipe the account, so the device's data is merged by content, ignoring its epoch.
    if (server && !m.uid) local = { ...local, epoch: server.epoch };
    const merged = server ? merge(local, server) : local;
    if (!sameState(merged, store.get())) apply(merged);
    meta.write({ ...meta.read(), uid: u.id, version: remote?.version ?? 0 });

    if (!server || !sameState(merged, server)) {
      await push(merged, remote?.version ?? 0, u.id);
    } else {
      meta.write({ uid: u.id, version: remote!.version, dirty: false, at: Date.now() });
    }
    setStatus({ state: "synced", at: Date.now(), imported: imported || status.imported });
  }

  /** Run a sync now (or right after the one in progress). Never throws. */
  function run(): Promise<void> {
    if (running) {
      again = true;
      return running;
    }
    running = (async () => {
      try {
        do {
          again = false;
          await once();
        } while (again && user);
        failures = 0;
      } catch (e) {
        failures += 1;
        const offline = isNetworkError(e);
        setStatus({
          state: offline ? "offline" : "error",
          message: offline ? "Offline — progress is saved on this device and will sync later." : e instanceof Error ? e.message : "Sync failed.",
        });
        if (user) schedule(RETRY[Math.min(failures - 1, RETRY.length - 1)]);
      } finally {
        running = null;
      }
    })();
    return running;
  }

  return {
    setUser(next: User | null) {
      const changed = next?.id !== user?.id;
      user = next;
      if (!next) {
        if (timer) clearTimeout(timer);
        setStatus({ state: "local", message: undefined, imported: false });
        return;
      }
      if (changed) void run();
    },
    run,
    status: () => status,
    subscribe(l: () => void) {
      statusListeners.add(l);
      return () => statusListeners.delete(l);
    },
    hasUnsaved: () => meta.read().dirty,
    /** After signing out: forget the account's data on this device. */
    clearLocal() {
      apply({ ...DEFAULT_STATE });
      meta.write({ ...EMPTY_META });
    },
    clearImported() {
      setStatus({ imported: false });
    },
    stop() {
      offChange();
      if (timer) clearTimeout(timer);
    },
  };
}

export type SyncEngine = ReturnType<typeof createSyncEngine>;

// ── Browser wiring ───────────────────────────────────────────────────────

const META_KEY = "gf2:sync";

export const browserMeta: MetaStorage = {
  read() {
    try {
      const raw = localStorage.getItem(META_KEY);
      if (!raw) return { ...EMPTY_META };
      const m = JSON.parse(raw) as Partial<Meta>;
      return {
        uid: typeof m.uid === "string" ? m.uid : null,
        version: typeof m.version === "number" && m.version >= 0 ? m.version : 0,
        dirty: m.dirty === true,
        at: typeof m.at === "number" ? m.at : 0,
      };
    } catch {
      return { ...EMPTY_META };
    }
  },
  write(m) {
    try {
      localStorage.setItem(META_KEY, JSON.stringify(m));
    } catch {
      /* storage blocked */
    }
  },
  backup(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* storage full: the server still has this account's copy */
    }
  },
};

export const browserStore: StoreApi = {
  get: getState,
  revision: getRevision,
  replace: replaceState,
  onChange: onStateChange,
};

export function deviceName(ua: string): string {
  const browser = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Browser";
  const os = /iPhone|iPad/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Mac OS X/.test(ua) ? "macOS" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "";
  return os ? `${browser} on ${os}` : browser;
}

let engine: SyncEngine | null = null;
let currentUser: User | null = null;
const userListeners = new Set<() => void>();
const statusListeners = new Set<() => void>();
const notifyStatus = () => {
  for (const l of statusListeners) l();
};

export type AuthSnapshot = { ready: boolean; user: User | null };
let authSnap: AuthSnapshot = { ready: false, user: null };
const SERVER_AUTH: AuthSnapshot = { ready: false, user: null };

function setCurrentUser(u: User | null) {
  if (authSnap.ready && u?.id === currentUser?.id && u?.email === currentUser?.email) return;
  currentUser = u;
  authSnap = { ready: true, user: u };
  for (const l of userListeners) l();
}

let starting: Promise<SyncEngine> | null = null;

/** Start syncing once per page load. Safe to call many times. */
export function startSync(): Promise<SyncEngine> {
  starting ??= boot();
  return starting;
}

async function boot(): Promise<SyncEngine> {
  const { supabase } = await import("./supabase");
  const sb = supabase();
  const api: SyncApi = {
    async pull() {
      const { data, error } = await sb.from("gf_progress").select("data, version").maybeSingle();
      if (error) throw error;
      return data ? { data: data.data as unknown, version: Number(data.version) } : null;
    },
    async head() {
      const { data, error } = await sb.from("gf_progress").select("version").maybeSingle();
      if (error) throw error;
      return data ? Number(data.version) : null;
    },
    async save(doc, base, device) {
      const { data, error } = await sb.rpc("gf_save_progress", { p_data: doc, p_base: base, p_device: device });
      if (error) throw error;
      const r = data as { ok: boolean; version: number; data?: unknown };
      return r.ok ? { ok: true, version: r.version } : { ok: false, version: r.version, data: r.data };
    },
    async needsMfa() {
      const { data, error } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
      if (error || !data) return false;
      return data.nextLevel === "aal2" && data.currentLevel !== "aal2";
    },
  };
  engine = createSyncEngine(api, browserStore, browserMeta, { device: deviceName(navigator.userAgent) });
  const e = engine;
  e.subscribe(notifyStatus);
  notifyStatus();

  let coachFor: string | null = null;
  sb.auth.onAuthStateChange((event, session) => {
    const u = session?.user ? { id: session.user.id, email: session.user.email ?? null } : null;
    // Defer: Supabase recommends not awaiting other auth calls inside this callback.
    setTimeout(() => {
      setCurrentUser(u);
      e.setUser(u);
      if (u && event === "MFA_CHALLENGE_VERIFIED") void e.run();
      // The owner's personal plan (B1 Tutor data) follows the account.
      if (u && (u.id !== coachFor || event === "MFA_CHALLENGE_VERIFIED")) {
        coachFor = u.id;
        void import("./coach").then((m) => {
          void m.loadCoach();
          // Follow ticks from the Mac while the tab is visible (a few bytes a minute).
          m.startCoachLive();
        });
      } else if (!u && coachFor) {
        coachFor = null;
        void import("./coach").then((m) => m.clearCoach());
      }
    }, 0);
  });

  document.addEventListener("visibilitychange", () => {
    if (!currentUser) return;
    if (document.visibilityState === "hidden") {
      if (e.hasUnsaved()) void e.run();
    } else if (Date.now() - e.status().at > 30000) {
      void e.run();
    }
  });
  window.addEventListener("online", () => {
    if (currentUser) void e.run();
  });
  setInterval(() => {
    if (currentUser && document.visibilityState === "visible") void e.run();
  }, 5 * 60 * 1000);
  return e;
}

const idle: SyncStatus = { state: "local", at: 0 };

/** Sync status for the UI (re-renders when it changes). */
export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(
    (l) => {
      statusListeners.add(l);
      return () => statusListeners.delete(l);
    },
    () => (engine ? engine.status() : idle),
    () => idle,
  );
}

/** Whether the saved session has been read yet, and the signed-in user (or null). */
export function useAuth(): AuthSnapshot {
  return useSyncExternalStore(
    (l) => {
      userListeners.add(l);
      return () => userListeners.delete(l);
    },
    () => authSnap,
    () => SERVER_AUTH,
  );
}

export function getEngine(): SyncEngine | null {
  return engine;
}
