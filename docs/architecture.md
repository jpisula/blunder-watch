# Architektura BlunderWatch

## Co działa dzisiaj

Modularny monolit w jednym repozytorium TypeScript. Ma dwa punkty wejścia, aplikację WWW i jednorazowe zadanie CLI. Są też dwa współdzielone pakiety. Każdy z trzech poniższych przebiegów działa samodzielnie.

```mermaid
flowchart LR
  Browser["Przeglądarka"] --> Web["apps/web · Next.js"]
  Web --> Page["/pl i /en"]
  Web --> Health["GET /api/v1/health"]
  Input["JSON lub przykład"] --> Worker["apps/worker · CLI i Zod"]
  Worker --> Domain["packages/domain · H2H"]
  Domain --> Summary["Bilans JSON"]
  Seed["Lokalna próbka"] --> DB["packages/db · Drizzle"]
  DB --> PG[("PostgreSQL 17")]
  Contract["Wspólny test kontraktu"] --> DB
  DB --> Memory[("PGlite w testach")]
```

Strona może działać przy zatrzymanej bazie. Worker niczego nie zapisuje. Nie ma procesu harmonogramu ani kolejki. PGlite służy wyłącznie do testów. Podłączenie repozytorium danych do pierwszego widoku nastąpi przy dodawaniu tego widoku.

| Katalog                                          | Odpowiedzialność                                           | Granica zmiany                                                                   |
| ------------------------------------------------ | ---------------------------------------------------------- | -------------------------------------------------------------------------------- |
| [apps/web](../apps/web/AGENTS.md)                | Next.js App Router, React, Tailwind, PL i EN, warstwa HTTP | Nie licz tu wyników partii ani nie pisz zapytań SQL.                             |
| [apps/worker](../apps/worker/AGENTS.md)          | Wejście procesu, walidacja zadania, wyjście i kody błędów  | Nie importuj tras, komponentów ani stanu serwera WWW.                            |
| [packages/domain](../packages/domain/AGENTS.md)  | Reguły, typy i błędy szachowe                              | Brak zależności wykonawczych od aplikacji, bibliotek i urządzeń wejścia/wyjścia. |
| [packages/db](../packages/db/AGENTS.md)          | Schemat, migracje, zapytania i transakcje                  | Przyjmuje połączenie. Nie odpowiada za HTTP, języki ani reguły interfejsu.       |
| [tests](../tests/AGENTS.md)                      | Scenariusze użytkownika oraz kontrakty HTTP                | Uruchamia gotową aplikację z zewnątrz.                                           |
| [infrastructure](../infrastructure/compose.yaml) | Lokalna baza z wolumenem                                   | Bez sekretów zewnętrznych usług i konfiguracji wdrożeń.                          |

## Kierunek zależności i nowa funkcja

Dozwolony kierunek to aplikacja → publiczne API pakietu. Web i worker nie importują się nawzajem. Pakiet nie importuje aplikacji. Domena pozostaje najgłębszą warstwą. Baza nie wykonuje obliczeń szachowych. Importy między pakietami podaj w `dependencies` przez `workspace:*`. Odwołuj się do `@blunderwatch/domain` i `@blunderwatch/db`. Nie używaj ścieżek do prywatnego `src` sąsiada. Zależność dodawaj wraz z pierwszym wywołaniem.

1. Zapisz oczekiwany efekt według [szablonu](templates/feature.md). Określ, co zobaczy użytkownik przy błędnym wejściu, pustym wyniku i awarii źródła.
2. Przy obsłudze żądania lub zadania sprawdź format i limity wejścia. Tożsamość pobierz z zaufanego kontekstu. Sprawdź operację na konkretnym zasobie przed odczytem lub zapisem danych prywatnych.
3. Koordynację jednego przebiegu trzymaj przy jego konsumencie, np. w `apps/web/src/features/players/server/`. Dopiero gdy obie aplikacje potrzebują identycznej koordynacji, wydziel współdzieloną funkcję operującą na minimalnym interfejsie wejścia/wyjścia. Nie twórz teraz katalogu dla każdej planowanej funkcji.
4. Reguła biznesowa powinna dostać zwykłe wartości TypeScript. Adapter DB zamienia rekordy na potrzebne dane. Transakcja obejmuje zapis spójnej całości. Sieć zewnętrzna nie powinna blokować otwartej transakcji.
5. Komponent serwera i ewentualny Route Handler korzystają z tej samej funkcji. DTO określa dokładne pola dla odbiorcy. Nie przesyłaj klientowi całych rekordów ORM. Stosuj `server-only` przy podłączaniu kodu bazodanowego do Next.js.
6. Sprawdź regułę, granicę wejścia i najważniejsze zachowanie w interfejsie. Nie duplikuj całej tabeli przypadków domeny w testach przeglądarkowych.

## Kontrakty, które już można wywołać

### Web

