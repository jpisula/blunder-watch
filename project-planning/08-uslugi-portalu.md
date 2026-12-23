# Konta, Studio, redakcja i finansowanie

[Spis treści](README.md) · [Ekrany demo](03-mocki-i-ux.md) · [Zależności](09-plan-prac.md)

W nowej aplikacji moduły z tej strony są planowane. W prototypie interaktywne konta, role i dane handlowe działają jako symulacje. Zastąpienie ich prawdziwymi usługami wymaga osobnego zakresu i decyzji właściciela.

## Obserwacje i konto

**Kierunek.** Gość może obserwować zawodników i zapisywać materiały bez logowania. Strefa kibica ma gromadzić graczy, turnieje, partie, pozycje z własnymi wariantami, artykuły i alerty. Pokaż miejsce przechowywania. Nie obiecuj synchronizacji przed jej wdrożeniem.

- Komunikat podczas etapu lokalnego — „Zapisano w tej przeglądarce. Twoja lista będzie tu dostępna, dopóki nie wyczyścisz danych witryny”.
- Po wdrożeniu kont — „Masz już zapisane partie na tym urządzeniu. Dodaj je do konta, żeby wracać do nich również na telefonie”.
- Importuj po zgodzie. Pokaż liczbę pozycji, pomiń duplikaty, oddziel ostatnio oglądaną grę od ręcznej zakładki. Po awarii zachowaj kopię lokalną. Wylogowanie usuwa prywatne dane z widoku. Kolejne konto nie może odziedziczyć poprzedniej biblioteki.

Newsletter umieść w treści strony i ustawieniach konta. Modeluj stany oczekujący, potwierdzony i wypisany. W demo nie wysyłaj wiadomości. Alerty włączaj na świadome życzenie. Pozwól wybrać start rundy, każdy ruch konkretnej gry, istotną zmianę xP lub wynik. Zmianę xP licz między kolejnymi pozycjami linii głównej przy zgodnej metodzie. Unikaj lawiny powiadomień po wznowieniu połączenia. Dodaj wyciszenie i tryb bez spoilerów.

## Pakiety i Studio streamera

Poniższe poziomy dokumentują **demo** i ułatwiają porównywanie ekranów. Ceny i limity nie są ofertą handlową. Docelowe uprawnienia do edycji treści są niezależne od kupionego planu.

| Plan demo | Sceny dostępne w Studio                                        | Zapisane sceny | Ceny próbne PL miesięcznie / rocznie |
| --------- | -------------------------------------------------------------- | -------------- | ------------------------------------ |
| Free      | Analiza jednej partii                                          | 0              | 0 zł                                 |
| Plus      | Analiza, dwie partie i H2H                                     | 3              | 19,99 zł / 179,99 zł                 |
| Premium   | Wszystkie powyższe i przerwa, własny branding, sponsor i pasek | 12             | 49,99 zł / 449,99 zł                 |

W nowej wersji zachowaj działającą podstawową powtórkę dla wszystkich. Funkcje Plus i Premium testuj z perspektywy kibica oraz komentatora. Zmiana limitu powinna blokować tworzenie kolejnych scen bez niszczenia istniejących zapisów.

**Przebieg nadawcy.** Wybór źródła → układ → warstwy → marka → zapis → podgląd → prezentacja albo osobny adres do OBS. Widok publiczny ma proporcje 16:9, czytelne nazwiska, planszę, wynik, wybrany pasek i czas ostatniej aktualizacji. Zapewnij zatrzymanie sygnału, ochronę przed spoilerami i informację o utracie danych. Brak zegarów nie oznacza zera.

Wersja Netlify pokazuje stan lokalny. Nie zakładaj, że osobny proces OBS współdzieli dane tej przeglądarki. Docelowo sesja należy do jednego prowadzącego, ma numer rewizji, odwoływalny dostęp do odczytu i oddzielną ścieżkę edycji. Dwie sesje nie mogą widzieć swoich zmian. Własna transmisja wideo jest osobnym projektem.

## BlunderWatch Contributors i warsztat redakcji

Wejście „Redakcja” łączy logowanie współpracownika oraz informację, jak dołączyć. „Contributors” wyjaśnia role, przykładowe tematy i etapy oceny zgłoszenia. Przy pierwszym wdrożeniu formularza ogranicz dane do koniecznych, określ odbiorcę, retencję i sposób rezygnacji. Zgłoszenie nie nadaje uprawnień.

