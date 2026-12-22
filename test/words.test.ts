// Every word in every deck must be well-formed and usable by every exercise type.
import { test } from "node:test";
import assert from "node:assert/strict";
import { WORD_COUNT } from "@/lib/data/word-count";
import { MY_DECK } from "@/lib/coach";
import { DECKS, PERSONAL_DECK, WORDS, LEVEL_COUNTS, acceptedAnswers, checkTyped, wordsForLevel, wordsOfLevel } from "@/lib/data/words";
import { check, exerciseFor, make, solution, type ExKind } from "@/lib/exercises";
import { gapOf, nounInfo, pluralDistractors, tilesOf } from "@/lib/wordtools";
import { GAMES, poolFor } from "@/lib/games";
import { DEFAULT_STATE } from "@/lib/store";
import { norm } from "@/lib/core";

test("each level has at least 1,500 words", () => {
  for (const lv of ["B1", "B2", "C1"] as const) assert.ok(LEVEL_COUNTS[lv] >= 1500, `${lv}: ${LEVEL_COUNTS[lv]}`);
});

test("ids and headwords are unique", () => {
  const ids = new Set<string>();
  const keys = new Set<string>();
  for (const w of WORDS) {
    assert.ok(!ids.has(w.id), `duplicate id ${w.id}`);
    ids.add(w.id);
    const k = norm(w.de);
    assert.ok(!keys.has(k), `duplicate word ${w.de}`);
    keys.add(k);
  }
});

test("every line is complete: German, English, example, level", () => {
  for (const w of WORDS) {
    assert.ok(w.de && w.en && w.ex, `incomplete: ${w.id}`);
    assert.ok(w.ex.split(" ").length >= 2, `example is too short to teach anything: ${w.de}`);
    assert.ok(["B1", "B2", "C1"].includes(w.level), `level: ${w.id}`);
    assert.ok(!w.de.includes("|") && !w.en.includes("|"), `stray separator: ${w.id}`);
  }
});

test("every deck has words and a known group", () => {
  for (const d of DECKS) {
    assert.ok(d.words.length >= 20, `${d.id} has only ${d.words.length} words`);
    assert.ok(["core", "topic", "formal"].includes(d.group));
  }
});

test("plurals are real words and the right answer is never among the distractors", () => {
  for (const w of WORDS) {
    const n = nounInfo(w.de);
    if (!n?.plural) continue;
    assert.match(n.plural, /^[A-ZÄÖÜ][\wäöüßÄÖÜ-]*$/, `odd plural for ${w.de}: ${n.plural}`);
    assert.ok(!pluralDistractors(n.noun, n.plural).includes(n.plural), `distractor equals answer: ${w.de}`);
  }
});

test("gaps and sentence tiles come from the example sentence", () => {
  for (const w of WORDS) {
    const g = gapOf(w);
    if (g) assert.equal(g.before + g.token + g.after, w.ex, `gap does not rebuild the sentence: ${w.de}`);
    const t = tilesOf(w.ex);
    if (t) assert.equal(t.tiles.join(" ") + t.end, w.ex.replace(/\s+/g, " "), `tiles do not rebuild: ${w.de}`);
  }
});

const KINDS: ExKind[] = ["meaning", "recall", "listen", "article", "plural", "prep", "case", "gap", "type", "dictation", "build"];

test("every exercise can be built for every word without errors, and its solution is accepted", () => {
  for (const w of WORDS) {
    for (const k of KINDS) {
      const ex = make(w, k);
      if (!ex) continue;
      if ("options" in ex && ex.options) {
        assert.ok(ex.options.includes((ex as { answer: string }).answer), `${k}: answer missing from options for ${w.de}`);
        assert.equal(new Set(ex.options.map(norm)).size, ex.options.length, `${k}: duplicate options for ${w.de}`);
      }
      const answer =
        ex.kind === "type" || ex.kind === "dictation" ? acceptedAnswers(w.de)[0] : ex.kind === "build" ? ex.answer : "answer" in ex ? String(ex.answer) : "";
      if (answer) assert.ok(check(ex, answer).ok, `${k}: correct answer rejected for ${w.de}`);
      assert.ok(solution(ex).length > 0);
    }
    for (const lv of [1, 2, 3] as const) assert.ok(exerciseFor(w, lv), `no exercise for ${w.de}`);
  }
});

test("typed answers accept the headword and reject a wrong article", () => {
  for (const w of WORDS) {
    for (const a of acceptedAnswers(w.de)) assert.equal(checkTyped(a, w.de), "right", w.de);
  }
  assert.equal(checkTyped("die Tisch", "der Tisch, -e"), "article");
  assert.equal(checkTyped("der Tish", "der Tisch, -e"), "close"); // one-letter typo: accepted with a note
  assert.equal(checkTyped("der Stuhl", "der Tisch, -e"), "wrong");
  assert.equal(checkTyped("die Wohnug", "die Wohnung, -en"), "close");
});

test("words for a level come easiest first and stay within the level", () => {
  const b1 = wordsForLevel("B1");
  assert.ok(b1.every((w) => w.level === "B1"));
  const c1 = wordsForLevel("C1");
  assert.equal(c1[0].level, "B1");
  assert.ok(wordsOfLevel("B2").every((w) => w.level === "B2"));
  assert.equal(wordsOfLevel("B2").length, LEVEL_COUNTS.B2);
});

test("every game has enough words from every source", () => {
  const sources = ["mine", "B1", "B2", "C1", "formal", ...DECKS.map((d) => d.id)];
  for (const g of GAMES) {
    for (const src of sources) {
      const pool = poolFor(g, src, DEFAULT_STATE);
      assert.ok(pool.length >= 24, `${g.id} from ${src}: only ${pool.length} words`);
      assert.ok(pool.every(g.eligible));
    }
  }
});

test("the constants pages use instead of loading the dictionary are right", () => {
  assert.equal(WORD_COUNT, WORDS.length);
  assert.equal(MY_DECK, PERSONAL_DECK);
});
