# Domena szachowa

Obowiązuje [instrukcja główna](../../AGENTS.md). Moduły pod `src` są czystymi funkcjami TypeScript. Nie korzystają z frameworka, DB, sieci, czasu systemowego, środowiska ani stanu globalnego. Źródła zmienności przekaż jawnie. Dane wejściowe traktuj jako niezmienne. Eksportuj kontrakty przez `src/index.ts`.

## Bilans bezpośredni

- `summarizeHeadToHead` otrzymuje sprawdzone strukturalnie partie danej pary. Adapter spoza pakietu weryfikuje kształt i wynik względem `GAME_RESULTS`. Domena odpowiada za niezmienniki relacji.
- Identyfikatory są niepuste, bez odstępów na krańcach i wrażliwe na wielkość liter. Odróżniaj kody `INVALID_ID`, `SAME_PLAYER`, `DUPLICATE_GAME` oraz `UNEXPECTED_PAIR`. Nie pomijaj wadliwych rekordów po cichu.
- Licz z perspektywy `playerId`. `0-1` to wygrana czarnych. `*` zwiększa tylko `unfinished`. Nie dopisuj takiej partii do mianownika procentu wygranych. Nie zaokrąglaj liczb w domenie na potrzeby wyglądu strony.
- Przy zmianie porównaj przykład rozpisany w [standardzie testów](../../docs/testing.md), odwróconą perspektywę i przeciwny kolor. Zbadaj kolejność, duplikaty, pusty zbiór i niepoprawne dane. Każdy nowy kod błędu wymaga asercji kodu i zachowania klienta.

Uruchom `pnpm --filter @blunderwatch/domain test` i `pnpm --filter @blunderwatch/worker test`. Zmiana publicznego formatu obejmuje też wejście oraz wynik rzeczywistego procesu CLI.
