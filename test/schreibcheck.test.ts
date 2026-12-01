// The Schreiben-Check must catch the owner's real past mistakes and stay quiet on good texts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkText, wordCount, type FindingKind } from "@/lib/schreibcheck";
import { FRAMES } from "@/lib/data/schreiben";

const kinds = (text: string, teil: 1 | 2 | 3 = 2) => checkText({ text, teil }).map((f) => f.kind);
const has = (text: string, k: FindingKind, teil: 1 | 2 | 3 = 2) => kinds(text, teil).includes(k);

test("catches the six recurring error groups", () => {
  assert.ok(has("Sehr geehrte Frau Weber, ich hoffe sie sind gut.", "sie", 3));
  assert.ok(has("Sehr geehrte Frau Weber, danke fur sie verstanden.", "sie", 3));
  assert.ok(has("Ich habe viel Arbeit und kann ich nicht kommen.", "inversion"));
  assert.ok(has("Das Konzert war gut und finde ich es toll.", "inversion"));
  assert.ok(has("Wenn hast du Zeit?", "wenn", 1));
  assert.ok(has("Ich komme allein, wenn er hat keine Zeit.", "wenn"));
  assert.ok(has("Ich mache die Sport gern.", "genus"));
  assert.ok(has("Das ist einen interessant Thema.", "genus"));
  assert.ok(has("Mein Schwester wohnt in Hanoi.", "genus"));
  assert.ok(has("Auf dem andere Seite ist es teuer.", "genus"));
  assert.ok(has("Wir haben lange nicht gesehen.", "reflexiv"));
  assert.ok(has("Ich freue auf deine Antwort.", "reflexiv", 1));
  assert.ok(has("Sport ist nicht nur gesund sondern auch sehr viel Spaß.", "nichtnur"));
});

test("catches obwohl … aber, umlauts, English words and form problems", () => {
  assert.ok(has("Obwohl es regnet, aber wir gehen spazieren.", "obwohl"));
  assert.ok(has("Vielen Dank fur deine Hilfe.", "umlaut", 1));
  assert.ok(has("Ich mochte gern einen Termin.", "umlaut"));
  assert.ok(has("Sie ist sehr talented und die Party war wonderful.", "english"));
  assert.ok(has("Hallo Anna, kurz.", "form", 1));
  const t3 = checkText({ text: "Sehr geehrte Frau Berger, ich kann am Montag nicht kommen. Ich bin krank. Mit freundlichen Grüßen Sky", teil: 3 });
  assert.ok(t3.some((f) => f.kind === "form" && /apolog/i.test(f.msg)), "missing apology must be flagged");
});

test("does not flag correct German", () => {
  const clean = [
    "Ich habe keine Zeit, aber ich kann morgen kommen.",
    "Wir gehen ins Kino, und danach gehen wir essen.",
    "Möchtest du Tee, oder hast du lieber Kaffee?",
    "Ruf mich an, wenn du Zeit hast.",
    "Wir haben uns lange nicht gesehen.",
    "Ich freue mich auf deine Antwort.",
    "Sie heißt Anna und wohnt in Berlin.",
    "Also gut, das Problem ist klein.",
    "Wir treffen am Montag unsere Freunde.",
    "Sport ist nicht nur gesund, sondern macht auch Spaß.",
    "Ich mochte als Kind keinen Fisch.",
  ];
  for (const s of clean) assert.deepEqual(kinds(s).filter((k) => k !== "form"), [], s);
});

test("every model text in the frames passes the check without findings", () => {
  for (const f of FRAMES) {
    const found = checkText({ text: f.sample, teil: f.teil });
    assert.deepEqual(found, [], `${f.title}: ${JSON.stringify(found)}`);
    assert.ok(wordCount(f.sample) >= f.words, `${f.title} sample has ${wordCount(f.sample)} words`);
  }
});

test("frame blanks exist in their lines", () => {
  for (const f of FRAMES) for (const l of f.lines) for (const b of l.blanks) assert.ok(new RegExp(`(^|[^\\\\wäöüß])${b}([^\\\\wäöüß]|$)`).test(l.text), `${b} in ${l.text}`);
});
