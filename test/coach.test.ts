// The personal coach: pathway maths (same rules as the B1 Pathway widget), the owner's
// own deck, error priorities and today's recommendations. Uses made-up data, never the
// owner's real files.
import { test } from "node:test";
import assert from "node:assert/strict";
import { focusTopics, normalizeCoach, pathStatus, personalWords, recommendations, registerPersonalDeck, skillOf, topicForLog, MY_DECK } from "@/lib/coach";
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

test("theme → skill", () => {
  assert.equal(skillOf("MT2 · Lesen"), "lesen");
  assert.equal(skillOf("MT1 · Hören"), "hoeren");
  assert.equal(skillOf("MT10 · Schreiben · MOCK FINAL"), "schreiben");
  assert.equal(skillOf("Ôn tập #2"), "review");
  assert.equal(skillOf("Tổng kết → B2"), "final");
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
