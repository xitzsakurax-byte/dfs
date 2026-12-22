// The sync engine against an in-memory "server" that behaves like gf_save_progress:
// optimistic versions, conflicts return the server copy.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createSyncEngine, type Meta, type MetaStorage, type StoreApi, type SyncApi } from "@/lib/sync";
import { DEFAULT_STATE, normalize, type State } from "@/lib/store";
import type { Card } from "@/lib/srs";

const card = (last: string, reps = 1): Card => ({ due: last, ivl: 1, reps, lapses: 0, last });

function fakeServer() {
  const rows = new Map<string, { data: unknown; version: number }>();
  let uid = "";
  let offline = false;
  let saves = 0;
  let pulls = 0;
  const api: SyncApi = {
    async pull() {
      if (offline) throw new TypeError("Failed to fetch");
      pulls += 1;
      return rows.get(uid) ?? null;
    },
    async head() {
      if (offline) throw new TypeError("Failed to fetch");
      return rows.get(uid)?.version ?? null;
    },
    async save(doc, base) {
      if (offline) throw new TypeError("Failed to fetch");
      saves += 1;
      const cur = rows.get(uid);
      const version = cur?.version ?? 0;
      if (cur && version !== base) return { ok: false, version, data: structuredClone(cur.data) };
      rows.set(uid, { data: structuredClone(doc), version: version + 1 });
      return { ok: true, version: version + 1 };
    },
    async needsMfa() {
      return false;
    },
  };
  return {
    api,
    rows,
    as(id: string) {
      uid = id;
    },
    set offline(v: boolean) {
      offline = v;
    },
    get saves() {
      return saves;
    },
    get pulls() {
      return pulls;
    },
  };
}

