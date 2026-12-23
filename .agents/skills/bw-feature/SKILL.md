---
name: bw-feature
description: Implement a small BlunderWatch feature or bug fix across package boundaries. Use for feature planning and implementation, especially when dividing behavior between web, worker, domain and database.
---

# Zmiana funkcjonalna

1. Przeczytaj główny [AGENTS.md](../../../AGENTS.md) i instrukcje katalogów objętych zmianą. Zidentyfikuj istniejący punkt wejścia, konsumentów i regułę, której nie wolno złamać. Sprawdź, co działa dzisiaj, według [mapy modułów](../../../docs/architecture.md).
2. Ustal jedno zachowanie do dostarczenia. Zapisz krótko odbiorcę, wejście, widoczny efekt, granicę błędu i zakres poza zadaniem. Dla małej poprawki wystarczy opis w raporcie. Przy wielu warstwach wykorzystaj [szablon funkcji](../../../docs/templates/feature.md).
3. Zdecyduj, gdzie reguła ma działać. Czyste obliczenie umieść w domenie. Wejście HTTP lub zadanie waliduj na krawędzi. Wybór danych i transakcje należą do pakietu db. Współdziel regułę przez eksport pakietu. Nie wywołuj wewnętrznego API przez HTTP z komponentu serwera.
4. Najpierw zabezpiecz zachowanie na najmniejszej sensownej granicy. Przy zmianie kontraktu dopisz test konsumenta lub rzeczywistej integracji. Poprawkę błędu zacznij od testu pokazującego przyczynę.
5. Ogranicz zmiany do jednego kompletnego przebiegu. Jeśli przykład jest fikcyjny, nie prezentuj go jako danych z turnieju. Przy nowej zależności sprawdź koszt dla przeglądarki, kompatybilność i plik blokady.
6. Uruchom odpowiednie [kontrole](../../../docs/testing.md). W raporcie pokaż drogę od wejścia do wyniku, zachowane zachowania, dowód działania i pozostałe ograniczenia.
