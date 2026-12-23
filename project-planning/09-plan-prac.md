# Plan rozwoju od pierwszego profilu do transmisji

[Spis treści](README.md) · [Przekazanie](00-przekazanie.md) · [Pierwsza karta pracy](10-bw-001-profil.md) · [Otwarte decyzje](12-decyzje.md)

**Proponowana kolejność dla jednego programisty.** Pracuj nad jednym osiągalnym rezultatem. Etapy wyznaczają zależności i warunki odbioru. Nie są harmonogramem ani zgodą na uruchomienie integracji. Gdy właściciel zmieni priorytet, zachowaj identyfikatory zadań i sprawdź zależności.

## Etap 0 · fundament

| ID     | Stan   | Zakres i dowód                                                                                                           |
| ------ | ------ | ------------------------------------------------------------------------------------------------------------------------ |
| BW-000 | Działa | PL/EN, motywy, 404 i health, CLI H2H, dwie migracje z próbką, testy oraz skille. [Mapa kodu](04-architektura-obecna.md). |

## Etap 1 · gracz i wiarygodna lista

| ID     | Stan                         | Zależność           | Efekt do pokazania                                                                                                                                                 |
| ------ | ---------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| BW-001 | Proponowane pierwsze zadanie | 000                 | [Profil z DB](10-bw-001-profil.md). Dwa miesiące, osobny rapid, pusty blitz, poprawne 404 i awaria bez fałszywych danych.                                          |
| BW-002 | Plan                         | 001                 | Importer jednej listy z lokalnego pliku. Raport odrzuceń i duplikatów. Drugi przebieg zachowuje stan, konflikt nie usuwa ostatniej poprawnej listy.                |
| BW-003 | Plan                         | 002                 | Lista FIDE z okresem, tempem, wyszukiwaniem i stronicowaniem. Od listy do profilu i z powrotem z zachowanymi filtrami. Dwa identyczne nazwiska nie scalają graczy. |
| BW-004 | Plan                         | 002–003, decyzja D1 | Pierwsze uprawnione wydanie TOP 1000 z jawnie określonym zakresem. Sprawdź najstarszy i najnowszy okres, brak notowania i ostatnią stronę.                         |

**Odbiór.** Kibic potrafi znaleźć gracza, nazwać źródło, datę i tempo oraz odróżnić brak danych od zerowej zmiany. Prace nad próbką partii mogą ruszyć przed dostępnością zewnętrznej listy.

## Etap 2 · turniej, partia i porównanie

| ID     | Stan | Zależność    | Efekt do pokazania                                                                                                                                     |
| ------ | ---- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| BW-005 | Plan | 001          | Fikcyjny turniej z etapami, rundami i kojarzeniami. Dwie strefy czasowe, zmiana terminu i oddzielny status powtórki.                                   |
| BW-006 | Plan | 005          | Kontrolowany import PGN z lokalnych próbek, stabilne ID, rewizje, walidacja legalności. Wadliwy wpis trafia do raportu.                                |
| BW-007 | Plan | 006          | Przeglądanie, filtrowanie i powtórka. Link do półruchu, ruch czarnych na starcie, eksport, obrót, zaznaczenia i własna linia bez naruszenia oryginału. |
| BW-008 | Plan | 001, 007     | H2H z rzeczywistych zapisów przez istniejącą domenę. Zakres, tempo, odwrócenie perspektywy i wejście do poprzedniego spotkania.                        |
| BW-009 | Plan | 005, 007, D1 | Centrum turnieju z tabelą, wynikami, zapisem i dozwolonym odsyłaczem do transmisji. Sprawdź dzień przerwy i niedostępne źródło.                        |

## Etap 3 · pierwsze kompletne doświadczenie kibica

| ID     | Stan        | Zależność    | Efekt do pokazania                                                                                                                                               |
| ------ | ----------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BW-010 | Plan        | 007          | Minimalny własny warsztat redakcyjny lokalnie. Od szkicu przez podgląd do artykułu PL/EN z diagramem na poprawnym ruchu. Bez otwierania dostępu z sieci.         |
| BW-011 | Plan        | 001, 007     | Obserwacje i zakładki gościa, informacja o zasięgu zapisu, ponowne otwarcie i obsługa niedostępnej pamięci przeglądarki.                                         |
| BW-012 | Eksperyment | 003, 006, D2 | Power Ranking i profil cech. Wersja modelu, porównanie z bazą, liczebność próby oraz wyjaśnienie. W razie braku dowodów sekcja pozostaje eksperymentalna.        |
| BW-013 | Plan        | 003, 008–011 | Dashboard z kontekstem rundy, materiałami, rankingiem i obserwacjami. Sekcję Power zasil po spełnieniu BW-012. Przeprowadź [próbę jednej minuty](02-produkt.md). |

**Odbiór MVP.** Z telefonu przejdź od wydarzenia dnia do profilu, poprzedniej partii i omówienia w artykule. Wróć bez utraty kontekstu. Sprawdź też dzień bez danych. Użycie pełnego zestawu publicznego wymaga osobnego zamknięcia BW-004 i decyzji źródłowych.

## Etap 4 · kolejne funkcje według potrzeb

| ID     | Stan        | Zależność     | Przed oznaczeniem jako gotowe                                                                                                      |
| ------ | ----------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| BW-014 | Plan        | 007, D3       | Analiza na żądanie, pasek, warianty i xP z jednoznaczną perspektywą. Spóźniona odpowiedź nie zmienia aktualnej pozycji.            |
| BW-015 | Plan        | 010–011, D4   | Sesja i konto. Dwa konta, dwa urządzenia, zgoda na scalenie, wylogowanie i brak wycieku.                                           |
| BW-016 | Plan        | 010, 015      | Contributors, CMS, harmonogram, uprawnienia i administracja. Test odrzuconej publikacji oraz odtworzenia wersji.                   |
| BW-017 | Plan        | 013, D5       | Symulowane kampanie, oznaczenia, kontrola widoczności i Ad Lab. Stabilny układ oraz jawne rozróżnienie miernika od prognozy.       |
| BW-018 | Plan        | 007, 008, D5  | Studio od jednej sceny do wariantów planów. Oddzielny widok OBS i izolacja dwóch nadawców.                                         |
| BW-019 | Plan        | 009, 014, D1  | Symulowany feed, korekta ruchu, powrót po rozłączeniu i limit analizy. Przejście na rzeczywisty feed po weryfikacji warunków.      |
| BW-020 | Plan        | 015, 019, D4  | Newsletter i alerty za zgodą, wyciszenie, deduplikacja oraz ponowienie po awarii. Pierwsze próby z lokalnym odbiornikiem testowym. |
| BW-021 | Eksperyment | 012, 014, 019 | Kalibrowana prognoza ludzka, wcześniejsze pozycje i symulator turnieju zgodny z regulaminem.                                       |

Wspólny staging, płatności, partnerzy reklamowi, kolejne języki i aplikacja mobilna wymagają osobnych decyzji. Uzgodnienie zakresu jednego z powyższych punktów nie uruchamia automatycznie pozostałych.

## Jak aktualizować

Dla rozpoczętego zadania dopisz do [przekazania](00-przekazanie.md) zakres, gałąź, stan i blokady. Dla większego zadania utwórz kartę według [szablonu](../docs/templates/feature.md). Po odbiorze zmień stan w tabeli, dodaj odsyłacz do testu lub dokumentu i wskaż następną niezależną czynność.
