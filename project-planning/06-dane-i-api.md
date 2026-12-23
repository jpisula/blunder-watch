# Dane, import i API

[Spis treści](README.md) · [Reguły DB](../packages/db/AGENTS.md) · [Architektura proponowana](05-architektura-proponowana.md)

## Kontrakt dzisiejszy

| Tabela             | Tożsamość i ograniczenia                                                                             | Zachowanie aplikacji                                                                 |
| ------------------ | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `players`          | UUID, dodatni unikalny `fide_id` i niepusta nazwa                                                    | Ten sam numer FIDE zachowuje UUID. Import nie zmienia automatycznie zapisanej nazwy. |
| `rating_snapshots` | Klucz `player_id + time_control + period`, data skończona i pierwszy dzień miesiąca, dodatni ranking | `classical`, `rapid`, `blitz` są rozdzielone. Brak notowania to brak wiersza.        |

[Repozytorium](../packages/db/src/ratings.ts) zapisuje zawodnika i notowanie w transakcji. Identyczny wpis zwraca `unchanged`, nowy `inserted`, sprzeczna wartość powoduje `RatingConflictError`. Przy wycofaniu sprawdź oba rekordy. Okres miesięczny jest datą kalendarzową, nie przesuwaj go przy konwersji do czasu lokalnego.

## Model proponowany

Każdy wiersz tabeli opisuje przyszły etap. Nazwy są robocze. Zaczynaj od migracji potrzebnej do danego zadania, bez zakładania pustych tabel na zapas.

| Grupa             | Proponowane obiekty i relacje                                                                    | Niezmiennik                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| Źródła            | `sources → import_runs → source_records`, wydanie i odcisk treści                                | Ponowienie tego samego wydania nie duplikuje efektów. Rekord źródłowy ma powiązanie z importem.        |
| Gracze            | `players → player_external_ids`, warianty nazw, biografie per język, źródła zdjęć                | Nazwisko nie jest kluczem. Profil z niepewną identyfikacją czeka na weryfikację.                       |
| Rankingi          | Wydanie listy, zakres, miejsce, historia korekt, notowania                                       | FIDE, ranking turniejowy, symulacja live i Power to cztery różne pojęcia.                              |
| Rozgrywki         | `events → stages → rounds → pairings`, źródło transmisji i regulamin                             | Jedno kojarzenie może obejmować kilka gier. Osobno start planowany, rzeczywisty i stan rundy.          |
| Partie            | `games → game_revisions → moves` z początkowym FEN, SAN, UCI, `ply` i wynikiem                   | Trwałe ID gry pozostaje przy korekcie. Zachowaj pierwotny zapis, kolory oraz ranking z dnia zdarzenia. |
| Analiza           | `evaluations` dla wersji pozycji i konfiguracji, `model_runs` z czasem odcięcia, `power_entries` | Wynik jest odtwarzalny z określonej próbki i wersji algorytmu.                                         |
| Konto             | `users`, obserwacje, zapisy, własne warianty, preferencje, zgody i subskrypcje                   | Konto użytkownika oraz zawodnik w katalogu mają odrębne identyfikatory.                                |
| Redakcja          | Zgłoszenie, autor, artykuł, tłumaczenia, rewizje, recenzje, odwołania do pozycji                 | Publikacja wskazuje konkretną wersję treści. Korekta źródła ma ślad.                                   |
| Studio i sprzedaż | Sesje, sceny, dostęp do wyjścia, kampanie, miejsca reklamowe                                     | Odczyt sceny nie uprawnia do edycji. Odsłona strony nie jest wyświetleniem reklamy.                    |

## Zasady przyjmowania danych

