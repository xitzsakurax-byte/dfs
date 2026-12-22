// The personal coach: pathway maths (same rules as the B1 Pathway widget), the owner's
// own deck, error priorities and today's recommendations. Uses made-up data, never the
// owner's real files.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  focusTopics,
  keptDebts,
  levelOf,
  normalizeCoach,
  pathMap,
  pathStatus,
  recommendations,
  skillOf,
  syncInfo,
  timeAgo,
  topicForLog,
  MY_DECK,
} from "@/lib/coach";
import { personalWords, registerPersonalDeck } from "@/lib/personal";
import { DECK_BY_ID, WORDS, WORD_BY_ID } from "@/lib/data/words";
import { FEHLER_TOPICS } from "@/lib/data/fehler";
import { TOPIC_BY_ID, grammarOk } from "@/lib/data/grammar";
import { DEFAULT_STATE, normalize, type State } from "@/lib/store";
import { norm } from "@/lib/core";

const day = (n: number, theme: string, ids: string[]) => ({ day: n, theme, tasks: ids.map((id) => ({ id, title: `Task ${id}`, detail: "", minutes: 60, mode: "guide" })) });

const RAW = {
  v: 1,
  plan: {
    start: "2030-03-01",
    days: [day(1, "MT1 · Lesen", ["a1"]), day(2, "MT1 · Lesen", ["a2"]), day(3, "MT1 · Hören", ["a3"]), day(4, "MT1 · Schreiben", ["a4"]), day(5, "MT2 · Lesen", ["a5", "a5b"]), day(6, "Ôn tập #1", ["a6"])],
  },
  state: { done: { a1: 1, a2: 2 }, rest: ["2030-03-01", "2030-03-04", "2030-03-07"] },
  errors: {
    log: [
      { date: "1/3", where: "MT1 L 11", type: "Đổi người (đổi đối tác)", wrong: "b", right: "a" },
      { date: "1/3", where: "MT1 T2b", type: "Từ gần giống", wrong: "rentabel = rent", right: "có lãi" },
    ],
    groups: [
      { n: "1", group: "`Sie` không viết hoa", rule: "Sie groß", seen: "*sie sind*" },
      { n: "3", group: "`wenn` / `wann`", rule: "wann = Frage", seen: "" },
    ],
    minor: ["Thiếu umlaut khi gõ nhanh: fur → für"],
  },
  vocab: [
    { de: "warnen (vor + Dat.)", vi: "cảnh báo về", ex: "Davor warnt das Tierheim", src: "MT1", quiz: "" },
    { de: "das Tierheim, -e", vi: "trại nhận nuôi thú", ex: "Ein Tierheim meldete sich.", src: "MT1", quiz: "" },
    { de: "die Umfrage, -n", vi: "cuộc khảo sát", ex: "nach einer Umfrage", src: "MT1", quiz: "" },
    { de: "die Freude, -n", vi: "niềm vui", ex: "Die Freude hält nicht lange an.", src: "MT1", quiz: "" },
    { de: "sogar", vi: "thậm chí", ex: "sogar für einen Stopp", src: "MT1", quiz: "" },
  ],
  progress: [],
  exam: { date: "2030-01", lesen: 47, hoeren: 58, schreiben: 27 },
};

const doc = normalizeCoach(RAW)!;

test("normalizeCoach accepts the pack and rejects garbage", () => {
  assert.ok(doc);
  assert.equal(doc.plan.days.length, 6);
  assert.equal(doc.errors.groups[0].group, "Sie không viết hoa"); // markdown stripped
  for (const junk of [null, 1, "x", [], {}, { plan: { start: "soon" } }]) assert.equal(normalizeCoach(junk), null);
});

test("pathway: rest days push the schedule, unfinished earlier tasks become debts", () => {
  // 03-01 rest, 03-02 = day 1, 03-03 = day 2, 03-04 rest, 03-05 = day 3, 03-06 = day 4, 03-07 rest
  const restDay = pathStatus(doc, "2030-03-07");
  assert.equal(restDay.isRest, true);
  assert.equal(restDay.dayNo, 4);
  assert.equal(restDay.focus?.day, 5);
  assert.equal(restDay.focusIsToday, false);
  assert.deepEqual(restDay.debts.map((d) => d.task.id), ["a3", "a4"]);

  const next = pathStatus(doc, "2030-03-08");
  assert.equal(next.dayNo, 5);
  assert.equal(next.focus?.day, 5);
  assert.equal(next.focusIsToday, true);
  assert.deepEqual(next.debts.map((d) => d.task.id), ["a3", "a4"]);
  assert.equal(next.doneCount, 2);

  const before = pathStatus(doc, "2030-02-01");
  assert.equal(before.started, false);
});

