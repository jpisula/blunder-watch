# BlunderWatch

**Przejmujesz projekt na innym komputerze?** Zacznij od [project-planning](project-planning/README.md). Znajdziesz tam [stan prac dla agenta](project-planning/00-przekazanie.md), [instrukcję dla macOS i Windows](project-planning/01-uruchomienie.md), architekturę i kolejne zadania. [Publiczne mocki](https://blunderwatch.netlify.app/) pokazują kierunek produktu.

Początek właściwej aplikacji dla kibiców szachów. Na stronie startowej znajdziesz oryginalnego skoczka, przełącznik języka PL/EN i jasny oraz ciemny motyw. Możesz niezależnie uruchomić przykładowe obliczenie H2H i przećwiczyć zapis historii rankingów. Do pracy nad stroną nie potrzebujesz Dockera, bazy ani kont w zewnętrznych usługach.

## Uruchomienie na tym komputerze

W PowerShell przejdź do katalogu z łącznikiem w nazwie. Jeżeli serwer już działa, wystarczy otworzyć [stronę lokalną](http://127.0.0.1:3000/pl).

```powershell
Set-Location C:\Dev\blunder-watch
pnpm.cmd dev
```

W Windows PowerShell używaj `pnpm.cmd`, jeśli polecenie `pnpm` zgłasza blokadę skryptu `pnpm.ps1`. Dotyczy to również pozostałych poleceń w dokumentacji, np. `pnpm.cmd verify`. Nie trzeba zmieniać polityki wykonywania skryptów. Na macOS i Linuksie używaj `pnpm`.

Otwórz [polską](http://127.0.0.1:3000/pl) lub [angielską stronę](http://127.0.0.1:3000/en). [Kontrola procesu WWW](http://127.0.0.1:3000/api/v1/health) powinna zwrócić `{"status":"ok"}`. Serwer uruchomiony w terminalu zatrzymasz przez Ctrl+C.

### Po pobraniu świeżej kopii

Użyj wersji Node.js z [.node-version](.node-version) i pnpm z pola `packageManager` w [package.json](package.json). Przygotowano Node.js 26.13.1 oraz pnpm 12.23.0. Polecenia instalacyjne wymagają dostępu do sieci. Chromium jest potrzebny do testów przeglądarkowych.

```powershell
node --version
pnpm.cmd --version
pnpm.cmd install --frozen-lockfile
pnpm.cmd exec playwright install chromium --only-shell
pnpm.cmd verify
pnpm.cmd dev
```

Na Linuksie bez bibliotek przeglądarki użyj `pnpm exec playwright install --with-deps chromium --only-shell`. Pliki środowiska są opcjonalne. Podgląd stagingu włączysz przez `pnpm preview:staging` na [porcie 3418](http://127.0.0.1:3418/pl). Zamknij ten podgląd przed testami E2E. Wszystkie tryby działają na komputerze.

## Gdzie zacząć zmianę

| Chcę zmienić                                 | Pierwszy plik                                                                     |
| -------------------------------------------- | --------------------------------------------------------------------------------- |
| Widok błędu [404](http://127.0.0.1:3000/404) | [not-found.tsx](apps/web/src/app/%5Blocale%5D/not-found.tsx)                      |
| Zawartość strony głównej                     | [page.tsx](apps/web/src/app/%5Blocale%5D/page.tsx)                                |
| Wspólny nagłówek i stopkę                    | [layout.tsx](apps/web/src/app/%5Blocale%5D/layout.tsx)                            |
| Teksty PL i EN                               | [i18n.ts](apps/web/src/i18n.ts)                                                   |
| Kolory, typografię i odstępy                 | [globals.css](apps/web/src/app/globals.css)                                       |
| Przykładowe obliczenie bilansu               | [head-to-head.ts](packages/domain/src/head-to-head.ts)                            |
| Obsługę zadania                              | [job.ts](apps/worker/src/job.ts)                                                  |
| Schemat i zapis danych                       | [schema.ts](packages/db/src/schema.ts) i [ratings.ts](packages/db/src/ratings.ts) |
| Ścieżki użytkownika                          | [home.spec.ts](tests/e2e/home.spec.ts)                                            |

## Dwa niezależne przykłady

### Obliczenie H2H

```powershell
pnpm.cmd worker:demo
```

[Próbka](apps/worker/src/demo.ts) zawiera trzy partie. Oczekiwany wynik to `{"wins":1,"draws":1,"losses":0,"unfinished":1}`. Proces kończy się po obliczeniu. [Opis CLI](apps/worker/AGENTS.md) pokazuje, jak przekazać własny JSON.

### Historia rankingów z PostgreSQL 17

Do tej części użyj Dockera z Compose v2 lub wydzielonej instancji zgodnej z [konfiguracją lokalną](infrastructure/compose.yaml). Wymagany jest wolny port 54329 dla usługi. Jeśli masz już zgodny serwer, pomiń polecenia start i stop.

```powershell
pnpm.cmd db:start
pnpm.cmd db:migrate
pnpm.cmd db:seed
pnpm.cmd db:seed
pnpm.cmd test:postgres
pnpm.cmd db:stop
```

Próbka tworzy jedną fikcyjną zawodniczkę oraz trzy notowania. Powtórzenie nie powinno dodać wierszy. Sprawdź to przed zatrzymaniem usługi przez `docker compose -f infrastructure/compose.yaml exec postgres psql -U blunderwatch -d blunderwatch_dev -c "select time_control, period, rating from rating_snapshots order by period, time_control"`. Na świeżej bazie otrzymasz 2398 i 2421 w klasyku oraz 2499 w rapidzie.

Testy PostgreSQL tworzą oddzielną bazę o losowej nazwie i sprzątają ją po zakończeniu. Wymagają uprawnienia `CREATEDB`. Zatrzymanie Compose zachowuje wolumen. Przy zmianie schematu przeczytaj [instrukcję bazy](packages/db/AGENTS.md).

## Kontrola jakości

| Polecenie            | Co sprawdza                                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------------------ |
| `pnpm test`          | Granice importów, testy domeny, procesu CLI, środowiska i integracji z SQL w PGlite                          |
| `pnpm check`         | Format, linki w dokumentacji, lint, typy i `pnpm test`                                                       |
| `pnpm test:e2e`      | Kompilację i zachowania w Chromium, w tym widoki telefonu i komputera, dostępność oraz nagłówki              |
| `pnpm verify`        | `pnpm check` i `pnpm test:e2e`, bez wymagania PostgreSQL                                                     |
| `pnpm test:postgres` | Ten sam kontrakt danych na rzeczywistym PostgreSQL przez sterownik pg                                        |
| `pnpm format`        | Zapisuje formatowanie w całym repozytorium. Do pojedynczych plików użyj `pnpm exec prettier --write <plik>`. |

[Workflow GitHub Actions](.github/workflows/ci.yml) jest gotowym plikiem do wykorzystania po podłączeniu repozytorium. Obejmuje dodatkowo sprawdzenie migracji i prawdziwy PostgreSQL. Nie zawiera zadań wdrożeniowych.

## Praca z agentami

Otwórz bezpośrednio folder `C:\Dev\blunder-watch` w Codex. [Główna instrukcja](AGENTS.md) prowadzi do zasad dla poszczególnych katalogów. [Skille projektowe](.agents/skills) znajdują się w repozytorium. Możesz je wywołać po nazwie, np. „$bw-test-proof sprawdź, czy testy wykryją zamianę kolorów w H2H”.

| Dokument                                                                                                                         | Kiedy czytać                                     |
| -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| [Architektura i przykładowy następny krok](docs/architecture.md)                                                                 | Przed planowaniem funkcji                        |
| [Standardy programowania](docs/standards.md)                                                                                     | Przed implementacją i przeglądem                 |
| [Jak projektować wiarygodne testy](docs/testing.md)                                                                              | Przy pisaniu sprawdzeń i usuwaniu regresji       |
| [Lokalne środowiska](docs/staging.md)                                                                                            | Przy problemie z portami, zmiennymi i podglądem  |
| [Szablon funkcji](docs/templates/feature.md), [decyzji](docs/templates/adr.md) i [opisu zmian](.github/pull_request_template.md) | Przy uzgadnianiu zakresu i dokumentowaniu wyniku |

## Typowe problemy

- **Zajęty port.** Sprawdź w PowerShell `Get-NetTCPConnection -LocalPort 3000,3417,3418,54329 -State Listen`. Zatrzymaj tylko własny proces. Nie uruchamiaj dwóch przebiegów Playwright jednocześnie.
- **Brak Chromium.** Powtórz instalację przeglądarki z sekcji świeżej kopii, również po aktualizacji Playwright.
- **Odmowa połączenia z bazą.** Sprawdź `docker compose -f infrastructure/compose.yaml ps` i czy powłoka nie nadpisuje `DATABASE_URL` lub `BW_ENV`. Nie podawaj adresu innej bazy i nie kasuj wolumenu. Do pozostałej pracy wystarcza `pnpm verify`.
- **Zmiana pliku blokady.** Najpierw porównaj wersje narzędzi i `package.json`. Nie usuwaj blokady w celu obejścia błędu instalacji.
