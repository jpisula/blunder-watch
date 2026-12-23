---
name: bw-chess-data
description: Implement or review chess-specific logic in BlunderWatch such as H2H, game results, PGN, FIDE rating history, analysis or xP. Use when correctness depends on chess semantics.
---

# Znaczenie danych szachowych

Sprawdź [kontrakty](../../../docs/architecture.md) i [reguły domeny](../../../packages/domain/AGENTS.md). Zastosuj tylko część dotyczącą zmiany.

- **Tożsamość.** Śledź stabilne ID, rozdziel ID gracza i ID zewnętrzne. Nie łącz osób wyłącznie na podstawie nazwiska. Dla historycznej partii zachowaj ranking i nazwę z dnia zdarzenia.
- **Partia.** Zweryfikuj parę, kolory oraz perspektywę. `*` nie dodaje pół punktu. Odróżnij korektę tej samej partii od kolejnego pojedynku. Przy obliczaniu H2H zmień zawodnika i sprawdź symetrię zwycięstw i porażek.
- **Pozycja.** Przy pracy nad PGN przetestuj początkowy FEN, ruch czarnych na starcie, numer półruchu, promocję, roszadę i bicie w przelocie stosownie do zakresu. Przy eksporcie sprawdź ponowne odtworzenie i końcowy FEN. Nie wyznaczaj wyniku turniejowego z oceny silnika.
- **Statystyka.** Podaj zakres danych, jednostkę, moment obserwacji i wersję modelu. Rozdziel tempo gry i okres notowania. Przy prognozie zachowaj perspektywę, sprawdź granice oraz wyklucz późniejsze informacje z danych wejściowych.
- **Źródło.** Zachowaj pochodzenie, datę, wersję, warunki użycia i zakres przekształcenia. Testuj na małym lokalnym przykładzie. Pobranie ze źródła i badanie poprawności logiki to oddzielne czynności.

W raporcie podaj ręcznie policzony przykład, przypadek, w którym intuicyjna reguła zawodzi, i wynik testów.