test("a debt ticked in view stays listed until the view is left", () => {
  const st = pathStatus(doc, "2030-03-08");
  assert.deepEqual(keptDebts(doc, st.debts, []).map((d) => d.task.id), ["a3", "a4"]);
  const ticked = { ...doc, state: { ...doc.state, done: { ...doc.state.done, a3: 9 } } };
  const after = pathStatus(ticked, "2030-03-08");
  assert.deepEqual(after.debts.map((d) => d.task.id), ["a4"]);
  assert.deepEqual(keptDebts(ticked, after.debts, ["a3"]).map((d) => [d.day, d.task.id]), [[3, "a3"], [4, "a4"]]);
  // Unticked again, it is simply a debt; ids that are neither open nor done are ignored.
  assert.deepEqual(keptDebts(doc, st.debts, ["a3", "zz"]).map((d) => d.task.id), ["a3", "a4"]);
});

test("theme → skill", () => {
  assert.equal(skillOf("MT2 · Lesen"), "lesen");
  assert.equal(skillOf("MT1 · Hören"), "hoeren");
  assert.equal(skillOf("MT10 · Schreiben · MOCK FINAL"), "schreiben");
  assert.equal(skillOf("Ôn tập #2"), "review");
  assert.equal(skillOf("Tổng kết → B2"), "final");
  // The long pathway's themes.
  assert.equal(skillOf("Bù & ôn"), "review");
  assert.equal(skillOf("B2 · Bù & ôn"), "review");
  assert.equal(skillOf("Ôn sổ lỗi toàn tập"), "review");
  assert.equal(skillOf("Thi thử B1 · Lesen + Hören"), "mock");
  assert.equal(skillOf("Thi thử C1 · Schreiben"), "mock");
  assert.equal(skillOf("Chữa thi thử + vá điểm yếu"), "review");
  assert.equal(skillOf("Chữa thi thử C1"), "review");
  assert.equal(skillOf("NGÀY THI B1"), "exam");
  assert.equal(skillOf("Nghỉ nhẹ trước thi"), "rest");
  assert.equal(skillOf("Sau thi B1 · nghỉ"), "rest");
  assert.equal(skillOf("B2 · Lesen"), "lesen");
  assert.equal(skillOf("C1 · Hören"), "hoeren");
  assert.equal(skillOf("MT2 · Sprechen + ôn"), "sprechen");
  assert.equal(skillOf("Sprechen C1"), "sprechen");
  assert.equal(skillOf("Vá Schreiben"), "schreiben");
  assert.equal(skillOf("Chốt lịch thi & tài liệu"), "other");
});

test("theme → level: a theme without a level keeps the previous one", () => {
  assert.equal(levelOf("MT1 · Lesen"), "B1");
  assert.equal(levelOf("B2 · Hören", "B1"), "B2");
  assert.equal(levelOf("Bù & ôn", "B2"), "B2");
  assert.equal(levelOf("Sprechen C1", "B2"), "C1");
  assert.equal(levelOf("Thi thử C1 · Lesen + Hören"), "C1");
  assert.equal(levelOf("NGÀY THI B1", "B2"), "B1");
});

test("pathway map: dates skip rest days, every day gets a state", () => {
  // 03-01 rest, day 1 = 03-02, day 2 = 03-03, 03-04 rest, day 3 = 03-05, day 4 = 03-06, 03-07 rest,
  // day 5 = 03-08, day 6 = 03-09.
  const m = pathMap(doc, "2030-03-08");
  assert.deepEqual(m.map((x) => x.date), ["2030-03-02", "2030-03-03", "2030-03-05", "2030-03-06", "2030-03-08", "2030-03-09"]);
  assert.deepEqual(m.map((x) => x.state), ["done", "done", "debt", "debt", "today", "future"]);
  assert.deepEqual([m[4].done, m[4].total], [0, 2]);
  assert.equal(m[2].skill, "hoeren");
  // On a rest day the next study day is "next", not "today".
  assert.equal(pathMap(doc, "2030-03-07")[4].state, "next");
  // Before the start nothing is a debt yet.
  assert.ok(pathMap(doc, "2030-02-01").every((x) => x.state !== "debt" && x.state !== "today"));

  const long = normalizeCoach({
    plan: {
      start: "2030-05-01",
      days: [
        day(1, "MT1 · Lesen", ["b1"]),
        day(2, "Thi thử B1 · Lesen + Hören", ["b2"]),
        day(3, "NGÀY THI B1", ["b3"]),
        day(4, "Bắc cầu sang B2", ["b4"]),
        day(5, "Bù & ôn", ["b5"]),
        day(6, "C1 · Schreiben", ["b6"]),
        day(7, "NGÀY THI C1", ["b7"]),
      ],
    },
    state: { done: {}, rest: [] },
  })!;
  const lm = pathMap(long, "2030-05-01");
  assert.deepEqual(lm.map((x) => x.level), ["B1", "B1", "B1", "B2", "B2", "C1", "C1"]);
  assert.deepEqual(lm.map((x) => x.skill), ["lesen", "mock", "exam", "other", "review", "schreiben", "exam"]);
  assert.equal(lm[6].date, "2030-05-07");
});

