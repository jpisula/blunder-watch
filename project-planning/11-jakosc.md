# Jak rozwijać i odbierać zmianę

[Spis treści](README.md) · [Reguły obowiązkowe](../AGENTS.md) · [Standardy](../docs/standards.md) · [Jak projektować testy](../docs/testing.md)

## Jedna zmiana od początku do końca

1. **Ustal obietnicę.** Wybierz zadanie z [planu](09-plan-prac.md). Zapisz przykład wejścia, efekt dla użytkownika, sytuację błędną i zakres poza zadaniem. Dla istotnej decyzji przygotuj [ADR](../docs/templates/adr.md).
2. **Znajdź konsumentów.** Sprawdź najbliższe instrukcje i testy. Rozpoznaj stan roboczy poleceniami `git status --short --untracked-files=all`, `git diff` i `git diff --cached`. Po rozpakowaniu bez Git obejrzyj bezpośrednio pliki.
3. **Pokaż, że test odróżnia wyniki.** Dla błędu uruchom go przed naprawą. Upewnij się, że zawodzi oczekiwana asercja. Wybierz dane, na których odwrócenie perspektywy lub zgubienie filtra faktycznie zmienia wynik.
4. **Dokończ jeden przebieg.** Zwaliduj wejście, przeprowadź regułę, pokaż wynik i obsłuż brak danych. Przy zmianie kontraktu sprawdź odbiorcę, przy zapisie również skutek niepowodzenia.
5. **Powtórz test, a potem cały właściwy zestaw.** Zostaw czytelny opis [zmiany](../.github/pull_request_template.md), instrukcję odtworzenia oraz aktualną [notatkę dla następcy](00-przekazanie.md).

## Dobór kontroli

| Zmiana                                         | W trakcie pracy                                                                         | Przed oddaniem                                                                                         |
| ---------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Wyłącznie Markdown                             | `pnpm check:docs`, otwórz zmienione linki i sprawdź przykłady                           | `pnpm format:check`, `pnpm check:docs`, przegląd nowych plików                                         |
| TypeScript, zależności, konfiguracja lub testy | `pnpm lint`, `pnpm typecheck` i test zmienionego pakietu                                | `pnpm verify` i opcje niżej zależnie od ryzyka                                                         |
| H2H i wejście procesu                          | `pnpm --filter @blunderwatch/domain test` i `pnpm --filter @blunderwatch/worker test`   | Sprawdź wygraną czarnymi, duplikat, kod błędu i oba strumienie                                         |
| Schemat, import, zapytanie                     | `pnpm --filter @blunderwatch/db test`, przy schemacie `pnpm db:generate` i przegląd SQL | Dodatkowo `pnpm test:postgres`, migracja ze starej wersji z przykładowymi danymi i powtórzenie importu |
| UI i HTTP                                      | `pnpm test:e2e`, sprawdzenie PL/EN i klawiatury                                         | Przegląd ręczny obu motywów, szerokości 360 i 1440 px, powiększenia, konsoli oraz scenariuszy błędów   |

Na Windowsie można zastąpić `pnpm` przez `pnpm.cmd`. Przy zmianach technicznych w mechanizmie dokumentacji uruchom pełne `pnpm verify`. [Skrypt odsyłaczy](../scripts/check-docs.mjs) kontroluje lokalne ścieżki Markdown i wielkość liter. Nie potwierdzi, że dany ekran Netlify wyświetlił odpowiedni moduł. Sprawdź tytuł, treść lub kontrolkę po załadowaniu, sam status 200 dla adresu z hashem nie wystarcza.

## Jak odróżnić test wartościowy od pozornego

| Obietnica                               | Błąd, który mógłby przejść niezauważony               | Lepsza obserwacja                                                                                          |
| --------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| „Zawodniczka wygrała czarnymi”          | Pomylenie zwycięzcy daje tyle samo rozegranych partii | Sprawdź wszystkie cztery liczniki z obu perspektyw.                                                        |
| „Wybrano szybkie”                       | Etykieta zmienia się, lista pozostaje klasyczna       | Użyj różnych wartości w obu tempach. Sprawdź wartość, okres i ponowne otwarcie adresu.                     |
| „Import jest bezpieczny do powtórzenia” | Druga próba nie rzuca wyjątku, ale dubluje historię   | Odczytaj zapis po powtórzeniu. Przy konflikcie w środku odczytaj również pierwszą i ostatnią pozycję.      |
| „Wrócono do tej samej pozycji”          | Widget pokazuje numer 108 i inną partię               | Porównaj ID, rewizję, aktywną stronę i niezależnie ustalony FEN.                                           |
| „Autor nie ma dostępu”                  | Zniknął przycisk, operacja serwerowa działa           | Wykonaj próbę operacji na zasobie drugiego konta w środowisku testowym i sprawdź brak zmian u właściciela. |
| „Strona zwraca 404”                     | Ładna plansza z błędem ma HTTP 200                    | Sprawdź status bez śledzenia przekierowań, tytuł odpowiedzi i działanie powrotu w przeglądarce.            |

## Zasady utrzymania

- [Testy architektury](../tests/boundaries.test.mjs) używają poprawnych i błędnych importów. Przy rozbudowie reguł sprawdź też legalną ścieżkę. Błąd parsera nie jest dowodem blokady zabronionego importu.
- [Kontrakt historii](../packages/db/tests/ratings.contract.ts) działa na dwóch silnikach. PGlite przyspiesza pracę, ale dopiero przebieg PostgreSQL sprawdza sterownik i połączenie. Dla ryzyka współbieżności dodaj osobny test dwóch połączeń.
- [Konfiguracja Playwright](../tests/playwright.config.ts) uruchamia własne serwery. Nowy plik ze scenariuszami UI dodaj też do `testMatch` projektu mobilnego. Na macOS osobno obejrzyj kluczowe ścieżki w Safari. Obecne testy automatyczne korzystają z Chromium.
- Nie zostawiaj `.only`, `.skip`, pustych testów, arbitralnych opóźnień i atrap omijających badaną regułę. Przy próbie z celową usterką używaj wyłącznie izolowanej kopii. Sprawdź konkretną przyczynę wykrycia.
- W raporcie rozdziel „przeszło”, „nie przeszło” i „nie uruchomiono”. Uzupełnij zakres danych, system, wersje i istotne ograniczenia. Liczba testów może się zmieniać. Nie używaj jej jako stałego progu jakości.
