# Proponowana architektura rozwoju

[Spis treści](README.md) · [Stan faktyczny](04-architektura-obecna.md) · [Model danych](06-dane-i-api.md) · [Decyzje otwarte](12-decyzje.md)

**Status** — propozycja kolejnych zmian. Diagram przedstawia kierunek. Dzisiaj nie ma procesów ciągłych ani hostingu nowej aplikacji. Pozostajemy przy jednym repozytorium i dwóch punktach wejścia. Jeden programista powinien móc uruchomić podstawowy widok bez kompletnej infrastruktury turniejowej.

```mermaid
flowchart TB
  Fan[Kibic i redakcja] --> Web[Next.js App Router]
  Studio[Studio i wyjście OBS] --> Web
  Mobile[Przyszła aplikacja mobilna] -.-> API[HTTP /api/v1]
  Web --> Pages[Komponenty serwerowe]
  Web --> API
  API --> Cases[Przypadki użycia]
  Pages --> Cases
  Cases --> Domain[packages/domain]
  Cases --> Repo[packages/db]
  Source[Dozwolone listy i PGN] --> Job[apps/worker]
  Job --> Domain
  Job --> Repo
  Repo --> Pg[(PostgreSQL)]
  Job -.-> Blobs[Oryginały importów i media]
  Pg -.-> Events[Zdarzenia do dostarczenia]
  Events -.-> Consumer[Powiadomienia i odświeżanie]
```

Strzałki pokazują przepływ wywołań lub danych. Linie przerywane dotyczą dalszych rozszerzeń. Nie twórz wszystkich pudełek jako usług. Na początek przypadek użycia to funkcja po stronie serwera WWW.

## 1. Pierwsze połączenie WWW z danymi

**Profil** → walidacja parametrów → odczyt gracza → odczyt historii dla tempa → mały obiekt widoku → strona PL/EN. Szczegóły w [BW-001](10-bw-001-profil.md).

| Granica             | Proponowana lokalizacja po dodaniu konsumenta                | Odpowiedzialność                                                                                                          |
| ------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Trasa               | `apps/web/src/app/[locale]/players/[fideId]/page.tsx`        | Parametry URL, metadane, widok i 404.                                                                                     |
| Funkcja aplikacyjna | `apps/web/src/features/players/server/get-player-profile.ts` | Walidacja, wybór zapytań i rozróżnienie braku gracza, braku notowań oraz awarii.                                          |
| Fabryka połączenia  | `packages/db/src/` z eksportem przez `index.ts`              | Konfiguracja przekazana jawnie, połączenie otwierane dopiero na żądanie. Kod zależny od pg pozostaje w db.                |
| Cykl życia          | Moduł serwerowy aplikacji oznaczony `server-only`            | Jedna kontrolowana pula na proces, limit połączeń, timeout, obsługa zamykania i odświeżania modułów podczas developmentu. |
| Odczyt              | `packages/db/src/`                                           | Zapytania parametryzowane. Ograniczony zestaw pól. Spójna kolejność wyników.                                              |
| Komponent           | `apps/web/src/features/players/`                             | Prezentacja i dostępne sterowanie. Przekazywanie do klienta tylko wartości potrzebnych do interakcji.                     |

Przy pierwszej zmianie wydziel wspólną walidację połączenia lokalnego z obecnego skryptu DB do publicznego modułu konfiguracyjnego po stronie serwera. Zachowaj restrykcje [lokalnych poleceń](../packages/db/scripts/local.ts) i ich [testy](../packages/db/tests/local.test.ts). Skrypty administracyjne nie są biblioteką dla WWW. Nie importuj ich w aplikacji. Obecne lokalne połączenie służy również testom wymagającym tworzenia baz. Przy projektowaniu dostępu WWW rozdziel ograniczenie adresu od uprawnień użytkownika SQL. Dla profilu udostępnij wyłącznie odczyt. Wydziel rolę WWW bez `CREATEDB` i z prawem odczytu potrzebnych tabel, bez zmiany ograniczeń dla skryptów migracji.

Komponent serwerowy wywołuje funkcję bezpośrednio. Gdy pojawi się drugi konsument, np. aplikacja mobilna, Route Handler wywoła tę samą funkcję po sprawdzeniu kontekstu i zwróci wersjonowany format HTTP. Web nie odpytuje własnego serwera przez HTTP podczas renderowania.

## 2. Moduły według odpowiedzialności

