---
name: bw-test-proof
description: Design or review BlunderWatch regression tests and prove that assertions detect the claimed defects. Use for Vitest, worker CLI, PostgreSQL, Playwright, a flaky test or a test-quality review.
---

# Czy test wykrywa konkretną usterkę?

Punktem odniesienia jest [standard testów](../../../docs/testing.md). Przy przeglądzie zacznij od zachowania obiecanego przez nazwę testu. Nie przypisuj mu właściwości, których nie obserwuje.

- Podaj defekt, który powinien sprawić, że test zawiedzie. Jeśli potrafisz usunąć sprawdzaną funkcję, a test pozostaje zielony, najpierw popraw obserwację lub dane.
- Wyznacz wynik niezależnie od implementacji. Dla H2H sprawdź oba kolory, perspektywę i `*` na asymetrycznej próbce. Dla bazy sprawdź odczyt po błędzie, a dla CLI kod zakończenia i oba strumienie.
- Wybierz przypadki rozróżniające sąsiednie zachowania. Dla czasu użyj wartości przed granicą, na niej i po niej. Dla uprawnień porównaj ten sam zasób pod dwiema tożsamościami.
- Przy naprawie pokaż błąd przed poprawką. Gdy poprawka już istnieje, do próby mutacyjnej użyj oddzielnej, odtwarzalnej kopii bez cudzych zmian. Zmień tylko jedną regułę. Oczekuj porażki właściwej asercji. Awaria importu niczego nie dowodzi. Nie modyfikuj w tym celu aktywnej kopii użytkownika.
- W przypadku niestabilności zapisz ziarno, uruchom test w izolacji i grupie. Usuń współdzielony stan lub wyścig. Nie maskuj go ponawianiem.

Zwróć powiązanie „obietnica → możliwy błąd → obserwacja → wynik”. Nazwij test, przyczynę czerwonego wyniku, zielone sprawdzenie i brakujące środowiska. W zadaniu tylko do odczytu raportuj luki bez edytowania plików.
