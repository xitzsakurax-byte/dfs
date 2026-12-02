# GermanForge

Focused preparation for the **Goethe-Zertifikat B1, B2 and C1**. The app opens on a short daily plan: a words lesson, one grammar topic, the daily check, and one exam module.

## What is inside

| Area | Content |
| --- | --- |
| **Practice tests** (`/tests`) | One complete paper per level (B1, B2, C1), with all four modules: Lesen, Hören, Schreiben and Sprechen. The parts, item counts, task types, worked examples ("Beispiel 0"), timings and word counts follow the official Goethe-Institut model tests. C1 uses the format introduced on 1 January 2024. All texts are original and deliberately a little harder than the model tests. |
| **Listening** | Scripts are read aloud by the browser's German voice (Web Speech API). Recordings play as often as in the real exam (once or twice), and the transcripts appear after you submit. |
| **Writing / Speaking** | Timers, word count, a self-check list, model answers, and a "copy for AI feedback" prompt built on the Goethe assessment criteria. Speaking includes an optional local recorder; nothing is uploaded. |
| **Words** (`/words`) | 4,644 words and phrases, **at least 1,500 per level** (B1 1,541 · B2 1,572 · C1 1,531), in 55 decks: 26 **core** decks (daily life, food, shopping, travel, body & health, feelings, family, free time, nature, town & home, key verbs, key adjectives, small words & connectors, technology, language & media, school & learning, money, abstract nouns, opinion & argument phrases, idioms, jobs, everyday things, people & society, knowledge & culture, mind & behaviour, newspaper German), 14 exam-topic decks and 15 **formal German** decks. Every entry has an original example sentence. "Learn by level" runs lessons on one level's words only. |
| **Lessons** (`/words/learn`) | Duolingo-style and checked automatically — no self-grading. New words get an intro card (article coloured by gender, plural, example, audio), then quizzes; reviews pick an exercise by how well you know the word: meaning, recall, listening, der/die/das, plural, preposition + case, gap in the example sentence, typing, sentence building. Mistakes come back at the end of the lesson. FSRS spaced repetition runs underneath (see *Learning science* below). The classic flip/typing cards are still there (`/words/review`). |
| **My plan** (`/plan`) | Personal and private: joins the owner's B1 Tutor (a Claude Code project with a day-by-day pathway from B1 through B2 to C1, an error log, a session log and a vocabulary list) with every answer given here. Shows today's pathway task and open debts as tick boxes that sync both ways with the owner's Mac (a background job there; the page follows it live while it is open), a map of the whole pathway, the sessions with the tutor, the official exam scores against the 60-point pass mark, the error groups to drill first, the tutor's own words as a deck, and what the website noticed — which the tutor reads back. Recomputed after every lesson, game, check and drill. |
| **Schreiben** (`/schreiben`) | Goethe B1 Schreiben trainer: a frame per Teil to memorise (type the fixed words), then write under time while the Schreiben-Check flags the owner's recurring errors live (Sie capitalisation, word order after und/aber, wenn/wann, gender, reflexive pronouns, nicht nur … sondern auch, obwohl … aber, umlauts, English words, missing greeting/apology/length). |
| **Fehlertraining** (`/grammar`) | Ten drills, one per recurring error group, including Lesen traps (who does what, offer vs. search, how strong) and false friends. |
| **Account** (`/account`) | Optional. Email + password with Supabase Auth, optional two-factor sign-in (authenticator app), password reset, sign out everywhere, daily cloud backups for 30 days with one-click restore, download a copy, delete the account. Progress syncs between devices in the background. |
| **Play** (`/play`) | Nine short games built from the same words: Match pairs, Der·die·das sprint, Lightning round, Listening quiz, Dictation, Fill the gap, Prepositions & cases, Plurals, Sentence builder. XP, combos, best scores, and a daily XP goal. Games draw on your learned words, a level, the formal decks or one deck. |
| **Daily check** (`/check`) | 15 auto-checked questions a day: your weakest words, grammar derived from them (article, plural, preposition, word order) and your weakest grammar topics. Missed words return in the next lesson; a 7-day history shows the trend. |
| **Grammar** (`/grammar`) | 17 topics (169 items), from B1 connectors to C1 Konjunktiv I, participles and nominal style. Each topic has a rule card, a drill, and a list of your saved mistakes to re-drill. |
| **Exam guide** (`/exams`) | The structure of each Goethe exam part by part, with links to the official free model tests and regulations. |

## Principles

- **Goethe only.** Format data comes from the official documents, which are listed in `lib/data/exams.ts`. Official exam texts are never copied.
- **Local-first.** Progress is one `localStorage` entry (`gf2`), so lessons never wait for the network. Signing in is optional; when signed in, `lib/sync.ts` mirrors the document to Supabase a few seconds after each change, with version checks and a merge that never loses a review (see *Accounts & sync*).
- **UI in English, exam content in German.** Dates follow Vietnam time (`Asia/Ho_Chi_Minh`).
- **Light and fast.** No 3D, no animation libraries; dependencies are Next.js, React, lucide icons, ts-fsrs and supabase-js (loaded after the page is interactive). Every route is statically prerendered.

## Learning science

What the app does, and why:

- **FSRS scheduling** (`lib/srs.ts`, via `ts-fsrs`). FSRS models each word's memory stability and difficulty and fits real review data better than SM-2 ([benchmark](https://expertium.github.io/Benchmark.html)). The memory target (85 / 90 / 95 %) is under **Me**. Old SM-2 cards convert on their next review.
- **Retrieval practice and production.** Every step is a recall test, and well-known words are tested by typing and sentence building rather than recognition, because producing a word builds the knowledge needed to write and speak it.
- **Spacing and successive relearning.** A word missed in a lesson is relearned in the same lesson and comes back tomorrow; new words come back within two days.
- **Desirable difficulty.** The last 40 answers set the difficulty: above ~92 % right, exercises get harder; below 75 %, easier — aiming at the ~85 % sweet spot ([Wilson et al., 2019](https://www.nature.com/articles/s41467-019-12552-4)).
- **Interleaving.** Lessons mix decks, topics and exercise types instead of drilling one at a time.
- **Leeches.** A word forgotten four times is taught again (intro card) before it is tested.
- **Load balancing.** With 50+ reviews waiting, fewer new words are added; with 100+, none, so the daily load can't snowball.

## Accounts & sync

- **Supabase Auth** (email + password, PKCE email links, optional TOTP two-factor). Passwords: at least 10 characters with letters and digits (enforced by Supabase too), common passwords refused in the browser.
- **Row level security** on every table: a user can only read and write their own row. With two-factor turned on, a session that hasn't passed the second factor (aal1) can't read or write progress. `supabase/tests/rls_check.sql` checks this.
- **Data model** (`supabase/migrations/`): `gf_progress` (one JSON document per user, versioned) and `gf_snapshots` (the document at the start of each day, kept 30 days). Saves go through `gf_save_progress(data, base_version)`, which refuses stale writes and returns the server copy so the client can merge.
- **Merge rules** (`merge()` in `lib/store.ts`): each word keeps its most recent review; counters keep the higher value; newer settings win; a reset or restore (newer epoch) replaces older copies.
- **First sign-in on a device** adds that device's progress to the account. A device holding a different account's data backs it up locally and switches; it never uploads it.
- **Headers** (`next.config.ts`): Content-Security-Policy (scripts only from this site, network only to this site and Supabase), HSTS, no framing, no sniffing, strict referrer, restrictive permissions policy.
- The publishable Supabase key in `lib/supabase.ts` is public by design; the secret key is never used by the app.
- **Private to its owner.** `gf_private.owners` lists the owner's addresses (kept only in the database). The Auth hook `gf_before_user_created` rejects every other sign-up, and `gf_coach` (the B1 Tutor data) is readable only by an owner.

## B1 Tutor bridge

The owner's B1 Tutor runs `tools/web_sync.py --sql` at the end of a session and executes the SQL through the Supabase connection: it calls `gf_private.coach_put(pack)` with the pathway, state, error log, vocabulary, Schreiben notes and exam scores. At the start of a session it calls `gf_private.web_report()` to read the website's per-category results, latest mistakes and the Schreiben texts written here. Both functions are callable only from the database owner role (Claude Code's Supabase connection), never from the browser.

## Develop

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # must pass: Vercel deploys from main
npm run lint
npm test        # node:test — store, merge, FSRS, sync engine, and every word × every exercise
npm run check   # lint + typecheck + test + build (what CI runs on every pull request)
```

Database changes go in `supabase/migrations/` as idempotent SQL; the Supabase GitHub integration applies them when they reach `main`.

This is Next.js 16. Read `node_modules/next/dist/docs/` before using framework APIs (see `AGENTS.md`).

## Structure

```
app/                 routes (today, words, words/learn, play, check, grammar, tests, exams, me, account, auth/callback)
components/          Shell, UI primitives, Lesson, Exercise, Games, Review (classic SRS), Drill, test/*
lib/core.ts          dates, shuffle, text helpers
lib/store.ts         localStorage state, validation (normalize), merge, hooks
lib/srs.ts           FSRS spaced repetition
lib/sync.ts          background sync engine (local-first, versioned, merging)
lib/supabase.ts      browser Supabase client + friendly auth errors
lib/account.ts       sign-in, sign-up, 2FA, password, backups, delete account
lib/password.ts      password rules, safe redirects
lib/speech.ts        German text-to-speech
lib/sfx.ts           tiny synthesized sound effects (toggle under Me)
lib/wordtools.ts     article, plural, preposition + case, sentence gaps and tiles derived from a word line
lib/exercises.ts     exercise generation and checking (lessons, games, daily check)
lib/games.ts         game catalogue and word pools
lib/data/            words (words-src.ts, words-formal-*.ts, words-core-*.ts), grammar, exams, tests/*
supabase/            migrations and the manual RLS check
test/                node:test suites
```

### Adding words

One line per entry in `lib/data/words-src.ts`, `lib/data/words-formal-*.ts` or `lib/data/words-core-*.ts`: `German | English | example sentence`, with `# B1` / `# B2` / `# C1` lines setting the level. Write nouns as `die Frist, -en` / `der Vertrag, ¨-e` so the article and plural games can use them, verbs with prepositions as `sich bewerben (um + A)`, and prepositions with their case as `aufgrund (+ G)`. A word that already exists in an earlier deck is skipped, and existing card ids never change. `npm test` checks every new line: format, plural, and that every exercise type can be built from it.

### Adding a practice test

Create `lib/data/tests/goethe-<level>-<n>.ts` using the types in `lib/data/tests/types.ts`, then add it to `lib/data/tests/index.ts`. Keep the official item counts per part:

- **B1:** Lesen 6/6/7/7/4, Hören 10/5/7/8
- **B2:** Lesen 9/6/6/6/3, Hören 10/6/6/8
- **C1:** Lesen 8/7/8/7, Hören 6/9/8/7
