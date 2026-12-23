# 0001 · Lokalny start z dwoma punktami wejścia

**Status** przyjęta, 14 grudnia 2026.

**Kontekst.** Rozwój ma następować stopniowo. Dzisiaj ważne są samodzielna praca nad wyglądem, sprawdzalne reguły szachowe i możliwość testowania zapisu. Brakuje jeszcze wymagań dla zdalnego hostingu i procesów ciągłych.

**Decyzja.** Jeden prywatny workspace pnpm. Next.js obsługuje stronę i HTTP. Jednorazowe CLI demonstruje zadanie. Obliczenia mają własny pakiet TypeScript. Dostęp do PostgreSQL przebiega przez Drizzle. Serwis WWW w pierwszej wersji nie potrzebuje bazy. Testy korzystają z PGlite i osobnego przebiegu na PostgreSQL 17. Oba tryby strony działają lokalnie.

**Rozważone opcje.** Sam Next.js zmniejszyłby liczbę pakietów, ale utrudniłby niezależne sprawdzenie zadania. Oddzielne usługi, broker i pamięć podręczna wprowadziłyby przedwcześnie konfigurację sieci, obserwowalność i synchronizację danych. Wspólny pakiet UI poczeka na drugiego konsumenta.

**Koszt.** Utrzymujemy granice importów, kilka konfiguracji narzędzi i dwa przebiegi testów bazy. Pełny test sterownika wymaga wydzielonego serwera PostgreSQL. Za pośrednictwem PGlite nie badamy zachowania połączeń sieciowych.

**Powrót do decyzji.** Zbierz pomiary, gdy pojawią się zadania trwalsze od procesu, dwa niezależne wdrożenia lub równoległe importy o różnych wymaganiach. Najpierw udokumentuj konkretny problem i zachowanie w razie awarii.
