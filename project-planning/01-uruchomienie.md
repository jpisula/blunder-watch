# Z Windowsa na Maca i z powrotem

[Spis treści](README.md) · [Stan prac](00-przekazanie.md) · [Porty i środowiska](../docs/staging.md)

## Co przenieść

Przenieś **cały katalog źródłowy `blunder-watch`**. Folder `project-planning` zawiera kontekst i odsyłacze względne. Do ich otwierania potrzebujesz pozostałych katalogów. Sama publikacja na Netlify udostępnia wyłącznie interfejs prototypu.

Przy pierwszym przekazaniu źródła na Windowsie były nieśledzone. `git archive HEAD` bez pierwszego commita nie przygotuje tej kopii. Użyj dostarczonego ZIP-a z pełnymi źródłami lub sprawdzonej kopii drzewa. Rozpakuj do **nowego** katalogu. Nie nadpisuj wersji z własnymi zmianami. Otwórz folder, w którym są jednocześnie `AGENTS.md`, `apps`, `packages` i `pnpm-workspace.yaml`.

| Zachowaj                                                                                                       | Odtwórz na drugim komputerze                                                                        |
| -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `apps`, `packages`, `infrastructure`, `scripts`, `tests`, `docs`, `project-planning`                           | `node_modules`, `.next`, `.turbo`, `*.tsbuildinfo`, raporty i przeglądarkę testową                  |
| `.agents/skills`, `.github`, `.node-version`, `.gitignore`, konfiguracje w katalogu głównym i `pnpm-lock.yaml` | Lokalne ustawienia edytora, ewentualne prywatne zmienne środowiska                                  |
| `apps/web/.env.example`, katalogi `[locale]` i `[...path]`, fonty, licencje i logo                             | Motyw zapisany w przeglądarce, dane lokalne prototypu, poświadczenia i historia rozmów              |
| `packages/db/drizzle` wraz z `meta`, schemat i fikcyjną próbkę                                                 | Wolumen DB. Jeżeli pojawiły się ważne dane lokalne, wymagają osobnego eksportu i próby odtworzenia. |

ZIP nie zawiera `.git`. Po rozpakowaniu sprawdź, czy jesteś poza innym repozytorium poleceniem `git rev-parse --show-toplevel`. Komunikat o braku repozytorium jest w takim przypadku normalny. Dla niezależnej kopii możesz zainicjalizować lokalny Git przez `git init -b main`. Jeżeli masz już właściwy zdalny projekt, pracuj w jego klonie. Nie łącz dwóch niezależnych historii w ciemno.

## Pierwsze uruchomienie na macOS

Zainstaluj Git i Node.js zgodny z [.node-version](../.node-version). Przy przekazaniu to Node.js **26.13.1** i pnpm **12.23.0** z [packageManager](../package.json). Wybierz natywną wersję Node dla swojego Maca. Po zmianie wersji sprawdź wskazania terminala. Jeżeli brakuje pnpm i sam zarządzasz instalacją npm, możesz użyć `npm install --global pnpm@12.23.0`. Zależności projektu instaluj już przez pnpm.

Otwórz Terminal w katalogu ze źródłami. Poniżej przykład dla rozpakowanego folderu w `~/Dev`.

```sh
cd "$HOME/Dev/blunder-watch"
ls -a
node --version
pnpm --version
pnpm install --frozen-lockfile
pnpm exec playwright install chromium --only-shell
pnpm verify
pnpm worker:demo
pnpm dev
```

Pierwsza instalacja potrzebuje dostępu do sieci. Do obejrzenia początku strony po instalacji paczek wystarczy `pnpm dev`. Chromium służy testom. Zostaw terminal otwarty. `Ctrl+C` zatrzymuje uruchomiony w nim proces.

## Windows PowerShell

```powershell
Set-Location C:\Dev\blunder-watch
node.exe --version
pnpm.cmd --version
pnpm.cmd install --frozen-lockfile
pnpm.cmd exec playwright install chromium --only-shell
pnpm.cmd verify
pnpm.cmd worker:demo
pnpm.cmd dev
```

Jeżeli PowerShell blokuje `pnpm.ps1`, używaj `pnpm.cmd` również w dalszych przykładach. Nie trzeba zmieniać ustawień zabezpieczeń systemu. W ścieżkach z nawiasami kwadratowymi stosuj `-LiteralPath`, a w zsh cudzysłowy.

