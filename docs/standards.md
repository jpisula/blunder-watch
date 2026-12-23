# Standardy programowania i przeglądu

Zasady obowiązują ludzi oraz agentów. Sprawdzaj właściwości, których formatowanie i typy nie potrafią ocenić. Szczegóły granic są w [architekturze](architecture.md), a wymagania dla testów w [poradniku](testing.md).

## Projektowanie zmiany

- Jedna zmiana powinna dostarczać jedno obserwowalne zachowanie albo zabezpieczać jeden konkretny rodzaj błędu. Oddziel masowe porządki i aktualizacje narzędzi od zmian reguł.
- Najpierw ustal słownictwo i właściciela reguły. Odróżniaj ID gracza, FIDE ID i ID konta. Nazywaj perspektywę, jednostki oraz moment obserwacji, np. `whiteClockMs`. Brak danych, zero, stan nieustalony i awaria mają odmienne znaczenie.
- API pakietu ma być możliwie małe. Przed wyodrębnieniem warstwy wskaż dwóch konsumentów albo konkretną granicę wejścia/wyjścia. Unikaj ogólnych `utils`, niejawnego stanu i abstrakcji bez bieżącego zastosowania.
- Zmiana publicznego formatu wymaga sprawdzenia wszystkich konsumentów, kompatybilności zapisanych danych oraz scenariusza przejścia. Zapisz ważne decyzje w `docs/decisions` na podstawie [szablonu](templates/adr.md).

## TypeScript

- Obowiązuje [wspólna konfiguracja](../tsconfig.base.json) z `strict`, `noUncheckedIndexedAccess` i `exactOptionalPropertyTypes`. Szanuj możliwość braku elementu. Używaj `unknown` na niesprawdzonej granicy. Dopiero po walidacji operuj na typie domenowym.
- Zakazane są jawne `any`, podwójne rzutowanie omijające typy, operator zapewnienia o niepustości, `@ts-ignore` i wyciszanie reguł dla wygody. Używaj `satisfies` do sprawdzania stałych i `as const` do zachowania literałów. Nie traktuj `as` jak walidatora.
- Eksportowane funkcje opisują działanie. Dla istotnego kontraktu określ wejście i stabilny typ wyjściowy. Rozdziel importy typów. Preferuj unie rozłączne i wyczerpujące obsłużenie wariantów. Stan błędny powinien być trudny do przedstawienia.
- Funkcje domenowe są deterministyczne i nie modyfikują wejścia. Przekazuj czas oraz źródła danych jawnie. Waliduj daty i zakresy. Do prezentacji używaj locale i jawnej strefy. Terminy zdarzeń zapisuj jako chwile w UTC, okres rankingowy jako datę.
- Każda obietnica ma obsługę wyniku i błędu. Zewnętrzne żądania wymagają limitu czasu oraz rozróżnienia błędu trwałego i przejściowego. Ponawiaj wyłącznie operacje bezpieczne do powtórzenia, z limitem i bez powielania skutków.
- Nazwy po angielsku. Pliki modułów w `kebab-case`, typy i komponenty w `PascalCase`, funkcje i wartości w `camelCase`. Zachowaj konwencje plików zastrzeżone przez framework. Komentarz wyjaśnia powód decyzji lub ograniczenie.

## Dane i bezpieczeństwo

- Sprawdź ciało, parametry ścieżki, filtry, sortowanie, limity i wielkość wejścia na granicy. Nie ufaj danym z klienta, CSV, PGN ani odpowiedziom dostawcy. Nie przesyłaj dowolnych kolumn i wyrażeń do SQL. Używaj parametrów oraz list dozwolonych wartości.
- Niepowodzenie domenowe, odrzucenie wejścia i awaria infrastruktury mają różne znaczenie. Do klienta zwracaj bezpieczny kod, a szczegóły diagnostyczne ogranicz do niezbędnych danych. Nigdy nie loguj tokenów, ciasteczek, connection stringów, prywatnego PGN ani całej treści zadania.
- Gdy pojawią się konta, autoryzację egzekwuj na serwerze dla konkretnego zasobu i działania, domyślnie odmawiając dostępu. Przy zapisie przez sesję uwzględnij ochronę przed fałszowaniem żądań. Nie mieszaj danych użytkowników w pamięci podręcznej. Dodaj próbę dostępu drugiego konta.
- Spójność krytyczna wymaga jednocześnie ograniczeń bazy i poprawnej transakcji. Sprawdzaj skutki wycofania i powtórzenia. Zapisuj migracje razem z metadanymi. Nie przepisuj udostępnionego SQL. Przy zmianie danych zaplanuj odtworzenie i sprawdź przejście na kopii lokalnej.
- Stosuj małe, sztuczne próbki. Import zewnętrzny wymaga pochodzenia, uzgodnionego sposobu użycia, czasu pobrania i obsługi korekty. Nie kopiuj pełnych archiwów do repozytorium.

## Interfejs

- Semantyczny HTML, nawigacja klawiaturą, widoczny fokus, odpowiedni kontrast i czytelność przy powiększeniu. Zapewnij tekstowy odpowiednik koloru, ikon i wykresów. Wspieraj `prefers-reduced-motion`. Podstawowe czynności na szachownicy w przyszłości muszą mieć alternatywę dla przeciągania.
- Dodawaj wersje PL i EN jednocześnie. Nie wstawiaj tekstów demonstracyjnych w miejsce nieznanych danych. Pokaż stany braku danych, ładowania i awarii tam, gdzie rzeczywiście występują. Zachowaj kontekst przy zmianie języka.
- Minimalizuj JavaScript klienta i przesyłane pola. Ogranicz liczbę wyników przy odczycie. Dla kosztownych list lub operacji mierz liczbę zapytań i czas przed zmianą oraz po niej. Wykresy i przyszły silnik ładuj dopiero w miejscu użycia.

## Kontrola zmian

| Czynność             | Kryterium akceptacji                                                                                                                                                                    |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Format i lint        | `pnpm format:check` i `pnpm lint` kończą się bez błędów i ostrzeżeń. Formatuj zmienione pliki przez `pnpm exec prettier --write <plik>`.                                                |
| Typy i publiczne API | `pnpm typecheck` obejmuje pakiety, generowane typy tras i testy E2E. Zmiana publicznego eksportu ma sprawdzonego konsumenta.                                                            |
| Zachowanie           | Zidentyfikuj konkretne błędy wykrywane przez test. Wynik oczekiwany wyznacz niezależnie. Dla regresji pokaż porażkę przed poprawką.                                                     |
| Pełny przebieg       | `pnpm verify` przechodzi lokalnie. Po zmianie bazy dodatkowo `pnpm test:postgres`. Po zmianie widoku również kontrola ręczna.                                                           |
| Zależności i CI      | Przypnij wersję bezpośrednią, zaktualizuj blokadę przez pnpm i sprawdź czystą instalację. Oceń koszt, licencję i potrzebne skrypty instalacyjne. Akcje GitHub przypinaj do pełnego SHA. |
| Przegląd             | Przejrzyj listę plików, także nowych. Usuń własne artefakty diagnostyczne. Dokumentacja, polecenia, kontrakty i przykłady muszą odpowiadać wynikowi.                                    |

Jeżeli którejś kontroli nie da się wykonać, opisz powód i pozostałe ryzyko w [opisie zmiany](../.github/pull_request_template.md). Kontrole automatyczne nie rozstrzygają jakości za recenzenta.