| Moduł                   | Dane wejściowe                                | Wynik                                      | Pierwsze miejsce wykonania                             |
| ----------------------- | --------------------------------------------- | ------------------------------------------ | ------------------------------------------------------ |
| Zawodnicy i rankingi    | Wydanie listy, tożsamość, tempo               | Historia i lista dla wybranego okresu      | Import CLI, odczyt WWW                                 |
| Turnieje i partie       | Runda, kojarzenie, PGN, korekta               | Harmonogram, powtórka, oficjalny rezultat  | Worker oraz zapytania db                               |
| Forma, H2H, xP          | Zakończone partie, oceny z czasem i wersją    | Podsumowanie z pokryciem i perspektywą     | Czyste reguły domenowe, obliczenia zbiorcze w workerze |
| Serwis kibica           | Obserwacje, zapisane pozycje, zgody           | Strefa gościa lub prywatna biblioteka      | Przeglądarka, później serwer z sesją                   |
| Redakcja i reklamodawcy | Treści, wersje, zatwierdzenia, terminy        | Artykuł ze źródłami lub oznaczona kampania | Serwer WWW z odrębnymi uprawnieniami                   |
| Studio                  | Stan wybranej sceny, rewizja gry, uprawnienie | Podgląd i oddzielny widok tylko do odczytu | WWW, później trwała sesja autora                       |

Zapisuj logikę wspólną dopiero po zidentyfikowaniu powtórzonej reguły. Domena pozostaje czysta. Integracje dostawców mają własne adaptery. Współdzielony pakiet przypadków użycia jest uzasadniony, gdy web i worker faktycznie realizują identyczny proces.

## 3. Od pobierania danych do relacji live

1. **Import pliku.** Uruchamiaj polecenie ręcznie na małej lokalnej próbce. Waliduj przed publikacją. Oddziel pobieranie od zapisu i raportuj odrzucenia. Udany import ma być bezpieczny do powtórzenia.
2. **Odświeżanie.** Gdy istnieją uzgodnione źródła, harmonogram inicjuje zadania z identyfikatorem i czasem. Na początku wystarczy tabela zadań w PostgreSQL. Potrzebne są blokada równoległego wykonania tej samej pracy, termin wygaśnięcia, limit prób i jawny stan błędu.
3. **Przesyłanie ruchów.** Odbieraj feed raz dla partii. Po walidacji zapisuj nową rewizję i zdarzenie w jednej transakcji. Za punkt początkowy przyjmij okresowe odpytywanie o rewizję. Jeśli opóźnienie jest za duże, oceń Server-Sent Events do jednokierunkowych aktualizacji. Dwukierunkowe sterowanie Studiem może później uzasadnić WebSocket.
4. **Spójność.** Po przerwie pobierz aktualny stan, sprawdź wersję i dopiero potem zastosuj przyrosty. Gdy nadejdzie korekta, unieważnij analizę starych pozycji. Nie publikuj przed dozwolonym czasem transmisji. Oglądający starszą pozycję dostaje możliwość powrotu do najnowszego ruchu.
5. **Powiadomienia.** Osobne zadanie sprawdza aktualną zgodę oraz unikalność zdarzenia dla odbiorcy. Awaria dostawcy nie może wycofać legalnego ruchu. Powtórzenie nie powinno skutkować dwiema wiadomościami.

## 4. Kiedy zwiększać złożoność

- Najpierw mierz czas odpowiedzi, liczbę zapytań, liczbę aktywnych połączeń i opóźnienie importu. Dla archiwum pobieraj najpierw metadane strony wyników, potem ruchy wybranej gry. Dobieraj indeksy po sprawdzeniu planu zapytania.
- Gdy powtarzające się odczyty publicznych rankingów stają się kosztowne, przechowuj wynik dla pary wydanie–tempo. Uwzględnij filtry i język przy cache treści. Nie umieszczaj prywatnych odpowiedzi w pamięci współdzielonej.
- Rozważ magazyn obiektów dla często rosnących zbiorów PGN, zdjęć i kopii materiałów. Redis, osobny broker i dedykowane procesy analizy wymagają mierzalnego problemu oraz opisanej strategii odtwarzania.
- Wykonanie Stockfisha odseparuj od procesu obsługującego HTTP. Przeglądarka może obliczać prywatne warianty. Wspólne oceny na żywo obliczaj raz na wersję pozycji, z ograniczeniem CPU i kolejki.

## 5. Granice środowisk

[Obecny staging](../docs/staging.md) to podgląd lokalny na porcie 3418. Jeśli profil wymaga DB, przyszły zdalny staging potrzebuje osobnej konfiguracji odczytu. Do czasu takiej decyzji pokaż kontrolowany stan niedostępności. Zostaw lokalne migracje zablokowane dla `BW_ENV=staging`.

Dopiero po zleceniu wspólnego stagingu oceń prosty zestaw z usługą WWW, procesem zadań i odrębnym PostgreSQL. Zaplanuj odizolowane dane próbne, uwierzytelniony dostęp, bezpieczne zmienne, kopię i test odtworzenia. Sprawdź scenariusz niedostępnej bazy i poprzedniego wydania. Nie uruchamiaj prawdziwej poczty, reklam, płatności ani zewnętrznych transmisji w ramach takiej próby. Produkcja pozostaje poza zleceniem.
