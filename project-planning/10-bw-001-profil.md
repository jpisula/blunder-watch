# BW-001 · profil zawodniczki z historią rankingów

[Spis treści](README.md) · [Plan](09-plan-prac.md) · [Profil w demo](https://blunderwatch.netlify.app/?lang=pl#player/magnus)

**Status** — propozycja pierwszego zadania do implementacji. Podane adresy profilu jeszcze nie istnieją. Zakres został celowo ograniczony do danych pozwalających sprawdzić pełną ścieżkę od SQL do przeglądarki.

## Rezultat

Kibic otwiera `/pl/players/2000000001` i odczytuje nazwę „Fikcyjna Szachistka”, ostatni dostępny ranking klasyczny 2421, zmianę +23 i dwa okresy na osi czasu. Może przełączyć tempo i język. Widzi, że ogląda dane przykładowe. Na telefonie widzi najpierw zawodniczkę, tempo, wartość i okres, a potem historię.

**Poza zadaniem** pozostają import sieciowy, TOP 1000, nowy dashboard, prawdziwa biografia, zdjęcie, obserwowanie, wykres stylu, Power Ranking, H2H z bazy i płatności. Nie wstawiaj przycisków prowadzących do niedostępnych funkcji.

## Kontrakt do przyjęcia na początku pracy

- Adres `/{locale}/players/{fideId}?tempo=classical|rapid|blitz`. Zachowaj istniejące PL i EN. Brak `tempo` oznacza `classical`. Dla powtórzonej lub obcej wartości pokaż komunikat i odsyłacz do poprawnego widoku. Nie podpisuj klasyka nazwą innego tempa.
- Weryfikuj dodatni identyfikator pasujący do kolumny PostgreSQL `integer` przed zapytaniem. Puste, ujemne, ułamkowe, z dopiskiem i poza zakresem odrzuć. Dla nieobsługiwanego języka lub nieznanego gracza zwracaj rzeczywiste 404.
- Moduł aplikacyjny rozróżnia „gracz z historią”, „gracz bez notowań”, „brak gracza” i „awaria źródła”. Awaria daje lokalizowany komunikat z ponowieniem. Nie zwracaj 404 ani danych zastępczych przy awarii. Nie ujawniaj sterownika, zapytania lub adresu bazy.
- Pokaż zmianę względem poprzedniego dostępnego notowania tego tempa, podając obie daty. Przy jednym notowaniu brak informacji porównawczej. Oś czasu i tabela są dostępne bez odczytywania koloru.
- Nie twórz publicznego API tylko dla tej strony. Odczyt wyniku na serwerze wystarczy. Zachowaj start, 404 i health przy wyłączonej bazie.

## Źródło i obliczenie kontrolne

Użyj [próbki](../packages/db/scripts/fixtures.ts), po `pnpm db:migrate` i `pnpm db:seed` na [lokalnej bazie](01-uruchomienie.md). Żadna wartość na ekranie nie może pochodzić z warunku sprawdzającego konkretny numer FIDE.

| Tempo     | 2026-01-01 | 2026-02-01 | Co ma zobaczyć kibic                                    |
| --------- | ---------- | ---------- | ------------------------------------------------------- |
| classical | 2398       | 2421       | Dwa notowania w kolejności i zmiana `2421 − 2398 = +23` |
| rapid     | brak       | 2499       | Jedno notowanie, bez wyliczonego trendu                 |
| blitz     | brak       | brak       | Znany gracz i pusty stan, bez zera oraz bez 404         |

## Proponowana kolejność zmian

1. **Najpierw test.** W [kontrakcie bazy](../packages/db/tests/ratings.contract.ts) rozróżnij istniejącego gracza bez historii danego tempa i nieznany numer. Obie sytuacje dają dziś `[]` z `ratingHistory`. To konkretna luka do rozwiązania.
2. **Odczyt i połączenie.** Dodaj odczyt tożsamości przez FIDE ID oraz niezbędną obsługę połączenia zgodnie z [projektem](05-architektura-proponowana.md). Eksportuj publiczne operacje w [index.ts](../packages/db/src/index.ts). Na ten zakres powinien wystarczyć obecny schemat. Nie używaj adresu zdalnego. Nie otwieraj połączenia podczas importu lub budowania.
3. **Serwer WWW.** Wprowadź zależność `@blunderwatch/db` przez `workspace:*` dopiero przy użyciu, odśwież blokadę. Oznacz kod serwerowy. Trasa waliduje język, ID i tempo. Zwróć `notFound()` przed rozpoczęciem strumieniowania dla nieznanego gracza. Używaj przewidywalnych metadanych PL/EN.
4. **Widok.** Oprzyj się na istniejącym layoucie. Przełącznik tempa działa przez adres. W obu językach zachowaj nazwę własną, ID, wybrane tempo, fokus i motyw. Teksty dodaj do [słownika](../apps/web/src/i18n.ts).
5. **Integracja.** Zachowaj `pnpm verify` bez serwera DB. Wydziel sprawdzenie pełnej ścieżki z PostgreSQL i danymi testowymi w osobnym przebiegu, np. w dodatkowej komendzie po migracjach i seedzie w CI. Nowa komenda jest propozycją. Używaj wydzielonej instancji, bez czyszczenia danych programisty.

## Macierz odbioru

| Próba                                 | Usterka, którą ma wykryć                           | Dowód                                                                                                       |
| ------------------------------------- | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Klasyk i kolejność                    | Odwrócony trend albo pomieszanie z rapidem         | Asercja obu dat, obu wartości i +23.                                                                        |
| Rapid, potem odświeżenie i EN         | Reset filtra, błędne tłumaczenie lub zmyślone zero | Adres `/en/players/2000000001?tempo=rapid`, 2499 i brak trendu.                                             |
| Blitz i nieznany numer                | Pusta lista traktowana zawsze jak 404              | Pierwszy odczyt 200 i nazwa, drugi HTTP 404.                                                                |
| Drugi fikcyjny gracz z innym wynikiem | Treść wpisana na sztywno lub zły filtr             | Wartości pochodzą z drugiego rekordu, profil pierwszego pozostaje bez zmian.                                |
| `0`, `-1`, `12abc`, `2147483648`      | Zbyt tolerancyjne parsowanie i błąd sterownika     | Odrzucenie przed wejściem do repozytorium i prawidłowe 404.                                                 |
| Nieznane tempo                        | Cicha podmiana na inną kategorię                   | Komunikat i działający powrót do domyślnego tempa.                                                          |
| Brak połączenia                       | Zmyślony wynik albo utrata całego portalu          | Przewidywalny błąd na profilu. `/pl` oraz `/api/v1/health` nadal zwracają 200.                              |
| Klawiatura i 360 px                   | Ucięte wartości lub utrata dostępu do filtra       | Odczyt i przełączenie tempa bez myszy, widoczny fokus, oba motywy, brak poziomego przewijania całej strony. |

**Zamknięcie.** Wykonaj `pnpm verify`, `pnpm test:postgres` i osobny przebieg WWW z DB. Zapisz wyniki, ograniczenia i instrukcję odtworzenia. Zaktualizuj [mapę bieżącego kodu](04-architektura-obecna.md), [opis architektury repo](../docs/architecture.md), [plan](09-plan-prac.md) i [przekazanie](00-przekazanie.md).
