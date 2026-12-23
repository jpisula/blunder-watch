# Architektura obecna · co działa w kodzie

[Spis treści](README.md) · [Umowy między modułami](../docs/architecture.md) · [ADR 0001](../docs/decisions/0001-local-first.md) · [Plan rozbudowy](05-architektura-proponowana.md)

Projekt ma postać modularnego monolitu w jednym workspace pnpm. Funkcjonują trzy niezależne przebiegi. Najważniejsza luka na dziś to połączenie pierwszego widoku WWW z bazą. Strona główna uruchamia się bez bazy i powinna zachować tę właściwość przy dodawaniu profilu.

```mermaid
flowchart LR
  Browser[Przeglądarka] --> Next[apps/web]
  Next --> View[Start PL/EN oraz 404]
  Next --> Health[GET /api/v1/health]
  Payload[Próbka lub JSON] --> CLI[apps/worker]
  CLI -->|Zod| Rules[packages/domain]
  Rules --> Summary[Bilans H2H]
  Seed[Migracje i próbka] --> DB[packages/db]
  DB --> PG[(PostgreSQL 17)]
  Contract[Kontrakt danych] --> DB
  DB --> Memory[(PGlite w testach)]
```

## Mapa kodu

| Obszar       | Punkt wejścia                                                                                                                                                                          | Co sprawdzić przed zmianą                                                                                                            |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Repozytorium | [package.json](../package.json), [workspace](../pnpm-workspace.yaml), [Turbo](../turbo.json)                                                                                           | Node 26, pnpm 12, TypeScript z [trybem ścisłym](../tsconfig.base.json). Pakiety aplikacji są prywatne.                               |
| WWW          | [Next.js](../apps/web/package.json), [layout](../apps/web/src/app/%5Blocale%5D/layout.tsx), [start](../apps/web/src/app/%5Blocale%5D/page.tsx)                                         | Next.js 16 App Router, React 19, Tailwind 4. Renderowanie serwerowe, język w ścieżce, motyw w cookie `bw-theme`.                     |
| Wygląd       | [Style](../apps/web/src/app/globals.css), [logo](../apps/web/public/bw-knight.svg), [kontrolki](../apps/web/src/components/site-controls.tsx), [teksty PL/EN](../apps/web/src/i18n.ts) | Manrope i DM Sans z plików lokalnych, wspólne kolory, motyw jasny i ciemny.                                                          |
| 404          | [Przechwycenie ścieżki](../apps/web/src/app/%5Blocale%5D/%5B...path%5D/page.tsx), [widok](../apps/web/src/app/%5Blocale%5D/not-found.tsx), [konfiguracja](../apps/web/next.config.ts)  | Oryginalny adres pozostaje. Nieznany język ma polską oprawę i status 404. `/404` ma wewnętrzne przepisanie.                          |
| HTTP         | [Liveness](../apps/web/src/app/api/v1/health/route.ts), [środowisko WWW](../apps/web/src/config/environment.ts)                                                                        | `/` zwraca 307 do `/pl`. `GET /api/v1/health` zwraca 200, `no-store` i `{"status":"ok"}`. Baza nie uczestniczy.                      |
| Zadanie      | [CLI](../apps/worker/src/cli.ts), [walidacja](../apps/worker/src/job.ts), [próbka](../apps/worker/src/demo.ts)                                                                         | Zod odrzuca m.in. nieznane pola. stdout zawiera bilans. Kody zakończenia 0, 2 i 1 oznaczają kolejno sukces, błędne wejście i awarię. |
| Szachy       | [Publiczny eksport](../packages/domain/src/index.ts), [obliczenie](../packages/domain/src/head-to-head.ts)                                                                             | Czysta funkcja `summarizeHeadToHead`. Sprawdza parę, identyfikatory i duplikaty. Bez zależności wykonawczych.                        |
| Dane         | [API pakietu](../packages/db/src/index.ts), [tabele](../packages/db/src/schema.ts), [repozytorium](../packages/db/src/ratings.ts)                                                      | Drizzle i pg. Pakiet przyjmuje połączenie. Transakcje dla notowań. Eksportuje `insertRating` i `ratingHistory`.                      |
| Narzędzia    | [ESLint](../eslint.config.mjs), [testy granic](../tests/boundaries.test.mjs), [Playwright](../tests/playwright.config.ts), [CI](../.github/workflows/ci.yml)                           | Kontrole typów, statycznych importów, dokumentacji, integracji i zachowań w Chromium. Workflow zawiera usługę PostgreSQL.            |

## Jak sprawdzić działające kontrakty

**WWW.** Uruchom `pnpm dev`. Sprawdź `/pl`, `/en`, `/404` i `/en/events/missing`. Po zmianie języka na błędnym adresie pozostają ścieżka, parametry i fragment. Stronę startową z błędem odróżnia status HTTP oraz tytuł karty. [Testy HTTP](../tests/e2e/http.spec.ts) sprawdzają oba elementy.

**CLI.** Z katalogu głównego w zsh podaj własny przykład.

```sh
printf '%s\n' '{"playerId":"ada","opponentId":"bea","games":[{"id":"g1","whiteId":"bea","blackId":"ada","result":"0-1"}]}' | pnpm --filter @blunderwatch/worker --silent demo --stdin
```

Ada wygrała czarnymi. Wynik to `{"wins":1,"draws":0,"losses":0,"unfinished":0}`. Wariant PowerShell opisuje [worker](../apps/worker/AGENTS.md). Aby sprawdzić kod zakończenia i strumienie samego procesu bez komunikatów pnpm, w zsh użyj `printf '%s' '{' | node --import tsx apps/worker/src/cli.ts --stdin`, a następnie `echo $?`. Po przekazaniu błędnego JSON oczekuj `INVALID_JSON` na stderr, pustego stdout i kodu 2.

**Baza.** [0000](../packages/db/drizzle/0000_ratings.sql) tworzy zawodników i notowania. [0001](../packages/db/drizzle/0001_finite_rating_period.sql) wyklucza daty nieskończone. Zastosuj obie migracje. [Próbka](../packages/db/scripts/fixtures.ts) zawiera jednego gracza z trzema notowaniami. Wymogi uruchomienia opisuje [instrukcja](01-uruchomienie.md).

## Czego w tej wersji jeszcze nie ma

Web nie ma zależności od `@blunderwatch/db` ani `@blunderwatch/domain`. Worker wywołuje domenę jednokrotnie, bez kolejki i bazy. Nie istnieją API zawodników, tabele partii, ścieżka logowania, redakcja, silnik analizy, dostawca transmisji ani płatności. Interfejsów z [demo](03-mocki-i-ux.md) nie da się włączyć zmienną konfiguracyjną.
