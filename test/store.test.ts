import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_STATE, merge, normalize, recentAccuracy, sameState, type State } from "@/lib/store";
import { schedule, isLeech, type Card } from "@/lib/srs";

const card = (last: string, reps: number, extra: Partial<Card> = {}): Card => ({ due: last, ivl: 1, reps, lapses: 0, last, ...extra });
const st = (patch: Partial<State>): State => normalize({ ...DEFAULT_STATE, ...patch });

test("normalize survives garbage", () => {
  for (const junk of [null, undefined, 42, "x", [], { cards: "nope" }, { settings: { level: "Z9", newPerDay: 1e9, rate: "fast" } }]) {
    const s = normalize(junk);
    assert.equal(s.v, 3);
    assert.equal(s.settings.level, "B1");
    assert.ok(s.settings.newPerDay <= 50);
    assert.deepEqual(s.cards, {});
  }
});

test("normalize keeps valid data from the v2 app and drops broken cards", () => {
  const v2 = {
    v: 2,
    settings: { level: "B2", examDate: "", newPerDay: 10, rate: 0.92, voice: "" },
    cards: {
      "arbeit:die-bewerbung-en": { due: "2026-12-01", ivl: 1, ease: 2.5, reps: 1, lapses: 0, last: "2026-11-30" },
      broken: { due: "tomorrow", ivl: 1 },
    },
    days: { "2026-11-30": { reviews: 1, learned: 10, grammar: 0, test: 0 }, nonsense: { reviews: 1 } },
    onboarded: true,
  };
  const s = normalize(v2);
  assert.equal(s.settings.level, "B2");
  assert.equal(s.settings.retention, 0.9);
  assert.deepEqual(Object.keys(s.cards), ["arbeit:die-bewerbung-en"]);
  assert.equal(s.cards["arbeit:die-bewerbung-en"].ease, 2.5);
  assert.deepEqual(Object.keys(s.days), ["2026-11-30"]);
  assert.equal(s.onboarded, true);
});

test("merge keeps each word's most recent review", () => {
  const a = st({ cards: { w1: card("2026-12-02", 3), w2: card("2026-11-01", 1) } });
  const b = st({ cards: { w1: card("2026-12-01", 9), w3: card("2026-12-03", 1) } });
  const m = merge(a, b);
  assert.equal(m.cards.w1.reps, 3); // newer day wins over more reps
  assert.ok(m.cards.w2 && m.cards.w3);
  // Same day: more reviews wins.
  const c = merge(st({ cards: { w: card("2026-12-02", 2) } }), st({ cards: { w: card("2026-12-02", 4) } }));
  assert.equal(c.cards.w.reps, 4);
});

test("merge is order-independent and idempotent", () => {
  const a = st({ cards: { w1: card("2026-12-02", 3) }, best: { match: 5 }, days: { "2026-12-01": { reviews: 3, learned: 1, grammar: 0, test: 0, xp: 40 } } });
  const b = st({ cards: { w2: card("2026-12-03", 1) }, best: { match: 9 }, days: { "2026-12-01": { reviews: 1, learned: 4, grammar: 2, test: 0, xp: 10 } } });
  assert.ok(sameState(merge(a, b), merge(b, a)));
  const m = merge(a, b);
  assert.ok(sameState(merge(m, m), m));
  assert.equal(m.best.match, 9);
  assert.deepEqual(m.days["2026-12-01"], { reviews: 3, learned: 4, grammar: 2, test: 0, xp: 40 });
});

test("newer settings win", () => {
  const a = st({ settings: { ...DEFAULT_STATE.settings, level: "C1" }, settingsAt: 200 });
  const b = st({ settings: { ...DEFAULT_STATE.settings, level: "B2" }, settingsAt: 100 });
  assert.equal(merge(a, b).settings.level, "C1");
  assert.equal(merge(b, a).settings.level, "C1");
});

test("a reset or restore (newer epoch) replaces older data instead of merging", () => {
  const old = st({ cards: { w1: card("2026-12-02", 3) }, epoch: 0 });
  const reset = st({ epoch: 1000 });
  assert.deepEqual(merge(old, reset).cards, {});
  assert.deepEqual(merge(reset, old).cards, {});
});

test("sameState ignores key order", () => {
  const a = st({ best: { a: 1, b: 2 } });
  const b = st({ best: { b: 2, a: 1 } });
  assert.ok(sameState(a, b));
});

test("recent accuracy needs enough answers", () => {
  assert.equal(recentAccuracy("1101"), null);
  assert.equal(recentAccuracy("111111111100"), 10 / 12);
});

test("FSRS: intervals grow with good answers and shrink after a lapse", () => {
  let c = schedule(undefined, 2, "2026-12-01");
  const ivls = [c.ivl];
  for (let i = 0; i < 4; i++) {
    c = schedule(c, 2, c.due);
    ivls.push(c.ivl);
  }
  for (let i = 1; i < ivls.length; i++) assert.ok(ivls[i] > ivls[i - 1], `intervals grow: ${ivls}`);
  const lapse = schedule(c, 0, c.due);
  assert.ok(lapse.ivl < c.ivl);
  assert.equal(lapse.lapses, 1);
  assert.ok(lapse.s! < c.s!);
});

test("FSRS: a higher target retention means shorter intervals", () => {
  const run = (r: number) => {
    let c = schedule(undefined, 2, "2026-12-01", r);
    for (let i = 0; i < 3; i++) c = schedule(c, 2, c.due, r);
    return c.ivl;
  };
  assert.ok(run(0.95) < run(0.9));
  assert.ok(run(0.9) < run(0.85));
});

test("FSRS: cards from the SM-2 scheduler convert without errors", () => {
  const sm2: Card = { due: "2026-12-04", ivl: 4, ease: 2.5, reps: 1, lapses: 0, last: "2026-11-30" };
  const next = schedule(sm2, 2, "2026-12-04");
  assert.ok(next.ivl >= 4);
  assert.ok(typeof next.s === "number" && typeof next.d === "number");
  assert.equal(next.ease, undefined);
  const again = schedule({ ...sm2, ease: 1.3, reps: 0 }, 0, "2026-12-04");
  assert.equal(again.ivl, 1);
});

test("FSRS: every grade gives a due day at least one day ahead", () => {
  for (const g of [0, 1, 2, 3] as const) {
    const c = schedule(undefined, g, "2026-12-31");
    assert.ok(c.due > "2026-12-31");
    assert.match(c.due, /^\d{4}-\d{2}-\d{2}$/);
  }
});

test("leeches are words forgotten four times", () => {
  assert.equal(isLeech(card("2026-12-01", 2, { lapses: 3 })), false);
  assert.equal(isLeech(card("2026-12-01", 2, { lapses: 4 })), true);
});