- `GET /` tymczasowo przekierowuje kodem 307 na `/pl`. `/pl` i `/en` zwracają stronę z odpowiadającym językiem dokumentu i metadanymi. Nieznany język zwraca 404.
- Nieznana ścieżka trafia do [obsługi brakujących stron](../apps/web/src/app/%5Blocale%5D/not-found.tsx). Widok korzysta z nagłówka i motywu serwisu. Język wynika z pierwszego segmentu, domyślnie PL. Wewnętrzna reguła dla `/404` zachowuje oryginalny adres i zwraca identyczny widok jak `/pl/404`. Zmiana języka zachowuje ścieżkę, parametry i fragment URL.
- `GET /api/v1/health` ma zwrócić HTTP 200, `Cache-Control: no-store` i dokładnie `{"status":"ok"}`. Informuje, że odpowiada proces WWW z prawidłowym `BW_ENV`. Nie weryfikuje bazy, źródeł zewnętrznych, świeżości notowań ani pracy importera.
- Wybrany język jest częścią URL. Motyw wynika z cookie `bw-theme`. Pierwsze renderowanie korzysta z tej samej wartości co kontrolka po stronie klienta. Globalne style i lokalne fonty są wspólne dla obu wersji.
- `BW_ENV` odczytujemy po stronie serwera. Dostępne są `local` i `staging`. Szczegóły w [opisie środowisk](staging.md).

### Zadanie H2H

[CLI](../apps/worker/src/cli.ts) przyjmuje przykład lub dokument JSON przez `--stdin`. [Adapter](../apps/worker/src/job.ts) weryfikuje dokładny kształt i dozwolone wyniki, a [domena](../packages/domain/src/head-to-head.ts) parę graczy, unikalność partii i kierunek wyniku. Kod 0 zwraca `wins`, `draws`, `losses` i `unfinished` na stdout. Kod 2 oznacza odrzucone dane lub argumenty. Kod 1 oznacza awarię wykonania. Diagnostyka trafia na stderr.

Każde wejście zawiera jedną wersję każdej partii danej pary. Zmiana perspektywy zamienia zwycięstwa z porażkami. `*` oznacza nieznany wynik. Nie rozstrzyga, czy partia wciąż trwa. [Ręcznie obliczony przykład](testing.md) jest wzorcem dla recenzenta.

### Historia rankingów

[Model](../packages/db/src/schema.ts) zawiera `players` i `rating_snapshots`. Gracz ma UUID i dodatni unikalny identyfikator FIDE. Nazwisko jest zmienne i nie identyfikuje osoby. Klucz notowania to gracz, tempo oraz pierwszy dzień miesiąca. Miesiąc reprezentuje datę kalendarzową, bez konwersji stref czasowych. Tempo to `classical`, `rapid` lub `blitz`. Brak notowania oznacza brak wiersza.

[insertRating](../packages/db/src/ratings.ts) atomowo dodaje gracza i notowanie. Ten sam wpis zwraca `unchanged`. Sprzeczna wartość powoduje `RatingConflictError` i zachowuje historię. Kolejny import nie zmienia automatycznie zapisanej nazwy zawodnika. `ratingHistory` zwraca okres i wartość rosnąco po miesiącu, dla jednego FIDE ID i tempa. Pusta lista może również oznaczać nieznanego gracza. Widok rozróżniający te stany potrzebuje osobnej informacji o istnieniu gracza.

## Pierwsze rozszerzenie — propozycja

Najmniejsza przydatna funkcja to lokalny profil fikcyjnej zawodniczki z historią rankingów. Po dodaniu odczytu gracza po FIDE ID pokaż dwa miesiące klasyka i osobno rapid. Brak blitza ma dać stan pusty, a nieznane ID ma zwrócić 404. Zacznij od [próbki](../packages/db/scripts/fixtures.ts). Wymagaj bazy tylko na ścieżce profilu. Zmiana języka powinna wtedy zachować profil oraz wybrane tempo. Dzisiaj ta trasa jeszcze nie istnieje.

## Kryteria dla przyszłych modułów

- **Import i transmisje.** Zanim dodasz prawdziwe źródło, ustal prawa do użycia i redystrybucji. Zapisuj identyfikator źródła, wersję, czas pobrania i korekty. Rozróżnij czas ruchu, odbioru oraz publikacji. Uszanuj opóźnienie źródła. Duplikat retry nie może naliczyć kolejnej partii ani wysłać drugiego powiadomienia.
- **PGN i pozycje.** Zachowaj oryginalną treść oraz wersję parsera. Pozycję wskazuj przez partię, wariant i numer półruchu od pozycji startowej. Uwzględnij początkowy FEN. Wynik oficjalny przechowuj osobno od oceny silnika.
- **Power Ranking i xP.** Zapisuj wersję modelu i moment graniczny danych. Oddziel ranking oficjalny, własną formę, ocenę pozycji oraz prognozę. Dla prawdopodobieństw podaj perspektywę i horyzont. Jeżeli xP oznacza oczekiwane punkty, to `P(wygrana) + 0,5 × P(remis)`. Weryfikuj model na późniejszych turniejach bez informacji z przyszłości.
- **Konta, redakcja i reklamy.** Zaprojektuj uprawnienia do konkretnego zasobu, historię zmian i bezpieczne ponawianie publikacji. Oddziel dane lokalne gościa od synchronizacji. Ustal zasady zgód przed włączeniem analityki, reklam i wysyłek.

Większe zmiany granic uzasadnij [decyzją architektoniczną](templates/adr.md). [Pierwsza decyzja](decisions/0001-local-first.md) opisuje zakres startowy.
