# Stan prac i przekazanie następnej osobie

[Spis treści](README.md) · [Uruchomienie](01-uruchomienie.md) · [Demo](https://blunderwatch.netlify.app/)

## Punkt startowy po wdrożeniu lokalnej strony 404

| Obszar                       | Stan przy przekazaniu                                                                                                                                                                                                                   |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Repozytorium                 | `blunder-watch`, wersja pakietów 0.1.0. Oryginał na Windowsie w `C:\Dev\blunder-watch`. Źródła w chwili tworzenia pakietu były nieśledzone na `main`, bez commita i bez remote. Po przeniesieniu sprawdź stan ponownie.                 |
| Interfejs                    | Działa start PL/EN z oryginalnym logo, przełącznikiem języka, motywem i dostępem klawiaturą. Jest własne 404. Brakuje jeszcze dashboardu, podstron zawodników i wywołań DB z WWW.                                                       |
| Logika                       | Działa obliczenie bilansu dwóch graczy i jednorazowe CLI. Nie ma procesu pobierającego partie.                                                                                                                                          |
| Baza                         | Są dwie migracje, zapytania do historii notowań oraz powtarzalna próbka jednej fikcyjnej osoby. Baza na drugim komputerze będzie osobna.                                                                                                |
| Infrastruktura               | Lokalny dev, lokalny podgląd stagingu i plik CI. Brak wdrożenia nowej aplikacji. Netlify pokazuje wcześniejsze demo.                                                                                                                    |
| Weryfikacja przy przekazaniu | Na Windowsie przeszło `pnpm verify` z kontrolą odsyłaczy w dokumentacji. Przeszły 92 testy, w tym 21 E2E. Osobny przebieg na PostgreSQL 17 obejmował wcześniej 13 przypadków. Nie ponawiano go przy dokumentacji. Nie sprawdzano macOS. |
| Ostatnie zadanie             | Dokumentacja przenośna. Brak rozpoczętej implementacji profilu.                                                                                                                                                                         |
| Następny krok                | Proponowany [BW-001](10-bw-001-profil.md), dopiero po zleceniu prac. Bez podpinania usług i otwierania serwisu publicznie.                                                                                                              |

## Tekst do wklejenia w nowym czacie

> Pracujemy nad BlunderWatch. Otwórz katalog główny `blunder-watch`. Przeczytaj AGENTS.md, project-planning/README.md i project-planning/00-przekazanie.md oraz instrukcje katalogów objętych zadaniem. Sprawdź bieżący stan plików i testów. Publiczny prototyp pod https://blunderwatch.netlify.app/ pokazuje kierunek produktu. Porównuj funkcje z faktycznym kodem. Zachowaj PL i EN, oba motywy, lokalny zakres projektu i cudze zmiany. Pracuj po polsku, kod i nazwy testów pisz po angielsku. Najpierw przedstaw krótko stan, brakujące elementy i sposób sprawdzenia mojego zadania. Wykonaj tylko zlecony zakres. Po pracy zaktualizuj stan i podaj dowody oraz ograniczenia.

Jeżeli chcesz zacząć od profilu, dopisz do polecenia „Zaimplementuj BW-001 zgodnie z project-planning/10-bw-001-profil.md i sprawdź wszystkie kryteria odbioru”. Samo otwarcie repozytorium nie wybiera zadania.

## Jak odtworzyć kontekst bez rozmowy

- Wybierz [właściwy skill](../AGENTS.md). W narzędziu bez automatycznego wykrywania skilli odczytaj plik `SKILL.md` jak zwykły Markdown.
- Porównaj [mapę działających funkcji](04-architektura-obecna.md) ze stanem katalogów. Przejrzyj nowe pliki również wtedy, gdy `git diff` jest pusty. W świeżo rozpakowanym ZIP-ie nie ma historii Git.
- Sprawdź [decyzje](12-decyzje.md) oraz kryteria zadania. Rozwiąż rozbieżność w dokumentacji, zanim oprzesz na niej większą zmianę.
- Przy pracy nad UI obejrzyj właściwy ekran [demo](03-mocki-i-ux.md). Jeśli adres jest niedostępny, użyj opisanego tam przebiegu i zgłoś brak porównania wizualnego.

## Aktualizacja po sesji

Zastąp nieaktualne pozycje u góry. Dopisz krótki wpis poniżej, szczególnie gdy kolejna osoba ma dokończyć zmianę. Dłuższy opis techniczny umieść przy module lub w ADR. Unikaj zapisywania historii rozmowy, poświadczeń i prywatnych danych.

```md
### RRRR-MM-DD · BW-… · nazwa

- Stan i ostatnia wykonana czynność
- Gałąź lub commit, jeżeli istnieje, oraz pliki z pracą w toku
- Co działa i jak to zobaczyć
- Komendy, wyniki, środowisko i niewykonane kontrole
- Decyzja lub ryzyko oraz link do dokumentu
- Pierwszy następny krok i warunek ukończenia
```
