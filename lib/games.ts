// Game catalogue and word pools. Games draw on the words you have learned ("mine"),
// a level, the formal decks, or a single deck.

import type { Level } from "./core";
import { DECKS, DECK_BY_ID, WORDS, WORD_BY_ID, headword, type Word } from "./data/words";
import type { ExKind } from "./exercises";
import type { State } from "./store";
import { articleOf, caseGoverned, gapOf, nounInfo, posOf, prepInfo, tilesOf } from "./wordtools";

export type GameId = "match" | "artikel" | "blitz" | "hoeren" | "diktat" | "luecke" | "praep" | "plural" | "satzbau";

export type GameDef = {
  id: GameId;
  title: string;
  de: string;
  blurb: string;
  skill: "Vocabulary" | "Grammar" | "Listening";
  /** Round-based games reuse lesson exercises. */
  kinds?: ExKind[];
  rounds?: number;
  seconds?: number;
  eligible: (w: Word) => boolean;
};

const short = (w: Word) => headword(w.de).length <= 34 && w.en.length <= 48;

export const GAMES: GameDef[] = [
  { id: "match", title: "Match pairs", de: "Paare finden", blurb: "Tap a German word, then its meaning. Four boards, as fast as you can.", skill: "Vocabulary", eligible: short },
  { id: "artikel", title: "Der · die · das", de: "Artikel-Sprint", blurb: "60 seconds of nouns. Keep the combo going for bonus points.", skill: "Grammar", seconds: 60, eligible: (w) => !!articleOf(w.de) },
  { id: "blitz", title: "Lightning round", de: "Blitzrunde", blurb: "True or false: does the word mean this? 60 seconds.", skill: "Vocabulary", seconds: 60, eligible: short },
  { id: "hoeren", title: "Listening quiz", de: "Hörquiz", blurb: "Hear a word and pick its meaning. Trains the ear for Hören.", skill: "Listening", kinds: ["listen"], rounds: 10, eligible: (w) => posOf(w) !== "phrase" },
  { id: "diktat", title: "Dictation", de: "Diktat", blurb: "Hear a word, write it — spelling, umlauts and articles count.", skill: "Listening", kinds: ["dictation"], rounds: 10, eligible: (w) => posOf(w) !== "phrase" && headword(w.de).length <= 28 },
  { id: "luecke", title: "Fill the gap", de: "Lückentext", blurb: "Pick the word that completes a formal sentence.", skill: "Vocabulary", kinds: ["gap"], rounds: 10, eligible: (w) => !!gapOf(w) },
  { id: "praep", title: "Prepositions & cases", de: "Präpositionen & Kasus", blurb: "sich bewerben um + A, aufgrund + Genitiv — the grammar inside verbs and connectors.", skill: "Grammar", kinds: ["prep", "case"], rounds: 10, eligible: (w) => !!prepInfo(w.de) || !!caseGoverned(w.de) },
  { id: "plural", title: "Plurals", de: "Pluralformen", blurb: "der Vertrag → die Verträge. Choose the right plural.", skill: "Grammar", kinds: ["plural"], rounds: 10, eligible: (w) => !!nounInfo(w.de)?.plural && !nounInfo(w.de)?.pluralOnly },
  { id: "satzbau", title: "Sentence builder", de: "Satzbau", blurb: "Put the words in order: verb second, verb last, the whole word order.", skill: "Grammar", kinds: ["build"], rounds: 8, eligible: (w) => !!tilesOf(w.ex) },
];

export const GAME_BY_ID = Object.fromEntries(GAMES.map((g) => [g.id, g])) as Record<GameId, GameDef>;

const RANK: Record<Level, number> = { B1: 1, B2: 2, C1: 3 };

export type Source = { value: string; label: string };

export function sources(): Source[] {
  return [
    { value: "mine", label: "My words" },
    { value: "B1", label: "B1" },
    { value: "B2", label: "B2" },
    { value: "C1", label: "C1" },
    { value: "formal", label: "Formal" },
    ...DECKS.map((d) => ({ value: d.id, label: d.title })),
  ];
}

export function defaultSource(s: State): string {
  if (s.settings.playSource) return s.settings.playSource;
  return Object.keys(s.cards).length >= 20 ? "mine" : s.settings.level;
}

export function sourceLabel(v: string): string {
  return sources().find((x) => x.value === v)?.label ?? v;
}

function rawPool(source: string, s: State): Word[] {
  if (source === "mine") return Object.keys(s.cards).map((id) => WORD_BY_ID[id]).filter(Boolean);
  if (source === "B1" || source === "B2" || source === "C1") return WORDS.filter((w) => w.level === source);
  if (source === "formal") return DECKS.filter((d) => d.group === "formal").flatMap((d) => d.words);
  return DECK_BY_ID[source]?.words ?? WORDS;
}

/** Words a game can use from the chosen source, topped up from the learner's level if too few. */
export function poolFor(game: GameDef, source: string, s: State, min = 24): Word[] {
  const base = rawPool(source, s).filter(game.eligible);
  if (base.length >= min) return base;
  const lvl = RANK[s.settings.level];
  const extra = WORDS.filter((w) => game.eligible(w) && RANK[w.level] <= lvl && !base.includes(w));
  const out = base.concat(extra);
  return out.length >= min ? out : out.concat(WORDS.filter((w) => game.eligible(w) && !out.includes(w)));
}
