# Produkt i zakres

[Spis treści](README.md) · [Mapa ekranów](03-mocki-i-ux.md) · [Kolejność prac](09-plan-prac.md)

## Co obiecujemy kibicowi

Po wejściu w serwis kibic ma w ciągu minuty wybrać ciekawą partię, zrozumieć jej stawkę i znaleźć transmisję lub powtórkę. BlunderWatch ma łączyć terminarz sportowy, archiwum, redakcję i własną ocenę formy. Ważnym wyróżnikiem jest wyeksponowany **Power Ranking** z prostym wyjaśnieniem, skąd bierze się pozycja gracza.

Punkty odniesienia właściciela to HLTV i SofaScore dla śledzenia wydarzeń, 2700chess dla rankingów oraz wygoda oglądania szachów na Lichess i Chess.com. Budujemy własną markę i interfejs. Pierwsza wersja powstaje hobbystycznie, więc każdy etap powinien dać się pokazać i przetestować samodzielnie.

## Kto i po co wchodzi

| Osoba                    | Zadanie                                         | Oznaka sukcesu                                                                                 |
| ------------------------ | ----------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Kibic okazjonalny        | Otwiera stronę podczas turnieju                 | Widzi parę, datę, swoją strefę czasową, stawkę i jeden działający odsyłacz.                    |
| Kibic konkretnego gracza | Obserwuje zawodnika i wraca na następną rundę   | Trafia do terminarza i historii bez ponownego szukania nazwiska.                               |
| Osoba analizująca        | Chce wiedzieć, czy dany wariant już wystąpił    | Trafia do wcześniejszej partii na wskazanym półruchu, kopiuje PGN i może wrócić do porównania. |
| Czytelnik                | Czyta analizę po turnieju                       | Z tekstu przechodzi do opisanej pozycji i może samodzielnie sprawdzić wariant.                 |
| Komentator               | Potrzebuje czytelnej planszy i statystyk do OBS | Pokazuje wybraną scenę bez kontrolek, paneli prywatnych i przypadkowych reklam.                |
| Autor i redaktor         | Opracowują materiał z partii                    | Widzą źródło, wersję, status recenzji, podgląd i historię poprawek.                            |
| Administrator            | Nadzoruje publikacje i importy                  | Rozpoznaje opóźnione dane, może wycofać błędne wydanie i sprawdzić historię operacji.          |

## Trzy poziomy gotowości

1. **Działa dzisiaj** — szkielet WWW, 404, CLI H2H, model historii rankingów i narzędzia kontrolne. Pełny wykaz w [stanie implementacji](04-architektura-obecna.md).
2. **Proponowane pierwsze MVP dla kibica** — strona dnia z wyróżnionym meczem, turniej, profil, rankingi, porównanie, archiwalna partia i powiązany artykuł. Do tego obserwowanie lokalne. Zacznij od niewielkiego zestawu z jawnym pochodzeniem. Wyjście do transmisji organizatora lub Lichess wystarczy na pierwszy etap. Interfejs na przykładowych danych wyraźnie oznacz jako pokazowy.
3. **Dalszy kierunek** — konta i synchronizacja, własny warsztat redakcyjny, płatne plany, rozbudowane Studio, powiadomienia, transmisje wewnątrz portalu, aktualizacje xP po ruchach, aplikacja mobilna, kolejne języki i partnerstwa. Najpierw potwierdź użyteczność w przeglądarce.

## Jak sprawdzić pierwsze MVP

Przygotuj dzień z dwiema równoległymi rundami, jedną zakończoną partią i graczem bez aktualnego notowania. Na telefonie poproś osobę bez instrukcji, aby wybrała mecz do oglądania, podała jego znaczenie i znalazła poprzedni pojedynek. Zapisz czas do właściwej transmisji, pomyłki i brakujące informacje. Powtórz dla EN, dla czasu tuż po północy oraz dla dnia bez wydarzeń. Dzisiejszy szablon nie jest jeszcze gotowy do tego eksperymentu.

Przy późniejszej ocenie produktu odróżniaj kliknięcie w transmisję od rozpoczęcia własnej powtórki. Mierz też powroty w następnym dniu turniejowym, odsetek partii z kompletnym zapisem i czas od udostępnienia danych przez źródło do wyświetlenia. Pomiary w demie nie dowodzą zainteresowania realnych kibiców.
