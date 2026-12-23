# Mapa mocków i wskazówki do interfejsu

[Spis treści](README.md) · [BlunderWatch na Netlify](https://blunderwatch.netlify.app/) · [Stan implementacji](04-architektura-obecna.md)

To przewodnik po publicznej demówce odpowiadającej sprawdzonym modułom prototypu 0.11.0. Linki otwierają **oddzielną aplikację**. Używaj ich jako specyfikacji zachowań i materiału do rozmowy o projekcie. W przypadku braku sieci poniższa tabela pozwala odtworzyć przebieg zadania. Na Netlify korzystaj z fikcyjnych danych i profili testowych.

## Przegląd ekranów

| Otwórz demo                                                                                                                                                               | Co warto prześledzić                                                                                            | Co trzeba rozwiązać w nowej wersji                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| [Start PL](https://blunderwatch.netlify.app/?lang=pl#dashboard) · [EN](https://blunderwatch.netlify.app/?lang=en#dashboard)                                               | Wyróżniona historia, terminarz, Power Ranking, kluczowe momenty, partia dnia, obserwowani i newsletter w treści | Oprzeć priorytety na czasie, ważności oraz zainteresowaniach. Pokazać sensowny dzień bez transmisji.       |
| [Rankingi](https://blunderwatch.netlify.app/?lang=pl#rankings) · [Analiza formy](https://blunderwatch.netlify.app/?lang=pl#lab)                                           | Przełączanie oficjalnej listy i formy, wyszukiwanie, okres, wyjaśnianie wag                                     | Pokazać źródło, próbę i wersję metody. Nie kopiować generowanych ocen.                                     |
| [Zawodnicy](https://blunderwatch.netlify.app/?lang=pl#players) · [profil Carlsena](https://blunderwatch.netlify.app/?lang=pl#player/magnus)                               | Znajdź gracza, sprawdź kraj, ranking, przebieg formy, mocne strony i biografię                                  | Użyć stabilnego ID, stanu bez portretu i brakujących notowań. Zobacz [BW-001](10-bw-001-profil.md).        |
| [Pojedynki H2H](https://blunderwatch.netlify.app/?lang=pl#compare)                                                                                                        | Wybierz dwie osoby i przejdź z porównania do pojedynczej partii                                                 | Określić zakres archiwum, daty i tempo. Przeliczać perspektywę po zamianie stron.                          |
| [Turnieje](https://blunderwatch.netlify.app/?lang=pl#tournaments) · [Norway Chess](https://blunderwatch.netlify.app/?lang=pl#event/norway)                                | Otwórz rundę, kojarzenia, harmonogram, wyniki i źródło transmisji                                               | Powiązać zdarzenie, parę i konkretny zapis. Rozdzielić dogrywki i wynik szachowy od skutku regulaminowego. |
| [Baza partii](https://blunderwatch.netlify.app/?lang=pl#archive) · [przykład na półruchu 108](https://blunderwatch.netlify.app/?lang=pl#archive?game=wch-2026-13&ply=108) | Filtry, zapis ruchów, nawigacja, wariant boczny, rysowanie, analiza i eksport PGN                               | Zachować filtr przy powrocie. Przenosić identyfikator partii i `ply` w linku. Sprawdzać legalność pozycji. |
| [Aktualności](https://blunderwatch.netlify.app/?lang=pl#news) · [artykuł o Elo](https://blunderwatch.netlify.app/pl/news/beyond-elo/)                                     | Z listy do odrębnego URL, treści, autora i powiązanych materiałów                                               | Trwałe adresy PL/EN, diagramy wskazujące rewizję partii, źródła i historię korekt.                         |
| [Symulator](https://blunderwatch.netlify.app/?lang=pl#predictor)                                                                                                          | Wybory wyników zmieniają scenariusze turnieju                                                                   | Demo korzysta z fikcyjnej imprezy i uproszczonego remisu. Docelowo stosować regulamin danej imprezy.       |
| [Obserwowane](https://blunderwatch.netlify.app/?lang=pl#following) · [Moje konto](https://blunderwatch.netlify.app/account/?lang=pl)                                      | Zapisz gracza, partię, wariant i artykuł. Porównaj stan gościa oraz profilu demo                                | Zaprojektować prywatność, synchronizację, świadomy import lokalnych zapisów i alerty.                      |
| [Pakiety i ceny](https://blunderwatch.netlify.app/pricing/?lang=pl) · [Studio streamera](https://blunderwatch.netlify.app/?lang=pl#streamer)                              | Free, Plus, Premium. Przełącz sceny, otwórz prezentację i sprawdź wyjście OBS                                   | Uprawnienia i sesje po stronie serwera. Rozdzielić konfigurację prowadzącego od widoku publicznego.        |
| [Contributors](https://blunderwatch.netlify.app/?lang=pl#contributors/join) · [Redakcja](https://blunderwatch.netlify.app/editor/?lang=pl)                                | Formularz, role autorów, logowanie i wersje robocze                                                             | Kontrola tożsamości, recenzja, wersje publikacji i dołączanie do zespołu.                                  |
| [Administracja](https://blunderwatch.netlify.app/admin/?lang=pl) · [Panel reklam](https://blunderwatch.netlify.app/?lang=pl#revenue)                                      | Operacje redakcyjne, konta, newsletter, historia zmian i symulacja reklam                                       | Osobne uprawnienia, pomiar z definicjami, oddzielenie prognoz od faktycznych rozliczeń.                    |

**Znany problem demo.** W sprawdzonym wydaniu samo `#contributors` zwracało błąd inicjalizacji. Sprawdzono działające `#contributors/join` z tabeli oraz przycisk „Dołącz do redakcji” w panelu redakcji. Przed kolejnym wydaniem prototypu warto przetestować również wejście bez dodatkowego segmentu.

## Jak odczytywać dane

- Demówka opisuje listę 1000 aktywnych graczy open w klasyku z grudnia 2026. Rapid i blitz dotyczą tej grupy. Nie przedstawiaj ich jako niezależnych światowych TOP 1000 tych temp.
- Katalog pokazywał 6844 partie. Lokalny indeks prototypu zawiera 6840 zapisów z 17 turniejów i etapów, a osobny zestaw dodaje cztery klasyki. Bilans pary może być niepełny. W nowej bazie nie ma jeszcze tych partii.
- Działająca interakcja z planszą lub silnikiem nie potwierdza wiarygodności prognozy. Dane o stylu, forma, część terminarzy, odtworzenia „live”, korzystanie z kont, ruch reklamowy i przychody są w różnym stopniu symulowane.
- W statycznym demo dane formularzy i kont są przechowywane lokalnie w przeglądarce. Nie zakładaj, że ktoś odebrał zgłoszenie albo że konto można otworzyć na innym urządzeniu.

## Zasady wyglądu i zachowania

1. **Hierarchia sportowa.** Na pierwszym ekranie pokaż rozgrywki, parę, aktualny stan, powód zainteresowania i główną akcję. Power Ranking ma mieć własną widoczną sekcję. Artykuły i szczegółowe filtry mogą być niżej.
2. **Tożsamość.** Zachowaj [pomarańczowego skoczka](../apps/web/public/bw-knight.svg), lokalne kroje Manrope i DM Sans, zmienne [globalnych stylów](../apps/web/src/app/globals.css), obydwa motywy i rozwijany wybór PL/EN. Flaga zawsze ma podpis. Nie dodawaj ekranu wyboru języka.
3. **Przy dużej ilości danych.** Wyrównuj kolumny liczb, dawaj jednostki i daty, zachowuj filtry w URL. Na telefonie pozostaw czytelny wynik i akcję. Tabele mogą przewijać się w obrębie komponentu. Wykres radarowy potrzebuje tabeli albo opisu równoważnego.
4. **Bez zbędnych przerw.** Plany konta, newsletter, eksport i zapisy umieść w kontekście zadania. Ogranicz okna modalne. Nie zasłaniaj planszy, zegarów ani listy ruchów.
5. **Wiarygodność.** Rozróżnij „Zaplanowana”, „Trwa”, „Opóźniona”, „Zakończona”, „Powtórka” i „Demo”. Pokazuj czas ostatniej aktualizacji. Ruch na odtwarzanej planszy sam w sobie nie jest sygnałem transmisji.

## Trzy przebiegi do odtworzenia przy projektowaniu

- Start → turniej → para → H2H → jedna z poprzednich partii → powrót do tej samej rundy.
- Artykuł → diagram → wariant czytelnika → powrót do linii głównej → kopiowanie PGN.
- Profil → obserwowanie bez konta → odświeżenie → moja strefa → świadome połączenie z kontem, gdy pojawi się logowanie.

W nowej aplikacji projektuj ścieżki z `/pl` i `/en`. Fragmenty `#dashboard` i `#archive` należą do prototypu.
