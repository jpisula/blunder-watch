# Standard testów BlunderWatch

Test ma odpowiadać na pytanie recenzenta „Jaka konkretna pomyłka zepsuje ten test i po czym to poznam?”. Autor i agent odpowiadają za prawdziwość obietnicy w nazwie testu.

## Przed zmianą

1. Zapisz oczekiwane zachowanie, warunek brzegowy i skutek, który można zaobserwować z zewnątrz. Jeśli reguła jest niejasna, ustal ją przed utrwaleniem w asercji.
2. Wybierz najniższą warstwę, która potrafi wykryć tę usterkę. Dodaj wyższą tylko wtedy, gdy sprawdza nową granicę, np. przekazanie kolorów z importu do domeny.
3. Dla poprawki błędu odtwórz minimalny przypadek. Uruchom test przed poprawką, potwierdź konkretną różnicę w wyniku, potem popraw kod i powtórz test.

## Gdzie sprawdzać zachowanie

| Granica          | Co ma wykazać test                                                                                                                                                                  | Czego sam test nie potwierdza                                                     |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Domena w Vitest  | Wynik H2H z perspektywy wskazanej osoby, kolory, remis, partia bez wyniku, odrzucenie duplikatu.                                                                                    | Poprawnego odczytu danych wejściowych przez CLI.                                  |
| Worker CLI       | Prawdziwy proces otrzymuje dane. Sprawdź kod wyjścia, strukturę i wartości na standardowym wyjściu. Przy błędzie sprawdź komunikat na wyjściu diagnostycznym i brak wyniku sukcesu. | Wykonania zadania przez przyszłą kolejkę.                                         |
| Drizzle i PGlite | Uruchom rzeczywistą migrację na pustej bazie. Sprawdź odczyt, ograniczenia i stan po wycofaniu transakcji.                                                                          | Zgodności sterownika sieciowego i zachowania współbieżnych połączeń z PostgreSQL. |
| PostgreSQL       | Użyj wydzielonej bazy testowej. Sprawdź migracje i zapytania ze sterownikiem aplikacji. Przy ryzyku wyścigu użyj dwóch osobnych połączeń i kontroluj kolejność transakcji.          | Działania widoku w przeglądarce.                                                  |
| Playwright       | Przejdź prawdziwą ścieżkę użytkownika. Znajdź kontrolki po roli i nazwie. Sprawdź widoczny efekt, adres lub stan po odświeżeniu, jeśli ma przetrwać.                                | Pełnej dostępności ani wszystkich kombinacji reguł domeny.                        |

Każda reguła potrzebuje jednego głównego miejsca testowania. Dla H2H zestaw wyników i kolorów sprawdź w domenie. W CLI wystarczy reprezentatywna partia i przypadek błędu wejścia. W przeglądarce sprawdzaj dopiero dostępny widok porównania.

## Przykład niezależnego wyniku oczekiwanego

Kibic ogląda bilans A przeciwko B. Przygotuj cztery partie o różnych identyfikatorach. Wyznacz wynik ręcznie na podstawie poniższych faktów.

| Białe | Czarne | Wynik     | Znaczenie dla A      |
| ----- | ------ | --------- | -------------------- |
| A     | B      | `1-0`     | Wygrana białymi      |
| B     | A      | `0-1`     | Wygrana czarnymi     |
| A     | B      | `1/2-1/2` | Remis                |
| B     | A      | `*`       | Brak rozstrzygnięcia |

**Oczekiwanie dla A** to 2 zwycięstwa, 1 remis i 0 porażek w 3 zakończonych partiach. Czwarta partia trafia do osobnego licznika. Dla B oczekuj 0 zwycięstw, 1 remisu i 2 porażek. Asymetryczne dane ujawniają zamianę stron. Samo sprawdzenie liczby partii tego błędu nie wykryje.

W teście wpisz oczekiwane wartości wprost. Wyliczenie ich tym samym pomocnikiem, który przypisuje zwycięzcę w aplikacji, może powtórzyć błąd po obu stronach porównania.

```ts
import { summarizeHeadToHead } from '@blunderwatch/domain';
import { expect, it } from 'vitest';

it('counts one win per color for A and keeps a draw separate from a missing result', () => {
  const result = summarizeHeadToHead({
    playerId: 'ada',
    opponentId: 'bea',
    games: [
      { id: 'g1', whiteId: 'ada', blackId: 'bea', result: '1-0' },
      { id: 'g2', whiteId: 'bea', blackId: 'ada', result: '0-1' },
      { id: 'g3', whiteId: 'ada', blackId: 'bea', result: '1/2-1/2' },
      { id: 'g4', whiteId: 'bea', blackId: 'ada', result: '*' },
    ],
  });

  expect(result).toStrictEqual({ wins: 2, draws: 1, losses: 0, unfinished: 1 });
});
```

### Próba z celową usterką

Przy krytycznej regule lub wątpliwej asercji sprawdź jej czułość. W odizolowanej kopii zmień interpretację `0-1` tak, by wygrywały białe. Test dla A powinien wskazać 1 zwycięstwo zamiast 2 i 1 porażkę zamiast 0. Usterka pozostawia liczbę zakończonych partii bez zmian.

- Błąd składni, brak zależności albo awaria uruchamiania nie potwierdzają czułości testu.
- Gdy test nadal przechodzi, sprawdź dobór danych, wywołaną ścieżkę i zakres asercji.
- Usuń tylko własną zmianę próbną, powtórz test i przejrzyj różnice. W opisie zmian podaj zastosowaną usterkę i zaobserwowaną różnicę.

