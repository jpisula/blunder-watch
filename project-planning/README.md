# BlunderWatch · zacznij tutaj

**Cel kibica** — „W minutę wiem, co dziś warto oglądać, kto jest w formie i dlaczego ten pojedynek ma znaczenie”.

[Otwórz publiczne mocki](https://blunderwatch.netlify.app/) · [Wersja PL](https://blunderwatch.netlify.app/?lang=pl#dashboard) · [Wersja EN](https://blunderwatch.netlify.app/?lang=en#dashboard)

Rozwijamy `blunder-watch`, prywatny projekt hobbystyczny. Po uruchomieniu zobaczysz prostą stronę „Serwis w budowie”. To prawidłowy stan na etapie startowym. Rozbudowany portal pod linkiem jest odrębnym prototypem. Wszystkie potrzebne źródła **nowej aplikacji** są w repozytorium. Do pracy wystarczy to drzewo plików, bez historii rozmów i bez sąsiedniego katalogu z demówką.

## Pierwsze 15 minut

1. **Nowy komputer** — przenieś całe źródła wraz z ukrytymi katalogami. Przejdź przez [uruchomienie na Macu lub Windowsie](01-uruchomienie.md).
2. **Nowy agent** — przeczytaj [AGENTS.md](../AGENTS.md), potem [stan prac i polecenie startowe](00-przekazanie.md). Otwórz katalog z głównym `package.json`, nie sam folder dokumentów.
3. **Praca nad funkcją** — znajdź ją na [mapie mocków](03-mocki-i-ux.md), sprawdź stan w kodzie i wybierz pojedyncze zadanie z [planu prac](09-plan-prac.md). Pierwsza rekomendacja to [BW-001 · profil zawodniczki](10-bw-001-profil.md).
4. **Przed oddaniem** — użyj [kryteriów jakości](11-jakosc.md). Zaktualizuj [stan prac](00-przekazanie.md) i właściwe pozycje planu.

## Przewodnik po decyzjach

| Pytanie                                                            | Gdzie znaleźć odpowiedź                                         |
| ------------------------------------------------------------------ | --------------------------------------------------------------- |
| Co budujemy i dla kogo?                                            | [02 · Produkt i zakres](02-produkt.md)                          |
| Które ekrany obejrzeć i jakie zachowania zachować?                 | [03 · Mocki i UX](03-mocki-i-ux.md)                             |
| Co mogę uruchomić dzisiaj?                                         | [04 · Obecna architektura](04-architektura-obecna.md)           |
| Gdzie wprowadzić następną zmianę?                                  | [05 · Proponowana architektura](05-architektura-proponowana.md) |
| Jak modelować gracza, partię i turniej?                            | [06 · Dane, import i API](06-dane-i-api.md)                     |
| Jak definiujemy H2H, Power Ranking, Stockfish i xP?                | [07 · Szachy i analityka](07-szachy-i-analityka.md)             |
| Jak mają działać konta, Studio, redakcja, administracja i reklamy? | [08 · Usługi portalu](08-uslugi-portalu.md)                     |
| Co właściciel już ustalił, a co wymaga decyzji?                    | [12 · Rejestr decyzji](12-decyzje.md)                           |

## Jak czytać statusy

**Działa** oznacza obecność w kodzie `blunder-watch`. **Demo** oznacza zachowanie prototypu. **Kierunek** opisuje oczekiwanie właściciela. **Propozycja** jest rozwiązaniem do oceny. **Otwarte** wymaga decyzji przed zależną pracą.

W razie rozbieżności stan faktyczny sprawdź w kodzie, migracjach i testach. Reguły pracy znajdziesz w [instrukcjach](../AGENTS.md) i [standardach](../docs/standards.md). Kierunek uzgadnia właściciel. Techniczne decyzje utrwalaj w [ADR](../docs/decisions/0001-local-first.md). Nie uznawaj ceny, prognozy ani mechanizmu logowania za zatwierdzone tylko dlatego, że można je kliknąć w prototypie.
