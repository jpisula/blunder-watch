---
name: bw-db-change
description: Change a BlunderWatch Drizzle schema, PostgreSQL query, migration, import or seed. Use for persistence and integrity of player identities, rating history and idempotent writes.
---

# Zmiana warstwy danych

Przeczytaj [instrukcję bazy](../../../packages/db/AGENTS.md) i prześledź `packages/db/tests/ratings.contract.ts`. Ustal klucz biznesowy, właściciela rekordu, dozwolone wartości, sposób obsługi ponowień i korekt.

1. Zapisz przypadek oczekiwany, duplikat, konflikt i efekt wycofania transakcji. Ustal, czy SQL może zaakceptować `NULL`, nieskończoność lub konkurencyjny zapis mimo walidacji aplikacji.
2. Przy zmianie modelu edytuj schemat Drizzle, uruchom `pnpm db:generate` i obejrzyj różnicę SQL razem z metadanymi. Nie przepisuj istniejących migracji. Sprawdź ryzyko utraty danych i długotrwałych blokad.
3. Uruchom wspólny kontrakt na PGlite. Weryfikuj odczyt przez prawdziwe zapytania. Wymuś błąd drugiej części zapisu i sprawdź brak częściowego wyniku.
4. Uruchom `pnpm test:postgres` na wydzielonej usłudze lokalnej. Przy migracji danych odtwórz też poprzedni schemat w osobnej lokalnej instancji, przygotuj fikcyjne wiersze, zastosuj zmianę i porównaj wynik. Test czystej instalacji nie zastępuje testu aktualizacji.
5. Zapisz procedurę odzyskania. Nie używaj `push`, resetu ani kasowania wolumenu jako naprawy migracji. Nie przełączaj połączenia na zewnętrzną bazę, gdy lokalny serwer jest niedostępny.

Podaj wykonane migracje, sprawdzone przypadki, wynik na obu silnikach oraz kroki wymagane przed użyciem zmiany poza środowiskiem lokalnym.
