# Środowiska lokalne i podgląd stagingu

| Tryb                                 | Uruchomienie z katalogu głównego | Adres i efekt                                                                               |
| ------------------------------------ | -------------------------------- | ------------------------------------------------------------------------------------------- |
| Codzienna praca                      | `pnpm dev`                       | [127.0.0.1:3000/pl](http://127.0.0.1:3000/pl) z odświeżaniem po zmianach                    |
| Lokalny podgląd zbudowanej aplikacji | `pnpm build`, potem `pnpm start` | Port 3000, wcześniej zatrzymaj swój serwer dev na tym porcie                                |
| Staging na komputerze                | `pnpm preview:staging`           | [127.0.0.1:3418/pl](http://127.0.0.1:3418/pl), stopka „Wersja testowa”                      |
| Playwright                           | `pnpm test:e2e`                  | Rezerwuje lokalnie 3417 i 3418 na czas testów. Najpierw zakończ ręczny podgląd stagingu.    |
| Baza dla programisty                 | `pnpm db:start`                  | PostgreSQL 17 wyłącznie na `127.0.0.1:54329`. Dane pozostają w wolumenie po `pnpm db:stop`. |

## Konfiguracja

- Niczego nie musisz kopiować. `apps/web/.env.example` dokumentuje opcjonalny plik `apps/web/.env.local`. Zmienna serwera `BW_ENV` przyjmuje `local` (domyślnie) lub `staging`. Inna wartość powoduje błąd walidacji. Skrypt podglądu ustawia ją tylko w uruchamianym procesie. Nie ustawiaj jej globalnie.
- Next sam zarządza `NODE_ENV`. Komunikat o zoptymalizowanym buildzie oznacza kompilację na dysku. Żadne polecenie tego repozytorium nie wdraża strony na hosting.
- Skrypty DB korzystają ze zmiennych powłoki, nie z plików Next.js. Przyjmują `BW_ENV` równe `local` lub `test`. Pozostaw `DATABASE_URL` nieustawiony. [Blokada adresu](../packages/db/scripts/local.ts) odrzuca zewnętrzne hosty, zmianę portu, nazwy bazy i dodatkowe parametry połączenia. Stałe dane lokalnej bazy są przeznaczone tylko do tej usługi.
- Nagłówek `X-Robots-Tag` oraz metadane żądają wyłączenia indeksowania. Nie stanowią zabezpieczenia przed wejściem na stronę. Serwery podglądu nasłuchują na interfejsie zwrotnym. Oba porty mają ten sam host, więc przeglądarka może współdzielić cookie motywu.

## Jeżeli powstanie wspólny staging

To osobna, przyszła decyzja. Przed udostępnieniem uzgodnij dostawcę i osoby uprawnione. Wymagaj szyfrowanego połączenia oraz kontroli dostępu. Wydziel środowisko, bazę i sekrety. Wykorzystaj dane syntetyczne. Zablokuj realne wysyłki, reklamy, rozliczenia i integracje zapisu. Zaprojektuj osobny proces migracji z kopią i próbą odtworzenia. Nie zdejmuj blokady lokalnych skryptów.

Przed każdym udostępnieniem sprawdź identyfikator wersji, testy, wejście oraz odmowę dostępu, języki, liveness i ścieżkę powrotu do poprzedniego stanu. Aktualny workflow CI jedynie weryfikuje kod.
