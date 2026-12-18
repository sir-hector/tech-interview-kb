# tech-interview-kb

Lokalna baza pytań rekrutacyjnych (frontend, backend, architektura z DDD i EIP, AI) z podziałem
na junior / mid / senior, z odpowiedziami, przykładami i linkami. Śledzi, co już umiesz, i ma fiszki
z powtórkami (spaced repetition).

Stos jak w job-radar: Nuxt 4 + Nuxt UI, SQLite (better-sqlite3 + Drizzle), markdown przez `@nuxtjs/mdc`.

```sh
npm install
npm run dev          # http://127.0.0.1:3002 (tylko localhost)
npm test             # vitest: logika powtórek + walidacja wszystkich plików w content/
npm run typecheck
npm run db:generate  # nowa migracja po zmianie server/db/schema.ts
```

## Treść
Pytania są w plikach JSON w `content/<dziedzina>/<kategoria>.json`, format opisuje `content/SCHEMA.md`.
Przy starcie serwera treść trafia do tabeli `questions`. Po edycji plików kliknij **Przeładuj treści**
albo zrestartuj serwer. Błędne pliki są pomijane i wypisywane w konsoli. `npm test` waliduje wszystkie pliki.

Postęp (status, notatki, powtórki) jest w `data/interview-prep.db`, w osobnych tabelach `progress` i
`reviews`, więc zmiana treści go nie kasuje. Postęp jest przypięty do `id` pytania: nie zmieniaj id istniejących pytań.

## Widoki
- **Przegląd**: postęp per dziedzina i poziom, skróty do kategorii.
- **Pytania**: lista z filtrami w URL (dziedzina, poziom, status, kategoria, tag, wyszukiwarka) i panel odpowiedzi
  z notatkami (zapis automatyczny). Klawisze: J/K poruszanie, 1/2/3 nie znam / ogarniam / umiem wyjaśnić,
  0 reset, E pytanie po angielsku.
- **Fiszki**: najpierw karty do powtórki, potem nowe (limit na sesję). Spacja pokazuje odpowiedź,
  1–4 ocena (Nie wiem / Trudne / Dobrze / Łatwe). Ocena ustawia też status pytania. Uproszczony SM-2 w `shared/srs.ts`.