test("normalizeCoach keeps the next-session note and the timestamps", () => {
  const d = normalizeCoach({ ...RAW, next: "**Lesen** Teil 3, then the *vocab* quiz", pushed_at: "2030-03-08T10:00:00Z", updated_at: "2030-03-08T10:05:00Z" })!;
  assert.equal(d.next, "Lesen Teil 3, then the vocab quiz");
  assert.equal(d.pushedAt, "2030-03-08T10:00:00Z");
  assert.equal(d.updatedAt, "2030-03-08T10:05:00Z");
  assert.equal(doc.next, "");
  // Long pathways are kept whole.
  const many = normalizeCoach({ plan: { start: "2030-01-01", days: Array.from({ length: 160 }, (_, i) => day(i + 1, "B2 · Lesen", [`m${i}`])) } })!;
  assert.equal(many.plan.days.length, 160);
});

test("sync line: how fresh the Mac is, and ticks still waiting for it", () => {
  const now = Date.parse("2030-03-08T12:00:00Z");
  assert.equal(timeAgo(now - 10_000, now), "just now");
  assert.equal(timeAgo(now - 4 * 60_000, now), "4 min ago");
  assert.equal(timeAgo(now - 3 * 3600_000, now), "3 h ago");
  assert.equal(timeAgo(now - 3 * 86400_000, now), "3 days ago");
  const d = { ...doc, pushedAt: "2030-03-08T09:00:00Z" };
  const fresh = syncInfo(d, { agentSeen: "2030-03-08T11:58:00Z", pending: 1, checkedAt: now }, now);
  assert.equal(fresh.mac, "Mac checked in 2 min ago");
  assert.equal(fresh.asleep, false);
  assert.equal(fresh.files, "tutor files sent 3 h ago");
  assert.match(fresh.waiting ?? "", /^1 tick waiting for the Mac \(.*2 min on the charger, 10 on battery\)$/);
  const asleep = syncInfo(d, { agentSeen: "2030-03-08T10:00:00Z", pending: 2, checkedAt: now }, now);
  assert.equal(asleep.asleep, true);
  assert.match(asleep.mac ?? "", /asleep or offline/);
  assert.match(asleep.waiting ?? "", /^2 ticks .*when it wakes/);
  const none = syncInfo(doc, null, now);
  assert.deepEqual([none.mac, none.files, none.waiting], [null, null, null]);
});

test("personal words: case notes converted, existing words reused, Vietnamese meanings kept", () => {
  const words = personalWords(doc);
  const warn = words.find((w) => w.de.startsWith("warnen"));
  assert.ok(warn);
  assert.match(warn!.de, /\(vor \+ D\)/);
  const existing = WORDS.find((w) => norm(w.de) === norm("die Umfrage, -n"));
  if (existing) assert.ok(words.includes(existing), "a word the app already has keeps its card");
  const own = words.filter((w) => w.deck === MY_DECK);
  assert.ok(own.length >= 2);
  assert.ok(own.every((w) => /[.!?…]$/.test(w.ex)));

  registerPersonalDeck(doc);
  assert.ok(DECK_BY_ID[MY_DECK]);
  for (const w of own) assert.deepEqual(WORD_BY_ID[w.id], w);
  registerPersonalDeck(null);
  assert.equal(DECK_BY_ID[MY_DECK], undefined);
  for (const w of own) assert.equal(WORD_BY_ID[w.id], undefined);
});

test("error priorities: the error-log groups come first, mastered drills fade", () => {
  const st: State = normalize({ ...DEFAULT_STATE });
  const f = focusTopics(doc, st).map((x) => x.topic);
  assert.equal(f[0] === "sie-gross" || f[0] === "wenn-wann", true, f.join(","));
  assert.ok(f.includes("lesen-fallen") && f.includes("falsche-freunde") && f.includes("umlaute"));
  const mastered = normalize({ ...DEFAULT_STATE, perf: { "grammar:sie-gross": "1111111111" }, grammar: { "sie-gross": { right: 10, total: 10, wrong: [], at: "2030-03-01" } } });
  const g = focusTopics(doc, mastered).map((x) => x.topic);
  assert.ok(g.indexOf("sie-gross") > g.indexOf("wenn-wann"));
});