function fakeDevice(initial: State = DEFAULT_STATE) {
  let state = normalize(initial);
  let rev = 0;
  const listeners = new Set<() => void>();
  const store: StoreApi = {
    get: () => state,
    revision: () => rev,
    replace: (s) => {
      state = normalize(s);
      rev += 1;
      listeners.forEach((l) => l());
    },
    onChange: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
  let m: Meta = { uid: null, version: 0, dirty: false, at: 0 };
  const backups: string[] = [];
  const meta: MetaStorage = {
    read: () => ({ ...m }),
    write: (x) => {
      m = { ...x };
    },
    backup: (k) => backups.push(k),
  };
  /** A local change, as if the learner answered something. */
  const learn = (id: string, day = "2026-12-01") => store.replace({ ...state, cards: { ...state.cards, [id]: card(day) } });
  return { store, meta, backups, learn, get state() { return state; }, get sync() { return m; } };
}

test("first sign-in imports this device's progress into an empty account", async () => {
  const server = fakeServer();
  server.as("u1");
  const dev = fakeDevice({ ...DEFAULT_STATE, cards: { a: card("2026-11-30") } });
  const e = createSyncEngine(server.api, dev.store, dev.meta, { device: "test", debounceMs: 5 });
  e.setUser({ id: "u1", email: "a@b.c" });
  await e.run();
  assert.equal(e.status().state, "synced");
  assert.equal(e.status().imported, true);
  assert.equal(server.rows.get("u1")!.version, 1);
  assert.ok(normalize(server.rows.get("u1")!.data).cards.a);
  assert.equal(dev.sync.uid, "u1");
  assert.equal(dev.sync.dirty, false);
  e.stop();
});

test("two devices merge instead of overwriting each other", async () => {
  const server = fakeServer();
  server.as("u1");
  const phone = fakeDevice();
  const laptop = fakeDevice();
  const p = createSyncEngine(server.api, phone.store, phone.meta, { device: "phone", debounceMs: 5 });
  const l = createSyncEngine(server.api, laptop.store, laptop.meta, { device: "laptop", debounceMs: 5 });
  p.setUser({ id: "u1", email: null });
  l.setUser({ id: "u1", email: null });
  await p.run();
  await l.run();

  phone.learn("from-phone");
  laptop.learn("from-laptop");
  await p.run(); // phone saves first
  await l.run(); // laptop gets a conflict, merges, saves on top
  await p.run(); // phone pulls the merged copy

  const serverCards = Object.keys(normalize(server.rows.get("u1")!.data).cards).sort();
  assert.deepEqual(serverCards, ["from-laptop", "from-phone"]);
  assert.deepEqual(Object.keys(phone.state.cards).sort(), serverCards);
  assert.deepEqual(Object.keys(laptop.state.cards).sort(), serverCards);
  p.stop();
  l.stop();
});

test("a device holding another account's data is backed up and switched, never uploaded", async () => {
  const server = fakeServer();
  server.as("alice");
  const dev = fakeDevice();
  const e = createSyncEngine(server.api, dev.store, dev.meta, { device: "shared", debounceMs: 5 });
  e.setUser({ id: "alice", email: null });
  await e.run();
  dev.learn("alice-word");
  await e.run();

  server.as("bob");
  server.rows.set("bob", { data: { ...DEFAULT_STATE, cards: { "bob-word": card("2026-11-20") } }, version: 4 });
  e.setUser({ id: "bob", email: null });
  await e.run();
  assert.deepEqual(Object.keys(dev.state.cards), ["bob-word"]);
  assert.equal(dev.backups.length, 1);
  assert.ok(!Object.keys(normalize(server.rows.get("bob")!.data).cards).includes("alice-word"));
  e.stop();
});

test("a reset made while signed out does not wipe the account on import", async () => {
  const server = fakeServer();
  server.as("u1");
  server.rows.set("u1", { data: { ...DEFAULT_STATE, cards: { keep: card("2026-11-01") } }, version: 2 });
  const dev = fakeDevice({ ...DEFAULT_STATE, epoch: 999, cards: { fresh: card("2026-12-01") } });
  const e = createSyncEngine(server.api, dev.store, dev.meta, { device: "t", debounceMs: 5 });
  e.setUser({ id: "u1", email: null });
  await e.run();
  assert.deepEqual(Object.keys(normalize(server.rows.get("u1")!.data).cards).sort(), ["fresh", "keep"]);
  e.stop();
});

test("offline: progress stays local and syncs when the network is back", async () => {
  const server = fakeServer();
  server.as("u1");
  const dev = fakeDevice();
  const e = createSyncEngine(server.api, dev.store, dev.meta, { device: "t", debounceMs: 5 });
  e.setUser({ id: "u1", email: null });
  await e.run();
  server.offline = true;
  dev.learn("on-the-train");
  await e.run();
  assert.equal(e.status().state, "offline");
  assert.equal(dev.sync.dirty, true);
  assert.ok(dev.state.cards["on-the-train"]);
  server.offline = false;
  await e.run();
  assert.equal(e.status().state, "synced");
  assert.ok(normalize(server.rows.get("u1")!.data).cards["on-the-train"]);
  e.stop();
});

test("nothing is uploaded when nothing changed", async () => {
  const server = fakeServer();
  server.as("u1");
  const dev = fakeDevice({ ...DEFAULT_STATE, cards: { a: card("2026-11-30") } });
  const e = createSyncEngine(server.api, dev.store, dev.meta, { device: "t", debounceMs: 5 });
  e.setUser({ id: "u1", email: null });
  await e.run();
  const before = server.saves;
  const pulls = server.pulls;
  await e.run();
  await e.run();
  assert.equal(server.saves, before);
  assert.equal(server.pulls, pulls, "an unchanged account is not downloaded again");
  e.stop();
});

test("local changes are saved in the background after a short pause", async () => {
  const server = fakeServer();
  server.as("u1");
  const dev = fakeDevice();
  const e = createSyncEngine(server.api, dev.store, dev.meta, { device: "t", debounceMs: 5 });
  e.setUser({ id: "u1", email: null });
  await e.run();
  dev.learn("x");
  dev.learn("y");
  await new Promise((r) => setTimeout(r, 60));
  await e.run();
  assert.deepEqual(Object.keys(normalize(server.rows.get("u1")!.data).cards).sort(), ["x", "y"]);
  assert.equal(dev.sync.dirty, false);
  e.stop();
});

test("new answers are sent without downloading the account first", async () => {
  const server = fakeServer();
  server.as("u1");
  const dev = fakeDevice({ ...DEFAULT_STATE, cards: { a: card("2026-11-30") } });
  const e = createSyncEngine(server.api, dev.store, dev.meta, { device: "t", debounceMs: 60_000 });
  e.setUser({ id: "u1", email: null });
  await e.run();
  const pulls = server.pulls;
  dev.learn("b");
  await e.run();
  assert.equal(server.pulls, pulls);
  assert.deepEqual(Object.keys(normalize(server.rows.get("u1")!.data).cards).sort(), ["a", "b"]);
  assert.equal(dev.sync.dirty, false);
  assert.equal(e.status().state, "synced");
  e.stop();
});

test("steady answering is still saved within the maximum wait", async () => {
  const server = fakeServer();
  server.as("u1");
  const dev = fakeDevice();
  const e = createSyncEngine(server.api, dev.store, dev.meta, { device: "t", debounceMs: 80, maxWaitMs: 160 });
  e.setUser({ id: "u1", email: null });
  await e.run();
  const before = server.saves;
  for (let i = 0; i < 12; i++) {
    dev.learn(`w${i}`);
    await new Promise((r) => setTimeout(r, 30)); // never a pause as long as debounceMs
  }
  assert.ok(server.saves > before, "saved while still answering");
  assert.ok(server.saves - before <= 4, "but not after every answer");
  e.stop();
});

test("signing out clears the device", async () => {
  const server = fakeServer();
  server.as("u1");
  const dev = fakeDevice({ ...DEFAULT_STATE, cards: { a: card("2026-11-30") } });
  const e = createSyncEngine(server.api, dev.store, dev.meta, { device: "t", debounceMs: 5 });
  e.setUser({ id: "u1", email: null });
  await e.run();
  e.setUser(null);
  e.clearLocal();
  assert.deepEqual(dev.state.cards, {});
  assert.equal(dev.sync.uid, null);
  assert.equal(e.status().state, "local");
  e.stop();
});
