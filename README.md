# GermanForge

Focused preparation for the **Goethe-Zertifikat B1, B2 and C1**. The app opens on a short daily plan: a words lesson, one grammar topic, the daily check, and one exam module.

## What is inside

| Area | Content |
| --- | --- |
| **Practice tests** (`/tests`) | One complete paper per level (B1, B2, C1), with all four modules: Lesen, Hören, Schreiben and Sprechen. The parts, item counts, task types, worked examples ("Beispiel 0"), timings and word counts follow the official Goethe-Institut model tests. C1 uses the format introduced on 1 January 2024. All texts are original and deliberately a little harder than the model tests. |
| **Listening** | Scripts are read aloud by the browser's German voice (Web Speech API). Recordings play as often as in the real exam (once or twice), and the transcripts appear after you submit. |
| **Writing / Speaking** | Timers, word count, a self-check list, model answers, and a "copy for AI feedback" prompt built on the Goethe assessment criteria. Speaking includes an optional local recorder; nothing is uploaded. |
| **Words** (`/words`) | 1,901 B1–C1 words and phrases in 30 decks: 14 exam-topic decks plus 16 **formal German** decks (authorities & paperwork, law & contracts, formal letters, formal verbs, connectors & genitive prepositions, nominal style, academic language & charts, formal adjectives, business & banking, applications & the workplace, politics, tenancy law, the health system, university admin, passenger rights). Every entry has an original example sentence. |
| **Lessons** (`/words/learn`) | Duolingo-style and checked automatically — no self-grading. New words get an intro card (article coloured by gender, plural, example, audio), then quizzes; reviews pick an exercise by how well you know the word: meaning, recall, listening, der/die/das, plural, preposition + case, gap in the example sentence, typing, sentence building. Mistakes come back at the end of the lesson. SM-2 spaced repetition runs underneath. The classic flip/typing cards are still there (`/words/review`). |
| **Play** (`/play`) | Nine short games built from the same words: Match pairs, Der·die·das sprint, Lightning round, Listening quiz, Dictation, Fill the gap, Prepositions & cases, Plurals, Sentence builder. XP, combos, best scores, and a daily XP goal. Games draw on your learned words, a level, the formal decks or one deck. |
| **Daily check** (`/check`) | 15 auto-checked questions a day: your weakest words, grammar derived from them (article, plural, preposition, word order) and your weakest grammar topics. Missed words return in the next lesson; a 7-day history shows the trend. |
| **Grammar** (`/grammar`) | 17 topics (169 items), from B1 connectors to C1 Konjunktiv I, participles and nominal style. Each topic has a rule card, a drill, and a list of your saved mistakes to re-drill. |
| **Exam guide** (`/exams`) | The structure of each Goethe exam part by part, with links to the official free model tests and regulations. |

## Principles

- **Goethe only.** Format data comes from the official documents, which are listed in `lib/data/exams.ts`. Official exam texts are never copied.
- **No backend, no login.** Progress is one `localStorage` entry (`gf2`) with export and import under **Me**. Old `germanforge_*` keys are removed on first load.
- **UI in English, exam content in German.** Dates follow Vietnam time (`Asia/Ho_Chi_Minh`).
- **Light and fast.** No 3D, no animation libraries; dependencies are only Next.js, React and lucide icons. Every route is statically prerendered.

## Develop

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # must pass: Vercel deploys from main
npm run lint
```

This is Next.js 16. Read `node_modules/next/dist/docs/` before using framework APIs (see `AGENTS.md`).

## Structure

```
app/                 routes (today, words, words/learn, play, check, grammar, tests, exams, me)
components/          Shell, UI primitives, Lesson, Exercise, Games, Review (classic SRS), Drill, test/*
lib/core.ts          dates, shuffle, text helpers
lib/store.ts         localStorage state + hooks
lib/srs.ts           spaced repetition
lib/speech.ts        German text-to-speech
lib/sfx.ts           tiny synthesized sound effects (toggle under Me)
lib/wordtools.ts     article, plural, preposition + case, sentence gaps and tiles derived from a word line
lib/exercises.ts     exercise generation and checking (lessons, games, daily check)
lib/games.ts         game catalogue and word pools
lib/data/            words (words-src.ts + words-formal-*.ts), grammar, exams, tests/*
```

### Adding words

One line per entry in `lib/data/words-src.ts` or `lib/data/words-formal-*.ts`: `German | English | example sentence`, with `# B1` / `# B2` / `# C1` lines setting the level. Write nouns as `die Frist, -en` / `der Vertrag, ¨-e` so the article and plural games can use them, verbs with prepositions as `sich bewerben (um + A)`, and prepositions with their case as `aufgrund (+ G)`. A word that already exists in an earlier deck is skipped, and existing card ids never change.

### Adding a practice test

Create `lib/data/tests/goethe-<level>-<n>.ts` using the types in `lib/data/tests/types.ts`, then add it to `lib/data/tests/index.ts`. Keep the official item counts per part:

- **B1:** Lesen 6/6/7/7/4, Hören 10/5/7/8
- **B2:** Lesen 9/6/6/6/3, Hören 10/6/6/8
- **C1:** Lesen 8/7/8/7, Hören 6/9/8/7
