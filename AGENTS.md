# BlunderWatch · instrukcja pracy

Dotyczy całego repozytorium. Czytaj też instrukcje najbliższe każdemu katalogowi, który zmieniasz. Reguły szczegółowe uzupełniają te zasady. Obejmuje to osoby pracujące z katalogu głównego, automaty i agentów pomocniczych.

## Kontekst projektu na każdym komputerze

Rozpoczynając pracę bez historii rozmów, przeczytaj [mapę projektu](project-planning/README.md) i [stan przekazania](project-planning/00-przekazanie.md). Dobierz pozostałe rozdziały do zadania. Rozróżniaj działający kod, [publiczną demówkę](https://blunderwatch.netlify.app/) i propozycje. Lista przyszłych prac nie jest zleceniem ich wykonania. Po zmianie etapu, kontraktu lub stanu zadania uaktualnij przekazanie i odpowiednie pozycje [planu](project-planning/09-plan-prac.md).

## Początek zadania

1. Sprawdź bieżący katalog, `git status --short` oraz istniejące zmiany w potrzebnych plikach. Ten projekt ma w nazwie łącznik. Sąsiedni `blunderwatch` jest odrębnym prototypem. Nie kopiuj jego danych, zależności ani reguł bez jawnej potrzeby.
2. Przeczytaj [mapę architektury](docs/architecture.md), [standardy](docs/standards.md), [zasady testowania](docs/testing.md) i właściwe instrukcje z tabeli. Przy zmianie kontraktu znajdź także jego konsumentów.
3. Zapisz krótko cel, warunki akceptacji, ryzyko regresji i sposób udowodnienia wyniku. Dla małych prac wystarczy plan w rozmowie. Przy wielu warstwach wykorzystaj [szablon funkcji](docs/templates/feature.md).
4. Pracuj w najmniejszym kompletnym zakresie. Nie dodawaj pustych modułów ani zależności na przyszłość. Nie cofaj cudzej pracy. Unikaj formatowania niezwiązanych plików. Przy rozdzielaniu zadania podaj wykonawcom granice zmian i kontrakty, potem sprawdź wynik łącznie.

| Zmiana                            | Przeczytaj                                                            | Skill w repozytorium                                          |
| --------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------- |
| Funkcja lub poprawka              | [Architektura](docs/architecture.md)                                  | [bw-feature](.agents/skills/bw-feature/SKILL.md)              |
| Strona, interakcja, API           | [web](apps/web/AGENTS.md)                                             | [bw-web-ui](.agents/skills/bw-web-ui/SKILL.md) dla interfejsu |
| Reguły szachowe i zadania         | [domain](packages/domain/AGENTS.md) i [worker](apps/worker/AGENTS.md) | [bw-chess-data](.agents/skills/bw-chess-data/SKILL.md)        |
| Trwały zapis, SQL, migracje       | [db](packages/db/AGENTS.md)                                           | [bw-db-change](.agents/skills/bw-db-change/SKILL.md)          |
| Projekt testu, regresja, przegląd | [tests](tests/AGENTS.md)                                              | [bw-test-proof](.agents/skills/bw-test-proof/SKILL.md)        |

## Zasady obowiązkowe

- Komunikacja i dokumentacja po polsku. Kod, nazwy techniczne i nowe opisy testów po angielsku. Teksty produktu w PL i EN. Nie umieszczaj sekretów w repozytorium, logach ani raportach.
- Pracuj lokalnie. Podgląd stagingu działa na interfejsie zwrotnym. Nie twórz infrastruktury produkcyjnej, publikacji, prawdziwych kont, wysyłek ani połączeń z danymi użytkowników w ramach zwykłego developmentu.
- Używaj pnpm w wersji zapisanej w `package.json`. Przy zmianie zależności dołącz `pnpm-lock.yaml` i uzasadnienie. Nie łącz menedżerów pakietów.
- Przekraczaj granice pakietów wyłącznie przez ich eksporty. Reguły szachowe trafiają do domeny, zapytania do db. Dane spoza procesu waliduj przed ich użyciem. Nie przenoś połączeń ani sekretów do kodu przeglądarki.
- Przy naprawie najpierw pokaż test ujawniający właściwą usterkę. Wynik oblicz niezależnie. Dla nowego zachowania sprawdź sukces i istotną granicę lub odmowę. Każde twierdzenie w nazwie testu musi mieć obserwację.
- Nie wyłączaj reguł, typowania, testów, ograniczeń SQL ani kontroli środowiska, aby uzyskać zielony wynik. Nie używaj `.only`, `.skip`, pustych testów i arbitralnego usypiania. Nie usuwaj danych, nie resetuj bazy i nie przepisuj zastosowanych migracji.
- Przy zmianie architektury zapisz przyczynę, rozważane opcje i skutki w [decyzji](docs/templates/adr.md). Zaktualizuj dokumentację oraz instrukcje zmienionych procedur w tej samej zmianie.

## Przed oddaniem

Uruchamiaj polecenia z katalogu głównego. W trakcie pracy wybieraj mały test. Po zmianie kodu, zależności, konfiguracji lub testów uruchom `pnpm verify`. Obejmuje sprawdzenie formatu, kontrolę odsyłaczy, ESLint bez ostrzeżeń, typy, próby reguł importów, Vitest, budowanie oraz Playwright. Dla samej dokumentacji wykonaj co najmniej `pnpm format:check`, `pnpm check:docs` i sprawdź zmienione odsyłacze oraz przykłady poleceń.

- Zmiana danych wymaga dodatkowo `pnpm test:postgres`. Dla migracji sprawdź stan po aktualizacji z poprzedniej wersji i ponowne wykonanie importu. Dla interfejsu obejrzyj oba języki, oba motywy, telefon i komputer. Zweryfikuj klawiaturę, fokus i konsolę.
- Sprawdź `git status --short --untracked-files=all`, `git diff --check` i rzeczywistą treść nowych plików. Pliki nieśledzone nie pojawią się w zwykłym `git diff`. Nie wykonuj publikacji ani zmian historii przy okazji zadania.
- W raporcie podaj efekt dla użytkownika, najistotniejsze decyzje, wyniki wykonanych poleceń oraz pozostałe ograniczenia. Rozróżnij test nieuruchomiony, nieudany i zakończony pomyślnie. Gdy brakuje usługi, dokończ niezależne kontrole. Nie deklaruj pełnego sprawdzenia na podstawie substytutu.