test("recommendations follow the pathway day and always cover the Schreiben gap", () => {
  const st: State = normalize({ ...DEFAULT_STATE });
  const schreibenDay = { ...doc, state: { done: { a1: 1, a2: 2, a3: 3 }, rest: [] } };
  const recs = recommendations(schreibenDay, st, "2030-03-04"); // day 4 = Schreiben
  assert.ok(recs.some((r) => r.href === "/schreiben"), JSON.stringify(recs));
  const lesen = recommendations(doc, st, "2030-03-08"); // day 5 = Lesen
  assert.ok(lesen.some((r) => r.href.startsWith("/grammar/lesen-fallen") || r.href.startsWith("/grammar/falsche-freunde")));
  assert.ok(lesen.some((r) => /Schreiben: 27\/100/.test(r.why)), "the Schreiben exam gap gets a slot");
  assert.ok(lesen.length >= 2 && lesen.length <= 4);
  // Without tutor data the plan still uses the website's own mistakes.
  const weak = normalize({ ...DEFAULT_STATE, perf: { article: "0101000110" } });
  assert.ok(recommendations(null, weak, "2030-03-08").some((r) => r.href === "/play/artikel"));
});

test("recommendations for Sprechen, mock, exam and rest days", () => {
  const st: State = normalize({ ...DEFAULT_STATE });
  const plan = (theme: string) => normalizeCoach({ ...RAW, plan: { start: "2030-06-01", days: [day(1, theme, ["s1"])] }, state: { done: {}, rest: [] } })!;
  const at = "2030-06-01";
  assert.ok(recommendations(plan("MT3 · Sprechen + ôn"), st, at).some((r) => r.href === "/tests/goethe-b1-1/sprechen"));
  assert.ok(recommendations(plan("B2 · Sprechen"), st, at).some((r) => r.href === "/tests/goethe-b2-1/sprechen"));
  assert.ok(recommendations(plan("Sprechen C1"), st, at).some((r) => r.href === "/tests/goethe-c1-1/sprechen"));
  const mock = recommendations(plan("Thi thử B1 · Schreiben + Sprechen"), st, at);
  assert.equal(mock[0].href, "/check");
  assert.match(mock[0].why, /Mock exam day/);
  const exam = recommendations(plan("NGÀY THI B1"), st, at);
  assert.equal(exam[0].href, "/check");
  assert.match(exam[0].why, /Exam day/);
  // A light day: your own words, no daily check.
  const restDoc = plan("Nghỉ nhẹ trước thi");
  registerPersonalDeck(restDoc);
  try {
    const rest = recommendations(restDoc, st, at);
    assert.equal(rest[0].key, "mywords-review");
    assert.match(rest[0].why, /light day/);
    assert.ok(!rest.some((r) => r.key === "check"));
  } finally {
    registerPersonalDeck(null);
  }
});

test("Lesen error log lines map to drills", () => {
  assert.equal(topicForLog("Từ gần giống"), "falsche-freunde");
  assert.equal(topicForLog("Ngược chiều cung/cầu"), "lesen-fallen");
  assert.equal(topicForLog("Relativsatz"), "relativsaetze");
  assert.equal(topicForLog("nicht … sondern"), "nicht-nur");
});

test("Fehlertraining drills are well-formed", () => {
  for (const t of FEHLER_TOPICS) {
    assert.ok(TOPIC_BY_ID[t.id], t.id);
    assert.ok(t.items.length >= 6, `${t.id} has ${t.items.length} items`);
    for (const it of t.items) {
      assert.ok(it.q.includes("___") || /=|\?|Abreise|passt/i.test(it.q), `${t.id}: no blank in ${it.q}`);
      assert.ok(grammarOk(it, it.a, norm), `${t.id}: own answer rejected: ${it.a}`);
      if (it.o) {
        assert.ok(!it.o.includes(it.a), `${t.id}: answer among distractors: ${it.q}`);
        const all = [it.a, ...it.o];
        const keyOf = it.cs ? (x: string) => x : norm;
        assert.equal(new Set(all.map(keyOf)).size, all.length, `${t.id}: duplicate options: ${it.q}`);
        for (const o of it.o) assert.ok(!grammarOk(it, o, norm), `${t.id}: a distractor is accepted: ${o}`);
      }
      assert.ok(it.x.length > 10);
    }
  }
  // Case matters where it should.
  const sie = TOPIC_BY_ID["sie-gross"].items[0];
  assert.equal(grammarOk(sie, "ihre", norm), false);
  assert.equal(grammarOk(sie, "Ihre", norm), true);
});