| Rola proponowana                 | Własny zakres                                                         | Przykład odmowy do przetestowania                       |
| -------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------- |
| Kandydat                         | Zgłoszenie, rola, język, portfolio i pomysł                           | Odczyt cudzego zgłoszenia                               |
| Autor, analityk lub twórca wideo | Własne szkice, źródła, diagramy, zlecenia i uwagi                     | Publikacja bez uprawnienia lub edycja cudzego szkicu    |
| Redaktor                         | Kolejka tekstów, recenzje, korekty, języki i kalendarz                | Zmiana planu konta czy przyznawanie roli administratora |
| Wydawca                          | Zatwierdzanie, planowanie, publikacja i wycofanie                     | Opublikowanie innej rewizji niż zatwierdzona            |
| Administrator                    | Użytkownicy, uprawnienia, zgłoszenia, kampanie, integracje i dziennik | Pominięcie śladu operacji wrażliwej                     |

**Przepływ tekstu.** Szkic → do recenzji → poprawki lub akceptacja → zaplanowany lub publiczny → korekta albo wycofanie. Wersja PL i EN może być na innym etapie. Edycja zatwierdzonego tekstu tworzy rewizję roboczą. Opublikowana wersja pozostaje stabilna do ponownego zatwierdzenia. Autosave wymaga kontroli wersji, żeby dwie karty nie nadpisały sobie pracy.

Artykuł zawiera autora, język, tytuł, lead, slug, źródła, daty i bloki treści. Blok szachowy odnosi się do gry, rewizji oraz `ply`. Sprawdź cytowany ruch i legalność odtwarzania przed publikacją. Obsłuż niedostępną partię, żeby sam tekst pozostał czytelny. Podgląd szkicu wymaga uprawnienia.

**Panel administracyjny** powinien pokazać importy i ich świeżość, analitykę z zakresem dat, materiały, role, autorów, zgłoszenia, konta i plany, newsletter, kampanie, przychody, ustawienia oraz dziennik działań. Każdy odczyt i zapis sprawdzaj po stronie serwera. Zmiany wrażliwe muszą mieć identyfikator operacji, wykonawcę, obiekt, czas i uzasadnienie bez ujawniania sekretów.

## Reklamy i pomiar

Kierunek właściciela to reklamy jako początkowe źródło przychodu, później subskrypcje, sponsoring i partnerstwa. Przy planowaniu nie zakładamy podpisanych umów ani aktywnego konta wydawcy.

- W demie jest dziesięć miejsc w różnych częściach portalu. Projektuj stałe identyfikatory i zarezerwowaną przestrzeń. Testuj pozycje między sekcjami, w magazynie, przy terminarzu i przy tabeli. Zachowaj brak reklam na planszy, w Studiu i na wyjściu OBS.
- Oznacz materiał jako reklamę lub współpracę. Ogranicz liczbę ekspozycji. Nie blokuj powrotu do gry. Sprawdź zmianę układu, widoczną część kreacji i wpływ na czytelność mobilną. Płatnych materiałów nie mieszaj z obliczeniami Power ani ocenami redakcji.
- Rozdziel okazje reklamowe, obsadzone miejsca, widoczne wyświetlenia i kliknięcia. `Fill rate` oznacza udział obsadzonych miejsc w kwalifikujących się okazjach w symulatorze. `Viewability` to udział widocznych wśród obsadzonych. Liczniki lokalne służą wyłącznie testom.

**Przykład symulatora.** 150 000 odsłon × 1,8 kwalifikującego się miejsca × 75% wypełnienia × 65% widoczności = 131 625 widocznych wyświetleń. Przy przykładowym vCPM 12 zł daje to 1 579,50 zł przed kosztami i opłatami. Jeśli rozliczenie dotyczy obsadzonych emisji, nie odejmuj widoczności po raz drugi. To kontrola rachunku dla Ad Lab, bez założenia faktycznej stawki.

Przy ocenie opłacalności prowadź osobno przychód reklamowy, abonamenty, sponsoring oraz koszty silnika, transferu, autorów, obsługi płatności i danych. Oceniaj też wpływ na powroty kibiców. Wcześniejsze rozważania o wariantach 5- i 10-letnich oraz globalnym liderze są scenariuszami strategicznymi. Nie ma zatwierdzonej prognozy w tej wersji projektu.