### Właściwości i granice

Dla H2H zmiana perspektywy zamienia wygrane z porażkami i zachowuje liczbę remisów. Przetasowanie poprawnych partii nie zmienia bilansu. Dodanie partii z wynikiem `*` zwiększa wyłącznie licznik `unfinished`. Sprawdź też pusty zbiór, pojedynczą partię oraz powtórzony identyfikator. Zachowaj przykład z ręcznie ustalonym wynikiem, bo funkcja zwracająca zawsze zera również spełniłaby część tych zależności.

Gdy wdrażasz kolejne funkcje, dobieraj przykłady do ryzyka.

- **Pozycje i PGN.** Półruch 0 oznacza pozycję początkową. Sprawdź półruchy 1 i 2 oraz ostatni i pierwszy poza zakresem. Dla zapisu kończącego się ruchem białych upewnij się, że odtworzono również ten ruch.
- **Ruchy specjalne.** Porównaj stan planszy i stronę na posunięciu z ręcznie zweryfikowaną pozycją po roszadzie, biciu w przelocie lub promocji na skoczka. Sam eksport i ponowny import może ukryć ten sam błąd kodowania.
- **Historia rankingów.** Ten sam gracz po zmianie nazwiska zachowuje historię. Odmienny miesiąc lub tempo tworzy niezależny wpis. Brak rankingu powinien pozostać odróżnialny od zera.
- **Zapis prywatny.** Użyj dwóch różnych kont. Po odmowie dostępu sprawdź stan właściciela. Ukrycie przycisku w przeglądarce nie weryfikuje ochrony zapisu w API.

## Reguły obowiązujące przy przeglądzie kodu

- **Precyzyjny zakres.** Podaj warunek i skutek, np. „odrzuca drugi wpis tej samej listy, zachowując poprzedni ranking”. Sprawdź oba skutki z nazwy.
- **Wiarygodna odmowa.** W negatywnym przypadku zmień jeden warunek względem poprawnego przykładu. Asercja powinna odróżnić oczekiwany błąd domenowy lub kod SQL od awarii infrastruktury. Samo `toThrow()` tego nie zapewnia.
- **Niezależne dane.** Każdy test tworzy własny stan. Zmiana kolejności lub równoległość nie mogą zmieniać wyniku. Nie używaj prawdziwych danych kont ani poświadczeń stagingu.
- **Kontrolowany czas.** Podaj konkretną chwilę i strefę. Dla terminu sprawdź tuż przed, dokładnie na granicy i tuż po. Przywracaj zegary i podmienione funkcje również po błędzie. Zapisz ziarno losowania, gdy generujesz przypadki.
- **Prawdziwe granice.** Podmieniaj zewnętrzne źródło danych, gdy testujesz parser. Podaj zapisany, mały przykład odpowiedzi. Pozostaw rzeczywistą walidację, parsowanie i logikę domeny. Test z atrapą bazy nie dowodzi trwałości danych.
- **Stabilne obserwacje.** Czekaj na określony stan przez asercje Playwright. Unikaj arbitralnego usypiania, selektorów opartych na klasach stylów i dużych migawek całego widoku. Gdy sprawdzasz zmianę, upewnij się, że wynik docelowy nie był widoczny przed akcją.
- **Wartość przypadku.** Każdy wiersz tabeli przypadków powinien wykrywać nazwany rodzaj usterki. Scal identyczne ścieżki i usuń powtarzające się asercje. Pokrycie pomaga znaleźć pominięte ścieżki. Jakość ocenia się po wykrywanych błędach.

## Uruchamianie i raport

| Polecenie z katalogu głównego | Kiedy użyć                                                                                  |
| ----------------------------- | ------------------------------------------------------------------------------------------- |
| `pnpm test`                   | Próby reguł ESLint w pamięci, logika, CLI i integracja z PGlite.                            |
| `pnpm test:postgres`          | Zmiany bazy lub migracji. Osobna weryfikacja na PostgreSQL obowiązuje dla nich w CI.        |
| `pnpm test:e2e`               | Zmiany zachowania interfejsu i ścieżek w przeglądarce. Zawiera etap budowania aplikacji.    |
| `pnpm check`                  | Format, lokalne linki dokumentacji, lint, typy i `pnpm test`.                               |
| `pnpm build`                  | Weryfikacja kompilacji, w tym zmian konfiguracji, zależności i aplikacji.                   |
| `pnpm verify`                 | Łączy `pnpm check` i `pnpm test:e2e`. Test z serwerem PostgreSQL pozostaje osobnym krokiem. |

Jeśli test czasem zawodzi, zachowaj komunikat, dane, wersje i kolejność uruchomienia. Odtwórz go samodzielnie i w zestawie. Sprawdź współdzielony stan, czas, sieć i brak oczekiwania na zakończenie operacji. Po naprawie powtórz oba przebiegi. Pojedynczy udany retry nie zamyka problemu. Nie wyciszaj testu przez `.skip`, osłabienie asercji ani zwiększanie limitu bez ustalenia przyczyny.

W raporcie wskaż sprawdzoną obietnicę, wykonane polecenia, wyniki i ograniczenia. Rozróżnij test zakończony błędem, niewykonany z powodu brakującej usługi i pominięty celowo. Jeśli PostgreSQL był niedostępny, podaj osobno wynik PGlite i brak weryfikacji z serwerem.
