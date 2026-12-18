# tech-interview-kb

A local knowledge base of tech interview questions covering frontend, backend, architecture (including
Domain-Driven Design and Enterprise Integration Patterns) and AI, split into junior / mid / senior levels.
Each question has an answer, examples, follow-up questions and links to sources. The app tracks what you
already know, keeps your notes and runs spaced-repetition flashcards.

Answers are written in Polish with technical terms in English; every question also has an English version
for practice.

| Domain | Junior | Mid | Senior | Total |
|---|---|---|---|---|
| Frontend | 84 | 133 | 82 | 299 |
| Backend | 47 | 56 | 37 | 140 |
| Architecture (incl. DDD, EIP) | 47 | 137 | 100 | 284 |
| AI | 42 | 57 | 43 | 142 |

Stack: Nuxt 4 + Nuxt UI, SQLite (better-sqlite3 + Drizzle), markdown rendering via `@nuxtjs/mdc`.

```sh
npm install
npm run dev          # http://127.0.0.1:3002 (localhost only)
npm test             # vitest: spaced-repetition logic + validation of every file in content/
npm run typecheck
npm run db:generate  # new migration after changing server/db/schema.ts
```

## Content
Questions live in JSON files under `content/<domain>/<category>.json`; the format is described in
`content/SCHEMA.md`. On server start the content is loaded into the `questions` table. After editing the
files, click **Przeładuj treści** (reload content) or restart the server. Invalid files are skipped and
reported in the server console, and `npm test` validates all of them.

Your progress (status, notes, reviews) is stored in `data/interview-prep.db`, in separate `progress` and
`reviews` tables, so changing the content does not erase it. Progress is keyed by question `id`, so do not
rename the ids of existing questions.

## Views
- **Przegląd** (overview): progress per domain and level, shortcuts to categories.
- **Pytania** (questions): a list with filters kept in the URL (domain, level, status, category, tag, search)
  and an answer panel with notes that save automatically. Keys: J/K to move, 1/2/3 for
  don't know / partially / can explain, 0 to reset, E to show the question in English.
- **Fiszki** (flashcards): due cards first, then new ones (limit per session). Space reveals the answer,
  1–4 grades it (Again / Hard / Good / Easy). The grade also sets the question's status.
  Simplified SM-2 in `shared/srs.ts`.

## Note
The content was gathered and written with the help of AI agents from public sources. Treat it as study
material and verify version-specific details against the linked documentation.
