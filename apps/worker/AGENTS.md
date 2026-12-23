# Worker BlunderWatch

Obowiązuje też główny [AGENTS.md](../../AGENTS.md). W tym pakiecie uruchamiamy pojedyncze zadanie lokalne. Zakończenie procesu po przeliczeniu jest zamierzone.

- W `src/cli.ts` trzymaj granicę procesu, format wejścia i wyjścia oraz kody zakończenia. Domyślna próbka pochodzi z `src/demo.ts`. Opcja `--stdin` oczekuje jednego dokumentu JSON. Przy pustym wejściu zgłoś błąd.
- W `src/job.ts` waliduj strukturę danych przy użyciu Zod. Przekazuj poprawny zestaw do `@blunderwatch/domain`. Reguły H2H i lista wyników PGN mają jedno źródło w domenie.
- Do bilansu trafia dokładnie jedna wersja każdej partii danej pary. Adapter przyszłego źródła ma rozwiązać korekty przed obliczeniem. Zachowuj stabilne identyfikatory oraz wielkość liter. Wynik `*` oznacza brak rozstrzygnięcia.
- Kod 0 zwraca jedno podsumowanie JSON na stdout. Kod 2 oznacza błędne argumenty lub dane, kod 1 awarię wykonania. Diagnostyka trafia wyłącznie na stderr. Nie wypisuj treści zadania, tokenów ani pełnych błędów parsera.
- Testy adaptera obejmują rzeczywisty proces, strumienie i kod wyjścia. Przy zmianach wykonaj `pnpm --filter @blunderwatch/worker test` oraz `pnpm --filter @blunderwatch/domain test`. Przy rozszerzaniu tego zadania o trwałe zapisy dodaj test ponownego wykonania bez powtórzenia efektu.

Przykład lokalny z katalogu repozytorium (PowerShell)

```powershell
'{"playerId":"ada","opponentId":"bea","games":[{"id":"g1","whiteId":"bea","blackId":"ada","result":"0-1"}]}' | pnpm --filter @blunderwatch/worker --silent demo --stdin
```

Wynik dla Ady to jedno zwycięstwo czarnymi i zero pozostałych zdarzeń.