1. **Rejestr źródła.** Zapisz dostawcę, oryginalny URL, wersję lub miesiąc, datę pobrania, czas obowiązywania, wymagane oznaczenie, warunki użycia i zakres przekształcenia. Punkty wyjścia z demo to [listy FIDE](https://ratings.fide.com/download_lists.phtml) oraz [archiwum Lichess Broadcasts](https://database.lichess.org/#broadcasts). Zweryfikuj oddzielnie warunki dla redystrybucji, feedu live, zdjęć, silnika i bibliotek przed wdrożeniem. Te linki nie oznaczają skonfigurowanej integracji.
2. **Próbka.** Parser dostaje mały lokalny plik. Testuj brak ID, dwa różne ID z tą samą nazwą, brak rankingu, zdublowany wpis i błędne kodowanie. Dla partii dodaj nieznanego gracza spoza TOP 1000. Zachowaj surową nazwę, nie przydzielaj fikcyjnego FIDE ID. Przy obecnym wymogu `players.fide_id` niepowiązana strona gry może czekać w rekordzie źródłowym.
3. **Walidacja.** Sprawdź strukturę, wartości, legalność ruchów i zgodność wyniku z nagłówkiem. Raportuj przynajmniej liczbę odczytanych, nowych, identycznych, sprzecznych i odrzuconych rekordów. Przypisz każdy rekord do jednej kategorii wyniku. Sprawdź równanie `odczytane = nowe + identyczne + sprzeczne + odrzucone`.
4. **Publikacja.** Najpierw cała partia danych przechodzi kontrolę w wydzielonej wersji. Przełącz aktywne wydanie atomowo. W razie błędu pozostaw poprzednią wersję. Duży plik można przetwarzać porcjami bez odsłaniania częściowego rankingu.
5. **Korekta.** Zapisz różnicę, przyczynę, źródło i poprzednią wartość. Odśwież zależne H2H, zestawienia i analizy. Przypięty w artykule diagram wymaga sprawdzenia, jeśli zmieniła się linia do wskazanego półruchu.

## URL i odczyty

Dziś istnieje wyłącznie HTTP `GET /api/v1/health` oraz trasy WWW z [opisu stanu](04-architektura-obecna.md). Poniższe kontrakty są propozycją. Przykładowy prefiks `/pl` można zamienić na `/en`.

| Potrzeba | Kandydat na adres WWW                         | Przyszły odczyt po pojawieniu się klienta API               |
| -------- | --------------------------------------------- | ----------------------------------------------------------- |
| Profil   | `/pl/players/2000000001?tempo=rapid`          | `GET /api/v1/players/{fideId}?tempo=rapid`                  |
| Lista    | `/pl/rankings?period=2026-02&tempo=classical` | `GET /api/v1/ratings` z okresem, tempem i kursorem          |
| Turniej  | `/pl/events/{slug}?round=3`                   | `GET /api/v1/events/{id}/rounds/{roundId}`                  |
| Partia   | `/pl/games/{id}?ply=24`                       | `GET /api/v1/games/{id}`, osobno ruchy i rewizja            |
| H2H      | `/pl/compare?left={id}&right={id}`            | `GET /api/v1/head-to-head` z zakresem, tempem i perspektywą |
| Artykuł  | `/pl/news/{slug}`                             | Odczyt opublikowanej wersji po języku i stabilnym ID        |

**Format.** Parametry są walidowane. W odpowiedzi listy zachowaj źródło, datę odniesienia i kolejność z jednoznacznym rozstrzygnięciem równych wartości. Nie wyliczaj oficjalnego miejsca z sortowania na stronie. Kursor powiąż z filtrami i wydaniem. Ustal limit maksymalny przed udostępnieniem endpointu.

**Błędy.** Dla przyszłego API przyjmij 400 dla złego formatu, 404 dla nieznanego zasobu, 409 dla konfliktu wersji i 503 dla chwilowo niedostępnego źródła. Pomyślny odczyt pustej historii zwraca 200 i pustą listę. Nie przekazuj komunikatu SQL do klienta. Rozróżnij sesję wymaganą od odmowy uprawnień. Te statusy API nie przesądzają sposobu renderowania strony przez Next.js.