## Szybki odbiór kopii

| Próba                                                                 | Oczekiwany efekt                                                                                                   |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| [Start PL](http://127.0.0.1:3000/pl) i [EN](http://127.0.0.1:3000/en) | Oryginalny skoczek. Tekst „Serwis w budowie” lub „Under construction”. Motyw przeżywa zmianę języka i odświeżenie. |
| [Błąd 404](http://127.0.0.1:3000/404)                                 | HTTP 404. „To pole nie istnieje” i link na start. Pełny widok wymaga JavaScriptu.                                  |
| [Liveness](http://127.0.0.1:3000/api/v1/health)                       | HTTP 200 i `{"status":"ok"}`, także bez bazy.                                                                      |
| `pnpm worker:demo`                                                    | Jedno zwycięstwo, jeden remis, zero porażek i jedna partia bez wyniku. Proces kończy się.                          |
| `pnpm preview:staging`                                                | [Lokalny podgląd](http://127.0.0.1:3418/pl) ma stopkę „Wersja testowa”. Zamknij go przed Playwright.               |

## Opcjonalny PostgreSQL

Wymaga Docker Compose v2 z działającym silnikiem lub oddzielnego zgodnego PostgreSQL 17. Korzystaj z konfiguracji [Compose](../infrastructure/compose.yaml). Zostaw `DATABASE_URL` i `BW_ENV` niezdefiniowane w powłoce. Wykonuj te polecenia w drugim terminalu, z katalogu głównego.

```sh
pnpm db:start
pnpm db:migrate
pnpm db:seed
pnpm db:seed
docker compose -f infrastructure/compose.yaml exec postgres psql -U blunderwatch -d blunderwatch_dev -c "select time_control, period, rating from rating_snapshots order by period, time_control"
pnpm test:postgres
pnpm db:stop
```

Na własnej zgodnej instancji pomiń start i stop, a SELECT wykonaj bezpośrednio w kliencie bazy. Zapytanie odczytuje bazę deweloperską. Oczekuj 2398 i 2421 w klasyku oraz 2499 w rapidzie dla próbki. Powtórzenie próbki ma dać nadal jedną fikcyjną zawodniczkę i trzy notowania na świeżej bazie. Test sterownika tworzy i usuwa **własną** losowo nazwaną bazę, co wymaga uprawnienia `CREATEDB`. Zatrzymanie Compose zachowuje wolumen.

## Typowe problemy

| Objaw                                  | Co sprawdzić                                                                                                                                        |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nie widać skilli                       | Wybierz katalog główny. Na Macu `ls -la .agents/skills` powinno pokazać pięć katalogów. W Finderze ukryte pliki pokazuje `Cmd+Shift+.`.             |
| Zajęty port                            | Dev i start używają 3000, E2E 3417 i 3418, PostgreSQL 54329. Na Macu sprawdź np. `lsof -nP -iTCP:3000 -sTCP:LISTEN`. Zatrzymaj tylko własny proces. |
| Brak kompilatora dla architektury Maca | Sprawdź `node -p "process.arch"` i wykonaj instalację z blokadą w świeżym katalogu bez paczek z Windowsa.                                           |
| Typy tras są niedostępne               | `pnpm lint` i `pnpm typecheck` generują typy Next. Nie edytuj plików pod `.next`.                                                                   |
| Serwer bazy odmawia połączenia         | Sprawdź `docker compose -f infrastructure/compose.yaml ps`, port i zmienne powłoki. Nie usuwaj wolumenu i nie luzuj zabezpieczeń.                   |

## Dalsza praca na dwóch urządzeniach

ZIP to jednorazowa kopia. Do regularnej pracy zalecamy jedno prywatne repozytorium po decyzji właściciela. Pierwszą wersję przygotuj z jednej wybranej kopii, przejrzyj listę plików i dopiero wtedy zaplanuj publikację. Na drugim komputerze sklonuj tę samą historię. Przy przekazaniu zapisz nazwę gałęzi i commit w [stanie prac](00-przekazanie.md), sprawdź lokalne zmiany i upewnij się, że gałąź jest dostępna na drugim urządzeniu. Pliki nieśledzone nie przenoszą się przez Git.
