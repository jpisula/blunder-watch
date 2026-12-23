# Testy przeglądarkowe i kontrakty HTTP

Czytaj razem z [AGENTS.md](../AGENTS.md) i [poradnikiem testów](../docs/testing.md).

- `pnpm test:e2e` buduje aplikację i uruchamia dwa lokalne serwery z tego samego wyniku budowania. Port 3417 to local, 3418 to staging. Oba muszą być wolne. Nie kieruj testów do serwera dewelopera ani na publiczną domenę. Nie zabijaj obcych procesów.
- Scenariusze `home.spec.ts` i `not-found.spec.ts` są objęte projektami desktop i mobile. Pozostałe pliki domyślnie uruchamia desktop. Dodając drugą ścieżkę UI, rozszerz `testMatch` projektu mobile. Kody i nagłówki HTTP sprawdzaj raz przez `request`, nie dla każdego rozmiaru okna.
- Nowy kontekst na każdy test. Ustal stan wyjściowy, wykonaj akcję jak użytkownik i sprawdź konkretny efekt. Sprawdzaj przekierowanie z wyłączonym podążaniem. Utrzymanie po odświeżeniu wymaga obserwacji przed i po przeładowaniu. Dla klawiatury sprawdzaj też cel fokusu.
- Wybieraj kontrolki przez rolę i nazwę. Przy pomiarze układu poczekaj na fonty. Nie dodawaj opóźnień ani automatycznych ponowień. Skan axe uzupełnij ręczną kontrolą klawiatury, czytelności, kontrastu i zmiany rozmiaru.
- Awarię analizuj w `test-results`. Otwórz ślad przez `pnpm exec playwright show-trace <ścieżka-do-trace.zip>`. Nie dołączaj do repozytorium nagrań, śladów ani cookies. Po naprawie uruchom ponownie dany przypadek i cały zestaw.

Po zbudowaniu aplikacji możesz odtworzyć sam scenariusz motywu poleceniem `pnpm exec playwright test --config tests/playwright.config.ts --project mobile -g "theme changes"`.
