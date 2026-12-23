# Warstwa danych

`@blunderwatch/db` udostępnia schemat Drizzle i zapytania do PostgreSQL. Pakiet przyjmuje otwarte połączenie. Moduły pod `src/` podczas importu nie czytają środowiska ani nie otwierają sesji. Skrypty lokalne mieszkają w `scripts/`.

## Tożsamość i historia

- Rekord zawodnika ma wewnętrzny UUID. W tym przykładzie importujemy tylko graczy z dodatnim, unikalnym `fideId`. Nazwisko może się powtarzać i zmieniać. Import notowania nigdy sam nie zmienia biografii.
- `rating_snapshots` przechowuje jedną liczbę dla trójki (zawodnik, tempo, pierwszy dzień miesiąca). Data musi być skończona. PostgreSQL dopuszcza specjalne daty infinity oraz -infinity, dla których samo `extract(day from period) = 1` pozostawia lukę. Brak notowania oznacza brak wiersza. Zero jest błędem.
- `insertRating` zapisuje obie tabele atomowo. Identyczny wpis zwraca `unchanged`. Sprzeczna wartość powoduje `RatingConflictError` i zachowuje historię. Ewentualna korekta wymaga osobnego procesu z zapisem źródła i uzasadnienia.
- Waliduj dane zewnętrzne przed wejściem do repozytorium. Krytyczne niezmienniki mają też ograniczenia SQL. Używaj parametrów zapytań. Dla selekcji ostatnich ocen i stronicowania określ porządek oraz sposób rozstrzygania remisów.

## Zmiana schematu

1. Zmień `src/schema.ts`. W katalogu głównym uruchom `pnpm db:generate` i obejrzyj wygenerowany SQL. Dodaj do zmiany pełny zestaw plików `drizzle/`, łącznie z metadanymi. Po udostępnieniu migracji dodawaj kolejne, zamiast przepisywać poprzednie. Nie używaj `drizzle-kit push`.
2. Uzupełnij `tests/ratings.contract.ts` lub analogiczny test kontraktu. Uruchom `pnpm --filter @blunderwatch/db test`. Testy PGlite wykonują ten sam SQL w pamięci, bez Dockera. W teście naruszenia schematu sprawdź SQLSTATE, nazwę ograniczenia i efekt w bazie, gdy dotyczy transakcji.
3. Na maszynie z Dockerem uruchom z katalogu głównego `pnpm db:start`, `pnpm db:migrate`, `pnpm db:seed` i `pnpm test:postgres`. Ostatnie polecenie sprawdza kontrakt na odrębnej, losowo nazwanej bazie. Zakłada uprawnienie `CREATEDB`. Po teście usuwa tylko własną bazę. `pnpm db:stop` zatrzymuje usługę i pozostawia wolumen.
4. Przy zmianie istniejących danych sprawdź również migrację z poprzedniego stanu na lokalnych fikcyjnych danych. Przejście od pustej bazy potwierdza jedynie czystą instalację.

## Granice środowiska

Skrypty lokalne przyjmują `BW_ENV=local` lub `test`. Domyślna konfiguracja wskazuje wyłącznie dedykowany serwis z `infrastructure/compose.yaml` na `127.0.0.1:54329`. Nie podawaj zewnętrznych poświadczeń. Przy odmowie sprawdź zmienne powłoki. Nie usuwaj zabezpieczeń w celu uruchomienia skryptu na stagingu.
