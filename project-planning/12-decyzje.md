# Rejestr ustaleń, propozycji i pytań

[Spis treści](README.md) · [Stan prac](00-przekazanie.md) · [Plan zależności](09-plan-prac.md)

## Ustalenia właściciela

- Projekt rozwijany stopniowo przez programistę zainteresowanego szachami. Najpierw lokalnie. Dopuszczalny dalszy krok to staging. Bez tworzenia produkcji na obecnym etapie.
- Serwis dla kibiców. Wysoka czytelność, dopracowana marka, szybkie dotarcie do meczu, wyróżniony Power Ranking, rozbudowane profile i porównania, artykuły pod własnymi adresami.
- Polska i angielska wersja od początku. Zmiana języka z menu w nagłówku, jasny i ciemny motyw oraz ograniczenie wyskakujących okien.
- Obserwacje także bez konta. Konto ma w przyszłości dawać dostęp na wielu urządzeniach. Newsletter w treści. Plus i Premium najpierw jako symulacje.
- Własny warsztat redakcyjny, Contributors z formularzem, oddzielne wejścia redakcji i administratora. Studio dla komentatorów jest istotnym kierunkiem.
- Nieagresywne reklamy mają być pierwszą planowaną formą finansowania. Na etapie demo właściciel nie zgłaszał domeny, reklamodawcy ani aktywnego konta wydawcy. Nie zakładaj, że w międzyczasie powstały.
- Docelowo powiadomienia, transmisje, historie pozycji, model uwzględniający gracza, kolejne języki i aplikacja mobilna. To cele rozwoju, bez zlecenia wdrożenia w tej sesji.

## Decyzje techniczne już odzwierciedlone w kodzie

Punktem odniesienia jest [ADR 0001](../docs/decisions/0001-local-first.md). Jeden workspace pnpm, TypeScript, Next.js i CLI. Niezależne pakiety logiki i danych. PostgreSQL z Drizzle oraz wspólny kontrakt testowany także w PGlite. Weryfikacja jakości i zasady dla agentów znajdują się w repozytorium. Nowe decyzje techniczne dokumentuj według [szablonu](../docs/templates/adr.md).

## Propozycje i moment podjęcia decyzji

Poniższe pytania nie blokują rozpoczęcia BW-001. Przyjmij rozwiązanie lokalne, które można łatwo zmienić. Nie uruchamiaj rzeczywistych usług tylko po to, aby zilustrować założenie.

| ID  | Pytanie do rozstrzygnięcia                                                                                               | Do czasu decyzji                                             | Kiedy wrócić                                                                               |
| --- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| D1  | Jakie źródła i zakres redystrybucji obejmują rankingi, partie, zdjęcia oraz live? Jakiego opóźnienia wymaga organizator? | Syntetyczne próbki i odsyłacze. Zapisuj pochodzenie.         | Przed pierwszym rzeczywistym importem lub pokazaniem transmisji.                           |
| D2  | Co dokładnie mierzy Power Ranking? Jakie tempa, okno, próg próbki, niepewność i wagi?                                    | Model eksperymentalny poza publiczną listą.                  | Przed BW-012 i pierwszą publikacją rankingu.                                               |
| D3  | Jaki komponent planszy, parser i sposób dystrybucji Stockfisha? Jakie wymagania licencji i budżet CPU?                   | Ocena wariantów na lokalnych przykładach.                    | Przed wyborem zależności do BW-007 i BW-014.                                               |
| D4  | Kto obsługuje logowanie, sesje, newsletter i push? Jak obsłużyć zgody, retencję i usuwanie?                              | Lokalny gość, sztuczne konta i odbiornik testowy.            | Przed przetwarzaniem danych użytkowników i BW-015.                                         |
| D5  | Jak rozdzielić Free, Plus i Premium? Które powierzchnie mają reklamy? Jak wyceniać Studio?                               | Limity i kwoty z [demo](08-uslugi-portalu.md) służą do prób. | Przed BW-017, BW-018 i jakąkolwiek ofertą.                                                 |
| D6  | Gdzie ma być wspólne prywatne repozytorium? Czy potrzebny jest wspólny staging i kto ma mieć dostęp?                     | Pliki lokalne i podgląd stagingu.                            | Repo przed regularną pracą na dwóch komputerach. Hosting przed pierwszym zdalnym dostępem. |
| D7  | Jakie obciążenie oraz opóźnienie aktualizacji są dopuszczalne w dniu turnieju?                                           | Zbierz pomiary na sztucznej transmisji.                      | Przed doborem cache, osobnej kolejki, SSE lub WebSocket.                                   |
| D8  | Kto zatwierdza teksty, tłumaczenia, współpracę i korekty?                                                                | Role testowe i ręczna recenzja.                              | Przed udzieleniem rzeczywistego dostępu redaktorom.                                        |

## Zmiana ustalenia

Zapisz datę, właściciela decyzji, przesłanki i skutek dla zadań. Jeżeli decyzja zastępuje wcześniejszą, połącz oba dokumenty. Zaktualizuj właściwy rozdział i [przekazanie](00-przekazanie.md). Nie wpisuj tu haseł, danych osobowych kandydatów, umów ani identyfikatorów prywatnych sesji.
