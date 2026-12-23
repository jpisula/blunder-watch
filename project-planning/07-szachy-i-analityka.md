# Reguły szachowe i analityka

[Spis treści](README.md) · [Domena](../packages/domain/AGENTS.md) · [Skill do danych szachowych](../.agents/skills/bw-chess-data/SKILL.md) · [Form Lab w demo](https://blunderwatch.netlify.app/?lang=pl#lab)

**Działa** obliczenie H2H dla przekazanej listy partii. Pozostałe mechanizmy niżej to specyfikacja do dalszej pracy, częściowo pokazana w prototypie.

## 1. H2H z perspektywy zawodnika

- Zapytanie wyznacza parę, datę graniczną, tempo i zakres archiwum. Podaj liczbę zakończonych partii, stan pokrycia i filtr. Gdy mamy tylko fragment historii, nazywaj to „Bilans w naszym archiwum”.
- Każda partia występuje w jednej aktualnej wersji. Przekazanie duplikatu do domeny jest błędem. Zmiana perspektywy zamienia wygrane i porażki. Wynik `*` zwiększa wyłącznie `unfinished`. Nie oznacza remisu ani automatycznie aktywnej transmisji.
- Procent wygranych to `W / (W + D + L)`. Udział zdobytych punktów to `(W + D / 2) / (W + D + L)`. Dla zera ukończonych gier oba wskaźniki są niedostępne. Pokazuj liczebność próby obok procentu.
- W porównaniu przedmeczowym wyklucz bieżącą partię i późniejsze wyniki. W historii spotkań filtruj według daty rozegrania. Wynik na planszy oraz awans w turnieju mają osobne pola, np. przy remisie dającym czarnym zwycięstwo w armagedonie.

**Próba kontrolna.** A wygrywa białymi, następnie czarnymi, raz remisuje i ma jedną partię bez wyniku. Oczekuj 2–1–0 oraz 1 bez wyniku, 66,7% wygranych i 83,3% punktów. B ma 0–1–2. Zobacz [działające testy](../packages/domain/src/head-to-head.test.ts) oraz [pełny przykład](../docs/testing.md).

## 2. Notowania, Power Ranking i profil stylu

| Wartość           | Na jakie pytanie odpowiada                        | Wymagana informacja obok niej                                       |
| ----------------- | ------------------------------------------------- | ------------------------------------------------------------------- |
| Oficjalny ranking | Co opublikowano na liście?                        | Tempo, miesiąc, kategoria i źródło                                  |
| Zmiana rankingu   | Jak różnią się dwa notowania?                     | Obie daty i wartości. Brak miesiąca odniesienia to brak porównania. |
| Power Ranking     | Kto wypada szczególnie dobrze teraz?              | Zakres czasu, liczba partii, wersja metody i powód zmiany           |
| Profil stylu      | W jakich sytuacjach zawodnik osiąga dobre wyniki? | Definicje osi, próba, grupa odniesienia i opis tekstowy             |

**Propozycja pierwszego eksperymentu Power.** Rozdziel tempo. Przed każdą partią ustal dostępny wtedy ranking obu zawodników. Porównaj zdobyte punkty z bazowym oczekiwaniem uwzględniającym siłę rywala. Zbadaj ważenie nowszych wyników i ograniczanie skrajnych ocen przy małej próbie. Porównaj na chronologicznie późniejszych turniejach z prostą kolejnością Elo. Najpierw raport w trybie obliczeń offline. Publiczną metodę, wagi, minimalną próbę i zasady remisu uzgodnij po wynikach eksperymentu. Nie przenoś pseudolosowych ocen z demo.

**Radar gracza.** Kandydatami na osie są debiut, taktyka, gra pozycyjna, końcówki, zarządzanie czasem i stabilność. Każda wymaga sprawdzalnej definicji. Przy braku zegarów pokaż „Brak danych” dla czasu. Bez wyznaczenia faz gry nie formułuj oceny końcówek. Pokazuj opis, porównanie i liczby również poza wykresem. Biografia i wnioski redakcyjne mają autora i źródło.

## 3. Powtórka i analiza

1. Zachowaj źródłowy PGN i jego wersję. Początkowa pozycja wynika z nagłówków lub standardowego ustawienia. `ply=0` to początek, `ply=1` oznacza jeden wykonany ruch jednej strony. Czarny może zaczynać z niestandardowego FEN.
2. Przechowuj pozycję jako ID gry, rewizję, wariant i półruch. Zapis SAN służy czytelnikowi, UCI komunikacji z silnikiem. Biblioteka szachowa weryfikuje legalność. Własny wariant nie nadpisuje zapisu źródłowego.
3. Na komputerze zapis ruchów obok planszy. Na telefonie pod nią. Zapewnij przewijanie, obrót, klawiaturę, ruch przez przeciągnięcie oraz wybór pól, strzałki, wyróżnienia, wyczyszczenie oznaczeń i powrót do linii głównej. Zmiana orientacji nie zmienia perspektywy zapisu.
4. Eksportuj do schowka i pliku. Rozdziel oryginał oraz analizę z własnymi wariantami. Przetestuj odmowę dostępu do schowka. Sprawdź końcowy FEN względem niezależnej pozycji, a także ruchy specjalne, ostatni półruch i wartości spoza zakresu.
5. Silnik uruchamiaj na żądanie poza głównym wątkiem. Numeruj zapytania. Po zmianie ruchu anuluj poprzednie wyszukiwanie i pomijaj spóźnione odpowiedzi. Wynik ma wersję silnika, limit pracy, osiągniętą głębokość i legalny wariant. Po wyłączeniu silnika zachowaj działającą planszę.

## 4. Ocena pozycji, szanse wyniku i xP

Uzgodniona ambicja produktu to przeliczanie po każdym ruchu. Na początek rozdziel trzy wyniki.

- Pasek oceny z perspektywy białych przedstawia ocenę silnika w pionach albo mata. Odwrócenie planszy zmienia ułożenie wizualne. Ocena `+1,20` sama nie oznacza 120% ani konkretnej szansy wygranej.
- Rozkład W/D/L podaje prawdopodobieństwa wygranej białych, remisu i wygranej czarnych. Sprowadź wynik silnika do jednej perspektywy na granicy adaptera. Sprawdź kompletność, zakres i sumę przed obliczeniem. Dla wyniku w promilach zamień go na ułamki dokładnie raz.
- Robocza definicja oczekiwanych punktów białych to `xP = P(białe) + 0,5 × P(remis)`. Dla czarnych `1 − xP`. Zaokrąglaj dopiero w interfejsie. Wartość xP nie jest prawdopodobieństwem zwycięstwa.

Dla 300/500/200 promili z perspektywy białych otrzymujemy 30% szans wygranej białych, 50% remisu i 20% wygranej czarnych. Punkty to 0,55 i 0,45. Jeżeli identyczną trójkę zwróci silnik z perspektywy czarnych na ruchu, białe mają 0,45. To para obowiązkowych przykładów regresji.

**Prognoza dla ludzi** to osobny eksperyment. Porównaj model bazowy, ocenę pozycji, siłę graczy oraz dostępny czas na zegarach. Zachowaj wyłącznie informacje dostępne w danej chwili. Podziel chronologicznie całe turnieje, trzymaj wszystkie pozycje jednej partii w jednej części i kontroluj wpływ długich gier. Oceń kalibrację, Brier score dla trzech wyników i wynik względem bazy według tempa oraz fazy gry. Publikacja po zdefiniowaniu kryteriów jakości. Gdy nie ma wyniku analizy, pokazuj stan oczekiwania zamiast wymyślać 50%.

## 5. Symulator turnieju

Zacznij od ręcznie zadanego scenariusza ostatniej rundy. Wyświetl tabelę po zmianie wyniku i uzasadnienie rozstrzygnięcia zgodne z regulaminem. Dopiero potem dodaj prawdopodobieństwa. W przykładowym turnieju z trzema niezależnie wybieranymi wynikami dla każdej z trzech partii jest 27 kompletnych kombinacji. Rozróżnij wygranie tabeli, awans do dogrywki i zdobycie tytułu. Udostępniony link ma odtworzyć wybory dla tej samej wersji danych.
