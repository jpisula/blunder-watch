---
name: bw-web-ui
description: Build or revise BlunderWatch Next.js UI in Polish and English, including responsive pages, accessibility, theme behavior and end-to-end checks. Use for visible portal changes.
---

# Strona lub komponent

Przeczytaj [reguły aplikacji](../../../apps/web/AGENTS.md). Otwórz istniejący ekran i zidentyfikuj działające zachowania, które muszą zostać zachowane. Logo i fonty są w `apps/web/public`.

1. Zacznij od adresu, języka, semantyki nagłówków i danych dostępnych na serwerze. Wydziel część kliencką tylko dla interakcji. Dobierz stany braku wyników, oczekiwania, błędu i ponowienia do rzeczywistego źródła.
2. Dodaj teksty PL i EN razem. Zachowaj identyfikatory, wynik PGN i pozycję przy zmianie języka, jeśli funkcja je posiada. Przy zmianie strony zaktualizuj jej metadane.
3. Użyj tokenów z `globals.css`. Nadaj elementom interaktywnym dostępną nazwę i obsługę klawiaturą. Na małym ekranie zadbaj o kolejność informacji. Nie ukrywaj całego przepełnienia strony przez CSS.
4. Sprawdź działanie przy 360 i 1440 px, w obu motywach i obu językach. Użyj dłuższych nazwisk, pustej kolekcji lub braku rankingu, gdy dotyczą ekranu. Sprawdź klawiaturę, fokus po akcji, odświeżenie i konsolę.
5. Zmień test w `tests/e2e` tak, by potwierdzał efekt dla użytkownika. Uruchom `pnpm test:e2e`. Wynik axe obejmuje jedynie automatycznie wykrywalne reguły.

Nie dodawaj fikcyjnych liczników, sztucznych linków ani elementów bez działania do minimalnego szablonu.
