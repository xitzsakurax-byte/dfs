"use client";
// The "My words" deck: the owner's vocab.md, merged into the word registries.
// Every page that shows or asks words imports this module, so the deck is in place there; other
// pages get it in the background (lib/coach.ts) and stay small.
import { norm, slug } from "./core";
import { connectDictionary, MY_DECK, setMyIds, type CoachDoc } from "./coach";
import { DECKS, DECK_BY_ID, WORDS, WORD_BY_ID, type Deck, type Word } from "./data/words";

/** vocab.md writes cases as "(vor + Dat.)"; the games read "(vor + D)". */
function toDe(de: string): string {
  return de
    .replace(/\+\s*Dat\.?/g, "+ D")
    .replace(/\+\s*Akk\.?/g, "+ A")
    .replace(/\+\s*Gen\.?/g, "+ G")
    .trim();
}

export function personalWords(doc: CoachDoc | null): Word[] {
  if (!doc) return [];
  const byKey = new Map<string, Word>();
  for (const w of WORDS) if (w.deck !== MY_DECK) byKey.set(norm(w.de), w);
  const out: Word[] = [];
  const seen = new Set<string>();
  for (const v of doc.vocab) {
    const de = toDe(v.de);
    const key = norm(de);
    if (!de || seen.has(key)) continue;
    seen.add(key);
    // A word the app already has keeps its card, so it is learned only once.
    const existing = byKey.get(key);
    if (existing) {
      out.push(existing);
      continue;
    }
    const ex = /[.!?…]$/.test(v.ex) ? v.ex : v.ex ? v.ex + "." : de + ".";
    out.push({ id: `${MY_DECK}:${slug(de)}`, deck: MY_DECK, de, en: v.vi, ex, level: "B1" });
  }
  return out;
}

/** Add (or refresh) the "My words" deck in the word registries, first in line for lessons. */
export function registerPersonalDeck(doc: CoachDoc | null) {
  const words = personalWords(doc);
  setMyIds(words.map((w) => w.id));
  const i = DECKS.findIndex((d) => d.id === MY_DECK);
  if (i >= 0) {
    for (const w of DECKS[i].words) if (w.deck === MY_DECK) delete WORD_BY_ID[w.id];
    DECKS.splice(i, 1);
    for (let j = WORDS.length - 1; j >= 0; j--) if (WORDS[j].deck === MY_DECK) WORDS.splice(j, 1);
    delete DECK_BY_ID[MY_DECK];
  }
  if (!words.length) return;
  const deck: Deck = {
    id: MY_DECK,
    title: "My words (B1 Tutor)",
    de: "Meine Wörter",
    blurb: "Every word you didn't know in your B1 Tutor sessions (vocab.md), with your own meanings and the sentence it came from.",
    typing: true,
    group: "core",
    words,
  };
  DECKS.unshift(deck);
  DECK_BY_ID[MY_DECK] = deck;
  for (const w of words) {
    if (w.deck !== MY_DECK) continue;
    WORDS.push(w);
    WORD_BY_ID[w.id] = w;
  }
}

connectDictionary(registerPersonalDeck);
