## v.1.106.45 – Wyrobiska Prometeusza

- Górnik losuje 2–4 różne pozycje podstawowego łupu. Cztery profile wyposażenia i niższe wagi rzeczy z poprzedniego górnika w raidzie ograniczają powtórki. Zachowano ograniczenia poziomu mapy i osobne premie. Kriokolos zachowuje swoją tabelę.
- Prometeusz ma skalne podłoże, tory, wagoniki, kruszarki, światła robocze i żyły dopasowane do złóż. Podłoże jest buforowane dla bieżącego pokoju.
- Małe pokoje 2D mają 1512 × 882 px. Zachowano reguły hałasu i starć dużych sal oraz wymiary większych pomieszczeń.
- Testy Node z atrapą canvas obejmują 13 map i 1000 losowań łupu na Prometeuszu.

## v.1.106.44 – Prometeusz i czytelność raidu

- Górnik ma 44 bazowe HP zamiast 74. W 2D zamach trwa 0,67 s i blokuje kierunek. Zwykłe trafienia nie przerywają go. Po ciosie następuje 0,74 s przerwy. Tarcza ma nadal dwa segmenty.
- Kopalnie Prometeusz mają wyciek gazu, odliczanie, gazową mgłę i obrażenia uwzględniające odporność na toksyny. Czas zagrożenia pozostał taki jak dla burzy.
- Wszystkie pokoje w 2D mają oba wymiary większe o 20%. Wycięcia mają obramowanie wyłącznie od strony dostępnej podłogi.
- Łup na ziemi wyróżniają świecące ramki i ruchome znaczniki. Znaczniki nad ciałami i zrzutami znikają po opróżnieniu.
- Testy w Node z atrapą canvas obejmują wejścia na 13 mapach i kierunkowy cios górnika.

## v.1.106.43 – Walka w zwarciu i przestrzeń raidu 2D

- Górnik ma 74 zamiast 110 bazowych HP i dwa segmenty osłony bez przerwy między trafieniami. Zamachy mają sygnał dźwiękowy i kierunek. Atak można przerwać. Szarże kończą się chwilowym ogłuszeniem przy kolizji.
- V odpycha najbliższy cel przed postacią z odległości do 78 px, z odnowieniem 2,6 s i krótką zadyszką. Przy szybie pierwszeństwo ma wejście. Cofanie się podczas strzelania zwiększa rozrzut o 8%.
- Krótkie patrole, zachowania w spoczynku, obchodzenie z boku i reakcje na rany. Zarażony może raz przy 25% HP lub mniej przejść w wariant Wypaczony (1%, powrót do 80% maksymalnego HP, bez nowej tarczy). Kolce i świecące pęknięcia wyróżniają warianty.
- Przejście 240 ms, schemat fragmentu sąsiedniego pokoju, ramy przejść, iluminatory na statku i mostku, zmienne przeszkody. Wspólna geometria mapy i pokoju. Większe komory z centralnym rdzeniem na Tytanie, Wedze-7 i Wedze IV.
- Jeden udany pościg na raid, 15% przy kwalifikującym się przejściu, bez mieszania frakcji. Jedno losowanie zwarcia w odległym sektorze na raid (3%). Zdarzenie jest sygnalizowane w dzienniku i iskrami na miejscu.
- Testy Node z atrapą canvas. Nie oceniano płynności na sprzęcie gracza.

## v.1.106.42 – Oznaczenie częściowej dostawy

- Mały bursztynowy wykrzyknik oznacza aktywną misję z przedmiotem fabularnym do przekazania i co najmniej jednym niespełnionym warunkiem. Symbol pojawia się na liście i karcie misji, przy handlarzach, w grupach map i na przycisku Misje Handlarzy. Pełną gotowość w menu oznacza ✓.
- Bez zmian w walce, mapach i formacie zapisu.

## v.1.106.41 – Wcześniejsze przekazywanie przedmiotów fabularnych

- W aktywnym zadaniu przy wyniesionym przedmiocie fabularnym można wybrać „Oddaj”. Zwykłe zasoby i nagrody są rozliczane tylko przy zamknięciu misji. Pozostałe przedmioty fabularne można nadal oddać na końcu.
- questCarry zachowuje łączny postęp ewakuacji. questGiven41 przechowuje liczbę już przekazanych sztuk według identyfikatora zadania i przedmiotu. Obie pozycje są czyszczone przy odbiorze nagrody.
- Sześć osobnych wariantów części i instrukcji pojawia się przy celach przypisanych misji. Zachowano już zaliczone sztuki ze starszych zapisów. Zwykłe części do naprawy statku na Marsie pozostały bez zmian.
- 15 znalezisk dopasowano do fabuły ośmiu misji, w tym Helix, ZETA-7, Ecru i Wega-7. Pięć nowych wzorów SVG. Nazwa misji w podpowiedzi na siatce.

## v.1.106.40 – Ecru, oferty misji i kolory ekwipunku

- Kolor kategorii wypełnia kafelek. Lewy pasek ma 3 px. Zachowano wykrzyknik i efekty wewnętrzne.
- „Gotowe do przyjęcia” na tablicy i w panelu handlarza pokazuje dostępne rozmowy główne i oferty poboczne, także przy włączonym pokazywaniu ukończonych.
- Zachowano kronikę Wegi IV (2331) i transportu na Ziemię (2343). Przepisano dokumenty Neptuna i Helix, list z Ecru, wpisy o Chórze, fragmenty zadań, dialog Vane, radio i nagranie w kaplicy. Na Tau Ceti zakażenia dotyczą niemal wyłącznie zwierząt. Tożsamość i motywy zwierzchników Chóru pozostają tajemnicą do finału.

## v.1.106.39 – Portret na statku

- Popiersie SVG w panelu statusu zastępuje widok z góry. Zachowano klasę hub-portrait-cv, proporcje grafiki oraz opcje kreatora.
- Wygląd zależy od hełmu, pancerza, plecaka i wybranej broni z modyfikacjami. Przy pustym slocie pokazana jest kolejna dostępna broń. Nazwy sprzętu można odczytać po najechaniu.
- Grafika odświeża się po zmianie wyglądu lub wyposażenia. Bez zmian w zapisie i w widoku raidu.

## v.1.106.38 – Czytelniejsza siatka przedmiotów

- Wspólne grafitowe tło i cienki kolorowy pasek kategorii. Usunięte zewnętrzne poświaty oraz pasy na kafelkach. Zaznaczenie ma wewnętrzny obrys.
- Karty dostępu i ulepszeń pulsują wewnątrz kafelka. Rzadkie kosztowności mają przesunięty w czasie połysk. Efekty respektują ograniczenie ruchu.
- W prawym górnym rogu przedmiotów fabularnych widnieje wykrzyknik. Wszystkie 115 identyfikatorów korzysta z 16 wielokolorowych ikon SVG, również warianty zależne od misji.

## v.1.106.37 – 11 nowych przedmiotów

- Pierwsze trzy bronie dostępne u Karrasa od tieru 0. Profile SVG w inspekcji, ikony dla wszystkich przedmiotów. Cenne znaleziska korzystają z puli vWeight.
- Pistolet Kos K-9 · 185 kr (wartość bazowa)
- PM Iskra-9 · 405 kr (wartość bazowa)
- Strzelba Dok-12 · 345 kr (wartość bazowa)
- Żeton pierwszego promu · 350 kr (wartość bazowa)
- Matryca nokturnu · 980 kr (wartość bazowa)
- Platynowe planetarium · 2350 kr (wartość bazowa)
- Plecak kuriera D-7 · 310 kr (wartość bazowa)
- Folia opatrunkowa · 64 kr (wartość bazowa)
- Szyna pneumatyczna · 85 kr (wartość bazowa)
- Chipsy jabłkowe z kopuły · 16 kr (wartość bazowa)
- Herbata Mgła · 20 kr (wartość bazowa)

## v.1.106.36 – L'orage Burgmüllera zamiast Liszta

- Cytat i synteza „L'orage” są teraz Burgmüllera, op. 109 nr 13 (Allegro ♩=152), zgodnie z partyturą. Wcześniejszy Orage Liszta usunięty z radia.
- Synteza odtwarza przybliżony rytm szesnastek w prawej ręce i basowe ósemki z partytury. Nie jest to pełna transkrypcja.

## v.1.106.35 – Orage w radiu i odpoczynek z odbiornika

- Dodany cytat i synteza Liszta, Orage (Lata pielgrzymstwa cz. I, nr 5). Tytuł „L'orage” bywa też Burgmüllera i Steibelta, wybrana jest wersja Liszta. Melodia przybliżona z pamięci.
- W zakładce Radio przycisk „Odpocznij”. Po odpoczynku okno zostaje otwarte, a radio gra dalej.

## v.1.106.34 – Synteza do cytatów Lucii

- Dodane cytaty: Liszt Liebestraum nr 3, Scherzo b-moll op. 31 Chopina, Koncert nr 2 Rachmaninowa. Ballada g-moll już była na liście.
- Przycisk 96.8 gra syntezę pasującą do wylosowanego cytatu (`PIECE_TRACKS`, `playPiece28`). Cytaty bez własnej ścieżki (nokturn, preludium, etiuda, polonez, mazurek, walc itd.) nadal grają preludium Bacha (`lucia28`).
- Motywy w `PIECE_TRACKS` są przybliżone z pamięci, nie transkrypcją. Do poprawy po odsłuchu.

## v.1.106.33 – Cytaty Lucii o Chopinie

- Odbiornik 96.8 (Lucia / Nokturn) pokazuje losowy cytat o muzyce Chopina zamiast Preludium Bacha. Lista `CHOPIN_LINES` w js/deck.js.
- Cytat losowany jest przy każdym wyjściu na rajd (startRaid) i po odpoczynku w schronie (rest). Zapisany w `save.chopinLine`.
- Dźwięk przy przycisku nadal jest preludium Bacha (`lucia28`). Do zmiany osobno.

## v.1.106.32 – Start raidu bez błędu TDZ

- Naprawiony błąd `Cannot access 'ENEMY_VALUABLE_MAX_VALUE' before initialization`. `initRaid()` wywoływany jest na początku raid.js i w pokoju z ukrytymi skrytkami (np. Posterunek Chóru) losuje łup przez `pickEnemyValuable`, zanim stała zostanie zadeklarowana. Stałe VARIANT_* i ENEMY_VALUABLE_MAX_VALUE przeniesione na początek raid.js.

## v.1.106.31 – Panele rajdu naprawdę się chowają

- Reguły ukrywania plecaka i nagłówka w css/style.css miały niższą specyficzność niż reguły pokazujące panel. Klasa `peek-right-off` była ustawiana, ale panel zostawał na ekranie. Reguły pokazujące rozbite na osobne selektory, a ukrywanie nagłówka ma własną regułę.
- Testy wersji 1.106.30 sprawdzały tylko klasę na `body`, dlatego nie wykryły błędu. Test sprawdza teraz transformację i widoczność panelu.

## v.1.106.30 – Plecak nie wraca pod kursorem

- Po schowaniu plecaka (dystans, strzał, 6 s bezczynności) panel nie otwiera się ponownie, dopóki kursor nie opuści jego strefy. Wcześniej kursor leżący na plecaku otwierał go od razu po każdym ruchu myszy.
- Ruch myszy nad plecakiem nie zeruje licznika dystansu. Zeruje go dopiero kliknięcie lub klawisz w panelu.
- Kliknięcie zakładki PLECAK lub POKÓJ · TERMINAL zdejmuje blokadę ponownego otwarcia.

## v.1.106.29 – Nasłuch i przewijanie

- Reset pozycji strony tylko przy przejściu między ekranami. Sklep zachowuje pozycję i rozwinięte parametry. Przy wyborze misji od początku czytamy tylko nowy opis.
- Przycisk „Terminal i Moduły” ma stałą nazwę.
- Promień i intensywność poświaty oraz grubość i krycie łuków wzrosły o 15%. Zasięg interakcji bez zmian.
- W dużych pokojach (big lub szerokość od 1400) kroki, strzały, walka wręcz i przeszukiwanie mają lokalny zasięg. Osłony zmniejszają go o połowę. Wróg pamięta kierunek hałasu przez 3 s, po wykryciu obraca się za graczem. Alarm sejfu pozostaje ogólny.

## v.1.106.28 – Załogi i sygnały

- Własny statek gracza jest domem na orbicie. Exodus Prime to odrębny statek-planeta zamieszkany przez miliony ludzi. Lokalizacje kontaktów pobierane są z danych handlarzy.
- Osobne grupy ludzi i zakażonych w pokojach. Helix oraz Bastion Kryształowy mają zakażoną faunę, bez zombie. Ecru to Posterunek Chóru, obsadzony wyłącznie przez ludzi Chóru. Głos ma sześciu strażników w fazie ochronnej. Na Tau Ceti wyłączono zjawy broni.
- 154 i 161. Krótkie wymiany zdań i potyczki par ludzkich frakcji na czterech mapach. Powiększenie dotyczy wybranych pomieszczeń. Zachowano przejścia.
- 163, 166–169 i 171 w 2D. Dryf na trzech mapach orbitalnych przez 9 s. Ukryte wnęki za płytą z bursztynową kreską, otwierane X. Animacje upadku, alarm po nieudanym otwarciu sejfu, sześć nagrań tekstowych, opcjonalne SOS z wypłatą 180 kr po ewakuacji. Szansa 1,2% na nowy kwalifikujący się pokój, najwyżej raz na rajd.
- 174–176, 185 i 190. Iluminator w kajucie, wiadomości od odblokowanych kontaktów (30% po co najmniej dwóch rajdach od ostatniej), 96,8 MHz z fortepianową miniaturą na motywach Bacha, depesze po rajdach i drobne interakcje w siedmiu modułach bez premii. Istniejący czarny rynek pozostaje w zakładce Rynek.
- Testy Node z symulowanym DOM. Sprawdzono losowania na 13 mapach, otwieranie wnęk i zakończenie fazy ochronnej Głosu. Obraz i dźwięk wymagają sprawdzenia w grze.

## v.1.106.27 – Dom na Exodus Prime

- Nowy układ menu. Wspólny pasek kondycji pokazuje średnią jedzenia i wody jak na HUD rajdu. Pokład pokazuje datę zapisu, a w kajucie zmieniają się detale po wyprawach.
- Przełącznik Handlarze / Mapy zachowuje misję i filtry. Misje obejmujące kilka map mogą pojawić się w kilku grupach. Animacje respektują ograniczenie ruchu.
- Radio 91,6 MHz. Cisza w kaplicy otrzymała fragment nasłuchu i odpowiedź dyspozytorki po wykonaniu zadania.
- Witalność daje 1 XP za 5 HP utraconych w przeżytych trafieniach, maksymalnie 14 na rajd. Bez XP za głód i odwodnienie. Odpoczynek przywracający HP daje 2 XP raz między wyprawami. Istniejące poziomy i XP pozostają.
- Testy Node obejmują zmianę grupowania, kondycję, kajutę i limit XP. Bez pomiarów w przeglądarce.

## v.1.106.26 – handel, ochrona i nawigacja

- Sprzedaż obok siatki, większe portrety i tła. X sprzedaje sztukę, Shift+X cały stos. Nadal obowiązują rezerwy i blokady przedmiotów.
- Zaznaczanie zmienia klasy bez przebudowy siatki. Ograniczono filtry ikon, zarezerwowano miejsce na pasek przewijania i wyłączono późną podmianę fontów.
- Na planszy 2D kursor zastępuje celownik. Interfejs zachowuje wskaźnik.
- Założony hełm i pancerz dają razem P punktów. Redukcja pocisków to min(60%, P/(18+P)), dla ciosów 75% tej wartości. Minimum 1 obrażenia przy dodatnim trafieniu. Środowisko, dym i ataki skryptowe omijają ochronę. Niebieski komunikat pokazuje pochłoniętą część trafienia.
- Tablica zleceń według handlarzy, szczegóły jednej misji. Mapy według trudności i miejsca startu.
- Terminal → Ocalały zawiera szczegóły statusu, anatomię, statystyki i dostawy. Radio → 107,6 MHz zawiera ofertę orbitalną. Bez migracji zapisu.
- Testy logiki w Node. CLS i płynność przewijania wymagają pomiaru w przeglądarce.

## v.1.106.25 – Lucia, handel i panele rajdu

- Portret SVG Lucii bazuje na 1.106.12. Zmienione rysy, włosy, oczy, piegi, dłoń i jabłko. Wspólna grafika dla profilu, handlu i rozmów.
- Pasek handlarzy grupuje Pocztę i Kontakty. Sprzedaż jest po prawej, a przy małej szerokości zajmuje oddzielny wiersz.
- W 2D dolny HUD ma skalę 91%, tło o kryciu 44% i osobną nazwę pokoju. Plecak oraz terminal wysuwają się nad planszą. Przejście 240 ms z obsługą ograniczenia ruchu. Usunięto przeliczanie skali planszy zależne od rozmiaru paneli. Kliknięcie terminala nie inicjuje strzału.
- Testy Node z symulowanym DOM oraz kontrola renderu SVG. Płynność na sprzęcie gracza wymaga oceny w grze.

## v.1.106.24 – płynność schronu, listy i cele mieszane
- Usunięto globalny obserwator zmian klas uruchamiający rekursywny pomiar geometrii oraz reset zoomu. Schron ma jeden główny obszar przewijania bez perspektywy i nakładki CRT; długie oferty wykorzystują content-visibility. Nie zmieniano renderera raidu.
- Własne listy rozwijane w stylu filtrów misji, również dla dynamicznych opcji; ukryty select zachowuje zgodność z istniejącymi zdarzeniami. Obsługa klawiatury, zamykanie poza listą i przy przewijaniu.
- 25 misji otrzymało częściowe wymagania wyniesienia pospolitych zasobów, niezależne od ilości oddawanej. Przykład q2_t5_2: wynieś 3 szmaty, oddaj 6; pozostałe cele zachowane. Liczniki, warunki oddania, dostawy i dzienniki używają contractRaidQty. Ukończone misje nie są resetowane.
- Sklep: osiem kolorów kategorii, etykiety i filtry. Zachowany układ zakupów.
- Test: składnia wszystkich JS, dane 172 misji, 25 zmienionych misji, poprawność źródeł i dostaw przy pełnym magazynie przed/po osiągnięciu celu. Brak pomiaru FPS i testu wizualnego w przeglądarce.

## v.1.106.23 – zlecenia radiowe i eksploracja

- Radio 91.6 MHz. Pięć zleceń na istniejących stanowiskach. Jedno aktywne, bezkarna rezygnacja, 240–400 kr po ewakuacji. Zapis w save.radio23.
- W 2D fizyczny kontakt pocisków bossów bez dodatkowego rzutu na trafienie. Unik redukuje obrażenia. Przy zapasie do 5 nabojów w plecaku po 3 s pojawia się paczka 15–22 sztuk do wybranej broni. Automatyczny odbiór, nadmiar zostaje. Szybsze pociski gracza, mniejsze uskoki, krótsza ochrona zwykłych tarcz. Przebijanie gablot, drewna i cienkiego metalu zależy od grubości i kąta.
- Warunki pokoju losowane na rajd. Zalanie spowalnia w wodzie, barykady dodają osłony przy wolnym miejscu, posterunek i opuszczony pokój zmieniają liczebność grup. 1,8% kwalifikujących się grup rozpoczyna potyczkę. Ludzie mogą mieć latarkę i dodatkowy łup ze skrzyń (24%). Ranni wycofują się na 1,6 s.
- Kliknięcie minimapy powiększa plan. 8% szansy na próbę połączenia dwóch pokoi przez szyb, jeśli istnieje bezpieczna para. V przy kratce.
- U handlarzy osobna sprzedaż, SVG stanowisk, skup +50% do 6 sztuk na handlarza co 2 rajdy. Opcjonalny drobiazg w schronie co 4 rajdy.
- Testy skryptowe Node z symulowanym DOM. Do weryfikacji wizualnej w przeglądarce.
 
## v.1.106.22 – stanowiska misji

- 43 ze 172 domyślnych zleceń mają stanowiska. Odczyt bloków 10, przewody 11 (łączenie lub odcinanie), zamki 10, sekwencje 7, kalibracja 5. Z pięciu pobocznych dostaw usunięto minigrę, zachowując pozostałe wymagania i nagrody. Własne nadpisania z panelu admina mogą zmienić te proporcje.
- js/stations22.js. W 2D panel jest w podłodze właściwego pokoju. Znacznik kierunku, T lub akcja przy panelu, dystans do 65 jednostek i wolna linia do urządzenia. Przygotowanie 950 ms lub 150 ms przy ograniczeniu ruchu. Kolejne zadanie w tym samym pokoju korzysta z tego samego stanowiska. W widoku uproszczonym T uruchamia te same zadania bez chodzenia i animacji. Bramki map nadal korzystają z odrębnej nakładki.
- Esc rozłącza bez kary. Ekran wyniku pokazuje informację fabularną. Po sukcesie pozostaje raid.flags, a po udanej ewakuacji save.taskDone. Dotychczasowe identyfikatory i zaliczenia bez zmian. Ujednolicono część wskazówek z pokojami, w tym Stację Kolejki i Kwatery Dowódców.
- Testy Node z symulowanym DOM i Canvas. Sprawdzono lokalizacje i logikę 43 minigier, przerwanie, przeszkodę, zapis po ewakuacji i regresje. Do oceny w przeglądarce pozostają animacja, czytelność i tempo zamka.

## v.1.106.21 – warsztat, Mars i bossowie

- Schron → Ulepszanie broni. Wybór egzemplarza, profil SVG, ryzyko, naprawa, karta i montaż u Karrasa lub Sławińskiego. Te same blokady reputacji i postępu co w sklepie. Ulepszenie broni białej uwzględniane w 2D także przy użyciu PPM.
- Zakup wyposażenia tylko w pasku ekwipunku. Trzy zestawy z opcjami zachowania broni, większej ilości amunicji i leków oraz pominięcia prowiantu. Saldo po zakupie. Obliczenia na kopii zapisu.
- Progresja map generowana z MAPS bez areny testowej. Warunki z mapLockReason, tranzyt do Archiwum kieruje do Szybów. Trudność do 4. Znacznik udanej ewakuacji z mapsDone.
- Mars prowadzi po połączeniach pokoi do brakujących części i materiałów modułu, następnie do naprawy i ewakuacji.
- Walka 2D. Matka szarżuje i sygnalizuje nawrót, Strażnik nadaje rytmiczne salwy, Głos przeplata spiralę z falami. Cel blokuje się przed strzałem. Po ataku okno +25% obrażeń. K-7 odsłania się po rozbiciu osłony, regeneruje 2 lub 4 punkty zależnie od HP. Zachowane dotychczasowe fazy. Tryb uproszczony bez zmian bossów.
- Dokumenty nosna i odstepy zachowują identyfikatory i miejsca. Wspólna historia taśmy z Neptuna, awarii w Helix i pochodzenia zaleceń Dyrygenta.
- Testy logiki Node z atrapami DOM i Canvas. Do sprawdzenia wizualnego w przeglądarce przy różnych skalach i do oceny balansu podczas gry.

## v.1.106.20 – rozmowy, dostawy i sterowanie

- 50 głównych zadań otrzymało 200 dodatkowych kwestii w scenes20. Rozmowa przy rozpoczęciu i przy rozliczeniu zachowuje dotychczasowe wybory.
- Przedmioty zwykłe można oddać z własnych zapasów lub kupić. Wyjątki to woda w „Drugiej zmianie”, dodatkowe przewody Borysa oraz przedmioty fabularne. Ewakuacja z konkretnej mapy pozostaje osobnym celem.
- CONTRACT_SUPPLY dodaje brakujące materiały przy aktywnym zadaniu w oznaczonym pokoju. Morfina trafia do Szpitala Kwarantanny. Test Node dla 172 zadań i 287 wymagań poza przedmiotami fabularnymi wykazał do czterech wizyt na wymaganie przy odzyskaniu każdej dostawy. Nie jest to limit długości misji.
- H lub Lecz przy plecaku wybiera środek na silne krwawienie, zwykłe krwawienie lub brak HP. Shift+H pomaga rannemu. Z przerywa leczenie w 2D. B przełącza legendę i sterowanie.
- Nazwa pokoju nad statystykami. Poświata pozostaje. Obwódki białe dla zwykłych, zielone dla medycznych, czerwone dla uzbrojenia i ochrony, złote dla skrytek, sejfów, zrzutów i cennych łupów, różowo-niebieskie dla fabularnych.
- Drobne zmiany w rajdzie obejmują zamykanie i anulowanie przeszukiwania przez X, żółty licznik przy 1–5 nabojach i liczenie odległości od krawędzi mebla. W schronie dodano reset filtrów misji, skrót / w sklepie i podgląd salda po najechaniu na zakup.
- Sprawdzono składnię i testy z symulowanym DOM. Układ HUD wymaga oceny na docelowym ekranie.

## v.1.106.19 – schron, kampania i wyprawy

- Menu, kreator i schron przełączają ekrany od razu z krótkim przenikaniem. Odświeżanie schronu dotyczy aktywnej sekcji. Dziennik wypraw odświeża się po wejściu i zmianach danych. Radio zachowuje sygnały i tekst bez syntezy mowy.
- Portret Lucii ma węższe policzki i żuchwę. Zdjęcia pozostają poza paczką.
- Starsze dane z panelu nie usuwają kampanii. Normalizacja zachowuje ukończone i aktywne misje, przywraca oferty według kolejności odblokowanych handlarzy. Nowy rozdział Jany „Druga zmiana” po jej poprzednich zadaniach. Odpowiedzi gracza po prawej stronie połączenia.
- Ostrzeżenie o braku sprawnej założonej broni. Zakup wyposażenia w ekwipunku i na ekranie wyprawy. Trzy poziomy według dostępnych modeli z amunicją, zapas 18/36/60 sztuk. Zestaw zachowuje ochronę, uzupełnia dostępne wyposażenie i zapasy. Wycena na kopii zapisu, bez pobierania środków za własne przedmioty.
- Jeden panel przeszukiwania z odsłanianiem w siatce i szybkim ponownym dostępem. Dodatkowy rzut 33% na 3–8 nabojów aktywnej broni palnej przy zabiciu.
- Poprawiono źródła XP w 2D i opisy wszystkich 10 umiejętności. Działają m.in. leczenie w rajdzie, żywienie, premie produkcji, odporność i szybkość ruchu.
- Testy Node z symulowanym DOM obejmują migrację, dialogi, zestawy, odświeżanie, handel, przeszukiwanie, granice losowania amunicji i walkę. Brak pomiarów wydajności na sprzęcie gracza.

## v.1.106.18 – Lucia Wolfstein

- Nowy statyczny portret SVG od podstaw w assets/crew/trader4.svg. Zachowano zielony strój i jabłko w prawej dłoni. Zdjęcia referencyjne nie wchodzą do paczki.

## v.1.106.17 – handel, warsztat i portret Lucii

- Jedna oferta z ikonami, parametrami, inspekcją broni, filtrami i licznikiem 1–999. Zakup bezpośredni za wyświetloną sumę wymaga miejsca na całą partię. Usunięto koszyk. Siatka magazynu służy do sprzedaży.
- Warsztat Karrasa i Sławińskiego zastępuje widok handlu do powrotu do sklepu lub zmiany handlarza.
- Lucia ma krótszą, zaokrągloną brodę, łagodniejszy cień szyi i poprawione proporcje twarzy w SVG.
- Testy Node z symulowanym DOM obejmują oferty ośmiu handlarzy, przełączniki warsztatu, licznik, zakup, saldo i pojemność magazynu. Do sprawdzenia wizualnego w przeglądarce pozostają układy na różnych ekranach.

## v.1.106.16 – kampania, poboczne, koszyk i odzysk

- 49 misji głównych z rozmową na początku i przy odbiorze. Kolejność obowiązuje per handlarz. Wyjątki to dziennik Karrasa podczas zbierania śrutu i rejestr Hab-4 Lucii podczas szukania rdzenia. Następna misja wymaga ukończenia obu.
- U Borysa przy filtrach można zadeklarować wyniesienie dwóch dodatkowych przewodów za 200 kr. Decyzję odtwarza applyFilterChoice po wczytaniu schronu i raidu. W czterech innych zadaniach przy oddawaniu gracz wybiera dodatkowe 250 kr lub 75 XP. Późniejsze rozmowy nawiązują do lekcji. Esc przechodzi do wyboru bez automatycznego rozstrzygnięcia.
- 122 poboczne mają osobne wypowiedzi, ręczne przyjęcie i bezpośredni odbiór. W danych tier 0–2 pozostaje indeksem serii, w sklepie i dzienniku wymagany poziom wynosi 1–3. Dwa pierwsze główne dają po 105 reputacji. Zwiększono reputację za finały pierwszych dwóch serii. Jednorazowe wyrównanie starych zapisów przez repAdjusted16. Przyjęte zlecenia pozostają aktywne.
- U handlarzy rozwijany panel misji i koszyk dla jednego sprzedawcy. Zmiana sprzedawcy czyści koszyk. Przed płatnością sprawdzana jest pełna kwota i miejsce na całość. Zostały szybkie zakupy i suwak ilości. Montaż kosztuje teraz 850–1850 kr.
- 12 nowych śmieci z własnymi ikonami SVG w tabelach pasujących do miejsca i przeciwnika. Osobne style układu sklepu, dialogów i misji w css/market16.css.
- Testy Node na symulowanym DOM obejmowały kolejność, warunki reputacji, wyrównanie zapisów, obie premie, wariant Borysa, koszyk, źródła łupu, ekwipunek, walkę i ewakuację. Nie przeprowadzono pełnego przejścia gry ani kontroli wizualnej w przeglądarce.

## v.1.106.15 – walka 2D i montaż osprzętu

- Kamera płynnie wyprzedza gracza w stronę kursora. Przesunięcie środka ograniczono do 22% wymiaru widoku na każdej osi. Przy granicy pokoju kadr zatrzymuje się na ścianie.
- Strzelcy pokazują linię i odliczanie. Kierunek całej serii ustalają przed strzałem. Osłona przerywa namierzanie, cios wręcz może przerwać serię. Zwykłe pociski strzelców zadają średnie obrażenia po kontakcie, a statystyka uniku redukuje te obrażenia. Specjalne ataki bossów nadal mają odrębne reguły.
- Gracz ma powtarzalny rozrzut serii i śrutu, stabilniejsze obrażenia zależne od postawy, ostrzeżenie o zasięgu i pierścień ładowania Dragoon. Strzał z Dragoon następuje przy puszczeniu. Krytyki pozostają losowe.
- Zwarcie sprawdza przecięcie sylwetki z wycinkiem koła przez 88% animacji, raz na cel w każdym ciosie. Brak losowania pudła i uniku. Dodano bufor krótkiego kliknięcia, naprzemienne zamachy, dwa osobne uderzenia pięściami, efekty trafień i mocniejszy odrzut przy rąbaniu.
- W sześciu tabelach obniżono wagi złomu i szmat, w pięciu dodano inne przedmioty. Waga ponownego trafienia w tę samą pozycję w partii łupu spada do 28%. Bez zmian w gwarantowanych znaleziskach.
- Karras jest już sierżantem i rusznikarzem. Drugi punkt usług działa u kapitana Sławińskiego jako sierżant dyżurny. Karras montuje kompensator, lufę Horyzont i kolbę Kotwica. Sierżant montuje celowniki Punkt R1 i Lynx 1,3× oraz magazynki Sprint i Rezerwa. C służy do przybliżenia. Magazynki modyfikują tempo lub zużycie amunicji, bez dodatkowego przeładowywania. Rezerwa liczy strzały w danym slocie podczas raidu.
- Osprzęt kupowany za kredyty dla konkretnej broni palnej, z podglądem SVG i animacją montażu. Zmiana wariantu kosztuje pełną cenę. Dane mods oraz rangedMods i ranged2Mods są opcjonalne. Starsze zapisy startują z fabrycznymi częściami. Efekty bojowe dotyczą 2D. Poprzednie akceleratory AX bez zmian.
- Nowy portret Lucii Wolfstein w SVG, z widokiem lekko z boku.
- Sprawdzono składnię, symulację walki, łupu, kamerę, 7 usług, sortowanie, zestawy, zapis i ekstrakcję w Node z atrapami DOM i canvas. SVG oglądane w Inkscape. Animacja i układ w działającej przeglądarce do ręcznej oceny.

## v.1.106.14 – inspekcja broni, Lucia i kolizje

- Punkt 116. Ekwipunek → Katalog broni otwiera 24 modele bez nadawania przedmiotów. Inspekcja egzemplarza jest dostępna po zaznaczeniu broni, przy założonej broni, w ofercie handlarza oraz u Kraasa. Statystyki bazowe i premia za ulepszenie są oddzielne. Najechanie lub Tab pokazuje nazwę części i podświetla ją. Bez klikania części. Trzy puste pola MOD bez obsługi i zapisu. Grafiki generowane w js/inspect.js, style w css/inspect.css.
- Portret Lucii Wolfstein w assets/crew/trader4.svg ma nową twarz, włosy z ciemniejszym przedziałkiem, kolczyk i zielony sweter. Zachowano jabłko.
- W raidzie 2D pociski gracza trafiają pierwszy przecięty obrys przeciwnika w kroku lotu. Usunięto losowanie pudła i uniku po kontakcie. Celność i premia Mgławicy wpływają na rozrzut. Może to podnieść skuteczność broni przeciw ludziom. Zachowano reguły osłon, tarcz i nietykalności.
- Testy Node z symulowanym DOM i canvas obejmują 24 profile, trzy pola, poziom 3, sortowanie, kolizje, osłony oraz symulację raidu. Sprawdzono render SVG w Inkscape. Do sprawdzenia na żywo pozostaje układ okna i obsługa w przeglądarce.

## v.1.106.13 – rozmowy, spory i poprawki magazynu

- Wszystkie 49 misji głównych ma scenę z pytaniem osobistym lub prośbą o szczegóły, rozmowę po powrocie i osobny tekst wiadomości. Wariant rzeczowy i przypomnienia pobierają cele z aktualnej misji. Odtworzenie zapamiętuje wybraną odpowiedź. Po 4 odzywki na osobę, bez powtórki do wyczerpania puli. Kontrakty poboczne zachowują szybkie oddawanie bez rozmowy. Nieużywane historyczne dialogues_tier.js nie jest ładowane.
- Lucia Wolfstein odpowiada za logistykę, projektuje wyposażenie i dba o cywilów. W rozmowach pojawiają się Bach i kwaśne jabłko. Portret trader4.svg otrzymał łagodniejsze rysy, krótszą fryzurę, nową dłoń i mniejsze jabłko. Val konsekwentnie używa męskich form w aktywnych rozmowach.
- Sortowanie przechowuje UID i poziom każdego egzemplarza broni, włącznie ze stanem uszkodzenia. Nie odtworzy utraconych danych z zapisów wykonanych po błędnym sortowaniu.
- Wybory fabularne pozostają trwałe, usunięto filtr towarów dla nowych i starych zapisów, również w zakupach zestawów. Wybrany kontakt zyskuje 15 reputacji i daje 6% rabatu na zmienne ceny. Nowa kara u drugiego kontaktu to do 5 punktów na dwa rajdy, z ochroną poziomu. Wcześniej rozliczona reputacja pozostaje bez zmian.
- W rajdzie pomijane są odległe kafle i obiekty poza kamerą z marginesem na wstrząsy. Kolizje, maska cieni i rozdzielczość pozostają bez zmian.
- Testy Node z symulacją DOM i Canvas objęły 49 rozmów, 98 gałęzi, 640 odzywek, progresję 171 zadań, 137 pomieszczeń, zapis po sortowaniu, ofertę i przywracanie reputacji. Test podłogi stołówki 3040 × 1800 przy widoku 847 × 494 dał 323 wywołania fillRect zamiast 2588 przy identycznych 225 widocznych prostokątach. Nie mierzono FPS na sprzęcie gracza.

## v.1.106.12 – wspólne okno schronu i wektorowe portrety

- Przycisk „Terminal i moduły” otwiera okno dialogowe w grze. Pokład zawiera kajutę i siedem stacji z zachowanymi scenami SVG. Stacje pokazują stan rozbudowy i rezerwacji. Wewnątrz działa pasek przełączania modułów.
- Wymagania, rezerwacje, ulepszanie, produkcja i zbiór plonów działają w tym samym oknie. Usunięto dawne osobne ekrany. Po craftingu aktualizują się wymagania. Przy braku miejsca plony pozostają do odebrania, a nieudany crafting nie zużywa materiałów.
- Osiem portretów w assets/crew/trader1.svg do trader8.svg składa się z figur i ścieżek wektorowych. Poprzedni atlas PNG usunięto. Zmiana obejmuje sklep, profil, rozmowy i pocztę. Format zapisu pozostaje bez zmian.
- Przejrzano render portretów w Inkscape. Testy z symulowanym DOM objęły zakładki, moduły, produkcję, zbiory, rezerwacje i zapis decyzji. Układ w przeglądarce wymaga oceny na urządzeniu.

## v.1.106.11 – schron i załoga

- W schronie otwórz Terminal. Pokład zawiera siedem interaktywnych scen bocznych. Funkcja deckScene w js/deck.js buduje SVG bez obrazów rastrowych. Zmieniają się oświetlenie, wskaźniki i wyposażenie. W hydroponice płynie woda, radar skanuje sektor. Kajuta pokazuje komfort wynikający z sumy poziomów stacji. Odpoczynek przywraca dodatkowo do 20% maksymalnych HP.
- Rynek losuje jedną ofertę na stan licznika rajdów z szansą 35%. Dostępne są trzy różne partie, każdą można kupić raz. Dotychczasowy marketMult wciąż zmienia ceny po rajdzie w zakresie 85–120%. Nie symuluje ilości zapasów.
- Osiem statycznych portretów w assets/crew.png. Sklep, profil i rozmowy korzystają z tych samych pól ilustracji. Lucia Wolfstein zachowuje identyfikator trader4. Zaktualizowano też stare rozmowy, nazewnictwo i formy żeńskie Jany Vane.
- Poczta przechowuje 40 ostatnich odpowiedzi. Trzy trwałe decyzje wymagają obu kontaktów. Wybrana strona zyskuje 15 reputacji i daje 6% zniżki na towary ze zmienną ceną. Druga traci do 5 reputacji i wycofuje jeden towar. Skutki słychać w radiu.
- Cztery zestawy obejmują siedem slotów, układ plecaka i kieszeni. Przywracanie na kopii stanu zachowuje ulepszenia. Braki są wyceniane według najtańszej odblokowanej oferty. Zmiany poziomu broni i wydatki wymagają potwierdzenia. Pojemniki zachowują aktualną zawartość.
- Rezerwa dotyczy ilości materiałów potrzebnych do kolejnego poziomu modułu. Chroni przed sprzedażą, craftingiem, innymi ulepszeniami i pakowaniem zestawu. Ręczne przenoszenie i oddawanie zadań pozostaje dostępne.
- Atlas pokazuje trudność, wymagania i aktywne misje. Radio ma trzy częstotliwości, szyfr, sygnały Web Audio i opcjonalny głos systemowy. Tablica śledcza pozwala spinać dokumenty własnymi notatkami. Sześć odznak odblokowuje tytuły i akcenty kolorystyczne. Stan pod save.deck11.
- Sprawdzono składnię, strukturę siedmiu SVG, symulację 171 zadań i testy terminala z atrapą DOM w Node. Do sprawdzenia na urządzeniu pozostają układ graficzny, odtwarzanie mowy i odbiór animacji. Inspekcja broni oraz zakończenia pozostają poza tą wersją.

## v.1.106.10 – światło i wydarzenia w rajdzie 2D

- Maska cienia jest sumą rzutów tylnych krawędzi przeszkód. Skrzynie, meble, ściany i ich oznaczenia odsłaniają się fragmentami. Test widoczności środka nadal służy do interakcji. Nie służy już do ponownego rysowania całego mebla.
- js/raid10.js ładuje się przed raid8.js. Losowania zapisuje raid.events10. Wydarzenia pomijają trening i testy, start, ewakuację, pokoje z blokadą i bossami. Potrzebują odpowiednio dużo miejsca i czasu w pokoju.
- 79. Jedno losowanie na mapę od trudności 3, 5% na dwóch elitarnych strzelców. Po co najmniej 4 s w pomieszczeniu wchodzą poza polem widzenia.
- 81. 25% na dostawę na Wedze-7 i Posterunku Chóru. Zieloną skrzynię otwiera X. Zawiera apteczkę, 30 sztuk 5,56 mm i ACR-K lub opatrunek hemostatyczny.
- 85. 18% na rannego. Nie jest celem walki i nie ma puli HP. Z bliska H zużywa jeden bandaż. Jednorazowo daje 45 XP i apteczkę na ziemi.
- 86. 22% na trzy echa Szeptu na Wedze-7, Posterunku Chóru, w Ruinach Fabryki Helix i na Neptunie. Obraz i dźwięk bez obrażeń. Dokumenty „Po trzecim sygnale” w Sercu Sygnału na Neptunie i „Sprawdzić odstępy” w Pokoju Kontroli Helix. Oba trafiają do Dokumentacji i zestawu devLore z Object.keys(DOCUMENTS).
- 89, 90, 92 i 93. Dolny HUD pokazuje HP, KON (średnia sytości i nawodnienia), sylwetkę kategorii broni, nazwę i zapas amunicji. Łuk wskazuje kierunek ataku. Przyrosty XP sumują się w krótkich odstępach.
- 96. Po pokonaniu bossa kamera przez 2,2 s przybliża się i wraca. Pojawia się podpis ze smugą iskier. Ustawienie ograniczenia ruchu wyłącza najazd. Ewakuacja z punktu 99 bez zmian.
- Modele przeciwników mają kierunkowe sylwetki, animowane kończyny, wyposażenie, pazury lub skrzydła. Zachowano osobne efekty bossów i zjaw.
- Weryfikacja w Node z symulowanym DOM i Canvas objęła 137 układów, losowania, nagrodę, łup, modele, kamerę i geometrię cieni. Do oceny na sprzęcie pozostają wygląd i płynność.

## v.1.106.9 – stabilizacja cieni, kontrakty i skalowanie


## Rajd i ekran

Promienie widoczności przechodzą przez narożniki przeszkód i po obu ich stronach. Kamera zachowuje ułamkowe położenie. Dla małych okien plecak wysuwa się nad planszę, a dłuższe panele można przewijać. Układ odniesienia to 1680 × 1050.

## Progresja

- W 10 kontraktach Tier 0 przedmioty oznaczone Q po udanej ewakuacji trafiają do postępu odpowiedniego zadania. Zwykłe towary Tier 0 nadal można przynieść z magazynu.
- Główne misje zachowują ilości zapisane przez autora. Zniknął mnożnik zależny od miejsca handlarza w pliku. Zlecenia z dodatkowymi celami mają gwarantowaną minimalną wypłatę. Wartość nagród rzeczowych wlicza się do rozliczenia.
- Minimalna łączna wartość nagrody wynosi 105%, 110% lub 115% wartości katalogowej oddawanych rzeczy dla Tier 0, 1 i 2. Dla głównych bez przypisanego tieru jest to 105%. Do minimum wliczamy dodatkowo 120 kr za minigrę, 60 za ewakuację, 50 za cel eliminacji i 45 za każdy przedmiot fabularny. Gdy wcześniejsze wynagrodzenie z danych jest wyższe, zostaje zachowane. Ceny rynkowe mogą odbiegać od wartości katalogowej.
- Progi reputacji wynoszą 210, 500 i 800. Val zachowuje pierwszy próg 180. Ukończenie pięciu zleceń Tier 0 daje 210 punktów. Pięć kolejnych z Tier 1 daje 290. Misje główne pozwalają awansować wcześniej.
- Dostęp do handlarzy nadal zależy m.in. od samouczka, umiejętności, eliminacji, łączności i pokonania Matki Archiwum. Archiwum wymaga Tier 3 u Vane oraz przejścia z kopalni. Kopalnia ma też samodzielną ewakuację windą.
- Po kliknięciu aktywnego zlecenia w dzienniku priorytet ma dostępna mapa z niewykonanym celem. Filtr uwzględnia też przedmioty i ewakuacje.
- Wczesny terminal Val znajduje się w Pokoju Kontroli Fabryki Helix. Wymagania późniejszych zadań ponownie wskazują m.in. Archiwum, klinikę, zbrojownię i kopalnię.
- Gdy brakuje przedmiotów z poniższej listy, aktywne zlecenie dodaje je do łupu we wskazanym pokoju. Trzeba je znaleźć i wynieść.

| Przedmiot | Mapa | Pomieszczenie w danych | Maks. sztuk na rajd |
| --- | --- | --- | ---: |
| Ogniwa plazmowe | Fabryka Helix | furnace | 24 |
| Karabinek Nova-7 | Fabryka Helix | storage | 1 |
| Płyta tytanowa | Wega IV | pump_hall | 1 |
| Szyna | Kopuła Nowy Ereb | quarantine_lab | 2 |
| Opaska uciskowa | Kopuła Nowy Ereb | quarantine_lab | 3 |
| Uszkodzony pancerz | Kopuła Nowy Ereb | concourse | 1 |
| Klucz francuski | Kopuła Nowy Ereb | vent_tunnel | 1 |

## Aktualizacja

Najlepiej ukończyć rozpoczęty rajd przed podmianą plików. Identyfikatory misji pozostają te same. Cele aktywnych zadań mogą wskazywać inne lokacje. Nagrody za zakończone zadania nie są przyznawane ponownie.

## Zakres testów

Symulacja warunków oddania 171 zadań z dostarczonymi przedmiotami i spełnionymi warunkami postaci. Test ewakuacji z przedmiotem Q na Tier 0. Test geometrii cienia dla 500 pozycji przy pojedynczej przeszkodzie. Symulacja przeliczania skali w dziewięciu rozmiarach okna. Bez wizualnej weryfikacji w przeglądarce i pełnej rozgrywki od początku kampanii.


## v.1.106.8 – wnętrza i walka w rajdzie 2D
- Dotychczasowe przejścia między węzłami. Wewnętrzne ściany, pawilony, wnęki i wyposażenie tematyczne. Aleja Handlowa ma cztery lokale i wyspy na pasażu.
- C przytrzymane daje skupienie i zbliżenie, F przełącza latarkę. Awaria zasilania trwa 14 s. Ściany zasłaniają cele i blokują ogień. Cienkie drewno osłabia pocisk, metal może go odbić.
- Leczenie trwa 1,65 s. Z, strzał, obrażenia lub zmiana pokoju przerywają je bez zużycia leku. Adrenalina i ogłuszenie po utracie co najmniej 18% maks. HP.
- X przy ciele lub meblu. Zawartość odkrywa się stopniowo. Shift+R w otwartym oknie zabiera łup. Sejf wymaga zestawu wytrychów w plecaku, bez zużycia. Dodatkowe skrytki od Percepcji 9.
- Esc otwiera ustawienia dźwięku. Oddech po dłuższym biegu korzysta z istniejącego ruchu. Bez nowego sprintu.
- Moduł js/raid8.js jest wczytywany przed raid.js.

## v.1.106.7 – walka 2D
- Stabilizacja po zatrzymaniu, odrzut serii, celownik i sygnały trafienia, krótsze kroki kolizji, odskok strzelców. Dźwięk walki można wyłączyć przez Esc.

## v.1.106.6 – poziomy broni z rajdu
- Loot broni: poziomy 1–3 (60/30/10%), także w kontenerach 2D i na ziemi. Zachowanie poziomu przy przenoszeniu i ewakuacji.

## v.1.106.4 – czerwone drzwi zamknięte kartą dostępu
- W widoku 2D drzwi prowadzące do pomieszczenia z `keyLock` są czerwone, mają widoczną kłódkę zamiast zwykłej strzałki.
- Po podejściu do takich drzwi pod postacią pojawia się komunikat „Brak karty dostępu: [nazwa karty]” albo „Otwórz korzystając z karty [E]”, zależnie od zawartości plecaka.
- Klawisz E próbuje otworzyć drzwi; karta jest zużywana zgodnie z dotychczasową logiką `move()` w `js/raid.js`. Automatyczne wejście ruchem w zamknięte drzwi jest wyłączone, aby gracz mógł zobaczyć komunikat.
- Dotyczy wszystkich pokoi `keyLock`, w tym Skarbca Kopuły Tytana, Archiwum Wegi-7, Gabinetu Inżynierów Helix i Skarbca Dyrygenta na Posterunku Chóru.

## v.1.106.3 – pauza rajdu
- Esc w rajdzie otwiera menu pauzy (js/raid.js, setRaidPaused). Gra stoi: v2dLoop ustawia dt=0 (wrogowie, pociski, burza), obraz dalej się rysuje. Strzelanie (spacja i mysz) jest blokowane w pauzie.
- Menu: Wznów (Esc), Celowanie (przełącza tryb Mysz / Auto), Wyjdź z rajdu (dwuklik, tracisz cały łup; używa finish(false) jak przy śmierci, bez sekwencji śmierci) i powrót do schronu.
- Pauza nie działa w trakcie QTE, minigry, walki auto, cutscenki i terminala (ich timery nie zatrzymują się).
- Naprawa: karty dostępu z v.1.106.2 wywalały ekran rajdu (cardLocCountCache i CARD_IDS użyte przed inicjalizacją). Przeniesione do lokalnych stałych w funkcjach.

## v.1.106.2 – karty dostępu i klucz Skarbca
- Karty dostępu (card_dome, card_vega, card_helix): każde miejsce dropu (pokój lub wróg z tabelą zawierającą kartę) daje 3%/N szansy, gdzie N to liczba miejsc dla tej karty. Łącznie 3% na kartę. Liczenie: cardLocCounts / cardBonusFor (js/raid.js). Miejsca: Kopuła 40, Wega 3, Helix 16.
- Karta Skarbca Dyrygenta (choir_key): gwarantowana raz na rajd na mapie ze Skarbcem (tau_e_colony) w losowym pokoju z lootem (raid.keyNode). Wypadanie z wrogów wyłączone.

## v.1.99.95 – skala na dużych ekranach (laptop), bez zmian dla TV 200–300%
- Schron (js/hideout.js, fitHubScreen): gdy wysokość okna >= 900 px, skala = szerokość okna / szerokość schronu (do 1.3), a wysoka zawartość (ekwipunek) przewija się wewnątrz kontenera (maxHeight + overflowY). Wcześniej na 1050 px wysokości ekwipunek kurczył się do 0.82 i zostawiał puste marginesy.
- Małe okna (wysokość < 900 px, np. TV 200–300%) działają jak w 1.99.91: skala dopasowana do wysokości i szerokości, min 0.4.
- Rajd (js/raid.js, fitRaidScreen): skala także w górę (do 1.3), już tylko gdy na to pozwala wysokość i szerokość.
- Pomiar headless: 1680x1050 schron 1.3 (wypełnia szerokość), ekwipunek 1.3 z przewijaniem; 1920x1080 schron 1.3; 1280x720 schron 0.77, rajd 0.96; 960x540 schron 0.56, rajd 0.72; 640x360 schron 0.4, rajd 0.45 (wartości jak w 1.99.91 dla małych okien).

## v.1.99.94 – Poradnik obok Menu Głównego
- Przyciski Menu Główne (szeroki) i Poradnik (wąski, mniejsza czcionka) są w jednym wierszu (hideout.html, .hub-row-menu), tak jak Ekwipunek i Dokumentacja (flex 4 / flex 1).
- Pomiar headless: Menu Główne 363 px, Poradnik 93 px, ten sam wiersz.

## v.1.99.93 – pomoc dla nowych graczy w schronie
- Przewodnik (js/hideout.js, BASE_TOUR_STEPS) ma 10 kroków: dodano Umiejętności, Dokumentację i wiki (przycisk W). Krok bez elementu na ekranie jest pomijany.
- Przycisk „Poradnik” w hubie (restartBaseTour) odtwarza cały przewodnik od początku w trybie czytania (baseTourReplay, przycisk Dalej, bez czekania na zadania).
- Dokumentacja (hideout.html, #docs-guide): stały opis działów, sterowania w schronie i w rajdzie, wiki i Poradnik.
- Podpowiedzi (atrybut title) na przyciskach hubu.
- Test headless: przewodnik startuje automatycznie (1/10), Poradnik odtwarza krok 1 z Dalej, blok w Dokumentacji i podpowiedzi obecne.

## v.1.99.92 – cutscenki bez pomijania, 3 s na terminalu przed rajdem
- Sceny (js/cutscene.js) nie da się przerwać klikiem: usunięto ov.onclick i licznik skippable.
- Scena wejścia na mapę (enter → brief, ekran procedury z terminalem; js/raid.js): po zakończeniu brief nakładka zostaje (hold: true) i po 3 s jest zdejmowana (csRemove), dopiero wtedy gracz widzi rajd.
- Test headless: nakładka widoczna przez całą scenę i po próbie kliknięcia w 2. sekundzie; znika po ok. 13 s od startu.
- Nie zmieniono samouczka (tutorial_intro) – jego scena nie ma ekranu z terminalem. Jeśli ma mieć 3 s, to osobna zmiana.

## v.1.99.91 – skalowanie przy wysokim DPI (200–300% w Windows)
- Problem: przy skali 200–300% okno przeglądarki ma mało pikseli CSS (np. 960×540 albo 640×360), a dopasowanie gry liczyło tylko wysokość. Szerokość nie była brana pod uwagę, więc ekran wychodził poza okno.
- Schron (js/hideout.js, fitHubScreen): zoom = min(1, wysokość, szerokość), minimum 0,4. Przy bardzo małym oknie (zoom 0,4) kontener schronu przewija się w środku (maxHeight, overflowY).
- Rajd (js/raid.js, fitRaidScreen): ta sama zasada, minimum 0,4, a sejf/plecak w trybie zwartym dalej według wysokości.
- Test headless: 960×540 (hub zoom 0,56, raid 0,72), 640×360 (hub 0,4 z przewijaniem, raid 0,45), 1280×720 (hub 0,77, raid 0,96), 1920×1080 (bez zmian).
- Nie sprawdzono na prawdziwym telewizorze i w trybie 2D przy 640×360.

## v.1.99.90 – kierunek postaci: kursor stoi 4 s → WASD
- Gdy kursor nie przesunie się o co najmniej 6 px od ostatniego punktu zakotwiczenia przez 4 s, postać przestaje celować w kursor i obraca się zgodnie z WASD (js/view2d.js: v2dCursorAnchor, cursorIdle, pętla v2dLoop). Ruch kursora o 6 px lub więcej przywraca celowanie w kursor.
- Śledzenie na surowych współrzędnych ekranu, więc ruch kamery nie udaje ruchu kursora.
- Test headless: kursor stoi 4,6 s, W → kierunek (0, -1); po ruchu kursora → kierunek w stronę kursora.

## v.1.99.89 – magazynek karabinu: prostokąt zamiast klina
- Magazynek (js/cutscene.js, scena brief) ma prosty prostokątny kształt z pionowymi żebrami, zamiast ukośnej, zaokrąglonej bryły.

## v.1.99.88 – karabin w intrze: odtworzony wg referencji (współrzędne z pikseli)
- Karabin (js/cutscene.js, scena brief) narysowany ponownie na podstawie współrzędnych z zrzutu referencyjnego: tłumik z kołnierzem, lufa, latarka po lewej, osłona z gniazdami M-LOK, przedni chwyt, celownik bordowy z pierścieniami po prawej, odbiornik, magazynek wystający w lewo na wysokości odbiornika, osłona spustu, chwyt pistoletowy tan, kolba kremowa z ramą oliwkową i płytą.
- Górę i długość karabinu ustawiono jak na referencji (80 px i 575 px z 767 px). Płyta stojaka jest prawie tłem, a belki mocujące na wysokości referencji.
- Różnice: rysunek jest płaski (bez cieniowania, obrysów i przezroczystości referencji). Nie jest to kopia 1:1 pikselowa.

## v.1.99.87 – karabin w intrze: magazynek i chwyty jak na referencji
- Magazynek oliwkowy skrócony do prostokąta (wystaje w lewo na wysokości odbiornika), chwyt pistoletowy i przedni chwyt tan tuż pod nim, osłona spustu przy odbiorniku, kolba tan sięgająca dołu (js/cutscene.js, scena brief).
- Poprzedni zrzut był nieaktualny (serwer nie działał), więc poprawka została sprawdzona dopiero teraz, na świeżym renderze.

## v.1.99.86 – karabin w intrze na mapę (scena brief)
- Karabin na stojaku (js/cutscene.js, scena brief) narysowany od nowa według układu z referencji (rysowany od zera, bez kopiowania): tłumik z żebrami u góry, przednia osłona z gniazdami M-LOK, celownik optyczny z prawej z czerwoną kropką i niebieskim odblaskiem, magazynek oliwkowy wystający w lewo, tan chwyt pistoletowy i przedni, kolba z tan policzkiem i płytą, pasek nośny, żółta naklejka, złożony bipod.
- Kolory rozjaśnione (korpus #343b46), odbiornik i osłona poszerzone, żeby karabin był czytelny na ciemnym tle.
- Sprawdzone w headless: scena brief, zrzut kadru stojaka. Nie sprawdzono w ruchu animacji.

# HANDOFF – Project Whisper

## STAN PROJEKTU (aktualny)
- Wersja: 1.106.36. Format: 1.<temat>.<numer>. Ten sam temat podnosi ostatnią cyfrę. Nowy temat dostaje nową środkową cyfrę i numer od 1. Nazwa zipa = nazwa folderu. Wersja jest w każdym html (`build-version`).
- Uruchomienie: statyczny serwer (np. `python3 -m http.server`) z katalogu projektu; start w `index.html`.
- Główne systemy: schron (hideout.js), rajd OG (raid.js), rajd 2D (view2d.js, combat2d.js, loot2d.js), wiki (wiki.js), kreator (player.js, appearance.js), dane (data/*.js, dane w items.js, enemies.js, maps.js, traders.js, lore.js).
- Ikony przedmiotów: js/icons.js, ITEM_ICONS. Wszystkie przedmioty poza questowymi mają SVG z 3–6 kolorami (1.99.16). Przy dodawaniu przedmiotu dopisz ikonę, bo bez niej gra pokazuje tekst zamiast grafiki.
- Nazwy broni 1xN i Nx1 w kafelkach: tylko po najechaniu (grid.js, klasa it-narrow).
- Wega-7 (vega): laboratorium pod ochroną, zarażeni tylko w Komorach Badawczych A/B/C (poolOnly), mini-boss Eksperyment K-7 (300 HP, tarcza 2/4 odbudowywana co 6 s, bez faz).
- Wega IV (vega_iv_glacier): bez zmian od czasu ustaleń użytkownika.
- Paczka: bez zduplikowanych folderów (usunięto kopię 1.99.6 w 1.99.15).

## Do sprawdzenia w grze (niezweryfikowane)
- System ulepszania broni (1.99.102–113): rusznikarz, naprawa, karta ulepszenia, animacja 12 s (devW1 / devW1x) – tylko podgląd headless, nie w grze.
- Nazwy broni Nx1 po najechaniu (1.99.17) – tylko test na zrzucie, nie w grze.
- Ikony 1.99.16: kontrast na kafelkach w ekwipunku i plecaku.
- Mini-boss Eksperyment K-7 w pełnym przebiegu walki (tarcza, wejście do pokoju 1.25×).
- Cutscenka samouczka przed startem (1.97.x) – sprawdzona tylko headless.
- Ogniwo paliwowe jako moduł zasilania (1.99.14) – wygląd na ciemnym kafelku.

## Otwarte pomysły / nie zrobione
- Obrazy map (PNG) są duże (titan_mines 3,2 MB, titan_dome 2,8 MB, exodus 2,5 MB). Możliwa konwersja do WebP lub zmniejszenie, po akceptacji użytkownika (wpływa na wygląd).
- Oferta orbitalna (implant) z wpisów 1.93.86/87 nie istnieje w kodzie tych wersji; zob. wpisy 1.97.x.

---

## Aktualizacja v.1.106.1
- Panele rajdu zwijają się po przejściu ok. 420 px (odległość), a nie od razu po ruchu. Dotknięcie czegokolwiek w panelach zeruje licznik. Strzał i bezczynność (6 s) nadal chowają panele, a kłódka blokuje chowanie.

## Aktualizacja v.1.105.1
- Małe pokoje powiększone o 40% (720x420 → 1008x588). Kamera śledzi postać także w małych pokojach.
- Duże pokoje powiększone o 20% (mnożnik rozmiaru ×1,2; Serce Sygnału też).
- Kamera oddalona o 15% (widok 847x494 zamiast 720x420, ten sam obszar ekranu).

## Aktualizacja v.1.104.1
- Panele rajdu (nagłówek, terminal, plecak, wyposażenie) chowają się same: przy ruchu (WSAD/strzałki), strzale (klik w świat, SPACJA) i po 6 s bez dotykania paneli.
- Kłódka w lewym górnym rogu rajdu blokuje chowanie: panele zostają otwarte, aż kłódkę wyłączysz.

## Aktualizacja v.1.103.1
- Rajd: nagłówek (pokój, statystyki) i terminal chowają się u góry, plecak i wyposażenie z prawej. Wysuwają się po najechaniu kursorem na górną / prawą krawędź albo po kliknięciu zakładki (przypięcie). Schowane panele oddają miejsce ekranowi rozgrywki (js/raidpeek.js, zakładki #peek-top / #peek-right).

## Aktualizacja v.1.102.5
- Klik w zadanie z mapą otwiera teraz widok galaktyki, układu i planety (np. Schemat Tytana), a potem szczegóły mapy. Wcześniej otwierał tylko szczegóły mapy.

## Aktualizacja v.1.102.4
- Klik w zadanie z lokacją (np. ewakuacja z mapy, przedmiot questowy na mapie) w dzienniku na ekranie wyboru rajdu otwiera tę mapę. Gdy zadanie ma kilka map, wybór jest losowy.

## Aktualizacja v.1.102.4
- Klik w zadanie z lokacją (np. ewakuacja z mapy, przedmiot questowy na mapie) w dzienniku na ekranie wyboru rajdu otwiera tę mapę. Gdy zadanie ma kilka map, wybór jest losowy.

## Aktualizacja v.1.102.3
- Najechanie myszką na dziennik zadań płynnie powiększa go o 25%.

## Aktualizacja v.1.102.2
- Zmiana względem 1.102.1: dziennik nie jest już obok mapy, tylko nałożony na nią (prawy górny róg) i pomniejszony o 33%.

## Aktualizacja v.1.102.1 (dziennik obok mapy)

- Ekran wyboru rajdu: dziennik zadań zawsze otwarty po prawej stronie mapy, w wyglądzie [J]. Pokazuje wszystkie aktywne zadania, ich lokacje i postęp. Wiersze są tylko informacyjne: kliknięcie nie przenosi na planetę.

## Aktualizacja v.1.101.2
- Przycisk powrotu „← Wróć” w lewym górnym rogu każdego ekranu (js/navback.js, styl .scr-topbar/.scr-back). Dotyczy Schronu (ekrany hub-*), menu głównego (zapisy, ustawienia, info) i kreatora postaci (kroki 1–4). Ekran główny Schronu nie ma przycisku powrotu.
- Ekranu rajdu nie zmieniano: wyjście w trakcie rajdu to porzucenie łupu, więc powrót ma osobny mechanizm.

## Aktualizacja v.1.100.1
- Audyt questów: zadania nie wskazują już map zablokowanych (odblokowanie handlarza, transit, kod, Vega, Hash). Dotyczy też misji głównych (zamiana na otwartą mapę tego samego tieru) i wyjść/przedmiotów na Kopalni Prometeusza (tylko przejście).
- Zasięg map zadań zwykłych: tier + 1 (wcześniej tier + 2), np. zadania tier 0 idą tylko na Kopułę Tytana.
- Nagrody zwykłych zadań bez przedmiotów fabularnych: kredyty w widełkach 0,8x–2,5x wartości wymagań (mnożnik 1 / 1,2 / 1,4 dla tier 0 / 1 / 2; minimum 150 / 400 / 900 kr). Przedmiot nagrody wart ponad 2,5x wymagań zamieniany na kredyty. Główne misje tylko podnoszą nagrodę do 0,8x wartości wymagań.
- Rusznikarz (Karras) ma w ofercie ogniwa plazmowe (ammo_plasma), potrzebne w misjach głównych; wcześniej nie miały źródła.
- Odrzucone przez użytkownika (nie robić): ubezpieczenia, tarcze/osłony, flea market, modyfikacje broni, stamina.

## Aktualizacja v.1.99.124
- Dziennik ekspedycji: mały przycisk obok Misji Handlarzy (styl jak Dokumentacja), ekran z ostatnimi 30 rajdami (mapa, wynik, zabójstwa, XP). Zapis w finish() (raid.js), save.log.
- Moduł Crafting przebudowany: każdy przepis pokazuje materiały (zielone = są, czerwone = brakuje), przyciski ×1, ×5 i Maks; craftN(id, n) z limitem materiałów.
- Odrzucone przez użytkownika (nie robić): ubezpieczenia, tarcze/osłony, flea market, modyfikacje broni, stamina.

## Aktualizacja v.1.99.123
- Animacja: tekst przy porażce ma ciemne tło w ramce.

## Aktualizacja v.1.99.122
- Animacja: ręka z butelką na wierzchu (przed tułowiem); przy porażce szary tekst obok głowy („Kurwa... Wybacz, ale coś poszło nie tak...”) i +1,5 s przed ruchem do butelki.

## Aktualizacja v.1.99.121
- Animacja: lewa proteza podnosi butelkę z blatu (po podejściu rusznikarza) i unosi ją do szyi; butelka jest w dłoni, nie teleportuje się. Ręka ma przeguby (ramię + przedramię).

## Aktualizacja v.1.99.120
- Animacja: butelka przy piciu celuje w szyję rusznikarza (za głową), szyja grubsza, głowa lepiej połączona z tułowiem.

## Aktualizacja v.1.99.119
- Animacja: butelka przy piciu idzie za głowę rusznikarza (od strony postaci, nie widza); przy zniszczeniu broni nie ma hologramu nad bronią.

## Aktualizacja v.1.99.118
- Animacja: naprawiony błąd zagnieżdżenia SVG (grupa ruchu kończyła się przed tułowiem i głową, stąd nie ruszały się); lewa ręka ma protezę; głowa i ciało pochylają się przy piciu.

## Aktualizacja v.1.99.117
- Animacja: cała postać (tułów, głowa, nogi) idzie do butelki; po scenie znika warsztat i na czarnym tle pojawia się wynik: 1 zielony, 2 niebieski, 3 fioletowy, ø czerwony (poziom przekazywany do animacji).

## Aktualizacja v.1.99.116
- Animacja: przy porażce rusznikarz podchodzi do butelki, podnosi ją, wraca i pije (butelka przed głową, nie za nią). Losowe cyferki i znaczki zastąpione skanem i odsłonięciem wyniku, napis wpływa z rozmyciem.

## Aktualizacja v.1.99.115
- Animacja: butelka whisky większa, stoi na blacie z cieniem i dłonią; przy porażce +5 s, rusznikarz odkłada narzędzie i pije; lampa i cień na ścianie kołyszą się, sekundnik zegara, klucz na ścianie i szczęka imadła drgają.

## Aktualizacja v.1.99.114
- Animacja: głowa wraca płynnie na koniec (wcześniej teleportowała się), lekkie kołysanie głowy i nóg podczas pracy, kubek zastąpiony butelką whisky.

## Aktualizacja v.1.99.113
- Animacja ulepszenia: pasek kończy się równo z wynikiem (9,4 s), rusznikarz kręci śrubokrętem nad bronią, pary unoszą się znad broni po wyniku (zielone przy sukcesie, szare przy porażce).
- Lewa ręka rusznikarza nie ma osobnego ruchu (w tej wersji nie było jej rysunku w pliku). Do zrobienia, jeśli potrzebne.

## Aktualizacja v.1.99.112
- Animacja: rusznikarz pracuje nad bronią (śrubokręt kręci się w ruchu zginającym), głowa zerka na broń w napięciu.

## Aktualizacja v.1.99.111
- Animacja: powolny najazd kamery w trakcie pracy, mikroruch głowy, wyhamowujący wyświetlacz losowania, zróżnicowane iskry.

## Aktualizacja v.1.99.110
- Ramię robocze rusznikarza schowane za płaszczem (stoi tyłem do widza), na wierzchu tylko końcówka narzędzia przy broni.

## Aktualizacja v.1.99.109
- Proteza i rękaw w kolorze płaszcza (bez jaskrawych szwów), mniejszy pasek i okno losowania, pył w świetle lampy, cienie na postaci.

## Aktualizacja v.1.99.108
- Animacja: ręka zgięta w łokciu, włosy na całym tyle głowy, cienie i winieta, grubszy pasek (później zmniejszony w 1.99.109), usunięty kurz.

## Aktualizacja v.1.99.107
- Animacja: rozbudowany warsztat (półki, schemat, zegar, skrzynie, narzędzia), nogi pod płaszczem, więcej iskier i błysków.

## Aktualizacja v.1.99.106
- Komendy podglądu animacji: devW1 (sukces), devW1x (porażka). Bez skutków dla zapisu.

## Aktualizacja v.1.99.105
- Animacja ulepszenia 12 s: rusznikarz od tyłu, czarny płaszcz, proteza prawej ręki, śrubokręt zamiast młota, holo nad bronią w imadle.

## Aktualizacja v.1.99.104
- Animacja ulepszenia ok. 6 s (grzanie, orbita, uderzenie, wynik). Szanse rusznikarza obniżone do 44%/28%/14% (z 40%/25%/12,5%).

## Aktualizacja v.1.99.103
- Animacja ulepszenia dłuższa i z efektami (błysk, iskry, wstrząs przy porażce).

## Aktualizacja v.1.99.102

- Ulepszanie broni: znalezione bronie dostają poziom 1–3 (ø = zniszczona, brak poziomu = brak znacznika).
- Rusznikarz (trader2): ulepszenie 750 kr (od 1.99.104: 44%/28%/14%, wcześniej 40%/25%/12,5%), naprawa ø 1000 kr (gwarancja poziomu 1).
- Karta ulepszenia (darmowe ulepszenie, nie zużywa się przy poziomie 3 ani nie wpływa na ø gdy zniszczona – naprawia do 1).
- Animacja ulepszenia: pierwsza wersja, zastąpiona sceną z rusznikarzem (1.99.105+).
- Efekty: +10/15/20% obrażeń, oszczędność amunicji 3/4/6%; ø: -10% obrażeń i 5% podwójne zużycie.

## Aktualizacja v.1.99.101
- Poziom ulepszenia broni (start): symbol SVG (3 kółka wypełnione do poziomu; ø = czerwony przekreślony). Broń 1x3 i większa: w rogu; 1x2 i mniejsza: w nazwie. Brak poziomu = brak oznaczenia.
- Później dodano (1.99.102+): losowanie poziomu w łupie, wpływ na obrażenia i amunicję, okno rusznikarza, animację, kartę ulepszenia.

## Aktualizacja v.1.99.100
- Duży ekran (wysokość ≥ 900): skala schronu tylko z szerokości (do 1.3). Wysoka zawartość (zlecenia, ekwipunek) przewija się wewnątrz schronu, tekst nie maleje. Na 1680×1050 zlecenia 1.03 zamiast ok. 0.5.
- Małe okna (TV, 1280×720) bez zmian.

## Aktualizacja v.1.99.99
- Duży ekran: schron na 96% szerokości okna, skala do 1.3 dopasowana do wysokości z zapasem 30% (mniej pustego miejsca, większe UI).
- Handlarz: oferta i sprzedaż na całą szerokość. 1680×1050: handlarz bez przewijania (0.97), ekwipunek 1.03 z niewielkim przewijaniem wewnątrz schronu.
- TV (960×540, 640×360) i 1280×720 bez zmian.

## Aktualizacja v.1.99.98
- Handlarz: oferta sklepu i sprzedaż zajmują całą szerokość obok siebie (mniej pustych przerw między panelami).

## Aktualizacja v.1.99.97
- Duży ekran (wysokość ≥ 900): schron szerszy (do 92% okna), skala z szerokości do 1.3, wysokość z zapasem 15% (lekkie przewijanie w schronie). MacBook 1680×1050: ekwipunek 0.82 → 0.94.
- TV (960×540, 640×360) i 1280×720 bez zmian.

## Aktualizacja v.1.99.96
- Schron: skala zawsze dopasowana do wysokości i szerokości okna (bez przewijania), maks. 1.3. Duży ekran nie przewija już wewnątrz schronu. TV (960×540, 640×360) i 1280×720 bez zmian.
- Na 1680×1050 skala to 0.82 (ekwipunek ma ok. 1270 px wysokości); pełne wypełnienie wymaga skrócenia układu ekwipunku.

## Aktualizacja v.1.99.85
- Karabin na stojaku przerysowany według układu z referencji (własny rysunek): tłumik u góry, celownik z prawej, magazynek i chwyty z lewej, kolba na dole.

## Aktualizacja v.1.99.84
- Karabin na stojaku w profilu bocznym: lufa u góry, magazynek, chwyt i chwyt przedni po lewej, kolba na dole, celownik po prawej. Bez wydłużonych, sci-fi kształtów.

## Aktualizacja v.1.99.83
- Karabin na stojaku: szerszy (x1.3), kolory wg referencji (czarny polimer, tan chwyty i kolba, oliwkowy magazynek, czarny celownik z niebieskim odblaskiem); stojak ciemniejszy, rdzawo-brązowy, żeby broń się odcinała.

## Aktualizacja v.1.99.82
- Temperatury w ekranie procedury przejrzane dla każdej mapy: stacje orbitalne ok. +22–23°C; planety wg klimatu (Wega IV -78°C, Tau Ceti f -35°C, Mars -60°C); miasto i szyby pod kopułą ciepłe (+14°C / +6°C).

## Aktualizacja v.1.99.81
- Ekran procedury: szczegółowy pionowy karabin (hamulec wylotu, chłodzona lufa, celownik z pokrętłami, latarka, laser, magazynek, kolba, pasek, zaciski). Temperatura kopuły Tytana: +14°C, archiwum +11°C (miasta pod kopułą, nie -179°C).

## Aktualizacja v.1.99.80
- Ekran procedury: mniejszy monitor z bryłową obudową 3D, ramieniem montażowym od sufitu, zaciskami i śrubami; jeden pionowy karabin na stojaku z dodatkami.

## Aktualizacja v.1.99.79
- Ekran procedury: monitor cofnięty w głąb i przesunięty w prawo, z obramówką; lustro zastąpione stojakiem z karabinami; wiatrak pod sufitem; bluszcz na prawej ścianie.

## Aktualizacja v.1.99.78
- Nowa komenda dev: devIntro1 – odtwarza wejście na Tytan - Kopuła Nowy Ereb i ekran procedury (bez zapisu).

## Aktualizacja v.1.99.77
- Ekran procedury: monitor przykręcony do ściany (śruby, kabel do podłogi, cień obudowy), poświata odbija się na ścianie; lustro z cieniem sylwetki postaci.

## Aktualizacja v.1.99.76
- Po wejściu na mapę (poza samouczkiem i areną): 12 s ekran procedury z POV przy włazie (nazwa mapy, procedura, dźwignia, temperatura, kółka zagrożenia, dodatkowe zagrożenia). Podczas cutscenki sterowanie zablokowane.
- Scena dźwigni w 2D: stage rozciąga się na cały ekran i płynnie wraca (v2dStageFull).

## Aktualizacja v.1.99.75
- Łuki wskazują każdą skrzynkę z łupem w pokoju (poza zasięgiem X), nie tylko najbliższą; łuki o 20% mniejsze.

## Aktualizacja v.1.99.74
- Żółta poświata: promień +25%.
- Subtelny łuk przy postaci wskazuje najbliższy mebel z łupem, gdy jest poza zasięgiem X.

## Aktualizacja v.1.99.73
- Lootowanie w 2D dla nowego gracza: przy meblu w zasięgu etykieta "[X] przeszukaj · N szt."; przeszukany mebel oznaczony "pusty"; jednorazowa wskazówka o żółtej poświacie przy pierwszym łupie (localStorage v2lHintSeen).
- Żółta poświata +33% była już w 1.99.72.

## Aktualizacja v.1.99.72
- Raid: żółta poświata łupu (kontenery) +33% jasności i mienienia się.

## Aktualizacja v.1.99.71
- Handlarz: panele sklepu i magazynu rosną razem z treścią; nic nie nachodzi na terminal pod nimi (naprawa nakładania się elementów).
- Etykiety wersji i nazwa paczki: 1.99.71.

## Aktualizacja v.1.99.70 – przewijanie strony poza raidem
- Przyczyna: body miało height: 100vh, overflow: hidden i wyśrodkowanie w pionie, więc treść wyższa od okna ucinała górę i dół bez możliwości przewinięcia.
- Poza trybem 2D (body:not(.mode-2d)): wysokość auto, min 100vh, wyrównanie do góry, overflow-y: auto. Treść, której nie da się zmieścić (ekwipunek, sklep), przewija się całą stroną.
- Sprawdzone headless: 1280×720 – kółko myszy przewija stronę do końca (scrollY 414 z maks. 414).

## Aktualizacja v.1.99.69 – kamera śledzi postać (cofnięte object-fit: cover)
- Przyczyna: w 1.99.67 canvas 2D miał object-fit: cover, który ucinał krawędzie widoku. Kamera liczy widok 720×420, więc postać mogła wyjść poza widoczny obszar i nie było jej widać.
- Cofnięte do contain (canvas, mapowanie myszy Math.min). Kosztem są paski po bokach na szerokich ekranach; pełne wypełnienie wymaga zmiany rozmiaru widoku kamery (osobne zadanie).

## Aktualizacja v.1.99.68 – TV: brak zagnieżdżonego przewijania, czytelny HUD rajdu
- Poza rajdem #game-container nie jest już obszarem przewijania (max-height/overflow), więc kółko myszy przewija całą stronę po dojściu do końca okna tradera.
- Usunięte wewnętrzne przewijanie paneli tradera i listy ofert (tp-wrap, .panel na handlarzu).
- Dopasowanie zoomu ekranów schronu: minimalny zoom 0.7 (wcześniej 0.9), żeby na TV ekrany mieściły się bez przewijania. Sprawdzone headless w 1920×1080: wszystkie ekrany hub docH = wysokość okna.
- HUD rajdu: pasek telemetrii w siatce (HP | F/W | Prowiant), równe paski, czytelne etykiety; tytuł lokacji nie wchodzi pod przycisk W.
- Etykieta dnia/nocy przeniesiona na dół po środku (nie zachodzi na pasek).
- Przycisk GRAJ bez wyróżnienia (wycofany styl primary-btn).

## Aktualizacja v.1.99.67 – rajd na TV: brak pasków po bokach, plansza na całą wysokość
- Plansza 2D: canvas object-fit: cover (zamiast contain) – obraz wypełnia kadr bez pasków po lewej i prawej. Mapowanie myszy (v2dBindCanvas, mousemove, bufor canvasa) zmienione na Math.max, żeby celowanie zgadzało się z cover.
- Układ rajdu: .raid-layout / .raid-left / #stage2d rosną na całą wysokość ekranu (wcześniej pusty pas na dole, bo #raid-layout nie istnieje w DOM).
- Sprawdzone headless: 1920×1080, 2560×1440, 3840×2160 – brak przewijania strony w rajdzie.

## Aktualizacja v.1.99.66 – rajd na pełny ekran (TV)
- Rajd (raid.html): kontener na całą szerokość i wysokość okna (100vw × 100vh), bez ramki, tła i cienia; treść mieści się bez przewijania strony. Usuwa paski po bokach i scrollowanie na telewizorze.
- Kod: css/style.css, blok #game-container.raid-wide (v.1.99.66).

## Aktualizacja v.1.99.65 – Dziennik zadań: układ i brak migania
- Przycisk DZIENNIK przeniesiony w prawy dolny róg rajdu (nie zakrywa paska HP/prowiantu); panel otwiera się nad nim.
- Migotanie: lista zadań przebudowywana tylko przy zmianie treści (qjSet w journal.js); wcześniej co 800 ms od nowa z animacją.
- Wygląd spokojniejszy: bez animowanej obwódki, skanu i animacji wejścia; mniejszy przycisk.

## Aktualizacja v.1.99.64 – liczba wrogów w dużych pokojach
- v2dRollCount (combat2d.js): duży pokój = 2 (25%), 3 (55%), 4 (20%). Usunięto wcześniejsze 4–8 i 18% na mniej. Małe pokoje bez zmian.

## Aktualizacja v.1.99.63 – oczy wrogów patrzą na gracza
- Oczy/kierunek patrzenia wrogów liczone od pozycji gracza (atan2 do V2D), a nie z en.face, który nie był aktualizowany. Dotyczy domyślnych oczu i detali 5 wybranych wrogów (combat2d.js).

## Aktualizacja v.1.99.62 – wygląd 5 najczęstszych wrogów
- Najczęściej pojawiający się wrogowie w mapach: Wyznawca Chóru, Pusty Szwendacz, Szabrownik Pustkowi, Pusty Pełzacz, Wściekły Biegacz.
- combat2d.js: V2C_DETAILED + v2cDetailEnemy – każdy ma własny detal: Wyznawca (kaptur, pas chóru, złożone dłonie), Szwendacz (postrzępiony obrys, łachmany, odsłonięta kość, żółte oczy), Szabrownik (hełm z wizjerem, lufa, naramiennik), Pełzacz (spłaszczone ciało, cztery odnóża), Biegacz (kolce, smugi ruchu, jarzące się szczeliny).
- Dla tych wrogów domyślne dwie kropki-oczy są pomijane.

## Aktualizacja v.1.99.61 – dziennik: nagłówek w jednej linii
- css/style.css: .qj-title nie zawija się, nazwa mapy w nagłówku mniejsza (96 px).

## Aktualizacja v.1.99.60 – dziennik zadań w rajdzie
- raid.html: przycisk DZIENNIK [J] (#qj-toggle) i panel (#qj-panel) w #raid-screen.
- js/journal.js: pokazuje tylko zadania możliwe na obecnej mapie: "Ewakuuj się z X" gdy X jest w lootcie pomieszczeń mapy (qjItemOnMap), "Wyjdź ewakuacją z" tylko dla tej mapy, "Pokonaj" gdy wróg jest na mapie, "Znajdź" dla przedmiotów fabularnych mapy. Odświeżanie co 800 ms, gdy otwarte. Klawisze J i Esc.
- css/style.css (koniec): wygląd tabletu – obramowanie z animowanym gradientem, narożniki, skan, animacja otwierania (klip z góry), wsuwanie zadań, miganie kropki. Respektuje prefers-reduced-motion.

## Aktualizacja v.1.99.59 – błąd "Cannot read properties of undefined (reading 'uid')" przy śmierci
- Przyczyna: view2d.js (podpis klatki plecaka w v2dLoop) czytał selected.inst.uid, a grid.js ustawia selected = {view, uid}. Wyjątek w każdej klatce zatrzymywał pętlę, więc po śmierci nie było animacji ani przycisku powrotu.
- Poprawka: selected.uid.

## Aktualizacja v.1.99.58 – Wega IV: nowi zarażeni i ludzie, Tau Ceti: nowe zwierzęta
- Wyjaśnienie: Pusci (strain pustka) to zarażeni, tylko mniej agresywni. Zarażeni (infected_*) to furia.
- Wega IV (vega_iv_glacier), 4 nowi zarażeni związani z lodem (strain pustka):
  - Lodowy Szwendacz: rush; po trafieniu gracz zwalnia na 1,5 s (chillSlow).
  - Szronowy Pełzacz: zasadzka spod lodu (stalker).
  - Krio-Pluj: strzela pociskami spowalniającymi (shooter, slow:true).
  - Kriokolos: heavy z tarczą 3 (shield) i zamrażającą strefą przy ładowaniu uderzenia (freezeZone, jak Górnik).
- Wega IV, 2 ludzie z Kroniki Ekspansji: Inżynier Wrót (shooter), Kriotechnik Osady (shooter, pociski spowalniające).
- Tau Ceti f i e (zarażone zwierzęta): Zarażony Kruk Helix (pounce), Zarażony Lis Szumowy (rush).
- Mapy: nowe pole MAP.enemyPool (maps.js) dodaje wrogów do puli mapy; v2dEnemyPool (combat2d.js) je uwzględnia. Dla Wegi IV, Tau Ceti e (factory) i Tau Ceti f (bastion).
- Posterunek Chóru: bez zarażonych (tylko Chór), bez zmian.
- Otwarte: Pusci zostali w Ziemi Genewa, Uran, Neptun i Jowisz (z wpisu 1.99.57) – do potwierdzenia przez użytkownika.

## Aktualizacja v.1.99.57 – wrogowie dobrani do lokacji
- Zarażeni (infected_*) i Górnik Kopuły (infected_brute_miner) tylko na Tytanie (titan_dome, titan_archive, titan_mines).
- Ziemia Genewa (ziemia_clinic): zarażeni zamienieni na Pustych (zombie_*, zombie_brute).
- Stacje orbitalne i podziemia poza Tytanem (uran_armory, neptun_relay, jowisz_depths): zarażeni na Pustych, Syndykat Tytana (titan_raider) na Szabrownika Pustkowi (raider).
- Tau Ceti f Bastion: Pusty Szwendacz zamieniony na Ecruwół (zarażone zwierzęta).
- Wega-7: pula wrogów korytarzy nie zawiera już wrogów z zamkniętych laboratoriów (poolOnly) – v2dEnemyPool (combat2d.js) pomija poolOnly. Zombie zostają tylko w komorach A/B/C.
- Tau Ceti e (Helix) i Posterunek Chóru bez zmian (zwierzęta / Chór).

## Aktualizacja v.1.99.56 – usunięty panel zleceń z okna handlu
- hideout.html: z sekcji Handlarze usunięto panel "[Zlecenia tego Handlarza]" (trader-quests-title, lista zleceń). Zlecenia zostają w Misjach Handlarzy.
- js/hideout.js renderTraderQuestsInShop nie rysuje już nic (brak elementów = wyjście).

## Aktualizacja v.1.99.55 – usunięty id trader-quests-list
- hideout.html: lista zleceń handlarza w oknie handlu nie ma już id="trader-quests-list" (ma klasę trader-quests-list).
- js/hideout.js renderTraderQuestsInShop szuka elementu po klasie w #hub-trader.

## Aktualizacja v.1.99.54 – przewijanie na górę po kliknięciu przycisku
- js/ui.js: po każdym kliknięciu przycisku (capture) strona i #game-container wracają na górę (setTimeout 0). Pomijane: #container-panel, #terminal, .term-input-row i elementy z data-keepscroll.

## Aktualizacja v.1.99.53 – przycisk "Wyrusz na Rajd" w schronie
- Usunięto klasę primary-btn z #btn-hub-raid (hideout.html): przycisk ma teraz wygląd zwykłych przycisków huba, bez wyróżnienia.

## Aktualizacja v.1.99.19 – nazwy po najechaniu dla 1x1, realistyczna amunicja
- Każdy przedmiot 1x1 (nie tylko broń) i broń Nx1/1xN pokazuje pełną nazwę po najechaniu; klasa it-hovername (js/grid.js), reguły CSS wspólne z it-narrow. Wcześniej 1x1 miały 3 pierwsze litery.
- Ikony amunicji przerysowane: ammo9 (mosiężna łuska, okrągły pocisk, nie kształt smoczka), ammo12 (czerwony korpus, złota podstawa), ammo556, ammo762, ammo_magnum, ammo_plasma (ogniwo energetyczne), ammo_rail. Każda 5–6 kolorów.
- Test headless: 14 kafelków it-hovername w schowku, etykieta widoczna po najechaniu.

## Aktualizacja v.1.99.18 – HANDOFF: blok stanu projektu
- Dodano na górze pliku blok „STAN PROJEKTU” (wersja, zasady wersjonowania, główne systemy, ikony, Wega-7/Wega IV, paczka) oraz listę rzeczy do sprawdzenia w grze i otwarte pomysły. Bez zmian w kodzie.

## Aktualizacja v.1.99.17 – nazwy broni „X na 1” tylko po najechaniu
- Błąd: reguła it-narrow obejmowała tylko bronie 1xN (wąskie w pionie). Broń Nx1 (np. Striker 3x1, Pistolet P-9 2x1, Dragoon 4x1) nadal pokazywała nazwę w kafelku.
- Poprawka (js/grid.js): it-narrow dla broni, gdy (w=1 i h>1) lub (h=1 i w>1). Nazwa pokazuje się w dymku po najechaniu.

## Aktualizacja v.1.99.16 – ikony dla wszystkich przedmiotów (poza questowymi)
- Każdy przedmiot nietypu quest (153) ma ikonę SVG z 3–6 kolorami (js/icons.js). Zrobione:
  - 33 nowe SVG dla przedmiotów bez ikony,
  - 24 przerysowane lub przekolorowane (partia 2),
  - 24 przerysowane lub przekolorowane (partia 3), w tym helmet_night (usunięto zdublowany wpis, który nadpisywał nowy SVG),
  - 2 poprawki liczby kolorów (plasma_cannon, pm_military_x23).
- Palety z wcześniejszych poleceń użytkownika (sniper_dragoon, ax2, hack_deck, tytan_woda) zachowane, dodano trzeci kolor.
- Przedmioty questowe (type quest / quest) pominięte; te, które zrobiono wcześniej (titan_med_key, part_coil), zostały.
- Sprawdzone skryptem (153/153 poza questowymi) oraz arkuszem wszystkich ikon.

## Aktualizacja v.1.99.15 – porządek w paczce
- Usunięto zduplikowany stary folder project-whisper-v.1.99.6 z wnętrza paczki (kopia plików, obrazów i HANDOFF). Zmian w grze brak.

## Aktualizacja v.1.99.14 – ogniwo paliwowe jako moduł zasilania, kolejne 30 ikon
- Ogniwo paliwowe (fuel_cell): realistyczny moduł zasilania (metalowa obudowa, rząd ogniw, miedziane zaciski, żółto-czarny pas ostrzegawczy). Bez energetycznych kształtów. Tylko 5 kolorów.
- 30 losowych przedmiotów (seed 20260901): 20 przekolorowanych (infected_tissue, konserwa, doc_skill, ax3, machete, mining_drill, medkit, morphine, rail_gauss, water, rail_cannon, bandage, hemostatic, helmet_recon, helmet_sniper, ammo_crate, warden_blade, plate_heavy, smg, knife_throw) i 10 nowych SVG (titan_ration, decontam_kit, antitoksyna, part_injector, stim_adrenal, meteor_iron, gas_mask, pathogen_clot, ancient_tablet, ointment). Każdy ma 3–6 kolorów (sprawdzone skryptem).
- Kontrast sprawdzony zrzutem na ciemnym kafelku.

## Aktualizacja v.1.99.13 – brudniejsze szmaty i złom, kolejne 20 ikon
- Złom (scrap) i Szmaty (cloth): przerysowane w wersji zniszczonej: poszarpane kontury, plamy, strzępy, rdza (js/icons.js).
- Kolejne 20 losowych przedmiotów (seed 20260815, ITEM_ICONS): 7 przekolorowanych (helmet_night, ammo9, ancient_coin, sol_max, woda_mineralna, ammo_rail, titan_fusion_core) i 13 nowych SVG (titan_filter, titan_med_key, gold_ingot, ore_titanium, fuel_cell, xenonite_crystal, lockpick_set, nanite_serum, val_crystal, part_coil, platinum_wire, holo_portrait, hash_codes). Każdy ma 3–6 kolorów (sprawdzone skryptem).
- Kontrast sprawdzony zrzutem na ciemnym kafelku.

## Aktualizacja v.1.99.12 – 20 losowych ikon, nóż Tanto, nazwy wąskiej broni
- Nóż Tanto (combat_knife): nowa ikona: ostrze z jelcem i rękojeścią po przekątnej (poprzednia wyglądała jak gwóźdź w desce).
- 20 losowych przedmiotów (seed 20260704): 9 przekolorowanych, 11 z nowym SVG (brakowało). Każdy ma 3–6 kolorów. Lista: scrap, cloth, ammo762, helmet_tactical, armor_damaged, access_code, plasma_carbine, bandaz_zbiorczy, sledge_heavy (przekolorowane); ammo_case, pocket_watch, saturn_cola, val_painting, armor_choir, doc_kronika_ekspansji, choir_key, wrench, geiger, val_medallion, val_pearl (nowe SVG).
- Bronie 1×N (type weapon, w=1, h>1): klasa it-narrow (grid.js); nazwa pokazuje się w dymku nad kafelkiem po najechaniu (css/style.css). Przed zmianą nazwa była przycinana.
- Test headless: 4 kafelki it-narrow, dymek z pełną nazwą po najechaniu.

## Aktualizacja v.1.99.11 – kolory ikon wg kategorii (min. 2 kolory)
- Wskazane przedmioty mają teraz kolory z listy (js/icons.js):
  - combat_knife, sniper_dragoon, axe_fire: pomarańcz i czerwień (broń).
  - vest_civil: błękit + jasny akcent (pancerz). Dla spełnienia min. 2 kolorów dodano jasny cyjan/biały akcent.
  - circuit, infected_tendon, data_chip: zieleń, żółć, pomarańcz (części).
  - hack_deck: zieleń i cyjan (narzędzie).
  - ax2: róż i fiolet (akcelerator).
  - tytan_woda: róż i żółć (prowiant).
- Każda z tych ikon ma 2–4 różne kolory (sprawdzone skryptem). Kontrast sprawdzony zrzutem na ciemnym kafelku.

## Aktualizacja v.1.99.10 – kolorowe ikony (10 przedmiotów)
- Losowo wybrane 10 przedmiotów z ITEM_ICONS (js/icons.js) dostało kolorowe ikony zamiast białych (currentColor): combat_knife, vest_civil, sniper_dragoon, circuit, infected_tendon, data_chip, hack_deck, axe_fire, ax2, tytan_woda.
- Kolor dobrany do typu przedmiotu (broń: pomarańcz/czerwień, pancerz: błękit, junk: zieleń/żółć, medyk/prowiant: róż/żółć, akcelerator: fiolet/cyjan).
- Każda z tych ikon ma dodatkowe, lekkie wypełnienie tłem (kółko w kolorze akcentu, krycie 18%), żeby nie zlewała się z kafelkiem.
- Kontrast sprawdzony zrzutem na ciemnym tle kafelka.

## Aktualizacja v.1.99.9 – akcelerator AX: zdejmowanie przez przeciągnięcie do plecaka
- Pole AX (.eq-mod-cell w ui.js) rozpoczyna przeciąganie (startEqDrag w grid.js). Upuszczenie na widok plecaka/magazynu zdejmuje akcelerator (unequipItem). Kliknięcie dalej zdejmuje do magazynu/plecaka.
- Przyczyna "nie da się zdjąć": pole AX jest w rozwijanym panelu Wyposażenie; przy zwiniętym panelu nie da się w nie kliknąć, a w rozwiniętym panel opisu przedmiotu zasłaniał pole. Panel Wyposażenia ma teraz z-index nad opisem (css/style.css).
- Test headless: AX1 założony, przeciągnięty z pola AX do plecaka: slot mod pusty, AX1 w plecaku.

## Aktualizacja v.1.99.8 – naprawa: WASD nie rusza postaci, NaN w świetle
- Przyczyna (błąd mojej zmiany z v.1.99.6): w view2d.js, w inicjalizacji V2D, komentarz "// postać +10%" został wstawiony w środku linii i zakomentował SPEED (i ruch). V2D.SPEED był undefined -> prędkość NaN -> pozycja NaN -> createRadialGradient rzucał wyjątek przy strzelaniu (światło z efektów).
- Poprawka: komentarz zamieniony na /* */, SPEED: 190 znów aktywne.
- Test headless: D przesuwa postać (720 -> 803), prędkość 138, brak błędów.

## Aktualizacja v.1.99.7 – naprawa: po wznowieniu rajdu brak postaci (ciemny ekran)
- Przyczyna: po wznowieniu rajdu (odświeżenie strony) pozycja postaci nie była ustawiana (v2dSpawn nie był wołany). V2D.x był NaN, więc gradient światła w v2dFovEdge rzucał wyjątek i rysowanie przerywało się przed postacią.
- raid.js: przy wznowieniu w 2D, jeśli pozycja nie jest skończona, wołane jest v2dSpawn.
- view2d.js: v2dDraw sprawdza pozycję i w razie potrzeby ją ustawia (zabezpieczenie).
- Test: start TEST RAID, odświeżenie strony, pozycja [720, 420], brak błędów (także przez file://).

## Aktualizacja v.1.99.6 – devTestPlace: akceleratory AX, postać +10%
- devTestPlace (testplace.js): grupa 'Akceleratory (AX)' z przyciskami AX1, AX2, AX3 (dodają do plecaka rajdu).
- Postać: promień V2D.R 12 → 13,2 (+10%, view2d.js). Rysowanie i kolizje idą za tą wartością.
- Zwarcie: zasięg broni białej i pięści +10% (v2cMeleeMerge w combat2d.js, zaokrąglony). Linia celowania i zamach liczą się z tej samej wartości.
- Test headless: R = 13,2; trzy przyciski AX; zasięg wrench 60 → 66, pięści 46 → 51.

## Aktualizacja v.1.99.5 – Hełm balistyczny trafia na slot Hełm
- Przyczyna: typ przedmiotu mógł zostać nadpisany na pancerz (nadpisanie z panelu admina w localStorage 'gameData_overrides' lub stary zapis). Wtedy Hełm balistyczny (helmet_tactical) lądował tylko w slocie Pancerz.
- save.js: po wczytaniu nadpisań typ przedmiotu jest wymuszany z prefiksu id (helmet_ → helmet, armor_ → armor, backpack_ → backpack). Pozostałe przedmioty bez zmian.
- Test headless: equipItem na helmet_tactical działa (slot Hełm). Nie odtworzono błędu z nadpisaniem, bo nie mam Twojego localStorage.

## Aktualizacja v.1.99.52 – przyciski i odstępy poza raidem
- Przycisk powrotu: obrys, wielkie litery, fioletowa poświata po najechaniu.
- Główny przycisk (Graj): fioletowy gradient i poświata.
- Przyciski ghost: przezroczyste z fioletowym obrysem.
- Przyciski na kartach modułów stacji: pełna szerokość, niebieski akcent.
- Rzędy przycisków: spójne odstępy.

## Aktualizacja v.1.99.51 – pola, małe przyciski, podpowiedzi, przewijanie poza raidem
- Pola tekstowe i listy: ciemne tło, fioletowa poświata po fokusie.
- Małe przyciski (.sm) i podpowiedzi (.hint): spójny rozmiar i kolor.
- Paski przewijania: cienkie, w kolorze akcentu.

## Aktualizacja v.1.99.50 – przyciski i tytuły ekranów poza raidem
- Przyciski w panelach i rzędach poza raidem: zaokrąglone, gradient, delikatne uniesienie i poświata po najechaniu.
- Tytuły ekranów: gradient, większe litery, fioletowa linia pod tytułem.

## Aktualizacja v.1.99.49 – styl paneli i kart info poza raidem
- Panele poza raidem: szkło z gradientem, zaokrąglone rogi, cień.
- Karta info przedmiotu (.item-info): ciemne tło z niebieskim paskiem bocznym.

## Aktualizacja v.1.99.48 – nagłówki paneli i wymagania ulepszeń
- Nagłówki paneli w handlarzu: fioletowy romb, linia pod tytułem, wielkie litery.
- Karty modułów stacji: lista wymagań (✓/✗) z przerywanymi separatorami.

## Aktualizacja v.1.99.47 – drobne ozdoby poza raidem
- Handlarz: saldo kredytów jako złoty chip.
- Schron: karty modułów z akcentowym paskiem bocznym, czytelniejszym tytułem i opisem.

## Aktualizacja v.1.99.46 – profil handlarza w oknie
- Opis handlarza nie jest już rozwijany w nagłówku. W nagłówku jest karta: odznaka z inicjałami, nazwa, rola, lokalizacja i przycisk „Profil”.
- „Profil” otwiera osobne okno (#trader-profile-modal): odznaka, tabliczka z lokalizacją, opis, poziom/reputacja/rynek, pasek do kolejnego Tieru, przyciski Połącz się / Odtwórz dialog, zablokowani handlarze, klinika (Dr Vane). Zamknięcie: ✕, klik poza oknem lub Esc.
- Kod: renderTraderProfile / openTraderProfile (hideout.js), style na końcu css/style.css.

## Aktualizacja v.1.99.45 – poprawka zakładek handlarza
- Naprawa: tekst aktywnej zakładki handlarza był czarny na ciemnym tle (nadpisanie tła). Usunięte.
- Opis handlarza bez ramki, zwykły tekst.

## Aktualizacja v.1.99.44 – czystszy nagłówek handlarza
- Zakładki handlarzy: węższe, jednolite obramowanie, wyciszone; opis handlarza w ramce; przycisk „Drzewo handlarzy” kompaktowy.

## Aktualizacja v.1.99.43 – sklep i magazyn obok siebie
- Handlarz: panel oferty (Kup) i panel Sprzedaj stoją obok siebie, każdy przewija się osobno.

## Aktualizacja v.1.99.42 – szerszy sklep, mniejszy przycisk cache
- Okno handlarza (panel oferty) szersze: min(1100 px, 62 vw), żeby wykorzystać wolne miejsce po bokach.
- Przycisk „Wyczyść cache” zmniejszony (czcionka ~0,45 rem, mały padding, półprzezroczysty).

## Aktualizacja v.1.99.41 – porządek w oknie handlarza
- Lista ofert w ramce, nagłówek z tytułem i filtrami oddzielony linią, tabela z przewijaniem (max 260 px) i przylepionym nagłówkiem, czytelne kolumny i podświetlenie wiersza.

## Aktualizacja v.1.99.40 – styl pól handlarza
- Szukajka, sortowanie i checkbox „tylko na co mnie stać” ostylowane w stylu gry (css/style.css, #trader-pricelist).

## Aktualizacja v.1.99.39 – panel QoL przeniesiony na planszę 2D
- Panel #qol-hud (czas, wrogowie, amunicja, ostrzeżenia) jest w obszarze planszy 2D, w prawym górnym rogu, a nie nad panelem plecaka.

## Aktualizacja v.1.99.38 – UI: handlarz, schron, menu, rajd
- Handlarz: pole szukania po nazwie i sortowanie (cena ↑/↓, nazwa A–Z); tabela nie traci fokusu przy pisaniu.
- Schron: wymagania ulepszenia jako lista ✓/✗ z brakującą liczbą kredytów i przedmiotów.
- Menu główne (index.html): większe przyciski i teksty.
- Rajd: w panelu QoL mały licznik czasu rajdu i liczby wrogów w pokoju.

## Aktualizacja v.1.99.37 – QoL: czasy efektów w „EFEKTY & RANY”, subtelny licznik amunicji
- Czasy spowolnienia/spaczenia przeniesione do sekcji „EFEKTY & RANY:” (wiersze .qol-timer, v2qolEffectRows).
- Licznik amunicji: mały, półprzezroczysty napis bez tła.

## Aktualizacja v.1.99.36 – 5 rzeczy QoL (rajd 2D)
- Panel po prawej (#qol-hud): licznik amunicji aktywnej broni palnej, czas spowolnień/spaczenia, ostrzeżenie „PLECAK PRAWIE PEŁNY” (od 95%).
- Czerwony puls ekranu przy HP poniżej 30% (#qol-lowhp).
- Przerywany okrąg zasięgu aktywnej broni palnej wokół postaci.
- Kod: v2qolUpdate / v2qolDrawRange (combat2d.js), wywołanie z v2dHudLive (view2d.js).

## Aktualizacja v.1.99.35 – auto-celowanie tylko w polu widzenia
- Auto-celowanie (SPACJA) bierze tylko wrogów widocznych (v2dEnemyVisible: stożek widzenia postaci), a nie tylko z kadru kamery.

## Aktualizacja v.1.99.34 – krytyk działa też na manekinie
- Poprawka: na manekinie testowym krytyk nie był pokazywany (osobna ścieżka w v2cApplyHit). Teraz pomarańczowy z wykrzyknikiem.

## Aktualizacja v.1.99.33 – krytyk: pomarańczowy z wykrzyknikiem
- Obrażenia krytyczne: kolor pomarańczowy (#f97316), dopisany wykrzyknik, czcionka +10% (13,2 px).
- Krytyk znakowany w rzucie (V2C.lastCrit) i przekazywany do pocisków, orbitów i ciosów wręcz.

## Aktualizacja v.1.99.32 – Orbit: rytm 10, 30, 40, 60, 70…
- Orbit: pociski pojawiają się po strzałach 10, 30, 40, 60, 70, 90… (odstępy 20, 10, 20, 10…).

## Aktualizacja v.1.99.31 – Orbit: przerwa między strzałami +25%
- Pistolet wrócił do stanu sprzed 1.99.30 (błędne zgłoszenie).
- Karabin Orbit: przerwa między strzałami +25% (tylko ten karabin, reszta karabinów bez zmian).

## Aktualizacja v.1.99.30 – pistolet: wolniej, full auto
- Pistolet: czas między strzałami 0,42 → 0,525 s (+25%), tryb full auto (przytrzymanie LPM).

## Aktualizacja v.1.99.29 – Orbit: 3 pociski co 10 strzałów
- Orbit: co 10 strzałów 3 pociski na 2,5 s, z animacją wyrastania z gracza (0,35 s) i zanikania pod koniec.
- Prędkość pocisków Orbit kolejne -15% (łącznie x0,7225 względem bazy).

## Aktualizacja v.1.99.28 – Orbit: pocisk znika po trafieniu
- Orbitujące pociski znikają po trafieniu wroga; promień orbity 2x (R*4.8).
- Prędkość pocisków Karabinu Orbit -15%.

## Aktualizacja v.1.99.27 – Karabin Orbit: orbitujące pociski
- Karabin szturmowy Orbit (rifle_orbit): obrażenia -17,5% (x0,825).
- Co 6 strzałów wokół gracza krążą 2 pociski przez 3 s. Wróg, który ich dotknie, dostaje obrażenia (co 0,6 s na pocisk) i odrzut ok. 16 px (v2cOrbsTick, combat2d.js).

## Aktualizacja v.1.99.26 – manekin zawsze trafiony
- Pocisk trafia manekin zawsze: bez losowego pudła (acc) i uniku, więc nie przelatuje przez niego.

## Aktualizacja v.1.99.25 – manekin stoi w miejscu, DPS z 4 s
- Manekin zablokowany w punkcie startu (reset pozycji także przy rysowaniu).
- Panel obrażeń: suma i DPS liczone z ostatnich 4 sekund (DPS = suma/4).

## Aktualizacja v.1.99.24 – manekin u góry pokoju
- Manekin testowy ustawiany na środku poziomym, w górnej części areny (y = max(140, RH*0.22)), a nie przy krawędzi. Auto-spawn 600 ms po otwarciu panelu w test_arena.

## Aktualizacja v.1.99.23 – manekin testowy w devTestPlace

- Panel TEST RAID: przycisk „Dodaj manekina (nieśmiertelny)” (testplace.js, `testDummy`). Manekin stoi po prawej stronie pokoju, nie umiera i nie atakuje.
- Obrażenia zapisywane w `en.hits` (`v2cApplyHit`, combat2d.js). Obok manekina rysowany jest panel: Ostatni atak, Ostatnie 10 sekund, DPS (suma z 10 s / 10).

## Aktualizacja v.1.99.22 – animacje ukrytych ekranów

- CSS: animacje w ekranach nieaktywnych są wstrzymane (`.screen:not(.active)` → `animation-play-state: paused`), więc nie zużywają klatek.

## Aktualizacja v.1.99.21 – wydajność schronu (magazyn)

- Schron: usunięty `backdrop-filter: blur(8px)` z `#game-container` i `blur(10px)` z paneli (kosztowne przy każdej klatce). Tło zastąpione półprzezroczystym kolorem.
- Schron: `screenNeededHeight` bez `getComputedStyle` (tak jak w rajdzie); zoom zapisywany tylko przy zmianie; obserwator ignorowany podczas dopasowania.
- Pomiar (headless, relatywny): schron ~20 → ~60 kl./s.

## Aktualizacja v.1.99.20 – wydajność (fps, RAM, CPU)

- Rajd: dopasowanie ekranu (`fitRaidScreen`) zapisuje klasy i style tylko przy zmianie; mierzy dzieci do 6. poziomu bez `getComputedStyle`; obserwator reaguje tylko na klasy i jest ignorowany w trakcie dopasowania (wcześniej pętla: ~50 dopasowań w 4 s, klatka ~99 ms, teraz brak dopasowań w stanie ustalonym).
- Pole ground-hold (loot2d.js) zapisywane tylko przy zmianie stanu, nie co klatkę.
- Ticker HUD (`v2dHudLive`): tekst HP, pasek i licznik plecaka zapisywane tylko przy zmianie; siatki plecaka odświeżane tylko przy zmianie zawartości; panel anatomii przebudowywany tylko przy zmianie stanu ciała.
- Schron: obserwator reaguje tylko na klasy (bez childList).
- Helmet/Pancerz: prace anulowane na prośbę użytkownika (samonaprawa slotów z 1.99.4 pozostaje).

## Aktualizacja v.1.99.4 – samonaprawa slotów wyposażenia

- `normalizeSave` (save.js): każdy slot (Pancerz, Hełm, Plecak, broń, akcelerator) sprawdza typ przedmiotu. Zły typ lub nieznany id jest czyszczony, a przedmiot wraca do slotu właściwego albo do magazynu. Dzięki temu hełm nie może zostać w slocie Pancerz z poprzedniego zapisu.

## Aktualizacja v.1.99.3 – bonus obrażeń akceleratorów

- AX: oprócz +10/20/30% dochodzi stałe +2/+3/+4 obrażeń (AX1/AX2/AX3) i +3,5% za tier (AX1 +3,5%, AX2 +7%, AX3 +10,5%). Liczone w `v2cRollDmg` (combat2d.js).

## Aktualizacja v.1.99.2 – hełm na slocie, akcelerator w polu przy broni

- Hełm: przeciąganie na slot Hełm działa. Przyczyna: Personalny Sejf (`#pocket-grid`) przykrywał przedmioty plecaka. Plecak (`#bag-grid`) ma teraz z-index nad sejfem (style.css).
- Akcelerator AX: nie jest już osobnym slotem. Jest polem 1x1 w karcie broni palnej (`.eq-mod-cell` w ui.js), nad przyciskiem Zdejmij. Kliknięcie zdejmuje AX. Zakładanie tylko przy broni palnej o wartości < 1500.

## Aktualizacja v.1.99.1 – poprawki zleceń, celowania, Tau Ceti, akceleratorów AX i postaci

- Wypaczony (warped): szansa 1% na poziomie 1, +0,033% za każdy poziom (`v2dVariantChance()` w combat2d.js; raid.js i wiki.js zaktualizowane).
- Zlecenia i Misje Handlarzy: filtr mapy pokazuje wszystkie mapy (`renderQuestLocSelect()` w hideout.js).
- Oddanie zlecenia: brak wymaganych przedmiotów pokazuje widoczny komunikat; przycisk na karcie jest wyłączony, dopóki przedmioty nie są w schowku.
- Auto-celowanie celuje tylko w wrogów w widocznym kadrze (POV).
- Strzelby: mniejszy rozrzut (shotgun 5.1 → 2.2; mniejszy bazowy rozrzut śrutu).
- Tau Ceti: Szeptoszczury tylko w Ruinach Fabryki Helix; w Bastionie i segmentach Tau Ceti zamiast zarażonych biegaczy/tropicieli są raidery i zombie. Nazwa osady: "Posterunek Chóru".
- Rework wyglądu postaci: `drawPlayerFigure` (appearance.js) rysuje teraz sylwetkę z góry: tułów, barki, ramiona z rękawicami przy broni, głowę z włosami/hełmem i twarzą, plecak, kamuflaż, pancerz i insygnia (zamiast kuli).
- Portret w schronie (`.art.portrait`): rysuje aktualny wygląd i ekwipunek postaci (`renderHubPortrait` w appearance.js, wołane z `renderAll`).
- Postać: tułów przywrócony do poprzedniego kształtu; dodane nogi z butami wychodzące za tułów; głowa przesunięta bardziej do przodu; chód bez podskoków, zamiast tego naprzemienne ruchy rąk i kołysanie (`walk`/`speedK` w drawPlayerFigure).
- devTestPlace: burza wyłączona na stałe (`v2dStormUpdate` pomija `raid.testMode`).
- Nierozwiązane w tej wersji: pozycje wrogów (np. górnik na Neptunie), akcelerator AX1–AX3 (devGunAtt).

## Aktualizacja v.1.98.2 – kreator postaci i świeży start samouczka
- Nowa postać otrzymuje `raidStart = "tutorial"` w danych przekazywanych do `normalizeSave`; `initRaid()` rozpoznaje świeży start i uruchamia tutorialową cutscenkę.
- Kreator: odświeżona hierarchia nagłówków i opisy etapów, czytelniejszy budżet cech, licznik wybranych cech oraz komunikat o bilansie.
- Zalety i wady są prezentowane jako karty z widocznym opisem i efektami; wybór ma stan `aria-pressed`.
- Dodano cechy: Medyk polowy, Mechanik, Strzelec, Krucha kondycja, Drżące ręce, Łatwowierny. Usunięto powtórzoną definicję Pechowca.
- CSS kreatora: responsywne kolumny, lepszy kontrast, focus-visible i obsługa `prefers-reduced-motion`.
- Testy: do wykonania w przeglądarce; build i testy runtime nie zostały jeszcze potwierdzone.

WERSJA: format 1.<duża>[.<mała>]. Duża zmiana podnosi drugą cyfrę o 1 i zeruje małą (np. 1.94.x → 1.95, bez końcowej cyfry). Mała zmiana podnosi trzecią cyfrę o 1 (1.94.0 → 1.94.1). Nazwa zipa = nazwa folderu.
WERSJA: format 1.<duża>[.<mała>]. Duża zmiana podnosi drugą cyfrę o 1 i zeruje małą (np. 1.94.x → 1.95, bez końcowej cyfry). Mała zmiana podnosi trzecią cyfrę o 1 (1.94.0 → 1.94.1). Nazwa zipa = nazwa folderu.
WERSJA: format 1.<duża>[.<mała>]. Duża zmiana podnosi drugą cyfrę o 1 i zeruje małą (np. 1.94.x → 1.95, bez końcowej cyfry). Mała zmiana podnosi trzecią cyfrę o 1 (1.94.0 → 1.94.1). Nazwa zipa = nazwa folderu.

## Aktualizacja v.1.97.9 – samouczek dłuższy (15 s)
- Cutscenka samouczka (js/cutscene.js, csPlay 'tutorial_intro') trwa 15 s zamiast 9,5 s. Cała oś czasu (lot, wybuch, lądowanie, kabina) rozciągnięta proporcjonalnie (TUT_ORIG_DUR = 9.5), bez zmiany kolejności ani kadrów.
- Sprawdzone pomiarem czasu w headless: 15,03 s. Nie sprawdzono wizualnie w grze.

## Aktualizacja v.1.97.8 – samouczek: jedno ujęcie spadania, nowa kabina
- Lot: statek bujа się i przechyla, pył i smugi mkną obok, z dysz ciągnie się długa plazma, kamera drga.
- Wybuch: statek trafiony w rufę, odpadają odłamki, błysk.
- Spadanie i lądowanie to jedno ujęcie bez cięcia: planeta unosi się od dołu, statek koziołkuje, wyhamowuje, dym ciągnie się za nim, podwozie wychodzi i statek dotyka gruntu.
- Kabina: szyba z belkami i stelażem, skrzydło z uszkodzoną gondolą (pęknięcia), konsola z ekranami (wykresy, temperatura silnika, horyzont), przełączniki, lampki, dźwignia przepustnicy, przycisk zapłonu, ręce i hełm pilota. Trzy próby odpalenia: plazma z gondoli za każdym razem mocniejsza, potem zanik do czerni.
- Sprawdzone renderem klatek. Nie sprawdzono w grze.

## Aktualizacja v.1.97.7 – samouczek: nowy statek i widok z kabiny
- Statek przerobiony na sci-fi: smukły klin kadłuba, skrzydła delta, gondole silników z plazmą, szyba kabiny, podwozie. Używany we wszystkich cutscenkach.
- Lądowanie tylko z zewnątrz, statek dotyka gruntu podwoziem. Usunięty błąd z "pływającą" dyszą przy planecie.
- Pilot próbuje odpalić silnik z wnętrza kabiny: ręka naciska przełącznik, czerwone lampki migają, przez szybę widać uszkodzoną dyszę na skrzydle, z której trzy razy strzela plazma. Po ostatniej próbie zanik do czerni.
- Sprawdzone renderem klatek. Nie sprawdzono w grze.

## Aktualizacja v.1.97.6 – komenda devTutMov
- Nowa komenda w terminalu schronu: devTutMov odtwarza cutscenkę samouczka. Bez zmian w zapisie, statystykach i plecaku.

## Aktualizacja v.1.97.5 – osobna cutscenka samouczka (Mars)
- Samouczek ma własne wejście, około 9,5 s, zamiast ogólnego wejścia na planetę.
- Lot: gwiazdy rozciągają się w smugi, statek przyspiesza.
- Wybuch silnika: błysk, fala uderzeniowa, odłamki, wstrząs ekranu.
- Upadek: statek się kręci, ciągnie dym i iskry, planeta (Mars) wyrasta od dołu.
- Lądowanie: pył przy uderzeniu, kamera drga.
- Pilot podchodzi do statku, klęka i próbuje odpalić silnik. Z uszkodzonej dyszy z boku strzelają strumienie, a po nieudanej próbie zanik do czerni.
- Sprawdzone renderem klatek. Nie sprawdzono w grze.

## Aktualizacja v.1.97.4 – wygląd wejścia zgodny z lore
- Ziemia (Laboratorium Genewa): zniszczona po pierwszej fali Szeptu, szary dym i zgaszone miasta, bez czystego błękitu.
- Tytan: księżyc Saturna. Pierścienie są teraz Saturna w tle, nie Tytana.
- Europa (Jowisz): lodowy księżyc z Jowiszem w tle (wcześniej rysowana jak gazowy gigant).
- Neptun (Nadajnik): stacja odbiorcza, wejście do doku w chłodnym świetle.
- Stacje: kolor świateł zależy od stacji (Wega-7 zimny, Tau Ceti f czerwony alarm, Neptun lodowaty).
- Mars, Tau Ceti e/f, Wega IV bez zmian (zgodne z opisami map). Sprawdzone renderem. Nie sprawdzono w grze.

## Aktualizacja v.1.97.3 – wejście zależne od mapy
- Wejście na mapę ma teraz wygląd z mapy (csThemeFor w js/cutscene.js): Mars (wydmy), Tytan (mgła i pierścienie), Ziemia (obłoki), Neptun (pasy i księżyc), Jowisz (pasy i Europa), Tau Ceti e (zieleń, obłoki; kolonia z księżycem), Tau Ceti f (fioletowe kryształy), Vega IV (lód z pęknięciami).
- Stacje (Wega-7, Tau Ceti f Obrona Orbitalna): zamiast lotu nad planetą statek wlatuje do doku, wrota się rozsuwają i zamykają.
- Nieznana mapa dostaje wygląd domyślny. Sprawdzone renderem wszystkich wariantów. Nie sprawdzono w grze.

## Aktualizacja v.1.97.2 – dopracowane cutscenki
- Kadr kinowy: czarne pasy u góry i na dole, winieta, lekkie ziarno.
- Wejście: planeta wsuwa się od dołu z poświatą, statek schodzi z ogonem smugi, wstrząs i błysk przy wejściu w cień.
- Śmierć: ciężkie tętno z czerwoną poświatą, zniekształcone pasy obrazu, zanik do czerni, EKG z kropką i płaską linią na końcu.
- Ewakuacja: ziemia z pyłem, wiązka z iskrami, statek z płomieniem startuje w górę, biały wypływ.
- Nowy rysunek statku (kokpit, światła nawigacyjne, płomień). Sprawdzone renderem klatek. Nie sprawdzono w grze.

## Aktualizacja v.1.97.1 – koniec po śmierci, komendy podglądu cutscenek, dźwignia Tytana
- Śmierć: po cutscence zostaje czarny ekran z samym przyciskiem "Powrót do schronu" (bez UI gry). Na samouczku "Zrestartuj".
- Nowe komendy w terminalu schronu: devDed (podgląd śmierci, przycisk Zamknij) i devEx (podgląd ewakuacji). Bez zmian w zapisie, statystykach ani plecaku.
- Dźwignia na Tytanie: w losowaniu mebli rezerwowana jest strefa wokół dźwigni (view2d.js v2dFurniture). Sprawdzenie headless: wszystkie drzwi i dźwignia dostępne (przed i po zmianie). Nie udało się odtworzyć braku dojścia; jeśli w grze dalej nie da się dojść, potrzebny opis, w którym miejscu.

## Aktualizacja v.1.97 – cutscenki: wejście, śmierć, ewakuacja
- Nowy plik js/cutscene.js: csPlay(kind, done). Pełnoekranowa scena bez napisów, klik po 0,6 s ją przerywa.
- Wejście na mapę (initRaid, świeży start): statek schodzi na planetę, błysk (2,6 s). Pomijane w arenie testowej.
- Śmierć (die): drżenie obrazu, czerwony puls, zanik do czerni, linia EKG (2,8 s). Dopiero potem ekran "Nie żyjesz".
- Ewakuacja (extract): wiązka światła, statek ucieka w górę, biały wypływ (2,8 s). Dopiero potem ekran "Ewakuacja udana".
- Test w headless: sceny się renderują i kończą bez zostawiania nakładki. Nie sprawdzono w grze.

## Aktualizacja v.1.96.24 – włosy z tyłu głowy, oczy na twarzy
- Włosy: ciemny pas wzdłuż tylnej części obrysu (krótkie/długie). Przód głowy zostaje czysty. Zastąpił krążek i półksiężyc, które wyglądały źle.
- Oczy: 0,5 R do przodu, ±0,3 R od osi, promień max(0,9; 0,07 R), krycie 0,6.
- Irokez: pas tylko z tyłu głowy, nie przez twarz.
- Sprawdzone renderem na stronie testowej (duże postaci). Nie sprawdzono jeszcze w grze.

## Aktualizacja v.1.96.23 – włosy w obrysie
- Czapka włosów cofnięta mniej (0,26 R) i o mniejszy promień (0,92 R + 1 px): prawie nie wychodzi poza obrys postaci. Przód odsłonięty.
- Render siatki w rozmiarze gry sprawdzony. Nie sprawdzono w grze.

## Aktualizacja v.1.96.22 – insygnia na barku, włosy wychodzą za obrys, maska na przodzie
- Insygnia: naszywka na barku (bok-tył względem kierunku patrzenia), wystaje ok. 1,5 px poza obrys. Rysowana po włosach. Indeks 1 = brak insygnii.
- Włosy: czapka nie jest już przycinana do czaszki; cofnięta na tył i wychodzi kilka px poza obrys z tyłu. Przód zostaje odsłonięty.
- Maska gazowa: wycinek na samym przodzie (0,6 R, promień 0,4 R), nie na włosach. Zarost i blizna przesunięte na przód.
- Render sprawdzony: duże postacie (R 85) i siatka w rozmiarze gry. Nie sprawdzono w grze.

## Aktualizacja v.1.96.21 – wygląd postaci: oczy, włosy, twarz
- Oczy: dwie bardzo małe (0,05 R), ciemne i półprzezroczyste kropki (rgba 15,23,42, 0,5), wyżej na przodzie głowy. Wcześniej jasne i większe.
- Włosy: czapka cofnięta na tył głowy (przesunięcie przeciwne do kierunku patrzenia), przycięta do czaszki. Usunięty błędny evenodd z dwoma łukami. Irokez: wąski pas od tyłu do przodu. Kręcone: przerywana obwódka z tyłu.
- Twarz: blizna krótka i na policzku; maska gazowa (indeks 2) była w ogóle niewidoczna, teraz rysowana jako ciemny wycinek przy przodzie; gogle to pas przez przód; zarost to łuk na żuchwie (wcześniej z tyłu głowy).
- Render sprawdzony (siatka 5×5 włosy × twarz, pr 28 i pr 14). Nie sprawdzono w grze.

## Aktualizacja v.1.96.20 – poprawki wyglądu postaci
- Włosy: cienki półksiężyc przycięty do głowy (zamiast ciężkiej czapki); irokez to wąski pasek, krótkie kręcone to przerywany brzeg.
- Kamuflaż: subtelne, rozmyte plamy (gradient, krycie 14%) przycięte do sylwetki.
- Oczy: dwie małe szare kropki na przodzie głowy, obracają się z kierunkiem patrzenia (zastępują dawną kropkę).
- Insygnia: przeniesione na lewy dół (włosy jej nie zasłaniają).
- Twarz (blizna, gogle, zarost) rysowana względem kierunku patrzenia.

## Aktualizacja v.1.96.19 – wygląd postaci (pancerz, hełm, plecak widoczne, edycja wyglądu)
- Nowy moduł js/appearance.js: opcje wyglądu (Włosy 5, Twarz 5, Ciało 3, Kombinezon 5 kolorów, Kamuflaż 5, Insygnia 5), zapis w save.appearance (domyślny w normalizeSave), rysowanie postaci drawPlayerFigure.
- Postać w 2D (view2d.js) rysowana z wyglądu i założonego wyposażenia: pancerz (obrys i płyta, kolor wg def), hełm (kopuła w kolorze tint, wizjer), plecak (z tyłu, kolor tint), włosy (bez hełmu), twarz (blizna, maska, gogle, zarost), insygnia (naramiennik).
- Kreator: wybór wyglądu (przyciski cc-appearance-grid, klik = następna opcja), zapis w ccData.appearance i do zapisu postaci.
- Schron: przycisk "Zmień wygląd" w Ekwipunku (hub-inv, nad slotami) otwiera okno z podglądem i zmianą opcji; zmiana zapisuje się od razu.
- Test headless: kreator (zmiana opcji), schron (zmiana, zapis), rajd (rysowanie z hełmem i plecakiem). Brak błędów JS.

## Aktualizacja v.1.96.18 – Wega-7: wrogowie, naukowcy
- Strażnik Laboratorium: HP 70 → 60, obrażenia 8–14 → 7–12 (-15%). Żołnierz Orbitalny: HP 60 → 51, obrażenia 7–12 → 6–10 (-15%). (data/enemies.js)
- Wega-7 (mapa vega): max 2 wrogów w małym pokoju, max 4 w dużym (v2dTryLive, combat2d.js; vegaCap).
- Naukowcy (NPC, v2cDrawNpcs): rysowani w tej samej wielkości i stylu co gracz i przeciwnicy (koło o promieniu V2D.R, fartuch, niebieskie gogle, cień).

## Aktualizacja v.1.96.17 – pokój Eksperymentu K-7 +25%
- Węzeł `exp` w vega: bigScale 1.25 (domyślnie big = 2×). Pokój jest o 25% większy od podstawowego (wymiary liniowo).

## Aktualizacja v.1.96.16 – Eksperyment K-7 bez faz
- Mini-boss (vega_mini_boss, flaga en.miniBoss) nie przechodzi faz: pomijane są v2cBossPhaseCheck (66%/33% HP, minigra rytmu, nieśmiertelność) i czerwone pulsowanie szału przy 60% HP (combat2d.js).
- Zostaje: 300 HP, tarcza 2/4 trafienia odbudowywana co 6 s, bez zmian.
- Test headless: zadane 150 dmg (50% HP) → brak phaseIdx/phaseGame, brak invuln.

## Aktualizacja v.1.96.15 – tarcza blokuje unik
- Wróg z aktywną tarczą (en.shield > 0) nie robi uniku: ani od pocisków gracza, ani od ciosów wręcz. Unik wraca po zbiciu tarczy (combat2d.js, kolizja pocisku i cios w zwarciu).

## Aktualizacja v.1.96.14 – ludzie bez wypaczenia, śrut -70%
- Ludzie (strain human) nie mogą być wypaczeni: warunek w spawnie 2D (combat2d.js, v2dTryLive) i OG (raid.js, startCombat). Wpis w wiki (tabela wypaczonych) pomija ludzi.
- Rozrzut śrutu strzelby: spread 17° → 5,1° (-70%, V2C_WEAPON.shotgun).

## Aktualizacja v.1.96.13 – komenda devFuel
- Nowa komenda terminala devFuel: dodaje 1 ogniwo paliwowe (fuel_cell) do schowka. Wpis w devlist0 (js/hideout.js).

## Aktualizacja v.1.96.12 – pociski, dystansowi po ciosie wręcz, uniki
- Pociski (combat2d.js, rysowanie): zamiast cienkiej kreski smuga z gradientem (ogon znika), krótka (max 12 px, boss 26) i miękka świecąca główka z białym środkiem.
- Cios wręcz w dystansowego (shooter/spitter): po trafieniu spowolnienie ruchu 50% na 1,5 s (en.meleeSlowT, stosowane w jednym miejscu przy przesunięciu wroga).
- Unik dystansowego od ciosu wręcz: stałe 7% (v2cMeleeDodgeChance).
- Unik dystansowego od pocisku gracza: zwykły unik × 2/3, czyli o 1/3 mniej (v2cBulletDodgeChance).
- Test headless: uniki 7% (melee) i 1,77% (bullet, bazowe 2,65%); spowolnienie: krok 0,48 px wobec 0,97 px, po 1,5 s wraca do normy.

## Aktualizacja v.1.96.11 – Wega-7: zarażeni tylko w komorach badawczych
- Przyczyna: v2dEnemyPool zbierał wrogów ze wszystkich węzłów mapy, więc zarażeni z komór trafiali do laboratorium i innych pokoi.
- Naprawa: węzeł z poolOnly losuje tylko wroga przypisanego do pokoju (js/combat2d.js, v2dEnemyPool). Wszystkie węzły Wegi-7 (oraz doczepiane seg_v1–3) mają poolOnly.
- Dane: medbay zamiast zarażonego spitter ma strażnika (vega_guard, 0,4). Zarażeni są tylko w Komorze Badawczej A/B/C.
- Test headless: laboratorium 71 spawnów, wszystkie vega_guard; pule pokoi zgodne z danymi.

## Aktualizacja v.1.96.10 – rework Wegi-7 (vega): laboratorium pod ochroną
- Wega IV (vega_iv_glacier) bez zmian. Kronika „OD PODBICIA WEGI IV DO UPADKU” bez zmian (opisuje Wegę IV, nie stację).
- Nowi wrogowie (ludzie): Strażnik Laboratorium (vega_guard, 70 HP, strzelba, łup: military) i Żołnierz Orbitalny (vega_soldier, 60 HP, karabin bojowy, łup: military). Zachowanie: shooter. Kolory w 2D dodane. Lore w data/lore.js (wiki pokazuje je automatycznie).
- Mini-boss Eksperyment K-7 (vega_mini_boss): 300 HP stałe (v2dBossHp), tarcza 2 trafienia startowo (maks. 4), odbudowa co 6 s (2 lub 4 trafienia), zachowanie heavy (windup 1.6 s). Spawnuje się jako boss w węźle `exp` (startCombat). Łup: vega_boss (części napędu: wtryskiwacz, cewka, uszczelka; apteczki; kamizelka).
- Naukowcy (NPC, nietykalni, drżą): node.npcs w węzłach `lab` i `cell_b`. Rysowani przez v2cDrawNpcs (combat2d.js), nie są wrogami i nie mają łupu.
- Mapa: Dok, Korytarz, Sektor serwisowy, Barak Żołnierzy Orbitalnych (dawne Kwatery załogi), Laboratorium badawcze, Skrzydło medyczne, Komora reaktora, Zamknięte Archiwum (bez zmian), śluzy ewakuacyjne. Nowy łańcuch na krawędzi: Laboratorium → Komora Badawcza A → B → C → Laboratorium Eksperymentu K-7 (boss, ślepy zaułek). Pokoje zarażonych: crawler / spitter / walker (szansa 1.0, kilka sztuk na pokój).
- Meble dobierane po nazwie pokoju (SET_RULES): „Komora Badawcza” i „Laboratorium” dostają zestaw lab, „Barak” zestaw security, „Dok” storage.
- Poziom trudności: MAP.tier nie zmieniony (3/5). Wymóg napędu (Silniki >= 1) bez zmian.
- Test headless: mini-boss 300 HP, tarcza 2 → po 6 s odbudowana; strażnicy spawnują się w laboratorium; naukowiec w danych węzła.
- Nie zrobiono: grafiki wrogów wg screenshotów (używają domyślnych kształtów z kolorem), szczegółowego rozmieszczenia pokoi na krawędzi (layout generuje engine).
- Uwaga: pula wrogów w pokoju bierze wrogów z innych węzłów mapy (zombie_spitter w Laboratorium, to zachowanie istniejącego kodu).

## Aktualizacja v.1.96.9 – wiki: lista przeciwników
- Wiki (js/wiki.js): przycisk „Przeciwnicy lista” otwiera dwie tabele. Główna: nazwa, lore, mapy, szansa na respawn (zakres po pokojach), najwyższa szansa (pokój), łup z szansami na wroga. Druga: wypaczeni (bez lore): mapy, szansa, HP i obrażenia przed/po wypaczeniu. Nad drugą tabelą opis bonusów wariantu.
- Lore wrogów: LORE.enemies w data/lore.js (tylko fabuła).
- Szansa na łup = 1 − (1 − waga/suma wag)^rolls (co najmniej jedna sztuka z jego rolli). Nie uwzględnia filtra tieru mapy ani mnożników szczęścia i percepcji.
- Wartościowy przedmiot w wiki: 2% + 1,2% × tier mapy (zgodne z valuableChance). Dodatkowy łup bossów (Głos Szumu, Strażnik Sygnału) to tekst zduplikowany w WIKI_BOSS_EXTRA_TEXT: przy zmianie bossExtraLoot trzeba go zaktualizować ręcznie.
- Test headless: 2 tabele, 22 wrogów w głównej, 18 w wypaczonych (bossy i zjawa pominięte).

## Aktualizacja v.1.96.8 – Zakażenie: 1 cios/s, przyciąganie jako impuls
- Zakażenie Wyziewem zadaje jedno uderzenie na sekundę: 4 HP/s × 1,15 = 4,6 HP na cios (lvl 0, skalowane), reszta ułamkowa przenoszona, więc średnio dokładnie 4,6 HP/s. Wcześniej: obrażenia co klatkę (przy 60 FPS to 60 wywołań damage() i zapisów na sekundę).
- Przyciąganie haka: impuls trwa najwyżej 0,5 s (DRAP.pullMaxT) i kończy się przy zasięgu zwarcia; po nim gracz rusza się swobodnie. Wcześniej przyciąganie trwało, dopóki gracz nie dotarł do wroga, więc każdy ruch od wroga był cofany.
- Test headless (lvl 1): w kole 34 HP (25 wybuchu + 9 z dwóch ciosów), ucieczka po 1 s → 4 HP, poza kołem 0.

## Aktualizacja v.1.96.7 – Drapowiec: koło jako zakażenie i wybuch
- Ładowanie koła (2 s): gracz STOJĄCY w kole (120 px) dostaje efekt „Zakażenie Wyziewem”: 4 HP/s (lvl 0, skalowane) i -60% prędkości (V2D.ringSlowT). Poza kołem efekt nie działa. Stan: V2D.drapPoisonT (etykieta nad graczem), zanika w view2d.
- Wybuch po załadowaniu: 25 HP (lvl 0) TYLKO dla gracza stojącego w kole; zakażenie znika, spowolnienie też (koło nie zostaje, tylko krótki błysk 0,4 s).
- Uciekający gracz nie dostaje obrażeń od koła (ani zakażenia, ani wybuchu).
- Zmiana względem 1.96.6: wcześniej koło trwało 5 s po wybuchu i zadawało obrażenia także przy nieobecności w środku.
- Test headless (lvl 1): stoi w kole → 32 HP (8 z zakażenia + 25 burst, z zaokrągleniem); poza kołem → 0; ucieczka po 1 s → 3 HP, bez wybuchu.
- Do potwierdzenia: czy spowolnienie ma zostać po wybuchu (obecnie nie).

## Aktualizacja v.1.96.6 – Drapowiec: hak i koło
- Hak (raz na 10 s, pierwszy po 3 s od awaryjnego startu): pocisk 420 px/s, zasięg 360 px, szerokość 36 px (1,5 postaci). Trafiony gracz jest przyciągany do wroga (380 px/s) aż do zasięgu zwarcia.
- Po przyciągnięciu Drapowiec ładuje koło 2 s (czerwony okrąg rośnie). Po załadowaniu: 25 HP (lvl 0) każdemu gracz stojącemu w kole o promieniu 120 px; koło trwa 5 s, -60% prędkości (view2d: V2D.ringSlowT) i 4 HP/s w środku. Wartości skalowane v2dDmgMult().
- Drapowiec stoi, celuje dystansem 60–360 px, cofa się poniżej 120 px, zbliża się powyżej 170 px. Stałe w DRAP (js/combat2d.js).
- Test headless (lvl 1): 2 haki w 25 s, każdy 45 HP (25 + 4×5 s), przyciągnięcie do 34 px.
- Uwaga: zakładam, że burst 25 HP trafia tylko gracza stojącego w kole w chwili załadowania (nie zawsze). Do potwierdzenia.
- Nie sprawdzono w grze.

## Aktualizacja v.1.96.5 – Wyznawca Chóru nie zadawał obrażeń
- Przyczyna: separacja (v2cSeparate) trzyma wroga w odległości promień wroga + promień gracza (dla ludzi 16 + 12 = 28 px; dla zwykłych 14 + 12 = 26 px, bo en.r nie jest ustawione). Próg ciosu w zwarciu był stały 26 px, więc Wyznawca przytulał się do gracza na 28 px i nigdy nie trafiał.
- Naprawa: v2cContactR(en) = promień separacji + 8 px; używany w miejscach z progiem 26 px (skok, rush i zygzak) w js/combat2d.js.
- Test headless: Wyznawca obok gracza, 6 s symulacji: 2 trafienia, 12 HP; po ciosie zygzakuje do ~190 px i wraca.
- Nie sprawdzono w grze. Ludzie (Wyznawcy i inni rush-ludzie) są teraz w zasięgu ciosu już od 36 px.

## Aktualizacja v.1.96.4 – unik wrogów 2–8%, Wyznawca zygzakuje po ataku
- Unik zwykłych wrogów: v2cDodgeChance(en) = 2% (najsłabszy zwykły wróg) do 8% (najmocniejszy), liniowo po bazowym HP z ENEMIES. Bossy 0%, ludzie bez zmian (własny unik 35%/30%). Sprawdzany przed rzutem celności (pociski, combat2d.js) i przed ciosem w zwarciu (v2cMelee). Unik pocisku: przelatuje dalej, napis UNIK.
- Wyznawca Chóru: prędkość 86 → 73 (−15%). Po ataku (v2cEnemyHit) zigT = 3 s: 0,7 s cofa się, potem 2,3 s zygzakuje wokół gracza (~120 px, zmiana strony co 0,9 s), po 3 s wraca do ataku.
- Test headless: Wyznawca 3,2%, Pusty Pełzacz 2,1%, boss 0%. Wyznawca odsuwa się do 94–145 px i wraca do ataku.
- Do decyzji: „Pudło” (pocisk, który nie trafił w rzucie celności, leci dalej, bez napisu). Nie usunięte, czeka na potwierdzenie, czy chodziło o to zachowanie.
- Nie sprawdzono w grze.

## Aktualizacja v.1.96.3 – pudła nie zjadają pocisku; krzywa HP wrogów
- Pociski „znikały”: po nieudanym rzucie celności pocisk był usuwany w miejscu wroga (v2cBulletsUpdate). Teraz pudło zapisuje wroga w b.missed i pocisk leci dalej, bez ponownego rzutu na tego samego wroga.
- HP wrogów (v2dLevelHpMult): poz. 1 ×1,0, poz. 20 ×3,6, poz. 30 ×5,2 (liniowo 1–20, potem +0,16 za poziom).
- Test headless: pudło przelatuje obok wroga; szeptoszczur HP 14 / 50 / 72 (poz. 1 / 20 / 30).
- Nie sprawdzono w grze: czy nie ma innych powodów znikania pocisków (np. przeszkody, podkładki).

## Aktualizacja v.1.96.2 – mocniejsze skalowanie HP wrogów
- HP wrogów (zwykłych) ma osobną krzywą v2dLevelHpMult() = 1 + 0.18 × (poziom − 1): poz. 1 ×1,0, poz. 20 ×4,4, poz. 30 ×6,2. Obrażenia wrogów zostają na v2dLevelMult() (= v2dDmgMult).
- Używane w spawnie 2D, startCombat (raid.js) i testSpawn. Bossy bez zmian.
- Test headless, szeptoszczur: HP 14 (poz. 1), 61 (poz. 20), 86 (poz. 30). Pistolet P-9 zadaje 8–14.
- Nie sprawdzono w grze: balans to Twoja decyzja, krzywą można zmienić w v2dLevelHpMult().

## Aktualizacja v.1.96.1 – liczba obrażeń przy zabiciu
- Napis „+XP” po śmierci był rysowany dokładnie tam, gdzie liczba zadanych obrażeń, i ją zasłaniał. Przesunięty wyżej (en.y − 42). Liczba obrażeń (en.y − 18) zostaje, także przy one-shot.

## Aktualizacja v.1.96 – wrogowie skalują się do poziomu postaci
- Broń się NIE zmienia (bez zmian z mapą, poziomem ani wrogiem).
- Nowa funkcja v2dLevelMult() (combat2d.js) = v2dDmgMult() (ta sama krzywa co obrażenia: 1,0 na poz. 1, ~1,55 na poz. 20, +1% za poziom do 30). Używana do HP zwykłych wrogów w spawnie 2D (hp0) i w startCombat (raid.js, poza 2D; HP i obrażenia). Bossy bez zmian (mają własną krzywą v2dBossHpCurve).
- Nowi wrogowie biorą poziom z save.level w chwili respawnu, więc zmiana w raidzie działa od następnego spawnu.
- devTestPlace: komenda `devtestplace <1-30>` ustawia poziom postaci na czas testu (XP 0). Bez liczby zostaje poziom zapisu.
- Panel TEST RAID: „Poziom postaci” (pole + Ustaw) zmienia save.level i XP 0 w trakcie raidu. Test spawn (testSpawn) też skaluje HP.
- Wyjście z testu przywraca testBackup: XP, poziom, statystyki, quest i plecak nie zostają.
- Test headless: szeptoszczur (test spawn) HP 14 na poz. 1, 21 na poz. 20, 23 na poz. 30. Zmiana poziomu w panelu działa i jest ograniczana do 1-30.
- Nie sprawdzono: odczucie balansu (dobór krzywej to Twoja decyzja).

## Aktualizacja v.1.95.11 – Zmutowany Górnik Kopuły (2D)
- HP +10% (combat2d.js, v2dTryLive: mnożnik dla infected_brute_miner).
- Strefa ładowania ciężkiego uderzenia (windupT, promień mech.radius 78): gracz w kole zwalnia o 75% (v2dWindupSlow; view2d.js, ruch: min(slow, strefa)).

## Aktualizacja v.1.95.10 – klik w oknach UI nie strzela (2D)
- Kliknięcie w panelu Ziemia (i w innych oknach UI: akcje, przyciski, plecak, wyposażenie) nie uruchamia strzału/zamachu. Filtr w window mousedown (combat2d.js) po ev.target.closest(...).

## Aktualizacja v.1.95.9 – przycisk Ziemia w 2D: ikona i animacja
- W spoczynku przycisk Ziemia (raid.html #ground-panel) ma wielkość ikony (30 px), w prawym dolnym rogu.
- Po najechaniu najpierw rozwija się w szerokość (30 → 320 px, 0,25 s), dopiero potem lista rośnie w górę (opóźnienie 0,25 s). CSS na końcu css/style.css (v.1.95.9). Kliknięcie (ground-hold) zachowuje rozwinięcie.
- Test headless: 30 px w spoczynku; po najechaniu szerokość 159 px po 100 ms, 320 px i lista 176 px po ~300 ms.

## Aktualizacja v.1.95.8 – Broń Palna (umiejętność) i rozrzut w 2D
- Umiejętność Broń Palna (save.js, playerStats): zasięg broni palnej +0,8% na poziom (12% na 15, rangedRangeMul); odrzut mniejszy o 35%/15 na poziom (rangedRecoilMul); szansa na nieużycie amunicji 2/15% na poziom (2% na 15, dołożona do ammoSaveChance).
- Zasięg w 2D: v2cRangeOf(spec) (combat2d.js), używany przy celowaniu i długości pocisku.
- Odrzut 2D: narastanie odrzutu mnożone przez rangedRecoilMul.
- Obrażenia broni palnej w OG: dodany rangedDmgMult (raid.js, oba miejsca dmg dla broni palnej). Celność w 2D: rozrzut dzielony przez rangedAcc.
- Rozrzut 2D (v2cShoot): bazowy dodatek 0,6° × mnożnik ceny (1 − wartość/2000, min 0,35); cały rozrzut ×2,5 w ruchu (V2D.vx/vy > 8). Test headless (pistolet 250 kr): stojąc 1,44°, w ruchu 3,6°.
- Nie sprawdzono w pełnej grze (odczucie celności i zasięgu).

## Aktualizacja v.1.95.7 – hełmy: noktowizor i pancerz u Lucii Wolfstein
- Hełm nocny z noktowizorem (helmet_night): zamiast pancerza (def 4) daje +8% szansy na unik (helmetStat dodgeChance: 8). Opis zaktualizowany (data/items.js).
- Lucia Wolfstein (trader4, stock tier 1) sprzedaje Hełm ciężki (helmet_heavy, pancerz 7) zamiast Hełmu nocnego (data/traders.js).
- Test headless: Lucia Wolfstein tier 1 zawiera helmet_heavy, nie zawiera helmet_night; helmet_night zakładany → dodgeChance 8.
- Uwaga: Hełm balistyczny (helmet_tactical) ma teraz +10% krytyka i jest w questach Lucii Wolfstein (Sprawdzenie Hełmu, Zbrojownia Lucii Wolfstein, nagroda Wzmocnienie Płyt). Nie zmieniano.

## Aktualizacja v.1.95.6 – ukryty kontener (Percepcja) + audyt Umiejętności Ocalałego
- Percepcja: szansa na pokój 3,5% × (poziom/15) na mebel z listy niedostępnych (V2L_NO_CONT) staje się przeszukiwalny (js/loot2d.js, v2lEnsureRoom, v2lHiddenChance). Losowane raz na pokój, tylko w 2D.
- Zawartość (rollHiddenContainerLoot): 25% jeden z rifle_choir / rifle_assault / rifle_orbit / sniper_dragoon; 25% jeden z armor_choir / titan_plate (broń i pancerz nigdy razem); zawsze 1 wartościowy do 1500 kr, 10% dwa, 4% trzy (pickEnemyValuable).
- Poświata czerwono-szara (v2lDrawHiddenGlows, wołane w v2dDrawScene), znika po opróżnieniu.
- Test headless: 200 000 losowań: broń 24,8%, pancerz 25,1%, razem 0, wartościowe 85,9% / 10,1% / 4,1%, maks. 1500 kr; szansa na pokój 3,5% (poz. 15), 0% (poz. 0).

### Audyt Umiejętności Ocalałego (stan na 1.95.6)
- Siła: meleeMult działa (biała broń). Brak: „większy udźwig” (brak systemu wagi).
- Wytrzymałość: fleeMod w OG. Brak: „wolniejsze zmęczenie” (brak systemu zmęczenia); ucieczki nie ma w 2D.
- Witalność: bonusHp tylko w 2D (w OG bez zmian, zgodnie z wcześniejszą notatką).
- Przeszukiwanie: rareMult działa (loot w 2D i OG). Brak: „szybsze przeszukiwanie” (V2L_DUR stałe 1500 ms).
- Percepcja: intuition (wykrycie i unik zasadzki) działa; klucz ambushResist nieużywany.
- Broń Palna: rangedDmgMult tylko w 2D; rangedAcc tylko w OG (brak w celności 2D).
- Medycyna: healMult tylko w hubie; leczenie w rajdzie (raid.js, useInst) bez mnożnika.
- Inżynieria: brak podwójnego wyrobu (doubleCraftChance nieużywane) i brak tańszych ulepszeń bazy.
- Metabolizm: niezaimplementowany (nutriMult i lvlMetabolizm nieużywane).
- Przetrwanie: resist frost/radiation w OG (hazardy), toxic w 2D; brak redukcji w burzy 2D; limit „do 25%” nie jest egzekwowany (przy max poziomie wychodzi ok. 37%); hazardResist nieużywany.

## Aktualizacja v.1.95.5 – szanse na wartościowy drop
- Wypaczony: 8,5% na wartościowy przedmiot (11% gdy trudność mapy > 3). Zastępuje podstawową szansę dla wariantów (raid.js, variantValuableChance).
- Wartościowy drop z wroga (podstawowy i wypaczony): losowany równo spośród przedmiotów warte do 1500 kr (pickEnemyValuable). Tani i drogi mają tę samą szansę.
- Podstawowa szansa wartościowego: 2% + 1,2% za każdy poziom trudności mapy (było 0,3%). valuableChance() używane też przy lootcie na ziemi.
- Broń z wypaczonego bez zmian: 8% (rifle_orbit, rifle_assault, sniper_dragoon, machete).
- Test headless: 17 przedmiotów z wartością ≤ 1500 kr, każdy ~5,9%; tier 3 → podstawowa 5,6%, wariant 8,5%; tier 4 → wariant 11%.

## Aktualizacja v.1.95.4 – drop z wypaczonych przeciwników
- Wypaczony przeciwnik (wariant) po śmierci: 4,5% szansy na wartościowy przedmiot (pickValuable) i 8% szansy na jedną z rzadkich broni: Karabin szturmowy Orbit (rifle_orbit), Karabin szturmowy ACR-K (rifle_assault), Karabin snajperski Dragoon (sniper_dragoon), Maczeta saperska (machete). Nie biorą tego najrzadsze bronie (rail_gauss, rifle_choir).
- Losowanie w variantExtraLoot() (js/raid.js), wywoływane w winCombat tylko dla e.variant.
- 2D: v2cKill (js/combat2d.js) przenosi flagę variant do raid.enemy, więc działa też w 2D (wcześniej raid.enemy jej nie miał).
- Test headless: 200 000 losowań → wartościowy 4,53%, broń 7,9% (rozkład orbit/acr/dragoon/maczeta po ~2%).
- Nie sprawdzono w pełnej grze (zabicie wypaczonego i zdobycie przedmiotu na ziemi).

## Aktualizacja v.1.95.3 – Ziemia rośnie w górę, rozwijanie CSS
- Przycisk „Zabierz wszystko” usunięty z panelu Ziemia (Shift+R nadal zabiera wszystko w raidzie).
- Lista Ziemi jest przed nagłówkiem (ikona 3x3) w HTML, więc po rozwinięciu rośnie w górę, a ikona zostaje na dole.
- Otwieranie czysto w CSS: .ground-2d:hover #ground-grid, opóźnienie 0,4 s (transition-delay). Nie zależy od pętli gry, bo w grze JS nie rozwijał panelu.
- JS (loot2d.js, v2gUpdate) tylko: dodaje .ground-closed po ruchu gracza o 80 px od miejsca najechania (do ponownego wejścia kursorem), .ground-hold gdy niesiemy przedmiot (lista zostaje otwarta).
- Test headless: 0,25 s zamknięta, ~1 s otwarta, po zjechaniu zamknięta, ikona stoi w miejscu.
- Nie sprawdzono: .ground-hold i .ground-closed w grze.

## Aktualizacja v.1.95.2 – ikona Ziemi, rozwijanie po kursorze
- Nagłówek panelu Ziemia: zamiast tekstu „Ziemia (N)” ikona SVG 3x3 (biały / pusty / biały, pusty / biały / pusty, biały / pusty / biały). Przycisk „Zabierz wszystko” zostaje w tym samym miejscu co przed zmianą (prawa strona nagłówka).
- Zwinięty panel pokazuje tylko nagłówek, lista chowa się (.ground-collapsed hides #ground-grid).
- Najechanie wykrywane po pozycji kursora względem prostokąta panelu (mousemove na dokumencie), a nie przez mouseenter/mouseleave. Wcześniej w grze nie rozwijał się.
- Test headless: 0,6 s zwinięty, 1,5 s rozwinięty, zjazd zwija.

## Aktualizacja v.1.95.1 – Ziemia w 2D rozwija się po najechaniu
- Panel Ziemia w 2D startuje zwinięty (nagłówek „Ziemia (N)”, 170 px). Rozwija się po 1,2 s najechania myszką (V2G_HOVER_MS).
- Zwija się, gdy myszka zjedzie z panelu, chyba że trzymamy przedmiot (drag.moved), oraz gdy gracz przejdzie 80 px od miejsca rozwinięcia (V2G_MOVE_PX). Po ruchu panel wraca dopiero po ponownym najechaniu (V2G.blocked).
- Logika: loot2d.js (v2gUpdate, wołane z combat2d.js obok v2lUpdate), klasa .ground-collapsed w style.css. Rozwinięty panel ma max-height 46% obszaru gry, a pasek HP bossa jest rysowany w lewym górnym rogu płótna (v2cBossBar), więc się nie nakładają.
- Test headless: 0,6 s zwinięty, 1,5 s rozwinięty, zjazd zwija, ruch 120 px zwija i nie rozwija z powrotem bez ponownego najechania.
- Nie sprawdzono: zachowanie przy trzymaniu przedmiotu (kod jest, nie testowany).

## Aktualizacja v.1.95 – Ziemia w 2D, kolory pocisków, plecak w raidzie
- Ziemia w trybie 2D: panel „Ziemia” (ground-panel, ta sama siatka co poza 2D) przenoszony do obszaru gry, prawy dolny róg (klasa .ground-2d, !important, bo raid.html ma inline position:relative). Widać wszystko, co leży w pokoju; klik = szczegóły, przeciągnięcie / Shift+klik = zabierz. Poza 2D wraca obok plecaka. view2d.js (v2dLayout), style.css.
- Kolory pocisków wg kalibru (v.1.94.1) i Karabin Chóru: v2cItemId(w) zamiast w.id (definicje ITEMS nie mają id).
- Plecak zakładany w raidzie powiększa raid.bag (syncRaidBag w save.js, v.1.94.2).
- Znane, celowo nieruszone: testDeleteItem (arena testowa, „Wyrzuć”) usuwa po ID, a nie po zaznaczonym egzemplarzu. Poza areną wyrzucanie działa po referencji (quickMove + consumeInst).
- Nie sprawdzono w pełnej grze; test headless: panel na ziemi w 2D w prawym dolnym rogu, bez błędów.

## Aktualizacja v.1.94.2 – plecak powiększa siatkę w raidzie
- Przyczyna: raid.bag to kopia zestawu z chwili startu rajdu. Założenie plecaka w raidzie zmieniało save.loadout, ale nie raid.bag, więc siatka plecaka zostawała w starym rozmiarze.
- save.js: nowa funkcja syncRaidBag(s) (applyBackpackSize + przepisanie w/h do raid.bag i odświeżenie bagView). Używana w equipItem i unequipItem.
- Zdjęcie plecaka w raidzie jest blokowane, jeśli w raid.bag leżą przedmioty w rzędach plecaka.
- Test headless (hideout i raid): h 5 -> 12 po założeniu, 12 -> 5 po zdjęciu.

## Aktualizacja v.1.94.1 – kolory pocisków i Karabin Chóru
- Przyczyna: definicje w ITEMS nie mają pola id, więc warunki `w.id === "rifle_choir"` (i rail_gauss, knife_throw) nigdy nie działały. Karabin Chóru strzelał zwykłym pociskiem 5,56 mm, a 5% zjawy i szary pocisk się nie odpalały. Dodano v2cItemId(w) (id z klucza ITEMS po referencji).
- Kolory kalibrów rozdzielone: 9 mm żółty, 12G pomarańczowy, 5,56 mm białawy, 7,62 mm bursztynowy, .44 Magnum czerwony, 40 mm szynowe cyjan, plazma fiolet. Nieznany kalibr: fuksja.
- Karabin Chóru: szaro-zielone pociski i szare obłoczki przy strzale.
- raid.js (halucynacje Karabinu Chóru): ten sam błąd id naprawiony przez porównanie z ITEMS.rifle_choir.
- Nie sprawdzono w przeglądarce.

## Aktualizacja v.1.94.0 – plecak powiększa ekwipunek (tryb 2D i schron)
- Założenie/zdjęcie plecaka (equipItem / unequipItem) od razu przelicza rozmiar zestawu (applyBackpackSize). Wcześniej rozmiar liczył się dopiero przy ponownym wczytaniu zapisu.
- Start rajdu także przelicza rozmiar przed skopiowaniem plecaka (raid.bag).

## Aktualizacja v.1.93.174 – podwójne kliknięcie nie wyrzuca, „Wyrzuć” w teście usuwa
- W rajdzie podwójne szybkie kliknięcie na przedmiot w plecaku (noDblQuick) nie wyrzuca go na ziemię. Shift+klik nadal przerzuca.
- W arenie testowej (test=1) przycisk „Wyrzuć” w panelu przedmiotu usuwa przedmiot z plecaka (testDeleteItem).
- Uwaga: w kodzie nie ma przypisania klawisza Z; zgłoszone „dwukrotne Z” to prawdopodobnie podwójne kliknięcie.

## Aktualizacja v.1.93.172 – plecak testowy resetuje się przy wejściu
- Przyczyna: przy świeżym starcie (devTestPlace) raid.js najpierw wznawiał stary snapshot z sessionStorage, więc plecak z poprzedniego testu wracał.
- Teraz świeży start czyści snapshot (clearRaidSnap), więc plecak startuje od zera.

## Aktualizacja v.1.93.171 – pociski wg kalibru, ładowanie, zjawa z Karabinu Chóru (tryb 2D)
- Wygląd pocisku gracza zależy od kalibru (v2cBulletLook): 9 mm żółty krótki, 12G pomarańczowy gruby, 5,56 jasnożółty, 7,62 złoty długi, .44 Magnum pomarańczowy, 40 mm szynowe i Karabin szynowy cyjan, plazma fioletowa grubsza. Karabin Chóru: szaro-zielony (#8fa89a).
- Ładowanie: pierścień wokół postaci rośnie i domyka się podczas przytrzymania strzału z bronią z charge (np. snajperka), kolor wg kalibru. Pociski plazmowe mają dalej swoją animację ładowania przed strzałem.
- Karabin Chóru w 2D: 5% szans przy każdym strzale na zjawę (bez tarczy, 1 HP). Zjawy z kolejki (v2dSpawnPhantom(true)) nie mają tarczy.

## Aktualizacja v.1.93.170 – efekty w panelu, nóż do rzucania (tryb 2D)
- Panel EFEKTY & RANY pokazuje też efekty czasowe gracza z 2D: Spaczenie i Spowolnienie (z liczbą sekund do końca). Wcześniej widoczne były tylko statusy z ciała.
- Nóż do rzucania (knife_throw): przy zamachu dodatkowy mały odłamek (tiny) leci w kierunku ataku, 3–8 obrażeń, zasięg ~0,3 s.

## Aktualizacja v.1.93.169 – zasięg zwarcia zgodny z animacją (tryb 2D)
- Trafienie wręcz (v2cMelee) liczy zasięg do krawędzi wroga (dist − promień ≤ reach) i poszerza łuk o promień wroga.
- Łuk zamachu (swing i chop) rysowany na pełnym zasięgu broni (wcześniej 92–95%), czyli tak jak trafia.

## Aktualizacja v.1.93.168 – wypaczeni: +33% HP, nietykalność tarczy
- HP wypaczonego: mnożnik 2.15 → 2.86 (2.15 × 1.33) w spawnie 2D (combat2d.js), turze (raid.js) i arenie testowej (testplace.js).
- Po zbiciu punktu tarczy kolejny punkt jest nietykalny przez 0,35 s (en.shieldIFrame): trafienie daje „0” szarym tekstem, a pasek tarczy i obwódka są szare.

## Aktualizacja v.1.93.167 – tarcza wypaczonych w arenie testowej
- Test raid (js/testplace.js): wypaczeni nie dostawali tarczy (shield 0). Teraz 3 lub 5 trafień, tak jak w zwykłym spawnie.

## Aktualizacja v.1.93.166 – LPM strzela, PPM atakuje wręcz (tryb 2D)
- LPM (jak Spacja) = strzał z broni dystansowej; bez broni dystansowej LPM = atak wręcz. PPM = zawsze atak wręcz (przytrzymany, cooldown). Zmienia to poprzedni opis z v.1.93.163.
- Podpowiedź (v2cControlHint, prawy dolny róg): 'LPM/Spacja Strz.' (bez broni: 'LPM Atk.') i pod spodem 'PPM Atk.'.

## Aktualizacja v.1.93.165 – mniejszy baner fazy (wszystkie bossy, tryb 2D)
- Baner fazy (v2cPhaseBanner): szerokość 454 → 300 px, czcionka 12 → 9 px, odstęp linii 18 → 14 px.

## Aktualizacja v.1.93.164 – znacznik bossa tylko poza polem widzenia (tryb 2D)
- Znacznik ataku bossa (v2cBossEdgeMarker) nie pokazuje się, gdy boss jest w polu widzenia (v2dEnemyVisible), także podczas ataku. Pojawia się tylko, gdy boss jest poza stożkiem widzenia (na krawędzi lub nad nim w kadrze).

## Aktualizacja v.1.93.163 – sterowanie myszą, podpowiedź w rogu (2D)
- LPM = atak wręcz (przytrzymany, cooldown). PPM = strzał z broni dystansowej. Bez broni dystansowej oba = atak wręcz (v2cSpec / getActiveWeaponObject). Spacja nadal strzela.
- Przyciski działają w całym obszarze gry (window mousedown w granicach kanwy).
- Podpowiedź (v2cControlHint, prawy dolny róg, 9 px, szara): 'PPM Strz.' / 'LPM Atk.' (przy braku broni dystansowej: 'PPM Atk.').

## Aktualizacja v.1.93.163 – znacznik ataku bossa poza FOV
- Znacznik bossa (v2cBossEdgeMarker) pokazuje się przy starcie ataku (telegraf, sprint, teleport) na 1,5 s, także gdy boss jest w kadrze, ale poza stożkiem widzenia (v2dEnemyVisible). W kadrze: nad bossem; poza kadrem: na krawędzi.

## Aktualizacja v.1.93.163 – znacznik bossa poza kadrem, animacja śmierci Matki (tryb 2D)
- Znacznik bossa poza kadrem (v2cBossEdgeMarker) rysowany na samym końcu v2dDraw (nad przyciemnieniem). Kropka z poświatą; przy ataku (telegraf, sprint, teleport) większa, czerwonawa, z '!'. Nazwa bossa obok.
- Animacja śmierci Matki (v2cBossDeathDraw): pancerz pęka na segmenty odlatujące z żarem, jądro błyska i gaśnie, unoszą się iskry.

## Aktualizacja v.1.93.163 – prawy przycisk myszy w rajdzie (2D)
- Menu kontekstowe przeglądarki zablokowane w rajdzie 2D (contextmenu w combat2d.js).
- Prawy przycisk = atak wręcz (v2cSwing z v2cMeleeWeapon) także przy broni palnej; respektuje cooldown.

## Aktualizacja v.1.93.163 – teleport Matki widoczny, wskaźnik bossa poza kadrem
- Teleport Matki: cel jest losowany z góry i pokazany w świecie (przerywana linia i pierścień orange) podczas zanikania.
- Boss poza kadrem: pomarańczowy znacznik na krawędzi ekranu w kierunku bossa + nazwa (v2cBossEdgeMarker, wywoływane z v2cBossBar).

## Aktualizacja v.1.93.163 – Matka: ruchy przed sprintem w szale
- Szał Matki (v2cFrenzyUpdate, combat2d.js): przed sprintem losowo: (a) teleport – zanika 0,2 s (fadeA), pojawia się 120–220 px dalej (0,2 s), potem telegraf i sprint; (b) zygzak – fala na boki w stronę gracza (0,8 s / faza 2: 0,6 s), potem telegraf i sprint. Sprint zawsze w stronę gracza z pozycji po ruchu.
- Faza 2 szybciej i częściej. Matka zanika w czasie teleportu (globalAlpha w rysowaniu).

## Aktualizacja v.1.93.163 – Matka Archiwum: faza szału zamiast rytmu (tryb 2D)
- Przywrócono standardowe ataki Matki (pierścień, wachlarz, szarża, spirala, salwa). Usunięto sprint jako zwykły atak (v2cMotherUpdate) z v.1.93.155.
- Fazy Matki (66% i 33% HP): mode 'frenzy' w phaseGame – nieśmiertelna. Faza 1: 8 s, faza 2: 12 s, szybsze i częstsze sprinty (v2cFrenzyUpdate). Sprint poprzedza telegraf 0,32 s (faza 1) / 0,22 s (faza 2); kierunek 60% w stronę gracza z rozrzutem, 40% losowy. Po fazie Matka znów przyjmuje obrażenia.
- Baner fazy: 'Matka szaleje, sprinty bez ostrzeżenia' (v2cPhaseBanner). Rytm i zjawy bez zmian dla pozostałych bossów.

## Aktualizacja v.1.93.163 – bossy: HP wg bossa, kary minigier, pociski w rytmie (tryb 2D)
- HP bossa = krzywa poziomu (v2dBossHpCurve: <5 → 750, 5 → 1000, 10 → 1500, 20 → 2800) × czynnik: Strażnik Sygnału 0.7, Głos Szumu (Chór) 0.85, Matka Archiwum 1.0 (v2dBossHp(id)).
- Minigra rytmu (5 pól, czas 13 s): zły krok = boss +3% HP, gracz −5% aktualnego HP, minigra trwa (v2dPhaseWrong). Czas minął = boss +25% HP, gracz −35% aktualnego HP; poniżej 45% maks. HP = egzekucja; minigra zaczyna się od nowa (v2dPhaseTimeout).
- Zjawy (Głos Szumu, 45 s): czas minął = ta sama kara timeout zamiast wachlarza.
- W trakcie rytmu boss strzela wolnym pociskiem co 3 s (110 px/s, ~2% maks. HP, slow:true): odpycha gracza o 40 px i spowalnia na 1,5 s (V2D.slowT).

## Aktualizacja v.1.93.163 – Matka Archiwum, skalowanie z poziomem (tryb 2D)
- HP bossów: poniżej poziomu 5 stałe 750 HP (v2dBossHp). Od 5: 1000 / 10: 1500 / 20: 2800 (bez zmian).
- Obrażenia wrogów (v2dDmgMult, v2dScaleDmg): poziom 1 = x1.00, poziom 20 = x1.55 (liniowo), potem +1% na poziom do 30 (x1.65). Stosowane przy tworzeniu wrogów i w teście.
- Matka Archiwum (combat2d.js v2cMotherUpdate): zamiast ataków kołowych – sprint w gracza. Najpierw telegraf (pomarańczowa linia, kierunek zamrożony ok. 1 s, w gniewie 0,8 s), potem sprint 620 px/s przez 0,55 s; przerwa 1,5 s (w gniewie 0,9 s). Trzeba zejść z drogi.
- Wygląd Matki: czarny pancerz z pomarańczowymi segmentami i żarzącym się jądrem (archive_mother w rysowaniu bossów, kolor w V2C_ENEMY_COLOR).

## Aktualizacja v.1.93.163 – arena testowa, HP bossów wg poziomu
- Nowa mapa test_arena (data/maps.js, tylko do devTestPlace): pojedynczy duży pokój 'arena', bez ewakuacji, nie występuje w grze. devTestPlace startuje w niej (raid.html?map=test_arena&test=1&node=arena).
- HP bossów (combat2d.js v2dBossHp, używane też w teście): zależne od poziomu gracza (save.level): 5 → 1000, 10 → 1500, 20 → 2800; poniżej 5 spada (min 400), powyżej 20 rośnie (+130/poziom). Dotyczy wszystkich bossów (w tym Głosu Szumu).

## Aktualizacja v.1.93.163 – panel przedmiotów w teście
- js/testplace.js: sekcja 'Przedmioty (do plecaka)': broń (type weapon), pełne stosy amunicji (type ammo, stackMax), wyposażenie (armor, helmet, backpack), leczenie i prowiant (pełne stosy, listy HEAL_IDS / FOOD_IDS). Dodaje do plecaka rajdu; po wyjściu z testu zapis wraca do kopii.

## Aktualizacja v.1.93.163 – tryb testowy: devTestPlace
- Komenda w terminalu schronu: devTestPlace. Zapisuje kopię zapisu (localStorage testBackup) i uruchamia raid.html?map=tau_e_colony&test=1&node=hall (duże pomieszczenie Sala Zebrań Chóru).
- Panel TEST RAID (js/testplace.js, tylko przy test=1): spawn każdego przeciwnika i bossa z listy ENEMIES, checkbox 'Wypaczona wersja', 'Nieśmiertelność' (raid.testGod, damage() przepuszcza), 'Nieskończona amunicja' (raid.testAmmo, v2cShoot).
- Wyjście: klawisze e,x,x,i,t,t. Przywraca zapis z kopii sprzed startu (brak statystyk, questów i przedmiotów z testu) i wraca do schronu. Śmierć w teście też wraca do schronu bez skutków (die()).
- raid.js: start w węźle z parametru node= (tylko test); enterNode(raid.node).
- Nie objęte spawnem: Zjawa Szumu (zjawa_chor – to element minigry bossa). Bossy minigry (np. Strażnik Sygnału) mogą wymagać osobnej inicjalizacji faz – sprawdzić w teście.

## Aktualizacja v.1.93.163 (tryb 2D): anatomia, rany, efekty
- Przyczyna: w 2D trafienia wroga zadawały tylko HP (damage), bez uszkodzenia kończyn i bez efektów (krwawienie, zarażenie), a panel anatomii odświeżał się tylko w render().
- Trafienia wrogów (zwarcie i pociski) losują kończynę jak w OG i nakładają statusOnHit wroga (v2dHitBody, combat2d.js; pociski mają pole eid).
- Rany i zarażenie działają co turę 2D (9 s): wspólna funkcja bodyEffectsTick() (raid.js), wywoływana z tick() w OG i z v2dFoodUpdate w 2D.
- Panel anatomii (STAN ANATOMII, EFEKTY & RANY) odświeżany na żywo w v2dHudLive.

## Aktualizacja v.1.93.163 (tryb 2D)
- Amunicja bossa: paczka 15–22 szt. co 6 s (zamiast 3 s), łącznie maks. 55 sztuk wypuszczonych przez bossa (V2C.ammoRain.dropped). Kolejna paczka dopiero po podniesieniu poprzedniej.

## Aktualizacja v.1.93.163 (tryb 2D)
- HP, pasek odżywiania, zapełnienie plecaka i siatki aktualizują się na żywo (js/view2d.js v2dHudLive, co 150 ms, bez zrywania przeciągania).
- Zjawy bossa Chóru strzelają tą samą dymną kulą co Wypaczeni (smoke: true), 1 pocisk co 3 s.
- Amunicja bossa: gdy gracz nie ma amunicji, boss zrzuca na ziemię paczkę 15–22 szt. kalibru broni co 3 s, aż w ekwipunku będzie 55 szt. Kolejna paczka dopiero po podniesieniu poprzedniej (Shift+R).
- Baner 3 s: 'BOSS UPUŚCIŁ AMUNICJE! SHIFT+R' (combat2d.js v2cBossBar, V2C.ammoMsgUntil).

## Aktualizacja v.1.93.163 – usunięcie wszelkich odniesień do „Tarkov”
- Usunięto słowo Tarkov z całego projektu: komentarze, opisy, dane (ship.js, summary JSON -> public/data/project-whisper-summary.json), CSS, SCHEMA.md, HANDOFF.md (w tym ścieżki i nagłówki).
- Wersja i nazwa paczki: project-whisper-v.1.93.x.zip (zamiast space-tarkov-rpg-v.1.93.x).

## Aktualizacja v.1.93.163 – nazwa gry
- Nazwa gry: Project Whisper (tytuły stron, index.html h1/og:title/opis, metadata.json, public/data summary 'project', eksport admin: project-whisper-gamedata.json).
- Usunięto dopisek przy nagłówku Umiejętności Ocalałego (hideout.html). Klucze zapisu (localStorage) i nazwy plików nie zmieniane.

## Aktualizacja v.1.93.163 (tryb 2D)
- Karabin Chóru (rifle_choir): prędkość pocisku +40% (combat2d.js, v2cShoot: 640 -> 896 px/s).
- Zjawy bossa Chóru (v2cPhantomTick): mocne uniki – co 1,4-2,2 s szybki skok w bok (340 px/s, 0,32 s); co 3 s jeden pocisk wypaczenia (300 px/s, 6 dmg, acc 0.7).
- Baner minigry fazy (v2cPhaseBanner): po 6 s zanika w 2 s (łącznie znika po 8 s). Baner wstępu do fazy bez zmian.
- Komenda devchoir (terminal w schronie): Karabin Chóru + 120 sztuk 5.56mm NATO.

## Aktualizacja v.1.93.163 – poprawka dev556
- addToContainer zwraca liczbę NIEumieszczonych sztuk, a nie bool. dev556 traktował 0 jako błąd. Teraz: 0 = sukces, inaczej komunikat z liczbą brakujących sztuk.

## Aktualizacja v.1.93.163 – komenda dev556 (terminal w schronie)
- dev556: dodaje 120 sztuk Amunicji 5.56mm NATO do magazynu (js/hideout.js, TERMINAL_COMMANDS + terminalCommand).

## Aktualizacja v.1.93.163 – Głos Szumu: sala oznaczona jako wyczyszczona / pokój nie zbudowany (tylko 2D)
- Diagnoza z konsoli: gracz w hall, V2C.rooms bez "hall" (pokój nie zbudowany), raid.cleared.hall = true -> wejście nie buduje sali.
- v2dSummonGlos odblokowuje raid.cleared[hall] i sam buduje pokój, gdy gracz już stoi w sali.
- v2dGlosEnsure (wywoływane przy rysowaniu paska bossa) buduje pokój sali, gdy wezwanie jest aktywne, a pokoju brak.

## Aktualizacja v.1.93.163 – Głos Szumu startuje w kadrze (tylko 2D)
- Boss nie stoi na środku dużej sali (poza kadrem przy wejściu): przy pierwszej klatce ustawia się ok. 190 px od gracza w stronę środka sali (combat2d.js: v2dGlosSpot, placeNear).

## Aktualizacja v.1.93.163 – Głos Szumu trwa w stanie rajdu (tylko 2D)
- Wezwanie zapisuje się w raid.glosSummoned (snapshot rajdu), więc działa po odświeżeniu strony i przy każdym wejściu do Sali Zebrań Chóru (combat2d.js, builder pokoju "hall").
- raid.glosKilled po pokonaniu bossa (v2cKill); po śmierci nie wraca.
- Komunikat/baner tylko z logu wezwania, bez "BOSS W POMIESZCZENIU" gdy bossa nie ma w sali.

## Aktualizacja v.1.93.163 – Wezwanie Głosu Szumu (tylko tryb 2D)
- Rajd w Posterunku Chóru Szumu (map tau_e_colony): sekwencja klawiszy l, k, o, p (lkop) w trakcie rajdu wzywa Głosa Szumu (choir_glos, boss, HP x4 jak inni bossowie 2D).
- Boss pojawia się w Sali Zebrań Chóru (node "hall"). Jeśli sala nie była jeszcze wczytana, boss czeka i wejdzie z nią, gdy gracz tam wejdzie (V2C.pendingGlos). Jeśli boss już tam żyje, log "już jest".
- Obsługa klawiszy: js/raid.js (bufor klawiszy, pomija pola tekstowe). Logika: js/combat2d.js (v2dSummonGlos, v2dMakeGlos, V2C_GLOS_ROOM, V2C_GLOS_SEQ).

# Tryb 2D – zasady i plan (stan na v.1.93.163)

ZASADY (od użytkownika, obowiązują bezwzględnie):
- Każda zmiana układu rajdu ma działać TYLKO w trybie 2D (klasa body .mode-2d, js/view2d.js). Tryb "Uproszczony" ma wracać do dawnego układu i zachowania.
- Ustawienie: Ustawienia > Tryb widoku rajdu (localStorage 'viewMode': 'simple' | '2d').

STAN:
- Pokoje: kółko (gracz), WASD, drzwi = wyjścia pokoju (W/A/S/D), przejście do sąsiedniego pokoju.
- Układ 2D: obszar gry (#stage2d) w lewej kolumnie pod logiem; minimapa w prawym górnym rogu obszaru (320x220, bez przewijania); lista działań w lewym dolnym rogu w stylu RDR2 (tylko dostępne opcje, bez W/A/S/D).
- Ziemia ukryta w 2D; Wyposażenie pod Plecakiem, rozwija się ↓ / zwija ↑ (lub klik w nagłówek).
- Walka, skradanie, wybór: obszar 2D znika (wtedy działa stary widok walki). Do zrobienia w kolejnych etapach.

NASTĘPNE ETAPY (kolejność ustalona z użytkownikiem):
1. Obiekty w pokojach 2D: sejf, terminal itd. Opcja (np. [R] przeszukaj sejf) pojawia się dopiero, gdy kółko podejdzie do obiektu.
2. Strzelanie SPACJĄ z automatycznym celowaniem; opcjonalne celowanie myszką (ustawienie).
3. Wrogowie i walka w widoku 2D.
4. Przedmioty na ziemi w 2D i interakcje z nimi.

## Aktualizacja v.1.93.27 – Podłogi per pokój, okrągłe cienie, kałuża (tylko tryb 2D)
- Podłoga zależy od pokoju (v2dFloorKind / v2dPaintFloor): szpital/laboratorium – białe kafelki, kuchnia – szachownica, ogród/wydmy/mars – ziemia, mieszkalne/archiwum – drewno, kaplica – kamień, serwer – cyfrowa siatka, reszta – stalowe płyty z nitami.
- Cienie okrągłych mebli (beczka, kosz, gaśnica, piec, świecznik, taboret, stojak kroplówki) są okrągłe.
- Kałuża: nieregularny kształt, ciemna woda, smuga odbicia, pierścienie fal.

## Aktualizacja v.1.93.26 – Grafika 2D (tylko tryb 2D)
- Podłoga: kafle w szachownicę i deterministyczny pył zamiast siatki.
- Ściany: wewnętrzny cień dający głębię.
- Meble: cienie rzucane na podłogę.
- Postać: cień, gradient, obrys i „nos” wskazujący kierunek patrzenia.
- Pole widzenia: miękki ciepły gradient zamiast twardej krawędzi.
- Wrogowie: obrys dla czytelności na ciemnym tle.
- Winieta na rogach ekranu.

## Aktualizacja v.1.93.25 – 2x HP wrogów melee (tylko tryb 2D)
- Wrogowie rush/patrol (melee) mają 2x HP przy spawnie w walce na żywo. Strzelcy (shooter) bez zmian.

## Aktualizacja v.1.93.24 – Szybsi ludzie z unikami (tylko tryb 2D)
- Wrogowie typu human (en.human, strain "human"): ruch x2.2, boczne uskoki w zasięgu 320 px.
- Uniki: 35% na pocisk gracza, 30% na cios wręcz (napis UNIK).

## Aktualizacja v.1.93.23 – Poświata +50%, wrogowie 2D +20% (tylko tryb 2D)
- Poświata kontenerów: alfa 0.33 ± 0.12 (było 0.22 ± 0.08).
- Liczba wrogów na żywo w pokoju: x1.2 (zaokrąglone).

## Aktualizacja v.1.93.22 – Brak ekranu walki w ukryciu w 2D (tylko tryb 2D)
- enterNode: w 2D pomijane losowanie wykrycia (odwrócony / W UKRYCIU / natychmiastowa walka). Wrogowie w pokoju są spawnowani na żywo (v2dTryLive), nieświadomi do zbliżenia.
- Efekt: w 2D nie pojawia się panel "W UKRYCIU" z akcjami [1]/[2]/[S]/[D].

## Aktualizacja v.1.93.21 – Naprawa przygaszenia poza POV (tylko tryb 2D)
- Błąd: przy podziale v2dDraw zgubiono pierwsze v2dDrawScene; przygaszenie nakładało się na poprzednią klatkę i pokój był czarny.
- Teraz scena rysowana raz, potem overlay 0.7 poza POV: ok. 37% jasności pola widzenia (zmierzone na canvasie).

## Aktualizacja v.1.93.20 – Kursor na całym oknie, łagodniejsze przygaszenie (tylko tryb 2D)
- Kursor śledzony na całym oknie (v2dBindMouse), także poza planszą: postać zawsze patrzy za myszką.
- Przygaszenie poza POV: overlay 0.55 (widać ok. 45%), żeby pokój był czytelny.

## Aktualizacja v.1.93.19 – Patrzenie za kursorem, widoczność poza POV (tylko tryb 2D)
- Postać obraca się w stronę kursora nad planszą (V2D.face z V2C.mouse), niezależnie od trybu celowania.
- Poza polem widzenia pokój widoczny na ok. 38% (overlay 0.62). Wrogowie poza POV nadal ukryci.

## Aktualizacja v.1.93.18 – Loot w meblach (tylko tryb 2D)
- Ilość i miejsce lootu w pokojach bez zmian. Loot pokoju (rollRoomLoot) jest losowany przy wejściu do pokoju i rozdzielany na losowe meble (v2lEnsureRoom, js/loot2d.js). Brak mebli: na ziemię.
- X przy meblu (V2L_REACH 36 px): 1,5 s przeszukiwania (pasek nad postacią), potem okno siatki o wysokości zależnej od lootu (v2lOpen).
- Shift+R przy otwartym oknie: bierze całą zawartość mebla i zamyka okno (v2lTakeAll). Bez okna Shift+R bierze ziemię jak dotąd.
- Odejście na >120 px od mebla zamyka okno lub przerywa przeszukiwanie (v2lUpdate).
- Meble z lootem mają delikatną poświatę (v2lDrawGlow).
- Dawne search() w 2D jest przechwytywane przez v2lInteract(); rollRoomLoot wydzielone z doSearch.

## Aktualizacja v.1.93.17 – Pole widzenia i wrogowie „odwróceni” (tylko tryb 2D)
- Pole widzenia (V2D_FOV): stożek przed postacią (zasięg 300, kąt ~110°) + koło 46 px. Reszta pokoju przygaszona (overlay 0.5), krawędzie stożka delikatnie zaznaczone.
- Wrogowie poza polem widzenia są niewidoczni, chyba że są bliżej niż 70 px (v2dEnemyVisible).
- Wrogowie zaczynają "nieświadomi" (en.aware=false): stoją i nie atakują. Budzą się, gdy podejdziemy na <110 px (V2C_AGGRO), po strzale lub po przeszukiwaniu pokoju (v2cAlertRoom, hak w search()).
- Scena pokoju rysowana przez v2dDrawScene (dwa przebiegi: przygaszony i wycięty w polu widzenia).

## Aktualizacja v.1.93.16 – Rzadkość, rzędy, zniszczenia, dziury i kałuże (tylko tryb 2D)
- Rzadkość mebli (V2D_RARITY): fortepian ~5% pokoi, ołtarz/pulpit ~12%, reszta luksusowych 15-70%. Na mapę średnio <1 fortepian.
- Łóżka, szafy, regały, lodówki ustawiane w rzędach przy jednej ścianie (V2D_ROW).
- Zniszczenia (o.broken, ~30% mebli): wyszczerbiony róg, pęknięcia, odłamki.
- Dziury i kałuże (decal): na podłodze, nie blokują ruchu ani pocisków (V2D.decals, osobna lista od V2D.obs).

## Aktualizacja v.1.93.15 – Więcej i różnorodniejsze meble (tylko tryb 2D)
- 46 rodzajów mebli (było 13): łóżka (piętrowe, polowe), stoły (operacyjny, konferencyjny), lodówka, kuchenka, piec, wanna, kanapa, terminal, szafa serwerowa, kontener, beczka, gaśnica, ołtarz, ławka, fortepian, pulpit dyrygenta i inne.
- Ilości podwojone (średnio ~17 sztuk na pokój).
- Zestawy wg typu pokoju (kuchnia, magazyn, kontrola, kaplica, laboratorium, serwerownia, medyczny, biuro, mieszkalny, przemysłowy) z pulą min 0, więc pokoje się różnią.
- Meble wolnostojące (stoły, ławki, fortepian, świeczniki) mogą stać na środku pokoju.

## Aktualizacja v.1.93.14 – Śmierć wroga i NaN (tryb 2D)
- Wróg kończy walkę, gdy HP <= 0 lub nie jest liczbą (wcześniej NaN blokował śmierć).
- Zabezpieczenia NaN: obrażenia, losowanie zakresów, mnożnik trudności przy spawnie.
- Canvas pokoju rysowany w rozdzielczości wyświetlania (x DPR): napisy nie są rozmazane.
- Test headless: szeptoszczur, ecruwol, śpiewak i kantor giną po serii strzałów z pistoletu.

## Aktualizacja v.1.93.13 – Balans i efekty strzału (tylko tryb 2D)
- Obrażenia broni na żywo x1.5; HP wrogów na żywo x0.5 (min 12). Test: wróg 21 HP pada po 2-3 strzałach z pistoletu.
- Smugi pocisków, większe rozbłyski przy wystrzale i trafieniu, pierścienie i światło przy trafieniu, mocniejszy błysk strzelca.

## Aktualizacja v.1.93.12 – Efekty walki i łupy z wrogów (tylko tryb 2D)
- js/combat2d.js: efekty – iskry przy trafieniu, błysk wroga, liczby obrażeń, rozbłyski i światła przy strzale, zamach broni białej, iskry przy ścianach i meblach, fiolet przy strzale strzelców, światło przy ataku.
- Wróg po śmierci: rozlana plama krwi, przygasa (en.dying), pasek HP nad wrogiem.
- Łupy: po pokonaniu wroga kupka (V2C.piles) na miejscu śmierci, gdy ziemia pokoju ma przedmioty. Zbiera się Shift+R (takeAll).
- Balans: HP wrogów na żywo obniżone do połowy (min 12), żeby dało się ich pokonać.
- Celownik w trybie Mysz rysowany na canvasie.
- Dalsze kroki: dźwięki/wstrząs ekranu, animacje ataków dla każdego typu wroga, skrzynie i sejf w pokoju.

## Aktualizacja v.1.93.11 – Walka w 2D: wrogowie na żywo, strzelanie (tylko tryb 2D)

- Wrogowie w pokojach 2D zamiast turowej walki (startCombat -> v2dTryLive). Walka turowa i tryb uproszczony bez zmian.
- Zachowania: rush (zombie biegną i gryzą), patrol (ecruwol: patroluje, potem biegnie), shooter (Chór: Śpiewak, Kantor, Dyrygent trzymają dystans i strzelają pociskami).
- Strzelanie: SPACJA (przytrzymaj = ogień). Ustawienie 'Celowanie': Auto (najbliższy wróg w zasięgu, bez wroga - kierunek patrzenia) albo Mysz (celownik za kursorem, LPM strzela).
- Mechanika per kategoria broni: pistolet (pojedynczy strzał), SMG (szybka seria), karabin (seria z odrzutem rosnącym do 9°), ciężka (seria 3 pocisków), plazma, strzelba (6 śrutów, krótki zasięg), snajper (ładowanie 1.1 s, mocniejszy strzał), broń biała (cios w łuku).
- Amunicja z plecaka (removeById / ammoSaved), brak amunicji = komunikat.
- Zabity wróg = nagroda z winCombat; pomieszczenie oczyszczone po wszystkich wrogach.
- NIE zrobione / do sprawdzenia: balans, tryb Mysz w grze (tylko wstępnie), animacje, obrażenia od meble-blokady, drop z kolejnych walk.

## Aktualizacja v.1.93.10 – Meble zgodne z typem pomieszczenia (tylko tryb 2D)

- Dopasowanie pokoju do zestawu mebli w uporządkowanej kolejności: medyczne (łóżka, szafki), biura/archiwa/laboratoria (biurka, kabinety), mieszkalne/kwatery (łóżka, szafy), reszta przemysłowa.
- Poprawione przypadki: Szpital, Kostnica, Apteka dostają łóżka; Wrak Modułu Mieszkalnego dostaje łóżko i szafę.
- Następny etap: wrogowie w 2D (różne ruchy, ataki, bronie) i mechanika strzelania SPACJĄ z auto-celowaniem (każda broń inna).

## Aktualizacja v.1.93.9 – Meble w stylu pixel-art z góry (tylko tryb 2D)

- Rysunki mebli przerobione: cień, obrys, jasna krawędź. Drewniane łóżka ze złotą ramą i poduszką, stoliki nocne z lampką, biurka z monitorem, krzesła, kabinety, szafy, regały, skrzynie, szafki z pomarańczowym panelem, konsola.
- Leżące meble są lekko obrócone.
- Nie zrobione: podłoga w kafelki, krew, trawa, rury i inne drobne zniszczenia z referencji.

## Aktualizacja v.1.93.8 – Meble: własne kształty, ustawione przy ścianach, zależne od pokoju (tylko tryb 2D)

- Każdy mebel ma własny rysunek (łóżko z poduszką, biurko z monitorem i krzesłem, kabinet, szafa, regał, skrzynia, szafka, konsola). Bez napisów.
- Zestawy zależne od pokoju: biuro/posterunek/laboratorium (biurka, kabinety), mieszkalne/dom/hab (łóżko, szafa), reszta jak śluza/stacja/magazyn (skrzynie, szafki, konsola). Śluza nie dostaje łóżek.
- Meble stoją przy ścianach. Łóżko ma stolik nocny obok, biurko krzesło przed sobą. Leżące przewrócone meble są na podłodze.
- Kolizja kółka z meblami zostaje.

## Aktualizacja v.1.93.7 – Meble w pokojach 2D z kolizją (tylko tryb 2D)

- Każdy pokój ma 3–5 mebli zależnie od nazwy (biuro/posterunek: biurko, kabinet na dokumenty; magazyn: regał, skrzynie; mieszkalny/sektor: szafa, przewrócona szafa, łóżko, stolik; inne: mieszany zestaw).
- Układ generowany deterministycznie z id pokoju, omija start, drzwi i napis na dole.
- Kółko gracza jest blokowane przez meble (ruch osi X i Y osobno).
- Interakcje z meblami (np. sejf, [R] przeszukaj) w kolejnym etapie.

## Aktualizacja v.1.93.6 – Minimapa węższa, bez etykiet drzwi, nazwa pokoju na dole (tylko tryb 2D)

- Minimapa: 230x165 (była 320x220), skaluje się, bez przewijania.
- Usunięte etykiety drzwi w pokoju i podpis WASD.
- Na dole pokoju jest nazwa aktualnego pomieszczenia (gdzie jesteśmy).

## Aktualizacja v.1.93.4 – Lista działań jak w RDR2, większa minimapa (tylko tryb 2D)

- Opcje działań w lewym dolnym rogu obszaru gry: sama lista, klawisz po prawej, tylko dostępne teraz (wyłączone i puste miejsca ukryte).
- Kierunki W/A/S/D nie pojawiają się na liście (drzwi są na obszarze gry).
- Minimapa w prawym górnym rogu: 320x220, skaluje się do ramki, bez przewijania, bez podpisu.
- Wszystkie zmiany scoped pod klasą .mode-2d (tryb uproszczony wraca do dawnego układu, sprawdzone).
- Do zrobienia: opcje zależne od obiektów w pokoju (sejf: podejście i [R] przeszukaj sejf) wymagają obiektów na mapie 2D.

## Aktualizacja v.1.93.3 – Układ 2D: duży obszar gry, mapa i opcje jako nakładki

- Tryb 2D: panel Mapy ukryty, minimapa w prawym górnym rogu obszaru gry. Opcje działań (dawny panel sterowania) w lewym dolnym rogu obszaru gry.
- Obszar gry (#stage2d) zajmuje lewą kolumnę pod logiem; cele zleceń i log są mniejsze, lewa kolumna szersza.
- Wyposażenie pod Plecakiem: ↓ rozwija, ↑ zwija, albo kliknięcie w nagłówek. Panel jest na całą szerokość.
- Tryb uproszczony bez zmian (wszystko wraca na dawne miejsca).

## Aktualizacja v.1.93.2 – Układ 2D: pokój na miejscu Ziemi, Wyposażenie pod Plecakiem

- Tryb 2D: panel 'Ziemia' ukryty, a na jego miejscu obszar pokoju (#stage2d, wysokość 340px).
- Wyposażenie przeniesione pod Plecak jako szuflada: ↓ rozsuwa, ↑ zwija (tylko w trybie 2D).
- Tryb uproszczony bez zmian (Ziemia i Wyposażenie na dotychczasowych miejscach).
- (Nieaktualne od v.1.93.3: mapa jest już nakładką w obszarze 2D.)

## Aktualizacja v.1.93.1 – Tryb widoku 2D (etap 1: pokoje i ruch)

- Nowe ustawienie 'Tryb widoku rajdu' (ekran Ustawienia): Uproszczony (dotychczasowy widok) / 2D (z góry). Zapis w localStorage 'viewMode'.
- Nowy plik js/view2d.js: w trybie 2D pokój rysowany z góry na canvas, gracz jako kółko, ruch WASD (przekątna znormalizowana).
- Drzwi = wyjścia pokoju (strona 0 góra W, 1 lewo A, 2 dół S, 3 prawo D). Przejście: podejście do drzwi i trzymanie kierunku wywołuje move(); po nieudanym przejściu drzwi są zablokowane do odejścia od ściany.
- Po wejściu do pokoju kółko staje przy drzwiach, którymi weszło.
- 2D jest wyłączone w walce, skradaniu, wyborze i po końcu rajdu (wtedy działa stary widok).
- Kolejne etapy: strzelanie SPACJĄ z automatycznym celowaniem, opcjonalne celowanie myszką, przedmioty i wrogowie na mapie 2D.

## Aktualizacja v.1.92.25 – Dłuższy, bardziej naturalny list

- List 'Do usłyszenia w szumie' wydłużony około dwukrotnie. Chór jest obecny od początku szeptu (bez przypisania mu jego wywołania).

## Aktualizacja v.1.92.24 – Imiona w liście Chóru

- List 'Do usłyszenia w szumie': nadawca Ksawery Morak (Dyrygent Szumu), odbiorca Helena Brzoza (Kantor Chóru). Podpis i zwroty zaktualizowane.

## Aktualizacja v.1.92.23 – Naturalniejszy list Dyrygenta, nowa nazwa dokumentu

- Dokument 'LIST Z POSTERUNKU ECRU' przepisany jako krótki, naturalny list; bez nagłówków z wyjaśnieniami lore. Nazwa: 'Do usłyszenia w szumie'.

## Aktualizacja v.1.92.22 – Lore: Chór jako kontra Szeptu, Tau Ceti prawie bez wirusa

- Dokument 'DZIENNIK POSTERUNKU ECRU: PIEŚNI DLA ŻYWYCH' zamieniony na list od Dyrygenta Szumu do Kantora Chóru ('LIST Z POSTERUNKU ECRU'). Bez przyznania się do Szeptu. Szum zagłusza szept; zwierzęta są głównym nośnikiem wirusa.
- gangs.choir (data/lore.js): Chór Szumu opisany jako kontra Szeptu, obecnie głównie bandyci.
- PLANET_INFO tau_e (js/hideout.js): w układzie Tau Ceti wirusa jest bardzo mało, zarażone są głównie zwierzęta.

## Aktualizacja v.1.92.21 – Naprawa ładowania rajdu (RAID_DOCS)

- Błąd 'Cannot access RAID_DOCS before initialization' po wejściu na rajd: stała RAID_DOCS przeniesiona na początek js/raid.js, przed pierwsze wywołanie.

## Aktualizacja v.1.92.20 – Cena sprzedaży pistoletu i bandaża -45%

- Nowe pole sellMod (pistol, bandage: 0.55) w sellPrice. Wartość przedmiotu (value) bez zmian, więc zakup i loot nie zmieniają się.

## Aktualizacja v.1.92.19 – Obrażenia za błąd w QTE

- Stałe +8 zastąpione przez qteFailDamage(): 18 + średnie obrażenia wroga x1.5, pomniejszone o pancerz i hełm (min 3).

## Aktualizacja v.1.92.18 – Wyznawcy Chóru: minigry, porażka, krytyk

- Wyznawca Chóru: minigry (QTE) mają 40% mniej czasu (qteScale x0.6).
- Porażka QTE: następny cios Wyznawcy zadaje 260% obrażeń (raid.qteFailed, reset na początku ataku).
- Nasz krytyk na Wyznawcy +15% (mnożnik 1.75 x 1.15).

## Aktualizacja v.1.92.17 – Pokoje jednorazowo w rajdzie, loot posterunku

- Otwarcie zamkniętego pokoju (karta) działa tylko w tym rajdzie (raid.openedRooms), w kolejnym rajdzie znowu zamknięte.
- Skarbiec: 2 losowe wartościowe (wagi), Pancerz Chóru 50%, Karabin Chóru zawsze.
- Posterunek: bronie -15% udziału w łupie; amunicja -25% szansy, ale stos 33-70% pełnego stosu.

## Aktualizacja v.1.92.16 – Poziomy trudności map

- Poziomy map (MAP_TIERS) poprawione: całkowite wartości 0-4 (wcześniej 3.5). Posterunek Chóru 1 -> 2, Archiwum 3.5 -> 3, Neptun/Vega/Glacier/Genewa/Uran 3, Jowisz 3 -> 4.

## Aktualizacja v.1.92.15 – 8 wartościowych przedmiotów i ich losowanie

- 8 nowych wartościowych (280 kr – 3800 kr, 3800 to 3x3). Wybór wg vWeight: 280 kr 33%, 420 18%, 600 12%, 900 9%, 1300 8%, 1900 6%, 2700 4%, 3800 10%.
- Posterunek: wpis '__valuable__' (3%) losuje wartościowy wg wag (rollLoot).
- Szansa na wartościowy u wroga lub na ziemi: 2% + 0.3% za poziom trudności mapy (valuableChance), raz na rajd na ziemi i za każdym wrogiem.

## Aktualizacja v.1.92.14 – Loot posterunku: broń biała, rozkład łupu

- Nowa broń biała Chóru: Ostrze Szumu i Młot Chóru (3% Halucynacji przy ataku).
- Loot posterunku: pistolet ~20% broni, reszta strzelby/SMG/karabiny/snajperka/broń biała; amunicja ~25%; pancerz/hełmy/plecaki ~10%; zwykłe rzeczy (kable itd.) ~20%; medycyna ~12%; wartościowe ~3%.

## Aktualizacja v.1.92.13 – Radar w rajdzie odkrywa połowę pomieszczeń

- Radar (Safe System) w rajdzie: jednorazowy skan, losowo odkrywa połowę pomieszczeń na mapie. Na minimapie wyglądają jak nieodkryte sąsiedztwo (przerywany znak ?).
- Plecaki: sprawdzono logikę rozmiaru (bazowo 5 wierszy, PM-G33 daje 10, po zdjęciu wraca do 5). Test tylko logiki, nie UI.

## Aktualizacja v.1.92.12 – Zjawa wysysa jedzenie/wodę

- Zjawa Szumu zamiast obrażeń zabiera 4-8% głodu albo pragnienia (losowo). Znika po 2 wymianach jak wcześniej.

## Aktualizacja v.1.92.10 – Posterunek Chóru: rozbudowa, Skarbiec, Karabin i Pancerz Chóru

- Posterunek Chóru powiększony o 8 pomieszczeń (w tym Skarbiec Dyrygenta, zamknięty na kartę).
- Dodatkowy wróg z wyjściem z pomieszczenia: tylko jeden, bez kolejnego po jego zabiciu (33% szans na jednego dodatkowego wroga; po jego zabiciu nie ma kolejnego).
- Karta 'Skarbiec Dyrygenta' (choir_key): jedna z pierwszych 10 walk na mapie niesie ją na sobie (gwarantowana, jednorazowa).
- Skarbiec: Karabin Chóru (rifle_choir, +25% dmg względem ACR-K, 11% Halucynacje przy strzale), Pancerz Chóru 50% (armor_choir, 30% ogłuszenia wroga na pierwszą turę), 2 losowe wartościowe.
- Halucynacje: przez 3 kolejne ruchy 25% szans na Zjawę (zjawa_chor): bez obrażeń, znika po 2 wymianach, bez łupu.
- Kantorzy: 1-3 wartościowe przedmioty (wcześniej).

## Aktualizacja v.1.92.9 – Posterunek Chóru Szumu (Tau Ceti e)

- Opis planety: atmosfera zbliżona do ziemskiej, nieszkodliwa dla ludzi. Usunięto 'normalną atmosferę' z wstępu fabryki.
- Osada Ecru -> Posterunek Chóru Szumu: nowe nazwy pokoi, wrogowie wyłącznie z Chóru (chance 0.8), loot 'choir_post' (dużo amunicji, broni, pancerza, hełmów, plecaków) w każdym pokoju.
- Hierarchia: Wyznawca 66%, Śpiewak 20%, Kantor 8%, Dyrygent 5%, Głos Szumu 1% (mini boss, 1000 HP, boss: nie da się uciec, minigameBoss, Rytm Fali przy 80/60/40/20% HP, między nimi wymuszona sekwencja).
- Kantorzy: zawsze 1-3 przedmioty wartościowe (valuable) na sobie.
- Mapa bez dźwigni ewakuacji (setupEvac pomija); wyjście Rampa Konwojów otwarte.
- Ludzie (strain human): szansa na wykrycie niższa o 15 pkt, 33% szans na kolejnego wroga od razu po zabiciu.
- Dokument 'DZIENNIK POSTERUNKU ECRU: PIEŚNI DLA ŻYWYCH' (100%, raz na rajd, bez wzmianki o odpowiedzialności za Szept).

## Aktualizacja v.1.92.8 – Lore Tau Ceti e

- Intro fabryki Helix i Osady Ecru zgodne z opisem planety: normalna atmosfera, uciekinierzy z Ziemi próbowali odizolować zarazę, bez skutku. Usunięto stwierdzenie, że Szept wyskoczył tu jako pierwszy.

## Aktualizacja v.1.92.7 – Tau Ceti e: zwierzęta zarażone i Chór Szumu z hierarchią

- Tau Ceti e: wrogowie to fikcyjne zarażone zwierzęta (Szeptoszczur, Ecruwół, Kornik Szumowy, Drapowiec).
- Chór Szumu: hierarchia Wyznawca Chóru (70%), Śpiewak Szumu (18%), Kantor Chóru (9%), Dyrygent Szumu (3%). Pula wagowa: node.enemy.pool, losowana raz na rajd (raid.enemyRolls).
- Lore Chóru: pole hierarchy w lore.js.

## Aktualizacja v.1.92.6 – Zablokowane łapanie przedmiotów handlarza

- Przedmioty w oknie handlarza nie da się złapać ani przenieść (drag, Shift, dwuklik). Można je tylko podejrzeć. Opcja grid canPick.

## Aktualizacja v.1.92.4 – Kronika rozszerzona, zwijane dokumenty, devLore, cele questów

- Cel zabicia w zleceniu pokazuje konkretnego wroga: 'Pokonaj: <nazwa> (0/1)'. Komunikaty turnInQuest i mainBlocker też.
- Wymagania zlecenia są wypisywane jeden pod drugim, nie w jednej linii.

- Kronika Ekspansji: pełny tekst z rozdziałami I–VII (kod Pyd1rce).
- Dokumenty w zakładce Dokumentacja są zwinięte i rozwijane po kliknięciu.
- Dokumenty nie spawnują się za zamkniętymi drzwiami (keyLock).
- Komenda terminala devLore odblokowuje wszystkie dokumenty i kody.

## Aktualizacja v.1.92.3 – Kronika Ekspansji, drugi kod (Genewa)

- Nowy dokument 'KRONIKA EKSPANSJI: OD PODBICIA WEGI IV DO UPADKU' (Wega IV, mapa 'vega', 100%, raz na rajd). Lore 2318–2343, prowadzi do transportu do Genewy.
- Kod z tego dokumentu (Pyd1rce) odblokowuje gate 'genewa' (save.codesUnlocked). Kod z 'DOKUMENTACJA PROJEKT: MOST' odblokowuje Układ Wega (Ria3htb).
- Mechanika kodów uogólniona: DOC_CODES (js/hideout.js), docCodeGate, mapa z unlock.code blokuje wejście (mapLockReason, goTransit).
- Mapa 'Ziemia - Szpital Pierwszej Fali' (id ziemia_clinic) przemianowana na 'Ziemia - Laboratorium Genewa'. Wymóg: kod 'genewa' + Dr Jana Vane Tier 1 (wcześniej Tier 2).

## Aktualizacja v.1.92.2 – Dokumentacja 100%, kod Układu Wega

- Dokument 'DOKUMENTACJA PROJEKT: MOST' spawnuje się z 100% (Kopuła Nowy Ereb), raz; po podniesieniu trafia do Dokumentacji niezależnie od śmierci.
- Przycisk 'Dokumentacja' zajmuje 20% szerokości rzędu z 'Ekwipunek & Magazyn' (Ekwipunek 80%).
- Układ Wega zablokowany do wpisania 7-znakowego kodu w terminalu. Kod = 7 różnych znaków (w tym cyfra) z tekstu dokumentu, podświetlonych w zakładce Dokumentacja (wegaCodeMarks w js/hideout.js). Zapis: save.wegaUnlocked.

## Aktualizacja v.1.92.1 – Wormholes, Dokumentacja, Projekt: Most

- Wormholes: Sol → Wega, Wega → Sol i Tau Ceti, Tau Ceti → Wega (klik otwiera układ).
- Nowy przedmiot 'DOKUMENTACJA PROJEKT: MOST' (Kopuła Nowy Ereb, 30% na rajd). Nie trafia do plecaka; zapisuje się w zakładce Dokumentacja w hubie (przycisk obok Ekwipunku).
- Lore dokumentu: 2278, podróże 40–60% prędkości światła, projekt Most (bez wątku Szeptu).

## Aktualizacja v.1.91.12 – Sol, mapa Tytana, Rytm Fali w walce

- Układ Słoneczny: Słońce podpisane 'Sol'.
- Mapa Tytana: węzeł Kopalni przesunięty w dół, nie ma wizualnej linii Kopuła–Archiwum.
- Lore planet: Wega IV, Tau Ceti e, Wega III bez twierdzenia, że Szept zaczął się poza Ziemią.
- Walka: 15% szansy, że minigra z przeciwnikiem powyżej 100 HP to Rytm Fali (triggerQTE).

## Aktualizacja v.1.91.11 – Data gry i lore początku zarazy

- Data gry 05-11-2446 w terminalu schronu. Każde zakończone zadanie główne dodaje 7 dni (save.gameDate, advanceGameDate).
- Lore: Ziemia i Wega II mówią, że w 2343 roku transport z Wegi przywiózł Szept na Ziemię (zamiast 'wszystko zaczęło się na Ziemi').

## Aktualizacja v.1.91.10 – Poprawki płci, kopalni i komunikatu Szeptu

- Płcie: Val (on), Thorne (ona). Poprawiono 'przechwycił', 'jego zespół' -> 'jej zespół', 'Jego palce' w dialogach Val.
- Kopalnia Prometeusza (titan_mines): brak wyjścia ewakuacyjnego, tylko transit. Usunięte extract z węzłów, wyłączona z wyboru celów ewakuacji i z setupEvac.
- Szept w krwi: osobny komunikat [SZEPT] zamiast komunikatu o ranach ciętych.

## Aktualizacja v.1.91.9 – Przegląd lore i kolory Tau Ceti

- Tau Ceti: każda planeta w układzie ma własny kolor (js/hideout.js, TAU_COLORS).
- Dodano LORE_REVIEW.md z przeglądem 171 questów (niezgodne liczby w opisach, Chór Szumu bez powiązania z questami, struktura lore dla nowych map). Treść questów nie została zmieniona.

## Aktualizacja v.1.91.8 – Grafika Exodus Prime

- Panel Exodus Prime w mapie rajdu ma ramkę grafiki 1200x200 px (assets/images/exodus.png).

## Aktualizacja v.1.91.7 – Placeholdery grafik lokacji

- Panel wybranej lokacji (mapa rajdu) ma ramkę 1200x200 px z podpisem „Grafika lokacji: <id>.png”.
- Grafika ładowana z assets/images/<id>.png (id lokacji z MAPS, np. neptun_relay.png). Bez pliku zostaje podpis.
- Folder assets/images/ utworzony.

## Aktualizacja v.1.91.6 – Przeszukiwanie 30% szybsze

- Czas przeszukiwania pomieszczenia skrócony o 30% (3 s → 2,1 s, z rozwojem skilla 1 s → 0,7 s).

## Aktualizacja v.1.91.5 – Pora dnia tylko w rajdzie

- Nakładka dnia/nocy (daynight.js) nie pojawia się już w hubie: hideout.js czyści ją (clearDayNight) zamiast nakładać porę z poprzedniego rajdu.
- Mechanika bez zmian: pora losowana na start rajdu (50%), w nocy cichy atak ma 80% sukcesu zamiast 65%.

## Aktualizacja v.1.91.0 – przycisk „Szybkie wyposażenie”

- Przycisk w nagłówku magazynu (hub-inv, obok „Sortuj”, hideout.html). Funkcja `quickGear()` w js/hideout.js (obok `sortStash`).
- Zakłada losowy sprzęt z magazynu (pancerz, hełm, broń palna 1, broń biała) tylko do PUSTYCH slotów; założonych nie podmienia.
- Do zestawu na rajd (save.loadout): 3 losowe różne przedmioty konsumpcyjne z `heal > 0` (po 1 sztuce), 1× `ration`.
- Amunicja: 2 stosy (`2 * ITEMS[ammo].stack`) do wybranej broni (zaznaczony przedmiot w magazynie, a gdy nie – broń palna 1). Jeśli brakuje, daje tyle, ile jest.
- Przedmioty przenoszone są przez `removeById` z magazynu i `addToContainer` do zestawu; gdy zestaw nie ma miejsca, sztuka wraca do magazynu.
- Test: zapis z 5 lekami/racją/amunicją 12 szt. → pancerz założony, 3 leki + racja w zestawie, 12 amunicji przeniesione.

## Aktualizacja v.1.89.8 – Neptun: Rytm Fali tylko przy 66% i 33% HP bossa

- Rytm Fali uruchamia się dwa razy: gdy HP Strażnika Sygnału spadnie do 66% i do 33% (e.rhythmStages). Pozostałe tury to zwykłe minigry QTE.

## Aktualizacja v.1.89.7 – Naprawa oddawania zleceń z przedmiotami z sejfu

- questItemHeld i turnInQuest liczą też przedmioty z Personalnego Sejfu (save.pocket), tak jak robi to ewakuacja (questCarry).

## Aktualizacja v.1.89.6 – Strażnik Sygnału: poprawki nagród

- Serce Sygnału przemianowane na Rezonansowy Moduł Sygnału (id resonance_module), wartość 1400 bez zmian.
- Ostrze Strażnika Sygnału: 40 zamachów (liczone za każdy zamach, onMeleeSwing), celność 98%.
- SVG dla Rezonansowego Modułu Sygnału i Ostrza Strażnika Sygnału (js/icons.js).

## Aktualizacja v.1.89.5 – Strażnik Sygnału: nagrody i ostrze

- Strażnik Sygnału pojawia się w raidzie z szansą 66%.
- Nagrody: Serce Sygnału zawsze (wartość 1400, więcej niż 3 Rdzenie Tytana), Ostrze Strażnika Sygnału 20%, Skrzynia z amunicją 15%. Stała pula: quantum_core, titan_diamond, artifact_orb, ruby_shard, diamond_ring, card_vega (2 losowania).
- Ostrze Strażnika Sygnału: obrażenia 44–60, 40 trafień, każde trafienie 20% szansy ogłuszenia na 2 tury (onMeleeHit, enemyTurn).

## Aktualizacja v.1.89.4 – Rytm Fali: większe nuty i obszar trafienia

- Nuty 28 px wysokości, kolumny 96 px, przyciski 56 px wysokości.
- Okno trafienia ±300 ms, odstęp między nutami min. 600 ms.
- Pasek czasu Rytmu Fali: 7,13 s (8,7 s bez bossa, minus 18%).

## Aktualizacja v.1.89.3 – Rytm Fali: poprawki minigier

- Rytm Fali: klawisze H J K L (przyciski pod kolumnami), większa strefa trafienia, nuty min. 300 ms od siebie, 2 s przygotowania.
- Każda minigra QTE ma pasek czasu nad panelem.
- Boss: wszystkie minigry trwają 18% krócej (qteScale), Rytm Fali ma pasek 4,92 s.

## Aktualizacja v.1.89.2 – Strażnik Sygnału: minigra Rytm Fali

- Minigra dekodowania (kod z 4 klawiszy) zastąpiona przez RYTM FALI: 9 nut w 4 kolumnach (I J K L), trzeba trafić 6 w okno ±230 ms.
- Obsługa: startSignalRhythm, rhythmTick, rhythmPress (raid.js). Klawisze I J K L oraz przyciski. Renderowanie w gałęzi mode "rhythm".
- Każda mapa ma dokładnie jednego bossa (sprawdzone: titan_archive i neptun_relay).
- Wersja podbita do 1.89.2.

## Aktualizacja v.1.89.1 – Neptun: Strażnik Sygnału

- Neptun większy: nowy pokój Zasilanie Awaryjne (power_bay). Antena ewakuacyjna jest za bossem.
- Nowy pokój Serce Sygnału (signal_hall) z bossem signal_warden (enemies.js: 340 HP, minigameBoss).
- Walka z bossem (raid.js, bossMinigameTurn): co 2 tury (co turę w szale) QTE; co 4. tura unikatowe dekodowanie sygnału (triggerSignalDecode, 4 klawisze I J K L). Sukces ogłusza bossa i zadaje 8% max HP, porażka oznacza mocniejszy cios (x1.35). Pomiędzy minigrami zwykły atak bossa z wyposażeniem (bossStrike).
- Tytuł minigry sekwencji można nadpisać przez qteActive.title.
- Wersja podbita do 1.89.1 (nowy temat: boss Neptuna).

## Aktualizacja v.1.88.5 – naprawa klawisza X w sklepie

- Klawisz X nie działał: sprawdzanie widoczności szukało klasy "hidden", a ekrany używają klasy "active". Poprawione.
- Kontenery i przedmioty fabularne nie są sprzedawane: przycisk pokazuje "Nie na sprzedaż", a sell() odrzuca je także przy kliknięciu.
- Wersja podbita do 1.88.5.

## Aktualizacja v.1.88.4 – sprzedaż klawiszem X

- Przyciski sprzedaży wróciły pod ofertę (#sell-info), jak było. Panel #sell-info-right usunięty.
- Klawisz X sprzedaje 1 sztukę zaznaczonego przedmiotu z magazynu w sklepie (hub-trader), Shift+X sprzedaje cały stos. Obsługa w keydown (js/hideout.js). Przedmioty fabularne i kontenery nie są sprzedawane.
- Wersja podbita do 1.88.4.

## Aktualizacja v.1.88.3 – przycisk sprzedaży w sklepie i szybszy ekwipunek

- Sprzedaż: przyciski "Sprzedaj 1 / Cały stos" pokazują się w panelu "Sprzedaj (z magazynu)" (#sell-info-right). Zakup zostaje w panelu oferty (#sell-info).
- Wydajność: renderGrid (js/grid.js) pomija przebudowę siatki, jeśli zawartość, rozmiar i zaznaczenie się nie zmieniły (sygnatura view.sig). Wcześniej każde odświeżenie przebudowywało wszystkie siatki.
- Wersja podbita do 1.88.3.

## Aktualizacja v.1.88.1 – lore: Chór Szumu i dokumenty

- Linia dialogu o strzelbach (dialogues_main.js) zamieniona na Chór Szumu: banda z ruin, bandyci.
- LORE.gangs.choir (data/lore.js): Chór Szumu. Przywódcy to ostatni żyjący ludzie z organizacji, która stworzyła Szept.
- Ostatnie misje główne (ostatnia ćwiartka) i zadania Tier 2 dostają w opisie dokument (LORE.docSnippets) o Chórze Szumu i organizacji Szept (applyQuestExtras). W danych nie ma zadań Tier 3/4.
- Opisy zadań z przedmiotami fabularnymi dostają "Szukaj: <nazwy> (<mapy>)".
- Wersja podbita do 1.88.1 (nowy temat: lore).

## Aktualizacja v.1.87.8 – ikony SVG

- Dodano ikony w js/icons.js dla: titan_fusion_core (Rdzeń fuzyjny Tytana), infected_tissue (Tkanka mózgowa zarażonego), infected_tendon (Zmutowane ścięgno biegacza), toxic_bile (Fiolka żrącej żółci).
- Wersja podbita do 1.87.8.

## Aktualizacja v.1.87.7 – przedmiot fabularny należy do jednego zadania

- Każdy przedmiot fabularny ma własne id przypisane do jednego zadania (qi_<questId>_<n>, ITEMS[id].base = rodzaj). Dwa zadania nie dzielą już tego samego przedmiotu, więc każde liczy swoje 1/1.
- Nazwy są ogólne (np. Dokumentacja, dodana do puli qf_docs). Rodzaje w QUEST_ITEM_KINDS, rozmiary w QUEST_ITEM_SIZES.
- Wersja podbita do 1.87.7.

## Aktualizacja v.1.87.6 – cele per mapa na karcie zadania

- Zadanie z 3 przedmiotami fabularnymi jest rozrzucone na 2 mapy (co drugi przedmiot na drugą mapę).
- Karta zadania: pod etykietą pokazywane są mapy z celami (wyjście, przedmioty fabularne, zadanie w rajdzie). Mapa z zakończonymi celami jest przekreślona.
- Dodano na karcie wiersz "Wyjdź ewakuacją z: <mapa>" dla zadań z mustExtract (wcześniej cel był niewidoczny).
- Wersja podbita do 1.87.6.

## Aktualizacja v.1.87.5 – kolor tylko dla przedmiotów Q

- Na karcie zadania bursztynowy kolor dostają wyłącznie przedmioty fabularne (ITEMS.quest, z ikonką Q). Zwykłe przedmioty (złom, chip itd.) bez kolorowania.
- Wersja podbita do 1.87.5.

## Aktualizacja v.1.87.4 – przedmioty fabularne: kolor, rozmiary, sejf

- Przedmioty fabularne (qf_*) mają rozmiary od 1x1 do 3x3 (QUEST_ITEM_SIZES w data/traders.js). Tylko qf_relay jest 3x3.
- Na karcie zadania wymagane przedmioty fabularne są w kolorze bursztynowym (#f59e0b), a nie w kolorze niebieskich linii zadań.
- Przedmioty fabularne nie mogą trafić do Personalnego Sejfu (2x2) ani na rajdzie (raid.js), ani w hubie (hideout.js).
- Wersja podbita do 1.87.4.

## Aktualizacja v.1.87.3 – rozłożenie lokacji zadań zwykłych

- Zwykłe zadania (nie główne) mają mapę losowaną z map o tierze do (tier zadania + 2), zamiast tylko map tier 1. Kopuła Tytana i Tau Ceti e są wybierane w ok. 20% przypadków.
- Zadania w rajdzie (task) na hubach są przenoszone razem z mapą (task.map/node).
- Główne misje bez zmian lokacji.
- Wersja podbita do 1.87.3.

## Aktualizacja v.1.87.2 – nazwa mapy na karcie zadania

- Karta zadania (createQuestCard, js/hideout.js): pod etykietą [TIER X] // STATUS pokazywana jest nazwa mapy, jeśli zadanie wymaga mapy (mustExtract, questItems.map, task.map).
- Dodatki zadań (applyQuestExtras) uruchamiane też z js/save.js po wczytaniu map i zadań (w hideout.html traders.js ładuje się przed maps.js).
- Wersja podbita do 1.87.2 (ten sam temat co 1.87.1).

## Aktualizacja v.1.87.1 – przedmioty fabularne, cele zadań, główne misje

- Nowy temat: zadania. ~30% zadań (główne i zwykłe) ma 1-3 przedmioty fabularne (quest.questItems). Deterministycznie: hash id zadania (applyQuestExtras w data/traders.js).
- Przedmioty fabularne pojawiają się na mapie tylko, gdy zadanie jest aktywne (spawnQuestItems w js/raid.js, wywoływane z mountGround). Mają wygląd jak przedmioty z tutoriala (it.quest → item-quest).
- Pule przedmiotów: QUEST_ITEM_KINDS (qf_disk, qf_sample, ..., qf_relay) w data/traders.js; są dodawane do quest.req, więc oddanie działa standardowo (questCarry).
- Cele: quest.mustExtract = id mapy (wyjście ewakuacją z tej mapy, zapis save.questExtract przy udanej ewakuacji); quest.kill dla ~25% zadań. Zadania główne mają zawsze cel (zabicie albo wyjście naprzemiennie).
- Główne misje: trudność rośnie z kolejnością (ilości w req +4% za pozycję, nagrody kredytów +3%). Bez Tieru.
- turnInQuest (js/hideout.js) blokuje oddanie, dopóki nie wyjdziesz z mapy (mustExtract). Po wykonaniu czyści questExtract.
- Pole quest.ext = 1 oznacza, że dane zadania już przeszły applyQuestExtras (działa też dla nadpisań z panelu admina).
- Wersja podbita do 1.87.1 (nowy temat).

## Aktualizacja v.1.86.3 – nazwa mapy w nawiasie zadania

- Quest "Podłączenie przewodów" (i inne zadania rajdowe) w ekranie handlarza: w nawiasie pokazywana jest nazwa mapy (np. Tunel Wentylacyjny → Kopuła Tytana), a nie lokacji. Zmiana w js/hideout.js (status zadania w rajdzie).
- Wersja podbita do 1.86.3.

## Aktualizacja v.1.86.2 – próg Tier 1 Haker Val

- Dodano TRADER_TIER_OVERRIDES i traderTierThreshold(traderId, tier) (js/save.js). Haker Val (trader5) ma próg Tier 1 = 180 rep (zamiast 240), bo zlecenia Tier 0 dają razem 210 rep.
- Pozostali handlarze bez zmian. Panel handlarza (hideout.js) pokazuje progi przez traderTierThreshold.
- Wersja podbita do 1.86.2 (ten sam temat co 1.86.1).

## Aktualizacja v.1.86.1 – wymóg zaufania Val dla Neptuna

- Mapa Neptun (neptun_relay) wymagała zaufania Haker Val na Tier 2, przez co zadania Tier 1 Val nie dało się wykonać bez wyższego poziomu. Zmieniono na Tier 1 (data/maps.js, unlock).
- Uwaga do sprawdzenia: próg zaufania Tier 1 to 240 rep (TRADER_TIER_THRESHOLDS w js/save.js), a zlecenia Tier 0 Val dają w sumie 210 rep. Może być potrzebne inne źródło rep albo niższy próg.
- Wersja podbita do 1.86.1 (nowy temat).

## Aktualizacja v.1.85.8 – wyposażenie w rajdzie pod panelem ruchu

- Panel Wyposażenie przeniesiony z górnego rzędu pod panel akcji (W A S D, zadania, dźwignie) w lewej kolumnie rajdu.
- Sloty w rajdzie są kwadratami (3 w rzędzie): nazwa slotu u góry, przyciski Zdejmij/Upuść w środku, nazwa założonego przedmiotu na dole.
- Hideout bez zmian (renderEquipmentSlotsUI bez isCompact).
- Wersja podbita do 1.85.8.

## Aktualizacja v.1.85.7 – spójność klawiszy WASD i minimapy

- Błąd: po wczytaniu gameData_overrides (zapis z panelu admina) węzły mapy dostawały stare exits, a MAPS dostawało stare coords. Minimapa rysowała pokoje według coords, a klawisze działały według exits, więc np. W prowadziło w puste miejsce, a D znikało.
- Naprawa (js/save.js, loadOverrides): po scaleniu map wywoływane jest layoutMapGrid dla każdej mapy. Przelicza coords i exits z jednego źródła (sąsiedztwo), więc są spójne.
- Wersja podbita do 1.85.7.

## Aktualizacja v.1.85.6 – plecak w rajdzie rośnie wraz z przedmiotami

- renderGrid(): opcja fitRows wysokość siatki = zajęte rzędy + 2 wolne (min. 2), nie więcej niż rozmiar plecaka.
- mountRaidBag() włącza fitRows dla plecaka w rajdzie. Logiczny rozmiar (cont.h) bez zmian.
- Wersja podbita do 1.85.6.

## Aktualizacja v.1.85.5 – plecak w rajdzie i efekty pozytywne

- Usunięto limit wysokości panelu plecaka w rajdzie (fitRaidScreen nie ustawia już maxHeight/overflow); panel ma pełny rozmiar zakładanego plecaka.
- Dodano definicje BODY_EFFECTS dla buffów sytosc, adrenalina, znieczulenie. Wcześniej nie wyświetlały się w panelu EFEKTY, bo getActiveBodyEffects pomijał efekty bez definicji.
- Pozytywne efekty (globalBuffs) pokazują pozostałe tury obok nazwy, w tej samej liście co negatywne.
- Wersja podbita do 1.85.5.

## Aktualizacja v.1.85.4 – rajd bez skalowania, przewijany plecak

- Usunięto skalowanie ekranu (zoom) z 1.85.3 – małe elementy były nieczytelne.
- fitRaidScreen(): panel plecaka (drugi panel w .raid-inv-row) dostaje maxHeight = wysokość okna minus pozycja panelu, overflow-y: auto. Strona się nie przewija, kafelki zachowują rozmiar.
- Wersja podbita do 1.85.4.

## Aktualizacja v.1.85.3 – układ ekranu rajdu bez scrollowania

- Wyposażenie na pełną szerokość (grid-column 1 / span 2), panele Anatomia i Ziemia nie rozciągają się w pionie (align-self: start).
- fitRaidScreen() (js/raid.js): skaluje #raid-screen (zoom, min 0.5), gdy nie mieści się w wysokości okna. Wywoływane przy renderze minimapy i przy zmianie rozmiaru okna.
- Wersja podbita do 1.85.3.

## Aktualizacja v.1.85.2 – kafelki minimapy −15%

- Skala F = 1.59375 (85% wersji 1.85.1).
- Wersja podbita do 1.85.2.

## Aktualizacja v.1.85.1 – kafelki minimapy −25%, okno mapy bez rozpychania

- Skala kafelków F = 1.875 (75% wersji 1.85.0).
- Panel „Mapa” i siatka górnego rzędu rajdu: minmax(0,1fr) i min-width:0, żeby szeroka minimapa nie powiększała całego okna. Minimapa przewija się w poziomie.
- Wersja podbita do 1.85.1.

## Aktualizacja v.1.85.0 – minimapa powiększona o 150%

- js/raid.js, renderMinimap: skala F = 2.5 (S = 30 × F). Kafelki, linie połączeń, klawisze WASD, znaczniki D / Q / kropka łupu / ✓ oraz czcionki skalowane tym samym F.
- SVG ma stałą szerokość wynikającą z liczby kafelków zamiast 100% panelu; minimapa przewija się poziomo (overflow-x: auto).
- Wersja podbita do 1.85.0 (nowy temat).

## Aktualizacja v.1.84.2 – mapa znikała w jednej przeglądarce

- Przyczyna: stare nadpisania danych z panelu admina (localStorage „gameData_overrides”) podmieniały cały wpis mapy (Object.assign). Stary zapis nie miał nowych pól i węzłów z kodu, mapa się nie rysowała. Czyszczenie cache nie usuwa localStorage, więc problem wracał.
- Naprawa (js/save.js, loadOverrides): mapy scalane pole po polu i węzeł po węźle, z kodu zostają brakujące pola.
- Do sprawdzenia u gracza: w konsoli przeglądarki `localStorage.removeItem("gameData_overrides")` i odświeżenie potwierdza przyczynę.
- Wersja podbita do 1.84.2.

## Aktualizacja v.1.84.1 – poprawka kwestii „Zamknij drzwi” (Vane)

- Kwestia Vane z saga_trader1 (offer) mówiła o zamykaniu drzwi w laboratorium; w wideo nie ma sensu. Zmieniono na: sprawdź, czy nikt nie słucha kanału.
- Wersja podbita do 1.84.1.

## Aktualizacja v.1.84.0 – sceny traderów jako połączenie wideo

- Sceny narratora (dialogues_main.js) przed linią z imieniem tradera zamienione na „Połączenie wideo ze stacją Exodus Prime” (Tau Ceti e dla Sławińskiego i Thorne’a).
- Tierowe sceny (dialogues_tier.js): „stoi przy swoim stanowisku” → patrzy z ekranu; „Wracasz do stanowiska” → pokazujesz na kamerze.
- Traderzy są na Exodus Prime / Tau Ceti e (traders.js location). Wzmianki o Tytanie w opisach zleceń zostają, bo dotyczą miejsc rajdów.
- Wersja podbita do 1.84.0 (nowy temat).

## Aktualizacja v.1.83.1 – ostatni dialog w save (przetrwa odświeżenie)

- Ostatni dialog trzymany w save.lastTraderDialog (rememberDialog / lastDialogOf w hideout.js).
- Wersja podbita do 1.83.1.

## Aktualizacja v.1.83.0 – przycisk „Odtwórz ostatni dialog” u traderów

- js/hideout.js: `lastTraderDialog[traderId]` zapamiętuje ostatni dialog (oferta, oddanie zlecenia, rozmowa klimatyczna).
- Przycisk „Odtwórz ostatni dialog” obok „Połącz się” (renderTrader). Odtwarza sam tekst, bez efektów zlecenia (nie przyjmuje i nie oddaje). Nieaktywny, dopóki handlarz nic nie powiedział.
- Ostatni dialog zapisany w save (save.lastTraderDialog[traderId], JSON), więc przetrwa odświeżenie. Odtwarzany jest tylko tekst, bez efektów zlecenia.
- Wersja podbita do 1.83.0 (nowy temat).

## Aktualizacja v.1.82.10 – Lucia Wolfstein cieplejsza, zlecenie z hełmem balistycznym

- Zlecenie „Ciężka Osłona” (saga_trader4_2) ma nowy wymóg: `killsWithHelmet: { helmet: "helmet_tactical", count: 5 }` – pokonaj 5 wrogów w hełmie balistycznym.
- Licznik: raid.helmetKills (raid.js, countHelmetKill przy każdym zabójstwie w walce lub cichym ataku, gdy na głowie jest helmet_tactical). Po udanej ewakuacji dodawany do save.helmetKills.
- hideout.js: nowa funkcja questKillsDone(q) (kill + killsWithHelmet) używana w filtrze, oddawaniu zlecenia, mainBlocker i blockerHint. Linia postępu „Pokonaj wrogów w hełmie balistycznym: x/5” w panelu zlecenia.
- Lucia Wolfstein: cieplejszy, lekko flirtujący ton w sagach (dialogues_main.js), w pustym magazynie (trader4 idle) i w odpowiedziach z dialogues_tier.js. Przekleństwa zachowane. Nie ruszono nazw zleceń w tierowych tekstach (poza zakresem tej zmiany).
- Wersja podbita do 1.82.10.

## Aktualizacja v.1.82.9 – nazwa hełmu balistycznego

- helmet_tactical wraca do nazwy „Hełm balistyczny” (tak nazywają go dialogi). Typ to `helmet` (nie pancerz), tak jak wcześniej ustalono.
- Zlecenia Lucii Wolfstein w traders.js (q0_t4_3, q0_t4_final) i dialogues_tier.js używają tej samej nazwy „Hełm balistyczny”.
- Wersja podbita do 1.82.9.

## Aktualizacja v.1.82.8 – tła plecaków, miganie kart, ikona układu scalonego

- Tło plecaków: ustawiane inline w grid.js (background z --tint, przezroczystość 40%, obramówka w kolorze). Wcześniejsza reguła CSS była przykrywana przez reguły .it-*.
- Miganie kart dostępu (`.item.it-key`, animacja keyGlow) spowolnione o 25%: 1.4 s → 1.87 s.
- Ikona `circuit` (Układ scalony) w js/icons.js.
- Błąd wykryty przy okazji: w grid.js `d.style.cssText = ...` kasuje wcześniej ustawione zmienne (--tint). Przez to kolory hełmów (klasa it-helm) też nie działały. Ustawianie --tint i tła plecaka przeniesione za cssText.
- Wersja podbita do 1.82.8.

## Aktualizacja v.1.82.7 – picie w schronie, tła plecaków, 15 ikon

- Błąd: w schronie nie było przycisku „Użyj” dla wody (przedmioty tylko z `thirst`, np. water, woda_mineralna). Przycisk pokazuje się teraz dla każdego przedmiotu z głodem lub pragnieniem. Etykieta „Użyj (Leczenie)” tylko dla leczenia, dla jedzenia i picia „Użyj”.
- Plecaki mają tło i obramówkę zależne od jakości (`tint` w items.js, klasa `it-backpack` w style.css): pm_034x zielony #22c55e, pm_g33 niebieski #3b82f6, pm_military_x23 fioletowy #a855f7.
- 15 nowych ikon (icons.js): plasma_cannon, sledge_heavy, machete, axe_fire, knife_throw, water, woda_mineralna, konserwa, data_chip, hack_deck, neural_chip, ruby_shard, golden_chalice, diamond_ring, lunar_pearl.
- Wersja podbita do 1.82.7.

## Aktualizacja v.1.82.6 – 15 nowych ikon SVG

- js/icons.js (ITEM_ICONS): plasma_carbine, revolver_magnum, rail_gauss, stun_baton, void_blade, armor_light_mesh, armor_damaged, pm_034x, pm_g33, pm_military_x23, morphine, stim_bleedstop, bandaz_zbiorczy, ammo_plasma, mining_drill.
- Ikony w stylu z 1.82.5 (viewBox 24, currentColor, stroke 1.6).
- Wersja podbita do 1.82.6.

## Aktualizacja v.1.82.5 – Lucia Wolfstein na lvl 8, komenda dev8, 10 nowych ikon

- Usunięte dopiski „jedyny hełm…” z opisów hełmu nocnego i ciężkiego.
- Lucia Wolfstein (trader4) odblokowana na poziomie 8 (było 15): TRADER_TREE w js/hideout.js.
- Komenda `dev8` w terminalu: ustawia poziom postaci na 10, XP na 0, dolicza +10 max HP za progi 5 i 10 (jak grantXp).
- 10 nowych ikon SVG (js/icons.js): smg, shotgun, rifle_assault, sniper_dragoon, vest_kevlar, armor_vest, armor_exo, plate_heavy, ammo_magnum, ammo762.
- Wersja podbita do 1.82.5.

## Aktualizacja v.1.82.4 – blokada zdejmowania plecaka z przedmiotami

- Błąd: zdjęcie plecaka zmniejszało zestaw (applyBackpackSize) i przedmioty leżące w rzędach dodanych przez plecak były przenoszone do schowka. Przy pełnym schowku znikały bez śladu.
- Dodano `backpackHasOverflow(s)` (save.js): true, gdy w zestawie jest przedmiot poza bazową wysokością (playerStats.bagRows).
- unequipItem odrzuca zdjęcie plecaka, gdy `backpackHasOverflow` jest true. Komunikat w ui.js: przenieś przedmioty do magazynu najpierw.
- Wersja podbita do 1.82.4.

## Aktualizacja v.1.82.3 – poprawka przeciągania na sloty hełmu i plecaka

- Błąd: w js/grid.js walidacja przeciągania na slot wyposażenia znała tylko pancerz, broń i melee. Slot Plecak i Hełm zawsze pokazywał „zły” i nie zakładał przedmiotu. Dodano warunki dla `backpack` i `helmet` (zgodne z equipItem w save.js).
- Przycisk „Załóż hełm/plecak” w schronie działał już wcześniej.
- Wersja podbita do 1.82.3.

## Aktualizacja v.1.82.2 – hełmy (poprawki i kolejne kaski)

- Usunięte dopiski w nawiasach: etykiety slotów (Hełm, Plecak, Broń Palna 2), przycisk „Wyposaż: Palna 2”, dopisek „4 sloty, nie znika po śmierci” w panelu Personalnego Sejfu (hideout.html, raid.html).
- Buff: Hełm taktyczny (nazwa zmieniona z „balistyczny” na „taktyczny”, zgodnie z zadaniem Lucii Wolfstein) +10% krytyka (było 6). Hełm zwiadowcy +12% uniku (było 8).
- Nowe hełmy (jedna statystyka każdy):
  - `helmet_heavy` – Hełm ciężki: def 7, rare, loot titan_military w1, boss_archive w1. Kolor #eab308.
  - `helmet_sniper` – Hełm snajperski: +14% krytyka, rare, loot boss_archive w1. Kolor #ef4444.
- Ikony: ten sam kształt, nowe kolory (icons.js).
- Terminal `cvc123` (js/hideout.js, terminalCommand): losuje jeden plecak i jeden hełm z puli ITEMS (typ backpack / helmet, bez questowych) i dodaje do schowka. Losowanie jest prawdziwe (Math.random), nie stała lista. Gdy brak miejsca, komunikat.
- Test headless: 3 wywołania cvc123 dały różne zestawy (pm_034x + helmet_ammo, pm_034x + helmet_night, pm_military_x23 + helmet_recon). Brak błędów strony.
- Uwaga: plecaki nie są w tabelach LOOT (tylko przez komendę/kraft/nagrody), więc cvc123 losuje z puli wszystkich plecaków, nie z dropów.
- Wersja podbita do 1.82.2.

## Aktualizacja v.1.82.1 – hełmy (drugi slot wyposażenia)

- Nowy slot „Hełm” (equipped.helmet, typ przedmiotu `helmet`, rozmiar 2x2). Jeden hełm naraz.
- Każdy hełm daje JEDNĄ statystykę (`helmetStat`) albo pancerz (`def`). Nie ma hełmu z dwiema statystykami.
  - `helmet_night` – Hełm nocny: def 4 (pancerz), u Lucii Wolfstein tier 1, value 380.
  - `helmet_tactical` – Hełm taktyczny: +6% krytyka, loot (military w2, titan_brute w2). Usunięty z tier 0 Lucii Wolfstein.
  - `helmet_recon` – Hełm zwiadowcy: +8% uniku, rare, loot (titan_military w2, boss_archive w1).
  - `helmet_ammo` – Hełm oszczędnego strzelca: +10% szansy na niezużycie amunicji, rare, loot (military w1, boss_archive w2).
- Wygląd: ten sam kształt SVG (icons.js), inny kolor (`tint`). Kafelek dostaje klasę `it-helm`, obramówkę i pulsującą poświatę w kolorze `--tint` (grid.js, style.css).
- Hooki (save.js): `helmetBonus(s,key)`, `equippedHelmetDef(s)`; playerStats zwraca `critChance` (z hełmem), `dodgeChance`, `ammoSaveChance`.
- raid.js: unik w `enemyTurn` (przed obrażeniami, log „Unikasz ciosu”); `ammoSaved()` używany w obu gałęziach zużycia amunicji (scavenger albo hełm); def hełmu dodane do pancerza przy obrażeniach.
- Hideout: przycisk „Załóż hełm” w panelu info (wzorzec jak „Załóż plecak”).
- Test headless: equipItem(helmet_recon) → dodgeChance 8, critChance 5, brak błędów strony.
- Do sprawdzenia w grze: wygląd kafelków w różnych kolorach, drop hełmów (rzadkość), działanie uniku i zużycia amunicji w prawdziwym rajdzie.
- Wersja podbita do 1.82.1 (etykiety build-version we wszystkich 4 HTML).

## Aktualizacja v.1.80.3 (karty dostępu, zamknięte skarbce)

- v.1.80.3: celność end-game broni podniesiona (działo Ares 0.86, Helios 0.93, Caelum-X 0.97, Ostrze Próżni 0.98). Kopuła Tytana: szansa na wroga w każdym węźle ×0.4 (pierwsza mapa). Nie zmieniano dmg.
- v.1.80.2: 5x P na Marsie ustawia moduł Stash na maksymalny poziom (`maxLevel`, czyli 14x24).
- v.1.80.1: każda broń ma pole `caliber` (z amunicji; broń biała `—`), kaliber widoczny w info o broni (`grid.js`). Działo szynowe Ares używa `ammo_rail` (nowa amunicja). Skarbiec Kopuły zawiera 2 stosy `ammo_rail` (po 10). Każdy skarbiec daje 3 losowe łupy z `vault_rare` (bez broni i pancerza).

- Nowe pomieszczenia z zamkiem: `vault_dome` (Kopuła Tytana, `apartments`), `vault_vega` (Wega-7, `medbay`), `vault_helix` (Fabryka Helix, `storage`). Pola węzła: `keyLock` (id klucza), `keyLabel`, `guaranteed` (1 sztuka), `codeChance: 0.15` (kod dostępu), `loot` (tabela `vault_rare`).
- Karty: `card_dome`, `card_vega`, `card_helix` (typ `tool`, `keyFor`). Nie są w tabelach łupu ani w sklepie z zakupem. Zdobywa się je rzadko w łupie (wagi 1-2 w tabelach tech, military, boss_archive, titan_brute, titan_military) lub przez wymianę (`barter` u tradera: Jax -> card_dome, Thorne -> card_vega, Val -> card_helix; tier 1).
- Otwieranie: przycisk `[K]` w pomieszczeniu (`useKeycard` w raid.js) zużywa kartę z plecaka. Stan zapisany w `save.openedRooms[keyLock]`, więc pomieszczenie zostaje otwarte w kolejnych rajdach.
- Przeszukanie zamkniętego pomieszczenia jest zablokowane (`roomLocked` w `search()`).
- Dokumentacja umiejętności `doc_skill` (`skillDoc: 3`): `applySkillDoc` w save.js dodaje 3 poziomy losowej umiejętności poniżej maksimum (w schronie i na rajdzie).
- Nowe przedmioty końcowe: `rail_cannon` (heavy, max 1), `armor_singularity` (def 12, max 1), `access_code`.
- Test dev: `testSkipMars` (5x P na Marsie) dodaje `card_dome`.
- Numer wersji w lewym dolnym rogu: `#build-version` na index, hideout, raid, creator (styl w css/style.css).
- Wymiana: przetestowana w Chromium (karta w magazynie, surowce zużyte). Wejście do skarbca w rajdzie NIE przetestowane end-to-end.

## Aktualizacja v.1.79.5 (odpoczynek: jedzenie i picie)

- Baza: kod z paczki `v.1.79.4 github-push` (zawiera poprawkę `questItemHeld`, czyli zlecenia z przedmiotami fabularnymi liczone z `questCarry`; zachowana).
- **Odpoczynek w schronie** (`rest()` w `js/hideout.js`): jedzenie i picie naładowują się do **70 w skali 0-100**, czyli **35/50 na pasku** (pasek pokazuje połowę wartości). Wyższe wartości nie są obniżane (`Math.max`).
- Wcześniej floor był 35 / 30 w skali 0-100 (co dawało 17/50 i 15/50 na pasku).
- Test: Playwright, zapis testowy, `rest()` z 5/10 daje 70/70; z 90/95 zostaje 90/95.
- Uwaga o numeracji: ta paczka jest od 1.79.4, a nie od 1.88.x z innego katalogu roboczego. Jeśli wersje mają być jedną linią, trzeba to ujednolicić.

# HANDOFF — Project Whisper

> **Aktualna wersja:** v.1.79.4 (poprawka questa Patrol Zachodni, sekcja 15.11). Poprzednio v.1.79.2 rozmowy z handlarzem tylko o zleceniach głównych, bez nazw zleceń (poprzednio v.1.79.1) (szczegóły zmian: sekcja 15.10).
>
> **Status:** działający prototyp po serii zmian: niezawodne sterowanie `R` w rajdzie, wymuszony tutorial schronu po pierwszej misji, trzeci moduł startowy `Komunikacja`, znaczniki węzłów, „Przyjmij wszystkie zlecenia”, filtrowanie questów po odblokowanych handlarzach, sloty ekwipunku i suwaki ilości u handlarzy.
>
> **Dokument siostrzany:** [`SCHEMA.md`](./SCHEMA.md) — pełny schemat zapisu, danych i stanu runtime.
>
> **Katalog projektu:** `/Users/user/project-whisper`  
> **Git:** brak repozytorium. Zmiany są lokalne i niezacommitowane.

---

## 1. TL;DR dla następnego AI

1. To **statyczna gra przeglądarkowa** HTML + CSS + vanilla JS. Brak Reacta w kodzie gry, brak importów ES, brak backendu.
2. Każdy ekran to osobny plik HTML, który ładuje globalne skrypty z `data/` i `js/`.
3. Zapis gry żyje w `localStorage` (`saveSlot_1..3`, `currentSlot`) i jest normalizowany przez `normalizeSave()` w `js/save.js`.
4. **Nie omijaj `loadSave()`** — on wykonuje migracje i jednorazowe granty.
5. Najważniejsze pliki: `js/save.js`, `js/hideout.js`, `js/raid.js`, `js/grid.js`, `data/maps.js`, `data/traders.js`, `data/items.js`, `data/ship.js`.
6. Tutorial schronu startuje dopiero po **udanej** pierwszej misji (`tutorialDone = true`) i blokuje pełny rajd do zaliczenia wszystkich kroków poza `launch`.
7. Cel tutorialu to zawsze **Crafting albo Medstation**, nigdy moduł wybrany na start i nigdy inny moduł.
8. `R` w rajdzie jest przechwytywane w fazie **capture**; `Shift+R` zawsze bierze wszystko.
9. Handlarze i questy są filtrowani przez poziom modułu `Komunikacja`.
10. Przed zmianą przeczytaj sekcję **Invarianty** i **Znane problemy**.

---

## 2. Uruchomienie

### Najprościej (bez instalacji)

```bash
cd /Users/user/project-whisper
python3 -m http.server 8000
```

Otwórz `http://localhost:8000/`.

### Przez Vite

```bash
npm install
npm run dev
```

`package.json` pochodzi z szablonu AI Studio/React i nie opisuje realnie tej gry. `npm run lint` to `tsc --noEmit`; przy braku `node_modules` nie zadziała. Nie traktuj tego pliku jako źródła prawdy o architekturze.

### Brak testów

Nie ma testów automatycznych ani konfiguracji CI. Weryfikacja to `node --check` + ręczny smoke test w przeglądarce (sekcja 16).

---

## 3. Mapa projektu

```
/
├─ index.html              menu główne + wybór slotu
├─ creator.html            kreator postaci (4 kroki)
├─ raid.html               ekran rajdu (walka, loot, eksploracja)
├─ hideout.html            schron (ekwipunek, handlarze, questy, moduły)
├─ tutorial-raid.html      przekierowanie do raid.html?map=tutorial
├─ admin.html              panel edycji danych gry
├─ css/style.css           cały styl gry
├─ data/
│  ├─ items.js             ITEMS, KITS, RECIPES
│  ├─ maps.js              LOOT, MAPS
│  ├─ enemies.js           ENEMIES
│  ├─ traders.js           TRADERS, QUESTS
│  ├─ ship.js              SHIP_MODULES
│  ├─ skills.js            SKILLS
│  └─ perks.js             HIDDEN_STATS_DEF, DEFAULT_PERKS, PERKS
├─ js/
│  ├─ save.js              zapis, normalizacja, ekwipunek, statystyki, XP
│  ├─ grid.js              siatka, drag & drop, rotacja, quick move
│  ├─ hideout.js           logika schronu i tutorialu schronu
│  ├─ raid.js              logika rajdu, walki, lootu, percepcji
│  ├─ player.js            kreator postaci
│  ├─ main.js              menu główne i wybór slotu
│  ├─ ui.js                showScreen, edgeGlow, termLog
│  └─ admin.js             edytor danych
├─ public/                 archiwalne assety i stary summary JSON
└─ extracted_game/         archiwum starej wersji — NIE EDYTUJ
```

`public/assets/aistudio/project-whisper_c7549bf3.zip` i `extracted_game/` to archiwa. Runtime ich nie używa.

---

## 4. Architektura i kolejność ładowania

### Model

- **Multi-page app**: przejścia przez `window.location.href`.
- **Globalne zmienne**: `ITEMS`, `MAPS`, `QUESTS`, `SHIP_MODULES`, `PERKS`, `save`, `raid`, `st` itd.
- **Brak bundlera w runtime**: każdy HTML jawnie ładować musi wszystkie potrzebne skrypty.
- **Stan ekranu**: divy `.screen`, przełączane przez `showScreen(id)` z `js/ui.js`.
- **Przejścia**: `showScreen` blokuje się na ~400 ms przez `isAnimating`; `goTo()` w schronie dodatkowo odświeża UI po 450 ms.
- **Terminal**: `termLog(text, cls)` z efektem pisania; klasy `intro`, `tip`, `hit`, `warn`, `danger`, `scene`, `miss`, `enemy`.
- **Glow**: `edgeGlow(type)` — `search`, `loot`, `danger`, `hit`, `hurt`, `heal`, `extract`, `tech`, `level`.

### Kolejność skryptów

| Ekran | Kolejność |
|---|---|
| `index.html` | `ui.js`, `main.js` |
| `creator.html` | `data/skills.js`, `data/items.js`, `data/ship.js`, `data/perks.js`, `js/grid.js`, `js/save.js`, `js/ui.js`, `js/player.js` |
| `hideout.html` | `data/skills.js`, `data/items.js`, `data/ship.js`, `data/traders.js`, `data/maps.js`, `data/perks.js`, `js/grid.js`, `js/save.js`, `js/ui.js`, `js/hideout.js` |
| `raid.html` | `data/skills.js`, `data/body.js` **(brak pliku → 404)**, `data/items.js`, `data/ship.js`, `data/enemies.js`, `data/traders.js`, `data/maps.js`, `data/perks.js`, `js/grid.js`, `js/save.js`, `js/ui.js`, `js/raid.js` |
| `admin.html` | `data/skills.js`, `data/items.js`, `data/enemies.js`, `data/traders.js`, `data/maps.js`, `data/ship.js`, `data/perks.js`, `js/save.js`, `js/admin.js` |

**Konsekwencje:**

- `save.js` potrzebuje `ITEMS` i `KITS` przy normalizacji → muszą być wcześniej.
- `raid.js` potrzebuje `QUESTS` → `data/traders.js` musi być dołączony do `raid.html` (już jest).
- `raid.js` używa `FISTS`, zdefiniowanego w `save.js`.
- `hideout.js` potrzebuje `QUESTS` i `TRADERS` z `data/traders.js`.
- Brak `data/body.js` powoduje 404, ale nie zatrzymuje kolejnych skryptów.

### Nadpisania z panelu admina

`js/save.js` przy starcie czyta `localStorage.gameData_overrides` i mutuje globalne bazy:

```js
{
  items: {...},
  enemies: {...},
  traders: [...],
  maps: {...},
  skills: {...},
  perks: {...}
}
```

`traders` jest nadpisywane przez `TRADERS.length = 0; push(...)`; reszta przez `Object.assign`. Oznacza to, że admin może zmienić zachowanie gry bez edycji plików. Reset: usuń `gameData_overrides`.

---

## 5. Przepływ gry end-to-end

```
index.html
  └─ loadSlot(slot)
       ├─ brak zapisu → creator.html?slot=N
       └─ zapis → hideout.html

creator.html
  └─ finishCreation()
       └─ normalizeSave(...) → localStorage
            └─ raid.html?map=tutorial

raid.html?map=tutorial
  ├─ śmierć → nic nie zapisano, „Spróbuj ponownie”
  └─ ewakuacja → tutorialDone = true → hideout.html

hideout.html
  ├─ hideoutTutorial aktywny
  │    ├─ krok po kroku: equip → accept → turnin → buy → sell
  │    │                 → upgrade → skills → hydro → rest → launch
  │    └─ startRaid() blokowany do zaliczenia wszystkich poza launch
  └─ po tutorialu → pełne rajdy (titan_dome; vega po Silniki 1)
```

### 5.1. Nowa gra

`creator.html` zbiera:

```js
ccData = { name, gender, planet, traits, points, kit, module };
```

`finishCreation()`:

1. waliduje `kit` i `module`,
2. wywołuje `normalizeSave({ ...ccData, hp: 100, maxHp: 100, credits: 500 })`,
3. zapisuje `saveSlot_${slot}` i `currentSlot`,
4. przekierowuje do `raid.html?map=tutorial`.

Wartości modułu w kreatorze:

- `Medyczny` → legacy nazwa, mapowana na `Medstation`,
- `Warsztat` → legacy nazwa, mapowana na `Crafting`,
- `Komunikacja` → nowy trzeci wybór, od razu poziom 1.

### 5.2. Pierwsza misja (tutorial na Marsie)

- `MAPS.tutorial`.
- Cel: znaleźć instrukcję, 3 części silnika, materiały na moduł tutorialu, materiały na `q0_supplies`, naprawić silnik, wystartować.
- Śmierć: `tutorialFail = true` → **żadnych zmian w zapisie**, przycisk „Spróbuj ponownie”.
- Sukces: `tutorialDone = true`; łup (poza przedmiotami `quest`) trafia do magazynu; brakujące materiały są dogenerowywane.
- `MAPS.tutorial` znika z listy rajdów po `tutorialDone`.

### 5.3. Tutorial schronu

Patrz sekcja 6 — to najbardziej złożony fragment.

### 5.4. Pełny rajd

- Po tutorialu lista rajdów pokazuje wszystkie mapy bez `tutorial: true`.
- `titan_dome` dostępny od razu.
- `vega` wymaga `Silniki >= 1`.
- Śmierć: `deaths++`, plecak startowy przepada, gracz wraca do schronu z 50% HP.
- Ewakuacja: `raids++`, `lastLoadout` zapisany, łup (poza quest items) do magazynu, `save.hp = raid.hp`.

---

## 6. Tutorial schronu — kompletny opis

### 6.1. Kiedy startuje

`hideoutTutorial` jest tworzony w `normalizeSave()` tylko wtedy, gdy:

```js
s.tutorialDone === true && !s.hideoutTutorial
```

To oznacza:

- po pierwszym udanym rajdzie treningowym,
- także dla **starych zapisów**, które mają już `tutorialDone: true` — celowo, żeby wszyscy przeszli nowy tutorial,
- nie startuje, dopóki gracz nie ukończy pierwszej misji.

Stan początkowy:

```js
{
  started: true,
  done: false,
  completed: {},
  startedAt: Date.now(),
  grantGiven: false,
  startSupplies: false
}
```

### 6.2. Jednorazowe granty

**A. `normalizeSave()` — fundusz:**

- `+250 kr`,
- `+1 ration` do magazynu,
- `food/water = max(1, ...)`,
- `grantGiven = true`, `funds = 250`.

**B. `ensureTutorialStartSupplies()` — `hideout.js`, przy `init()`:**

Dla celu tutorialu oraz questa `q0_supplies`:

- sumuje wymagane materiały,
- dodaje `+1` szt. każdego materiału jako zapas bezpieczeństwa,
- uzupełnia brakujące w magazynie/plecaku,
- jeśli brak pancerza — dodaje `armor_damaged`,
- jeśli brak broni białej — dodaje `combat_knife`,
- ustawia `startSupplies = true`.

**C. `grantTutorialCompletionSupplies()` — `raid.js`, po sukcesie pierwszej misji:**

- liczy to samo, ale **tylko z magazynu** (łup jest już przeniesiony),
- dogenerowuje brakujące materiały celu i `q0_supplies` + `1` zapasu,
- dodaje pancerz, jeśli nadal brak,
- zapisuje listę w `raid.tutorialSupplies`, którą widać na ekranie końcowym.

### 6.3. Cel modułu tutorialu

Funkcje w `js/save.js`:

```js
function starterModuleId(m) {
  if (m === "Warsztat") return "Crafting";
  if (m === "Medyczny") return "Medstation";
  return m;
}

function tutorialTargetModule(s) {
  const chosen = starterModuleId(s.module);

  if (
    (s.tutorialModule === "Crafting" || s.tutorialModule === "Medstation") &&
    s.tutorialModule !== chosen
  ) return s.tutorialModule;

  if (chosen === "Crafting") return "Medstation";
  if (chosen === "Medstation") return "Crafting";

  const craftingLvl = s.ship?.modules?.Crafting?.level || 0;
  return craftingLvl > 0 ? "Medstation" : "Crafting";
}
```

**Reguła invariantu:**

- Cel jest zawsze `Crafting` albo `Medstation`.
- Cel nigdy nie jest modułem wybranym na start.
- Wybór `Komunikacja` → cel `Crafting` (bo `Crafting.level === 0`).
- `tutorialModule` jest zapisywany w save i stabilny między reloadami, o ile pozostaje poprawny.

### 6.4. Kroki tutorialu

Definicja w `js/hideout.js`:

| # | `id` | Etykieta | Docelowy ekran | Jak zaliczany |
|---|---|---|---|---|
| 1 | `equip` | Wejdź w Ekwipunek i ubierz pancerz oraz broń | `hub-inv` | automatycznie: `hasRaidEquipment(save)` |
| 2 | `accept` | Przyjmij zlecenie u dostępnego handlarza | `hub-quests` | automatycznie: dowolny quest ma stan `active` |
| 3 | `turnin` | Oddaj ukończone zlecenie i odbierz nagrodę | `hub-quests` | automatycznie: dowolny quest ma stan `completed` |
| 4 | `buy` | Kup dowolny przedmiot u handlarza | `hub-trader` | `tutMark("buy")` w `buy()` |
| 5 | `sell` | Sprzedaj dowolny przedmiot u handlarza | `hub-trader` | `tutMark("sell")` w `sell()` |
| 6 | `upgrade` | Ulepsz wskazany moduł bazy do poziomu 1 | `hub-ship` | automatycznie: `moduleLevel(save, req.id) >= req.level` lub `tutMark("upgrade")` |
| 7 | `skills` | Odwiedź ekran Umiejętności | `hub-skills` | `goTo("hub-skills")` |
| 8 | `hydro` | Odwiedź Hydroponikę i zbierz plony | `hub-hydro` | `harvestHydro()` lub wejście przy poziomie 0 |
| 9 | `rest` | Odpocznij w schronie | `hub-main` | `rest()` — także gdy nie ma potrzeby odpoczynku |
| 10 | `launch` | Wyrusz na pierwszy pełny rajd | `hub-raid` | `startRaid()` po zaliczeniu 1–9 |

### 6.5. Mechanika banera

- `renderTutorial()` renderuje baner `#tutorial-banner`.
- `tutAutoCheck()` przy każdym renderze sprawdza warunki automatyczne.
- `currentTutStep()` zwraca pierwszy niezaznaczony krok.
- `tutMark(id)`:
  - ignoruje, gdy tutorial nieaktywny lub krok już zaliczony,
  - ustawia `completed[id] = true`,
  - loguje `[TUTORIAL] Zaliczono: ...`,
  - `edgeGlow("level")`,
  - jeśli wszystkie kroki poza `launch` są gotowe — komunikat o odblokowaniu rajdu,
  - `writeSave(save)` + `renderTutorial()`.
- Baner podświetla przycisk docelowy klasą `.tutorial-focus`.
- Przycisk „Przejdź” wywołuje `goTo(step.target)`.

### 6.6. Blokada rajdu

W `hideout.js` → `startRaid(mapId)`:

```js
const t = save.hideoutTutorial;
if (t && !t.done) {
  tutAutoCheck();
  const pending = HIDEOUT_TUTORIAL_STEPS.filter(
    (s) => s.id !== "launch" && !t.completed[s.id]
  );
  if (pending.length) {
    const step = pending[0];
    say(`[TUTORIAL] Najpierw ukończ krok: ${tutorialStepLabel(step)}`, "warn");
    goTo(step.target);
    return;
  }
  t.completed.launch = true;
  t.done = true;
  t.finishedAt = Date.now();
  writeSave(save);
}
```

**Uwaga:** `launch` i `done` są ustawiane **przed** sprawdzeniem pustego plecaka i niskiego HP. Jeśli gracz anuluje `confirm`, tutorial jest już oznaczony jako ukończony, mimo że nie wyruszył. To znany problem — patrz sekcja 17.

### 6.7. Ochrona przed sprzedażą

`tutorialBlocksSale(id)` blokuje podczas aktywnego tutorialu:

- wszystkie przedmioty typu `armor` i `weapon`,
- materiały wymagane na cel tutorialu,
- materiały `q0_supplies`, dopóki quest nie jest `completed`.

Dzięki temu gracz nie może zepsuć sobie tutorialu. Sprzedać można m.in. rację, amunicję, bandaże.

### 6.8. Dofinansowanie ulepszenia

W `upgradeModule()`:

- jeśli brakuje kredytów i moduł jest celem tutorialu, gra dodaje różnicę i loguje `[TUTORIAL] Dofinansowanie szkoleniowe`,
- materiały nadal muszą być dostępne,
- liczone są z magazynu **i** plecaka (`countEverywhere` / `consumeEverywhere`).

### 6.9. Materiały misji tutorialowej

`MAPS.tutorial.tutorialModuleLoot`:

| Cel | ship | dunes | wreck | ravine | depot | Suma |
|---|---|---|---|---|---|---|
| Crafting | scrap 1 | scrap 2 | wires 1 | scrap 2 | cloth 2, wires 1 | scrap 5, wires 2, cloth 2 |
| Medstation | scrap 1 | cloth 2 | wires 1 | cloth 2 | cloth 2, wires 1 | scrap 1, cloth 6, wires 2 |

Wymagania:

- `Crafting` lvl 1: `scrap 4`, `wires 2`.
- `Medstation` lvl 1: `cloth 4`, `wires 2`.
- `q0_supplies`: `cloth 2`, `scrap 1`.

Sumy są dokładnie wystarczające. `tutorialCommonLoot.ravine` gwarantuje `armor_damaged x1`.

---

## 7. Ekwipunek i sloty postaci

### 7.1. Sloty

Definicja w `js/save.js` → `EQUIP_SLOT_DEFS`:

| Slot | Nazwa | Akceptuje | Warunek |
|---|---|---|---|
| `armor` | Pancerz | `type === "armor"` | — |
| `ranged` | Broń palna 1 | `type === "weapon" && ammo` | — |
| `ranged2` | Broń palna 2 (kabura) | `type === "weapon" && ammo` | `gear` musi zawierać `holster` |
| `melee` | Broń biała | `type === "weapon" && !ammo` | — |
| `gear` | Akcesorium | `type === "gear"` lub `holster` | nie można założyć innego geara, gdy `ranged2` zajęty |

### 7.2. Zasady kabury

- `hasHolster(s)` sprawdza `s.equipped.gear?.id === "holster"`.
- `ranged2` bez kabury jest czyszczony w `normalizeSave`.
- `canEquip` blokuje `ranged2` bez kabury.
- `canEquip` blokuje założenie innego `gear`, gdy `ranged2` jest zajęty.
- `unequipItem` blokuje zdjęcie kabury, gdy `ranged2` jest zajęty.
- `holster` jest w `ITEMS` i w stocku `trader4`.

### 7.3. Zakładanie i zdejmowanie

- `equipFromContainer(save, cont, inst, slot)` — preferowana ścieżka z UI:
  - waliduje slot,
  - sprawdza, czy stary przedmiot zmieści się po zwolnieniu miejsca,
  - usuwa nowy item z kontenera,
  - zakłada,
  - odkłada stary item do tego samego kontenera.
- `unequipItem(save, slot, save.stash)` — zdejmuje do magazynu.
- `equipItem(save, itemId, slot)` — prosty wariant bez kontenera; **nie odkłada starego przedmiotu**. Używaj tylko świadomie.
- `hasRaidEquipment(s)` = pancerz + (broń palna **lub** biała). To warunek kroku `equip`.

### 7.4. Walka a ekwipunek

- `getActiveWeapon()`:
  - `auto` → `bestWeapon(raid.bag)`,
  - `melee` → `equippedWeapon(save, "melee") || FISTS`,
  - `ranged` / `ranged2` → `equippedWeapon(save, slot) || FISTS`.
- Amunicja zużywana jest z `raid.bag`, nie z `save.equipped`.
- `equippedArmor(save) || bestArmor(raid.bag)` redukuje obrażenia wroga.
- Auto-walka blokuje zmianę broni do końca starcia (`raid.weaponLocked`).
- Zmiana `ranged → ranged2` kosztuje turę; zmiana na/białą lub z białej jest darmowa.

### 7.5. Ważna konsekwencja

`raid.bag` to klon `save.loadout`. Założone przedmioty (`save.equipped`) **nie są** kopiowane do plecaka i **przeżywają rajd oraz śmierć**. Komunikat po śmierci mówi o utracie całego zestawu, ale dotyczy to plecaka, nie slotów postaci. To znany problem projektowy — patrz sekcja 17.

---

## 8. Rajd — pełny przebieg

### 8.1. Inicjalizacja

`initRaid()` w `js/raid.js`:

```js
raid = {
  node: MAP.start,
  prevNode: null,
  hp: save.hp,
  bag: clone(save.loadout),
  ground: {},
  visited: {},
  searched: {},
  cleared: {},
  flags: {},
  moves: 0,
  kills: 0,
  xp: 0,
  enemy: null,
  listenMode: null,
  over: false,
  repairing: null,
  activeSlot: defaultActiveWeaponSlot(save),
  weaponLocked: false,
  weaponChoices: [],
  nodeShimmers: {},
  nodeSpawn: {},
  perceptionRolled: {},
  tutorialSupplies: [],
};
```

`activeSlot`:

- `ranged` jeśli założona broń palna 1,
- `melee` jeśli biała,
- `ranged2` jeśli kabura i broń w kaburze,
- `auto` w przeciwnym razie.

### 8.2. Ruch i węzły

- `move(id)` blokuje się przy wrogu, trybie nasłuchu, zakończeniu rajdu i naprawie.
- `tick()` zwiększa `moves`; po `MAP.storm` każde działanie zadaje `MAP.stormDmg`.
- `raid.prevNode = raid.node` przed wejściem do nowego węzła.
- `enterNode(id)`:
  - oznacza `visited`,
  - montuje siatkę ziemi dla węzła,
  - zadaje obrażenia od `hazard`,
  - rozstrzyga spawn wroga (raz),
  - może wejść w tryb nasłuchu albo walkę,
  - pre-rolluje percepcję dla sąsiadów,
  - renderuje.

### 8.3. Percepcja i czerwony znacznik

- `perceptionDetectChance()` = `0.1 + 0.4 * min(1, percepcja / 15)`.
- `effectiveEnemyChance(node)` = `max(0.05, chance * (1 - stealth * 0.01))`.
- `rollPerceptionForNode(nodeId)`:
  - raz na węzeł (`raid.perceptionRolled`),
  - spawn jest losowany raz (`raid.nodeSpawn`),
  - `nodeShimmers[nodeId] = true` **tylko** gdy spawn jest pewny i test percepcji się uda.
- UI w `renderActions`:
  - `raid.nodeShimmers[id] && !raid.cleared[id]` → klasa `.node-shimmer-danger` + `.node-danger-dot`,
  - tooltip: „Percepcja: 100% pewności wroga w tej lokacji”.

To realizuje wymóg „czerwony shimmer tylko przy gwarantowanym wrogu”.

### 8.4. Znacznik poprzedniej lokacji

- `raid.prevNode` ustawiany przy każdym `move()` i przy udanej ucieczce.
- W `renderActions` przycisk wyjścia do `raid.prevNode` dostaje:
  - klasę `.node-return`,
  - dziecko `.node-return-dot` (niebieska kropka),
  - tooltip „Miejsce, z którego przyszedłeś”.

Na starcie rajdu `prevNode = null`, więc znacznika nie ma.

### 8.5. Loot

- `rollLoot(tableName, rolls)`:
  - wagi rzadkich przedmiotów mnożone przez `st.rareMult`,
  - zwraca listę `{ id, qty }`.
- `search()`:
  - jednorazowe na węzeł (`raid.searched`),
  - losuje loot z tabeli,
  - dodaje `node.guaranteed`,
  - dodaje `tutorialGuaranteedFor(node)`,
  - opcjonalny bonus od `st.bonusLootChance`,
  - dodaje na ziemię.
- Przedmioty fabularne (`quest: true`) nie są przenoszone do magazynu po rajdzie.

### 8.6. Walka

- `startCombat(enemyId)` tworzy runtime enemy z `ENEMIES`.
- `attack()`:
  - sprawdza amunicję,
  - `scavenger` może zaoszczędzić amunicję,
  - trafienie: `w.acc * (w.ammo ? st.rangedAcc : 1)`,
  - obrażenia: `randInt(dmg) * meleeMult/rangedDmgMult`,
  - adrenalina poniżej 35% HP,
  - crit `st.critChance` (domyślnie 5%, x1.75),
  - po ataku `enemyTurn()`.
- `enemyTurn()`:
  - trafienie `e.acc`,
  - obrażenia minus `armor.def`,
  - `damage()`.
- `autoFight()`:
  - blokuje broń,
  - leczy przy `hp <= 38% maxHp`, jeśli ma item z `heal`,
  - atakuje,
  - kara `-5% XP` przy zwycięstwie.
- `flee()`:
  - szansa `max(0.15, 0.55 + st.fleeMod + stealth * 0.005)`,
  - sukces → powrót do pierwszego wyjścia,
  - porażka → tura wroga.
- `winCombat()`:
  - XP, `cleared`, loot na ziemię, odblokowanie broni.

### 8.7. Tryb nasłuchu (The Last of Us)

- `triggerListenMode(enemyId)` — wróg jeszcze nie atakuje.
- `stealthBypass()` — ciche ominięcie, bez walki.
- `stealthAttack()` — 65% szansy na x2.5 obrażeń; przy zabiciu natychmiastowy loot.
- Klawisze: `1`/`O` — obejście, `2`/`A`/`Enter` — atak z zaskoczenia.

### 8.8. Naprawa silnika

- `MAP.repair` definiuje `manual`, `parts`, `steps`.
- `startRepair()` wymaga instrukcji i wszystkich części w plecaku.
- `repairStep(i)`:
  - poprawny krok → `progress++`,
  - zły krok → reset do 0,
  - ukończenie → `finishRepair()`.
- `finishRepair()` zużywa części, ustawia `raid.flags.engineFixed`, daje +30 XP.
- Ewakuacja ze statku wymaga `extractRequires: "engineFixed"`.

### 8.9. Ewakuacja i śmierć

`finish(success)`:

- **tutorial + śmierć** (`tutorialFail`):
  - nie zapisuje nic,
  - ekran „To był trening — nic nie tracisz”.
- **sukces**:
  - `save.hp = raid.hp`,
  - XP, `raids++`,
  - `save.lastLoadout = raid.startLoadout`,
  - `save.loadout.items = []`,
  - loot (poza quest) do magazynu,
  - jeśli tutorial → `tutorialDone = true` + `grantTutorialCompletionSupplies()`.
- **śmierć w pełnym rajdzie**:
  - `save.hp = ceil(maxHp * 0.5)`,
  - XP mimo śmierci,
  - `deaths++`,
  - plecak przepada.

### 8.10. Klawiatura

W `raid.js`:

- `R` — capture-phase:
  - `Shift+R` → `takeAll()`,
  - `R` z zaznaczonym itemem → `rotateSelected()`,
  - `R` bez zaznaczenia → `takeAll()` (fallback).
- `E` / `Space` — atak.
- `Q` — auto-walka.
- `F` — ucieczka.
- `1` / `2` / `3` — wybór broni.
- `X` — przeszukanie.
- `M` — radar Safe System.
- `W` / `A` / `S` / `D` — wyjścia 0–3.

`R` jest przechwytywane w fazie capture i `stopPropagation()`, żeby nie kolidowało z listenerem `grid.js`. To naprawia wcześniejszy problem niestabilnego obrotu.

---

## 9. Handlarze, questy i ekonomia

### 9.1. Dostępność handlarzy

`hideout.js` → `availableTraders()`:

```js
const commLvl = moduleLevel(save, "Komunikacja");
if (commLvl <= 0) return TRADERS.slice(0, 1);
if (commLvl === 1) return TRADERS.slice(0, 2);
return TRADERS;
```

Wynika z tego:

- kolejność `TRADERS` w `data/traders.js` definiuje kolejność odblokowania,
- `Komunikacja` na start (wybrana w kreatorze) daje poziom 1 → trader2 od razu,
- brak `Komunikacja` → tylko trader1.

### 9.2. Filtrowanie questów

`accessibleQuests()`:

```js
const traderIds = new Set(availableTraders().map((t) => t.id));
return QUESTS.filter((q) => traderIds.has(q.traderId));
```

`renderQuests()` pokazuje wyłącznie questy od dostępnych handlarzy. Filtr tierów (`all`, `0`, `1`) działa na tej przefiltrowanej liście.

### 9.3. „Przyjmij wszystkie zlecenia”

- Przycisk `#accept-all-quests` w `hideout.html`.
- `acceptAllQuests()`:
  - bierze `accessibleQuests()`,
  - filtruje status `available`,
  - respektuje aktualny filtr tieru,
  - ustawia `save.quests[q.id] = "active"`,
  - loguje liczbę,
  - `tutMark("accept")`,
  - `persist()`.
- Etykieta przycisku pokazuje liczbę nowych zleceń; przycisk jest disabled przy 0.

### 9.4. Przyjmowanie i oddawanie

- `acceptQuest(id)` → `active`.
- `turnInQuest(id)`:
  - wymaga statusu `active` i wszystkich req,
  - zużywa z plecaka, potem z magazynu,
  - dodaje kredyty, XP, item,
  - ustawia `completed`,
  - `tutMark("turnin")`.

### 9.5. Ceny i suwaki

- `buyPrice(id) = ceil(ITEMS[id].value * trader().buyMult * (commLvl >= 3 ? 0.9 : 1))`.
- `sellPrice(id) = floor(ITEMS[id].value * trader().sellMult)`.
- `traderBuyRow(id)` renderuje:
  - nazwę i cenę jednostkową,
  - suwak `1..max`, gdzie `max = max(1, min(stack || 3, 30))`,
  - aktualną ilość,
  - „Razem: X kr”,
  - przycisk „Kup xN” (disabled przy zbyt małej liczbie kredytów).
- `buy(id, qty)`:
  - pobiera kredyty tylko za faktycznie kupione sztuki,
  - częściowy zakup przy pełnym magazynie,
  - loguje brak miejsca.
- Ilości są pamiętane w `traderQty[id]` między renderami.

### 9.6. Rabat Czarnego Rynku

`Komunikacja >= 3` daje `-10%` na zakupy i dopisek w opisie handlarza.

---

## 10. Moduły bazy, crafting, hydroponika, skille

### 10.1. Moduły

7 modułów z `data/ship.js`:

| ID | Poziomy | Rola |
|---|---|---|
| `Crafting` | 0–3 | amunicja, broń, pancerze |
| `Medstation` | 0–2 | leczenie, medykamenty |
| `Stash` | 1–5 | rozmiar magazynu |
| `Silniki` | 0–2 | odblokowanie `vega` |
| `Komunikacja` | 0–3 | handlarze, questy, rabat |
| `Hydroponika` | 0–5 | racje i „woda” (obecnie bandage) |
| `Safe system` | 0–2 | radar przedrajdowy i w rajdzie |

Start:

- `Stash = 1`,
- `Hydroponika = 1`,
- `Komunikacja = 1` jeśli wybrana, inaczej `active: true, level: 0`,
- wybrany `Crafting`/`Medstation` = 1,
- pozostałe = 0.

`upgradeModule()`:

- sprawdza poziom, koszt, materiały (magazyn + plecak),
- pobiera kredyty i materiały,
- ustawia `level` i `active`,
- przy `Stash` przelicza wymiary i remountuje siatki,
- daje +35 XP Inżynierii,
- `tutMark("upgrade")` dla celu tutorialu.

### 10.2. Crafting / Medstation

- `openMod(id)` ustawia `openModule` i przechodzi do `hub-module`.
- `renderModule()` filtruje `RECIPES`.
- `craft(recipeId)`:
  - sprawdza materiały **tylko w magazynie**,
  - zużywa,
  - dodaje produkt,
  - +15 XP Inżynierii.

### 10.3. Hydroponika

- Od v.1.78.0 `hydroTick()` dorabia plony w tle: 1 cykl = 1 godzina, `food += poziom`, `water += ceil(poziom/2)` za cykl, zapasy nie rosną ponad 3 cykle produkcji.
- `save.hydroponics.food` i `.water` startują z `1/1` (normalizacja) i są zerowane po zbiorze.
- „Woda” to od v.1.78.0 osobny przedmiot `water` („Czysta woda”), nie bandaż.
- `harvestHydro()`:
  - przenosi `food` racji i `water` bandage’y do magazynu,
  - zeruje zapasy i ustawia `lastCheck` (pole obecnie nieużywane do regeneracji),
  - +15 XP Metabolizmu,
  - `tutMark("hydro")`.
- Poziom modułu wpływa więc na wyświetlaną „wydajność” i odblokowanie zbierania, ale nie generuje zapasów w tle.

### 10.4. Odpoczynek

- Poziom Medstation 0 → 50% max HP,
- 1 → 85%,
- 2 → 100%.
- `rest()` daje +10 XP Witalności i zawsze `tutMark("rest")`, nawet jeśli HP było pełne.

### 10.5. Skille i statystyki

- 10 skilli w `data/skills.js`, max 15 (lub 12/18 z perków).
- `grantSkillXp(s, skillId, amount)` używa `xpFormula`.
- `playerStats(s)` liczy m.in.:
  - `bagRows`, `meleeMult`, `rangedAcc`, `rangedDmgMult`, `xpMult`,
  - `fleeMod`, `rareMult`, `bonusLootChance`, `healMult`, `bonusHp`,
  - `resist.frost/radiation/toxic`,
  - ukryte: `luck`, `critChance`, `immunity`, `intuition`, `stealth`, `scavenger`, `adrenaline`, `maxSkillCap`.

---

## 11. Mapa UI

### 11.1. `hideout.html`

| Element | ID | Funkcja |
|---|---|---|
| Baner tutorialu | `tutorial-banner` | `renderTutorial()` |
| Ekran główny | `hub-main` | `#hub-title`, `#hub-status` |
| Rajd | `hub-raid` | `renderRaidList()`, `startRaid()` |
| Ekwipunek | `hub-inv` | `#stash-grid`, `#load-grid`, `#equipped-slots`, `#inv-info` |
| Handlarze | `hub-trader` | `#trader-tabs`, `#trader-buy`, `#sell-grid`, `#sell-info` |
| Questy | `hub-quests` | `#quests-list`, `#accept-all-quests`, filtry `#qfilter-*` |
| Moduły | `hub-ship` | `renderShip()` |
| Skille | `hub-skills` | `renderSkills()` |
| Hydroponika | `hub-hydro` | `renderHydro()`, `harvestHydro()` |
| Moduł | `hub-module` | `renderModule()`, `craft()` |
| Terminal | `log` | `termLog()` |

Przyciski nawigacji: `btn-raid`, `btn-inv`, `btn-trader`, `btn-quests`, `btn-ship`, `btn-skills`, `btn-hydro`, `btn-rest`.

### 11.2. `raid.html`

| Element | ID | Funkcja |
|---|---|---|
| Nazwa lokacji | `loc-name` | `render()` |
| Pasek HP | `hp-bar`, `hp-text` | `render()` |
| Burza | `storm-text` | `render()` |
| Grafika | `art` | `renderArt()` |
| Cele | `objectives` | `renderObjectives()` |
| Log | `log` | `termLog()` |
| Akcje | `actions` | `renderActions()` |
| Sloty bojowe | `raid-equip` | `renderRaidEquip()` |
| Plecak | `bag-grid`, `bag-info` | `mountGrid()`, `render()` |
| Ziemia | `ground-grid` | `mountGround()` |
| Zabierz wszystko | `take-all` | `takeAll()` |
| Info o przedmiocie | `item-info` | `renderInfo()` |
| Anatomia | `anatomy-panel` | **brak renderera** |

### 11.3. Ważne funkcje globalne

**`js/save.js`**

- `normalizeSave(s)` — kontrakt zapisu.
- `loadSave()`, `writeSave(s)`.
- `starterModuleId`, `tutorialTargetModule`, `tutorialModuleReq`, `hideoutTutorialActive`.
- `EQUIP_SLOT_DEFS`, `equipSlotDef`, `hasHolster`, `hasRaidEquipment`, `canEquip`, `equipFromContainer`, `equipItem`, `unequipItem`, `equippedWeapon`, `equippedArmor`.
- `playerStats`, `grantXp`, `grantSkillXp`.

**`js/grid.js`**

- `mountGrid(el, cont, opts)`.
- `addToContainer`, `countItem`, `removeById`, `consumeInst`, `summarize`, `toContainer`.
- `getSelected`, `rotateSelected`, `quickMove`, `refreshGrids`.
- Drag & drop przez pointer events; R w `document` keydown (bubble).

**`js/hideout.js`**

- `goTo`, `renderAll`, `persist`.
- `renderTutorial`, `tutMark`, `tutAutoCheck`, `currentTutStep`.
- `renderEquipped`, `doEquip`, `unequipToStash`.
- `availableTraders`, `renderTrader`, `buy`, `sell`, `tutorialBlocksSale`.
- `renderShip`, `upgradeModule`, `openMod`, `craft`.
- `renderSkills`, `renderHydro`, `harvestHydro`, `rest`.
- `renderRaidList`, `startRaid`.
- `accessibleQuests`, `renderQuests`, `acceptAllQuests`, `acceptQuest`, `turnInQuest`.

**`js/raid.js`**

- `initRaid`, `enterNode`, `move`, `search`, `takeAll`, `takeToBag`, `dropToGround`.
- `rollPerceptionForNode`, `effectiveEnemyChance`.
- `attack`, `enemyTurn`, `autoFight`, `flee`, `winCombat`.
- `triggerListenMode`, `stealthBypass`, `stealthAttack`.
- `startRepair`, `repairStep`, `finishRepair`.
- `extract`, `die`, `finish`, `renderEnd`.
- `render`, `renderActions`, `renderObjectives`, `renderRaidEquip`, `renderArt`.
- `getActiveWeapon`, `weaponChoices`, `switchWeapon`, `defaultActiveWeaponSlot`.

---

## 12. Persistence i migracje

Pełny schemat: [`SCHEMA.md`](./SCHEMA.md).

Najważniejsze zasady:

1. `loadSave()` zawsze normalizuje i **zapisuje** wynik.
2. `writeSave()` zapisuje tylko aktualny slot.
3. Nowe pola dodawaj do `normalizeSave()` z bezpiecznym defaultem.
4. Jednorazowe granty muszą mieć flagę (`grantGiven`, `startSupplies`, `kitGiven`, `traitBonusesApplied`).
5. Nie zmieniaj znaczenia istniejących pól bez migracji.
6. `s.module` może być legacy (`Warsztat`, `Medyczny`) — nie zakładaj, że to zawsze `ModuleId`.
7. `s.tutorialModule` jest wyliczany, ale respektowany, jeśli poprawny.
8. `save.equipped` może zawierać stringi w starych zapisach; `normalizeSave` to naprawia.
9. `save.stash.grow === true`; `save.loadout.grow === false`.
10. `completedQuests` istnieje, ale nie jest używane — stan jest w `save.quests`.

---

## 13. Invarianty — nie łam ich

1. **`normalizeSave()` jest jedynym kontraktem zapisu.** Każda nowa funkcja czytająca save może zakładać jego wynik.
2. **Tutorial target ∈ {Crafting, Medstation} i ≠ moduł wybrany na start.**
3. **Poziom `Komunikacja` steruje dostępem do handlarzy i questów.** Nie pokazuj questa od zablokowanego tradera.
4. **`q0_supplies` musi być dostępny w tutorialu.** Jest od `trader1`, więc działa przy `Komunikacja 0`.
5. **Pierwsza misja musi być ukończona, zanim startuje tutorial schronu.**
6. **Pełny rajd jest zablokowany, dopóki wszystkie kroki tutorialu poza `launch` nie są zaliczone.**
7. **Materiały tutorialu muszą wystarczyć na moduł + `q0_supplies`.** Jeśli zmieniasz koszty w `data/ship.js` lub req w `data/traders.js`, zaktualizuj `tutorialModuleLoot` i fallbacki.
8. **Nie sprzedawaj ochronionych przedmiotów podczas tutorialu.** `tutorialBlocksSale` musi obejmować nowe wymagania.
9. **`R` w rajdzie musi pozostać w fazie capture.** Inaczej `grid.js` zacznie przechwytywać obrót i `Shift+R` przestanie działać.
10. **`raid.html` musi ładować `data/traders.js`.** `grantTutorialCompletionSupplies()` używa `QUESTS`.
11. **`FISTS` musi być zdefiniowane przed użyciem w `raid.js`.** Obecnie w `js/save.js`.
12. **Nie zmieniaj kolejności `TRADERS` bez aktualizacji `availableTraders()`.** Odblokowanie opiera się na indeksach.
13. **`MAPS.tutorial` nie może być pokazana po `tutorialDone`.** `renderRaidList()` filtruje po `m.tutorial`.
14. **Każde wyjście w mapie musi wskazywać istniejący węzeł.** Brak walidacji w runtime.
15. **Przedmioty `quest: true` nie trafiają do magazynu po rajdzie.**
16. **`save.hp` aktualizuje się dopiero w `finish()`.** W trakcie rajdu źródłem prawdy jest `raid.hp`.
17. **Przenosząc istniejący przedmiot, używaj `placeInstance(cont, inst)`, nie `addToContainer(cont, id, qty)`.** `addToContainer` tworzy nową instancję i gubi `inner` (zawartość kontenera). Patrz 15.4.
18. **Rajd w toku ma `save.activeRaid = true` i stan w `sessionStorage` (`raidSnap`).** Nie zapisuj do zapisu gracza nic z rajdu poza `finish()`. Nowy sposób wejścia w rajd musi ustawiać `raidStart`, inaczej `initRaid()` uzna rajd za przerwany.

---

## 14. Przepisy na rozszerzenia

### 14.1. Nowy przedmiot

1. Dodaj wpis do `ITEMS` w `data/items.js`:
   ```js
   medgel: {
     name: "Żel medyczny",
     type: "consumable",
     size: [1, 1],
     value: 60,
     heal: 30,
   },
   ```
2. Opcjonalnie dodaj do:
   - `KITS` (zestaw startowy),
   - `TRADERS[x].stock`,
   - tabeli `LOOT`,
   - `MAPS[...].nodes[...].guaranteed`,
   - `RECIPES`.
3. Jeśli nowy `type`, dodaj styl `.it-<type>` w `css/style.css` (opcjonalnie).
4. Jeśli item ma być questowy: `type: "quest", quest: true, value: 0`.

### 14.2. Nowy wróg

1. `ENEMIES.nowy = { name, hp, dmg, acc, xp, loot: "nowa_tabela", rolls, verb }`.
2. `LOOT.nowa_tabela = [...]`.
3. Przypisz do węzła: `enemy: { id: "nowy", chance: 0.7 }`.
4. Pamiętaj, że `ENEMIES` jest potrzebne tylko w `raid.html` i `admin.html`.

### 14.3. Nowa mapa

1. Dodaj `MAPS.nowa_mapa`:
   ```js
   nowa_mapa: {
     name: "Nowa lokacja",
     tint: "#334155",
     start: "start",
     intro: "...",
     storm: 20,
     stormDmg: 4,
     nodes: {
       start: { name: "...", desc: "...", exits: ["next"], extract: true },
       next: { name: "...", desc: "...", exits: ["start"], loot: { table: "junk", rolls: 1 } },
     },
   }
   ```
2. Upewnij się, że każde `exits` wskazuje istniejący klucz.
3. Jeśli mapa ma być odblokowana warunkowo, dodaj warunek w `renderRaidList()`.
4. Jeśli mapa jest tutorialem, ustaw `tutorial: true` i dodaj `tutorialModuleLoot` / `tutorialCommonLoot`.

### 14.4. Nowy quest

1. Dodaj do `QUESTS`:
   ```js
   {
     id: "q2_test",
     traderId: "trader2",
     tier: 2,
     title: "...",
     desc: "...",
     req: [["scrap", 3]],
     reward: { credits: 300, xp: 50, item: "bandage", itemQty: 2 },
   }
   ```
2. Upewnij się, że `traderId` istnieje i jest odblokowywany.
3. Jeśli dodajesz nowy tier, rozszerz filtry w `hideout.html` i `filterQuestTier()`.
4. Nie musisz zmieniać UI listy — `renderQuests()` jest generyczne.

### 14.5. Nowy handlarz

1. Dodaj obiekt do `TRADERS` w `data/traders.js`.
2. Pamiętaj: `availableTraders()` używa `slice(0, 1)`, `slice(0, 2)` i „wszyscy”. Jeśli nowy handlarz ma się odblokować na poziomie 2, dodaj go przed końcem tablicy.
3. Dodaj questy z `traderId`.
4. Stock może zawierać dowolne `ITEMS`.

### 14.6. Nowy moduł bazy

1. Dodaj do `SHIP_MODULES`.
2. Dodaj ID do `allModules` w `normalizeSave()`.
3. Ustaw default `active/level` w normalizacji.
4. Jeśli moduł ma efekt, dopisz go w `playerStats()` lub w konkretnej funkcji.
5. Jeśli ma własny ekran, dodaj go do `hideout.html` i `goTo`.
6. Pamiętaj o `moduleActive()` i `moduleLevel()`.

### 14.7. Nowy krok tutorialu schronu

1. Dodaj wpis do `HIDEOUT_TUTORIAL_STEPS`:
   ```js
   { id: "craft", label: "Wytwórz przedmiot w module.", target: "hub-module" },
   ```
2. Dodaj mapowanie w `renderTutorial()` → `targetMap`, jeśli nowy ekran.
3. Dodaj auto-check w `tutAutoCheck()` lub wywołanie `tutMark("craft")` w akcji.
4. Jeśli krok ma własną etykietę dynamiczną, rozszerz `tutorialStepLabel()`.
5. Nie musisz zmieniać bramki `startRaid()` — automatycznie obejmuje nowy krok.
6. Upewnij się, że krok jest wykonalny przy grantach tutorialu.

### 14.8. Nowy slot ekwipunku

1. Dodaj wpis do `EQUIP_SLOT_DEFS`:
   ```js
   { id: "backpack", name: "Plecak", short: "PLECAK", accepts: (it) => it.type === "gear" },
   ```
2. `normalizeSave()` automatycznie doda slot i wyczyści nieprawidłowe wartości.
3. `renderEquipped()` i `renderRaidEquip()` są generyczne.
4. Jeśli slot ma zależeć od innego (jak `ranged2` od `holster`), dodaj logikę w `canEquip` i normalizacji.
5. Pamiętaj o `equipButtonsFor()`.

### 14.9. Nowy skill

1. Dodaj do `SKILLS` z `id`, `name`, `desc`, `maxLevel`, `xpFormula`, `statBonus`.
2. `normalizeSave()` automatycznie doda brakujący wpis.
3. Jeśli skill ma wpływać na statystyki, dopisz go w `playerStats()`.
4. Jeśli ma dawać XP, wywołaj `grantSkillXp()` w odpowiedniej akcji.

### 14.10. Nowy typ znacznika węzła

1. Użyj wzorca z `node-return-dot` / `node-danger-dot` w `renderActions()`.
2. Dodaj CSS w `css/style.css`.
3. Nie zmieniaj kolejności listenerów klawiatury bez testu.

---

## 15. Co zostało zmienione w tej iteracji

### 15.1. Rajd

- Naprawiono `R` przez capture-phase handler:
  - `R` obraca zaznaczony przedmiot,
  - `Shift+R` zawsze bierze wszystko,
  - `R` bez zaznaczenia bierze wszystko.
- Dodano przycisk „Zabierz wszystko [Shift+R]”.
- Dodano niebieską kropkę poprzedniej lokacji (`.node-return-dot`).
- Dodano czerwony shimmer i kropkę percepcji (`.node-shimmer-danger`, `.node-danger-dot`).
- Percepcja jest pre-rollowana raz na węzeł; shimmer tylko przy pewnym spawnie.
- Dodano cele tutorialu: części, materiały modułu, `q0_supplies`, przeszukanie lokacji.
- Dodano dynamiczny loot tutorialu zależny od celu.
- Dodano fallback grantów po ukończeniu tutorialu.
- Dodano `data/traders.js` do `raid.html`, żeby `QUESTS` było dostępne.

### 15.2. Schron

- Dodano baner tutorialu i 10 kroków.
- Dodano automatyczne sprawdzanie equip/accept/turnin/upgrade.
- Dodano blokadę rajdu do ukończenia tutorialu.
- Dodano fundusz 250 kr + rację.
- Dodano materiały startowe i ochronę przed sprzedażą.
- Dodano dofinansowanie ulepszenia celu tutorialu.
- Dodano trzeci moduł startowy `Komunikacja`.
- Dodano „Przyjmij wszystkie zlecenia”.
- Dodano filtrowanie questów po dostępnych handlarzach.
- Dodano sloty postaci i obsługę kabury.
- Dodano suwaki ilości i częściowe zakupy.
- Dodano style `.item-quest`, `.it-gear`.

### 15.3. Zapis

- `loadSave()` zapisuje znormalizowany save od razu — zapobiega duplikacji grantów.
- Dodano `tutorialModule` i `hideoutTutorial` do normalizacji.
- Dodano kompatybilność `Warsztat`/`Medyczny`.
- Dodano jednorazowe flagi `grantGiven`, `startSupplies`, `kitGiven`, `traitBonusesApplied`.

### 15.4. Zmiany od v.1.67.0 do v.1.71.0

- **v.1.68.0 – przycisk „Wyczyść cache”** (`js/cachebtn.js`, prawy dolny róg; dołączony do `index`, `hideout`, `raid`, `creator`). Czyści Cache Storage gry, service workery i `sessionStorage`. **Nie rusza** `saveSlot_*`, `currentSlot` ani innych kluczy localStorage. Cache HTTP plików (HTML/CSS/JS) JavaScript nie czyści, potrzebne jest Ctrl+Shift+R.
- **v.1.69.0 – ukryta funkcja dev `testSkipMars()`** (5× P na Marsie, `js/raid.js`) dodaje, oprócz łupu Marsa, do magazynu: `cardboard_box`, `medicine_case`, `weapon_case`.
- **v.1.70.0 – interakcje z kontenerami** (`js/hideout.js`, `js/grid.js`):
  - Podwójny klik w przedmiot z magazynu/zestawu przy **otwartym** kontenerze wkłada go do kontenera (`quickFromInventory`), jeśli kontener go przyjmuje. Bez otwartego kontenera działa jak dotąd (magazyn ↔ zestaw).
  - Podwójny klik w przedmiot wewnątrz kontenera przenosi go do magazynu.
  - Odrzucenie (przeciągnięcie / podwójny klik) pokazuje w logu komunikat „X nie przyjmuje: Y”.
- **v.1.71.0 – upuszczenie na zamknięty kontener w siatce** (`dropCheck` w `js/grid.js`): przeciągnięty przedmiot wpada do wnętrza kontenera leżącego w magazynie, o ile go przyjmuje. Komunikat „Wrzucono do X: Y” albo „Brak miejsca w X”.
- **v.1.71.0 – naprawa utraty zawartości kontenerów** (krytyczny błąd): `sortStash()` odbudowywał magazyn z sumy ilości po `id`, więc kontenery traciły `inner`. Teraz kontenery zostają instancjami z zawartością, a sortowanie działa na kopiach (nieudane sortowanie nic nie zmienia). To samo dotyczyło `quickMove` (podwójny klik kontenera magazyn→zestaw), `clearLoadout` i przeniesienia plecaka z rajdu. Wszystkie używają teraz `placeInstance()`.
- **v.1.72.0 – upuszczenie do kontenera liczy komórkę pod kursorem** (nie lewy górny róg duszka): wrzucenie działa z każdego z 9 pól Medicine Case. Podświetlany jest cały kontener.
- **v.1.73.0 – kontenery nie idą na rajd:** zestaw (`loadView`) ma `canMoveIn` odrzucający kontenery (podwójny klik i przeciąganie), a `startRaid()` blokuje start, jeśli w zestawie jest kontener.
### 15.5. Blokady rajdu i wznowienie (v.1.74.0)

- **Wznowienie po F5:** stan rajdu (`raid`, bez funkcji i timerów) jest zapisywany w `sessionStorage` (`raidSnap`) przy każdym `render()` i na `pagehide`. Przy starcie `initRaid()` wraca dokładnie w to miejsce (`[WZNOWIENIE]`). Ekwipunek zostaje, bo zestaw jest dopiero czyszczony w `finish()`.
- **Cofanie w przeglądarce** nie opuszcza rajdu: `guardRaid()` odkłada wpis w historii i wypisuje komunikat. Po zakończeniu rajdu cofanie działa normalnie.
- **Zamknięcie / F5 w trakcie rajdu** pyta o potwierdzenie (`beforeunload`).
- **Flagi w zapisie:** `raidStart` (oczekujący start ze schronu, ustawiany w `startRaid()`) i `activeRaid` (rajd w toku). `initRaid()` zamienia `raidStart` na `activeRaid` przy świeżym starcie.
- **Rajd przerwany:** jeśli `activeRaid` jest prawdziwe, a stanu w sesji nie ma (nowa karta, zamknięta przeglądarka, wejście bezpośrednim URL), rajd liczy się jak śmierć: `deaths++`, zestaw i założony ekwipunek przepadają, alert i powrót do schronu. Dla samouczka tylko czyszczona jest flaga.
- **Koniec rajdu** (`finish()`) czyści `raidSnap` i `activeRaid`. Transit (`goTransit`) czyści tylko `raidSnap`, rajd trwa dalej.
- Przetestowane w Chromium: start ze schronu, F5 z zachowaniem pozycji i plecaka, cofnięcie zablokowane, nowa karta → rajd przerwany, zakończenie czyści flagi.

- **v.1.74.1:** podwójny klik na kontener w magazynie otwiera jego panel (zamiast próby przeniesienia).
- Minimapa: renderuje się z `MAP.coords` (nie z `raid.pos`). Patrz 17.13 — zgłoszono, że w rajdzie w szybach Prometeusza panel „Mapa” był pusty; nie udało się odtworzyć.


### 15.6. Usuwanie przedmiotów w schronie (v.1.75.0)

- Przycisk kosza (sama ikona SVG, bez napisu, `title`/`aria-label` „Usuń przedmiot”, klasa `trash-btn`) w panelu informacji o przedmiocie (`renderInvInfo()` w `js/hideout.js`). Działa tylko w schronie (magazyn i zestaw). W raidzie nie ma kosza, zostaje „Wyrzuć” (`dropToGround`).
- `deleteSelected(sel)` w `js/hideout.js`: otwiera wbudowane okno modalne potwierdzenia (`#item-delete-modal`) zamiast blokowanego przez iFrame przeglądarki `window.confirm`. Po kliknięciu „USUŃ PRZEDMIOT” usuwa instancję z `view.cont.items` i zapisuje stan (`persist()`).
- Blokady: kontener z zawartością (`inner.items` niepuste) nie do usunięcia („Najpierw opróżnij kontener”). Przedmioty questowe (`quest: true`) nie do usunięcia, chyba że są w `MARS_QUEST_ITEMS` (manual, part_injector, part_coil, part_gasket, czyli gwarantowane przedmioty tutorialu na Marsie). Pozostałe questowe, np. `titan_med_key`, są zablokowane.
- CSS: `button.sm.trash-btn` w `css/style.css`.

### 15.7. Kolorowanie telemetryczne statusu schronu, dwudzielny pasek kondycji i modal cech (v.1.76.0)

- **Kolorowanie sekcji statusu w schronie (`#hub-status`):**
  - Planeta (cyjan `#38bdf8`),
  - Poziom i XP (fiolet `#a855f7` i szary `#64748b`),
  - HP (dynamiczny kolor: zieleń `#4ade80` > 65%, bursztyn `#fbbf24` > 35%, czerwień `#ef4444` <= 35%),
  - Kredyty (złoty `#fbbf24`),
  - Statek (turkus `#06b6d4`),
  - Aktywne stacje (niebieski `#38bdf8`),
  - Rajdy i zgony (zieleń `#10b981` / czerwień `#f87171`).
- **Kondycja — dwudzielny pasek z gradientem i przedziałkiem:**
  - Wartości jedzenia (`hunger`) oraz picia (`thirst`) składają się na kondycję (50% jedzenie zielony gradient `#10b981` -> `#22c55e`, 50% picie niebieski gradient `#0ea5e9` -> `#38bdf8`).
  - Na środku paska znajduje się 2-pikselowy czarny przedziałek separator (`.cond-divider`).
- **Okno modalne cech (`#traits-modal`):**
  - W wierszu „Cechy” dodano przycisk `[Szczegóły 🔍]`, który otwiera modal z pełnym wykazem cech postaci.
  - Karty cech rozróżniają cechy pozytywne (zielona ramka i badge `[ZALETA]`) oraz negatywne (czerwona ramka i badge `[WADA]`).
  - Każda karta wyświetla pełny opis oraz wyliczone modyfikatory cechy (`HIDDEN_STATS_DEF`, `skillBonus`, `maxSkillCap`).

### 15.10. Przypomnienie handlarza o aktywnym zleceniu (v.1.79.0)

- `connectTrader()` w `js/hideout.js`, krok 3: spośród aktywnych zleceń tierowych z dialogiem, które wciąż mają blokadę, wybiera to z największym postępem (`questProgress()`), a przy remisie pierwsze z listy.
- Tekst przypomnienia: „Czego chcesz? Najpierw zajmij się zleceniem „X”. ...” z podpowiedzią z `blockerHint()` (pokonaj cel / ulepsz moduł / wykonaj zadanie / wyciągnij z rajdu / zdobądź przedmioty). Wcześniej gracz słyszał surowy tekst blokera po `toLowerCase()` („gdy ewakuuj się...”).
- Uwaga: `mainBlocker()` sprawdza najpierw wyniesienie, a potem zebranie, więc bez przedmiotów zwraca „Ewakuuj się”. Dlatego podpowiedź jest liczona osobno w `blockerHint()`.
- v.1.79.1: `mainBlocker()` wymaga wyniesienia z rajdu tylko dla zleceń głównych i tierów innych niż 0 (ta sama reguła co `turnInQuest()`). Wcześniej zlecenia tier 0 (np. „Dezynfekcja Rur”) blokowały się na zawsze, bo `finish()` nie zapisuje `questCarry` dla tier 0. Test: `scratchpad/t/carry-test.js`.
- Test: `scratchpad/t/idle-test.js` (3 przypadki: wybór po postępie, wyniesienie, zdobycie).
- v.1.79.2: rozmowy z handlarzem dotyczą wyłącznie zleceń głównych:
  - `connectTrader()`: oddanie i przypomnienie tylko dla `q.isMain`; przypomnienie bez nazwy zlecenia („Czego chcesz? Wróć, gdy ...”).
  - Zlecenia tierowe nie mają dialogu: widok zlecenia pokazuje „Oddaj zlecenie i odbierz nagrodę” (`turnInQuest()` bez rozmowy).
  - `mainDialogLines()` korzysta już tylko z `MAIN_DIALOGS`.
  - `data/dialogues_tier.js` (`TIER_DIALOGS`) nie jest już używany i zawiera nazwy zleceń w tekstach. Można go usunąć z `hideout.html` / `raid.html` w porządku.
  - Test: `scratchpad/t/talk-test.js`.
- Nie zmieniono kwestii `TRADER_IDLE` (część zawiera dużo przekleństw, do decyzji).

### 15.9. Głód, pragnienie, farma i Dr Jan (v.1.78.0)

- **Zużycie w turach** (`nutritionTurn(kind)` w `js/raid.js`, każda tura daje losowanie niezależnie dla jedzenia i picia; spadek o 2%):
  - ruch (`tick("move")`): jedzenie 15%, picie 22%,
  - walka (`attack()`, każde kliknięcie ataku): jedzenie 35%, picie 43%,
  - przeszukiwanie (`tick("search")`): jedzenie 22%, picie 27%.
- **Kara HP:** w turze ruchu, gdy średnia `(hunger + thirst) / 2` jest poniżej 50, tracisz `ceil(maxHp * 0.03)` HP (log `[GŁÓD/PRAGNIENIE]`). Walka i przeszukiwanie kary nie zadają.
- **Odpoczynek w schronie** (`rest()`): podnosi jedzenie do co najmniej 35% i picie do co najmniej 30%; wyższych wartości nie obniża.
- **Używanie:** przedmioty z polami `hunger` / `thirst` uzupełniają odpowiedni wskaźnik (co najwyżej do 100). Działa w schronie (blok „3. Pożywienie” w funkcji używania w `js/hideout.js`) i w rajdzie (przycisk „Użyj” w plecaku).
- **Przedmioty:** `ration` (+30 głodu), `water` (+30 pragnienia), nowe jedzenie: `konserwa` (+35), `suszone_owoce` (+20), `batonik` (+25); nowe picie: `sok_owocowy` (+25), `woda_mineralna` (+35).
- **Dr Jana Vane** (`trader1`): pole `fixedPrices: { ration: 400, water: 300 }` nadpisuje cenę kupna (`buyPrice`). `water` jest w asortymencie tieru 0.
- **Nagroda za tutorial na Marsie:** przy pierwszym udanym ukończeniu (`finish(true)`) do magazynu trafia 5× `ration` i 5× `water`.
- **Farma:** zbiór daje `ration` i `water` (wcześniej bandaż jako woda); produkcja w tle przez `hydroTick()` (sekcja 10.3).
- Test: `scratchpad/t/nutr-test.js` (12 sprawdzeń: ceny, odpoczynek, farma, szanse tur, kara HP). Nie testowano: nagrody za tutorial w pełnym przebiegu i używania jedzenia w rajdzie.

### 15.8. Żywe dialogi handlarzy dla Tier 0 i 1 oraz rozszerzone TRADER_IDLE (v.1.77.0)

- **Plik dialogów tierowych (`data/dialogues_tier.js`):**
  - Wygenerowano pełne, klimatyczne dialogi dla wszystkich 80 zleceń Tier 0 i Tier 1 dla wszystkich 8 handlarzy.
  - Każdy dialog zawiera narrację (`k: "n"`), bezpośrednią kwestię tradera z jego specyficznym głosem i przekleństwami (`k: "t"`), 2 warianty odpowiedzi gracza (`choice`), oraz ripostę handlarza na stacji Exodus.
  - Dialogi oddania (`done`) uwzględniają zdanie raportu, reakcję tradera oraz odbiór nagrody.
- **Aktualizacja TRADER_IDLE (`data/dialogues_main.js`):**
  - Rozszerzono krótkie kwestie wywoływane przyciskiem „Połącz się” dla wszystkich 8 handlarzy (Vane, Karras, Borys, Lucia Wolfstein, Val, Sławiński, Thorne, Jax) zgodnie z przekazanymi profilami psychologicznymi, żargonem, strachem przed Szeptem i wulgaryzmami.
- **Integracja w schronie (`js/hideout.js` i `hideout.html`):**
  - `mainDialogLines()` obsługuje zarówno `MAIN_DIALOGS`, jak i `TIER_DIALOGS`.
  - Karty zleceń w `createQuestCard()` przy gotowości do oddania wyświetlają przycisk „Porozmawiaj i oddaj zlecenie” otwierający pełny dialog.
  - Funkcja `connectTrader()` w pierwszej kolejności pozwala oddać gotowe zlecenia (główne lub tierowe), przypomina o trwających zadaniach lub losuje dopasowaną kwestię z `TRADER_IDLE`.

---

### 15.11. Poprawka questa „Patrol Zachodni” (v.1.79.3)

- Przyczyna: `saga_trader6_1` wymagał `manual` (Instrukcja serwisowa, `quest: true`). Taki przedmiot nie trafia do magazynu po rajdzie, a `turnInQuest` i `mainBlocker` liczyły go w magazynie/zestawie, więc zadanie było nie do oddania. Instrukcja była gwarantowana tylko na tutorialu Marsa.
- Naprawa: `questItemHeld(q, r)` (`js/hideout.js`) liczy przedmioty fabularne z `save.questCarry`, a `turnInQuest` zużywa je z `questCarry`. Instrukcja jest gwarantowana w węźle `Sala Katalogowa` (`titan_archive`, `data/maps.js`). Nie jest w Titan Dome, bo tam są wszystkie questy saga.
- Uwaga: `part_gasket`, `part_injector` i `part_coil` (questy `saga_trader3_*`, `saga_trader7_3`, `saga_trader8_3`) mają tę samą klasę problemu. Turn-in działa już dla nich, ale źródła łupu poza tutorialem nadal nie istnieją.
- Test: `/tmp/patrol.py` (oddanie z wyniesioną instrukcją przechodzi, bez wyniesienia blokuje).

## 16. Weryfikacja

### 16.1. Składnia

```bash
cd /Users/user/project-whisper
for f in js/*.js data/*.js; do
  node --check "$f" >/dev/null 2>&1 || echo "FAIL $f"
done
echo "OK"
```

### 16.2. Smoke test w przeglądarce

Uruchom serwer HTTP i przejdź checklistę:

1. **Nowa gra** — utwórz postać dla każdego modułu:
   - `Medyczny`,
   - `Warsztat`,
   - `Komunikacja`.
2. **Pierwsza misja** — ukończ tutorial na Marsie:
   - znajdź instrukcję i 3 części,
   - napraw silnik,
   - wystartuj,
   - sprawdź, że `tutorialDone` jest `true`.
3. **Tutorial schronu**:
   - baner widoczny,
   - krok `equip` zalicza się po założeniu pancerza i broni,
   - `accept` po przyjęciu questa,
   - `turnin` po oddaniu,
   - `buy` i `sell` przez handlarza,
   - `upgrade` celu tutorialu,
   - `skills`, `hydro`, `rest`,
   - `launch` dopiero po wszystkich.
4. **Blokada rajdu** — spróbuj wejść w rajd przed ukończeniem kroków; powinno przenieść do właściwego ekranu.
5. **R w rajdzie**:
   - zaznacz item → `R` obraca,
   - `Shift+R` bierze wszystko,
   - `R` bez zaznaczenia bierze wszystko.
6. **Znaczniki**:
   - po przejściu do innego węzła wróć — niebieska kropka na przycisku,
   - sprawdź czerwony shimmer (może wymagać kilka wejść).
7. **Handlarze**:
   - przy `Komunikacja 0` tylko trader1,
   - przy 1 — trader1 i trader2,
   - przy 2+ — wszyscy.
8. **Questy**:
   - lista nie pokazuje questów zablokowanych traderów,
   - „Przyjmij wszystkie” przyjmuje tylko widoczne nowe,
   - oddanie zużywa itemy z plecaka i magazynu.
9. **Ekwipunek**:
   - założenie pancerza, broni palnej, białej,
   - `ranged2` bez kabury zablokowane,
   - założenie kabury odblokowuje `ranged2`,
   - zdjęcie kabury przy zajętym `ranged2` zablokowane.
10. **Suwaki**:
    - zmiana ilości aktualizuje „Razem”,
    - brak kredytów blokuje przycisk,
    - pełny magazyn → częściowy zakup.
11. **Persistencja**:
    - odśwież stronę po każdym kroku,
    - sprawdź, że granty nie duplikują się,
    - sprawdź, że `tutorialModule` się nie zmienia.

### 16.3. Reset testowy

Aby wyczyścić wszystko:

```js
localStorage.clear();
location.reload();
```

Aby usunąć tylko nadpisania admina:

```js
localStorage.removeItem("gameData_overrides");
location.reload();
```

---

## 17. Znane problemy i dług techniczny

### 17.1. Brak `data/body.js`

`raid.html` ładuje `data/body.js`, którego nie ma. W konsoli pojawia się 404. Nie zatrzymuje to działania gry, ale:

- `anatomy-panel` nie ma renderera,
- panel anatomii jest pusty.

**Rekomendacja:** albo dodać `data/body.js` z modelem ciała, albo usunąć `<script>` i panel.

### 17.2. Kolejność w `startRaid()`

`startRaid()` oznacza `launch` i `done` **przed** sprawdzeniem pustego plecaka i niskiego HP. Jeśli gracz anuluje `confirm`, tutorial jest już ukończony, mimo że nie wyruszył.

**Rekomendacja:** przenieść blok `t.completed.launch = true; t.done = true;` za confirmacje, tuż przed `window.location.href`.

### 17.3. Ekwipunek zachowuje się inaczej niż komunikat

Założone przedmioty (`save.equipped`) przeżywają rajd i śmierć. Komunikat „Straciłeś cały zestaw” dotyczy plecaka, nie slotów. To może być zamierzone, ale jest niespójne.

**Rekomendacja:** zdecydować, czy śmierć ma czyścić `save.equipped`, czy komunikat ma mówić „straciłeś plecak”.

### 17.4. `hunger` / `thirst` nie są używane (ROZWIĄZANE w v.1.78.0, patrz 15.9)

Pola istnieją i są normalizowane, ale nie ma konsumpcji głodu/pragnienia w rajdzie ani w schronie.

**Rekomendacja:** dodać tick głodu/pragnienia w `tick()` lub usunąć pola.

### 17.5. `completedQuests` nie jest używane

Stan questów jest w `save.quests` (`"active"` / `"completed"`). `completedQuests` to martwe pole.

**Rekomendacja:** usunąć albo synchronizować w `turnInQuest()`.

### 17.6. `equipItem()` nie odkłada starego przedmiotu

`equipItem(s, itemId, slot)` podmienia slot, ale nie zwraca starego itemu do kontenera. UI używa `equipFromContainer()`, więc problem nie występuje w normalnej grze, ale funkcja jest pułapką.

**Rekomendacja:** usunąć `equipItem()` lub oznaczyć jako legacy.

### 17.7. `availableTraders()` zależy od kolejności tablicy

`TRADERS.slice(0, 1)`, `slice(0, 2)` i „wszyscy” oznaczają, że kolejność w `data/traders.js` jest logiką gry. Dodanie handlarza w środku tablicy zmieni odblokowania.

**Rekomendacja:** dodać pole `unlockCommLevel` do traderów i filtrować po nim.

### 17.8. `R` podczas przeciągania w rajdzie

Capture-phase handler w `raid.js` przechwytuje `R` także podczas drag & drop, więc nie obraca ducha przeciąganego przedmiotu (rotacja obraca zaznaczony item). W schronie `grid.js` obsługuje rotację ducha.

**Rekomendacja:** w handlerze sprawdzić `drag && drag.moved` i oddać sterowanie `grid.js`, albo ręcznie obracać `drag.r`.

### 17.9. `package.json` i `README.md` są mylące

`package.json` to szablon React/AI Studio; `README.md` mówi o Gemini API. Gra ich nie używa.

**Rekomendacja:** zastąpić README instrukcją uruchamiania tej gry, a `package.json` uprościć lub zostawić jako narzędzie Vite.

### 17.10. Brak wersjonowania zapisu

Nie ma `schemaVersion`. `normalizeSave()` obsługuje stare pola „ad hoc”.

**Rekomendacja:** dodać `schemaVersion` przy następnej migracji i test migracji ze starych zapisów.

### 17.11. Brak testów automatycznych

Nie ma CI ani testów. Wszystko weryfikowane ręcznie.

**Rekomendacja:** dodać Playwright lub prosty harness uruchamiający funkcje `save.js` w Node z zamockowanym `localStorage`.

### 17.12. Hydroponika nie produkuje w tle (ROZWIĄZANE w v.1.78.0, `hydroTick()`)

`renderHydro()` pokazuje `productionRation` i `productionWater`, ale `harvestHydro()` zbiera tylko to, co już jest w `save.hydroponics.food/water`. Po pierwszym zbiorze oba pola wynoszą 0 i nie ma mechanizmu ich uzupełniania (brak timera, brak przeliczenia `lastCheck`).

**Rekomendacja:** dodać funkcję `tickHydroponics(save)` wywoływaną przy wejściu do schronu, która na podstawie `lastCheck` i poziomu modułu uzupełnia `food`/`water`. Albo zmienić UI, żeby nie obiecywało produkcji w tle.

### 17.13. Minimapa pusta w niektórych rajdach (nierozwiązane)

Zgłoszenie od użytkownika: w rajdzie „Szyby Prometeusza” (`titan_mines`) panel „Mapa” jest pusty. W testach Chromium (headless, wszystkie 13 map, wejście bezpośrednie i przez transit, losowe przejścia, szerokości 390–1920 px, walka) minimapa się rysuje, a `MAP.coords` ma wszystkie pokoje. Możliwe przyczyny do sprawdzenia na żywo: błąd JS w konsoli przerywający `render()` przed `renderMinimap()` (kolejność: `renderArt` → `renderMinimap`), albo stan zapisu/rajdu, którego nie odtworzono.

**Pierwszy krok:** poprosić o konsolę (F12) i zrzut z momentu, gdy panel jest pusty. Nie zmieniać kodu bez tego.

**Rekomendacja:** przenieść `renderMinimap()` przed `renderArt()` oraz owinąć każdą funkcję renderującą w `try/catch`, żeby jeden błąd nie zabijał całego ekranu rajdu.

---

## 18. Sugerowane następne kroki

W kolejności od najbezpieczniejszych:

1. **Naprawić `startRaid()`** — przenieść oznaczenie tutorialu za confirmacje.
2. **Dodać lub usunąć `data/body.js`** — oczyścić 404 i martwy panel anatomii.
3. **Zdecydować o utracie `save.equipped` przy śmierci** — spójność z komunikatem.
4. **Dodać `schemaVersion` + migracje** — zanim pojawi się więcej zmian w save.
5. **Dodać testy Playwright** dla:
   - creator → tutorial raid → hideout tutorial,
   - `R` / `Shift+R`,
   - accept-all i filtrowanie questów,
   - equip + holster,
   - kupno/sprzedaż.
6. **Uporządkować `package.json` / README**.
7. **Dodać `unlockCommLevel` do traderów** zamiast indeksów tablicy.
8. **Rozważyć wspólny moduł danych** (np. `js/constants.js`) dla `FISTS`, `EQUIP_SLOT_DEFS`, `HIDEOUT_TUTORIAL_STEPS`, żeby uniknąć zależności kolejności ładowania.
9. **Dodać walidację map** (każde `exits` istnieje, każdy `start` istnieje) przy starcie rajdu.
10. **Dodać ekran podsumowania zmian / changelog w grze** — opcjonalnie.

---

## 19. Checklista przejęcia

- [ ] Przeczytaj `SCHEMA.md` (schemat zapisu i danych).
- [ ] Przeczytaj ten dokument w całości.
- [ ] Uruchom grę przez `python3 -m http.server`.
- [ ] Przejdź creator → pierwsza misja → tutorial schronu.
- [ ] Sprawdź `R` i `Shift+R` w rajdzie.
- [ ] Sprawdź „Przyjmij wszystkie zlecenia”.
- [ ] Sprawdź filtrowanie questów przy różnych poziomach `Komunikacja`.
- [ ] Sprawdź equip + kaburę.
- [ ] Sprawdź zapis po odświeżeniu (brak duplikatów grantów).
- [ ] Przeczytaj sekcję **Invarianty** przed pierwszą zmianą.
- [ ] Nie edytuj `extracted_game/` ani `public/assets/*.zip`.
- [ ] Po zmianach uruchom `node --check` dla wszystkich `js/*.js` i `data/*.js`.

---

## 20. Szybka ściągawka: gdzie co jest

| Chcę zmienić... | Plik |
|---|---|
| koszt/poziomy modułu | `data/ship.js` |
| nagrody/req questów | `data/traders.js` |
| stock handlarza | `data/traders.js` |
| loot / mapy / cele tutorialu | `data/maps.js` |
| przedmioty / zestawy / receptury | `data/items.js` |
| wrogów | `data/enemies.js` |
| skille | `data/skills.js` |
| perki | `data/perks.js` |
| zapis / migracje / sloty | `js/save.js` |
| siatka / drag & drop / rotacja | `js/grid.js` |
| tutorial schronu / handel / questy / moduły | `js/hideout.js` |
| rajd / walka / loot / percepcja | `js/raid.js` |
| kreator postaci | `js/player.js` |
| menu / sloty | `js/main.js` |
| przejścia / terminal / glow | `js/ui.js` |
| wygląd | `css/style.css` |
| ekrany schronu | `hideout.html` |
| ekran rajdu | `raid.html` |

---

**Ostatnia aktualizacja dokumentu:** 2026-11-04  
**Autor zmian:** poprzednia iteracja AI  
**Status:** gotowe do przejęcia; patrz znane problemy w sekcji 17.

## v.1.93.163
- Głos Szumu pojawiał się jako „następca z Chóru” po zabiciu wroga (pula z wagą 1). Bossy są teraz wykluczone z puli następców, więc boss nie respawnuje się w pokoju.

## v.1.93.137
- Minigra fazy Głosu Szumu: zjawy (2 pkt tarczy, potem 1 HP) pojawiają się co ~2 s, max 3 naraz. Trzeba zabić 6; zjawy wysysają głód/pragnienie. Po zaliczeniu boss znów przyjmuje obrażenia. Po 45 s bez zaliczenia licznik zaczyna od zera.
- Pozostałe fazy bossa bez zmian (ogólna minigra pól).

## v.1.93.136
- Głos Szumu (choir_glos) miał zachowanie „heavy” zamiast „boss”, więc omijał fazy: był nieśmiertelny, gonił gracza i minigra fazy się nie zaczynała. Teraz używa AI bossa (idzie na środek, potem podkładki).
- Zjawy Szumu: 2 pkt tarczy, potem 1 HP. Można je zestrzelić; po śmierci rozpływają się w cząsteczki.
- Karabin Szumu: szare cząsteczki z lufy przy strzale; trafienie w zjawę też je wypuszcza.
- Naprawiony błąd startowy (TDZ DIFF_MULT) przy pierwszym wczytaniu pokoju.

## v.1.93.134
- Znaczniki questów: mniejsze (planety 6, układy 8), lżejsza czcionka (zwykła waga), cieńszy obrys i pierścień, delikatniejsza poświata.

## v.1.93.125
- Znaczniki questów przebudowane: romb HUD z ciemnym szkłem, przerywany obracający się pierścień, numer w monospace. Aktywne niebieskie, gotowe bursztynowe z pulsującą poświatą, puste przygaszone. Większe (planety 9, układy 11). Klasy .qbadge.qb-* w css/style.css, questCountBadge w js/hideout.js.

## v.1.93.124
- Liczenie questów na planetach: quest liczy się na każdej planecie, na której ma cokolwiek do zrobienia (mapa z zadania, przedmioty fabularne, ewakuacja: questMapSet). Naprawia Tau Ceti e przy questach typu "Próbka Surowca".
- Suma układu liczy każdy quest raz (systemQuestCounts).

## v.1.93.123
- Stylizacja znaczników questów na mapie układu: halo, kolor według stanu (niebieski aktywny, bursztynowy gotowy z pulsowaniem, szary pusty). Klasy .qbadge.qb-* w css/style.css, questCountBadge w js/hideout.js.

## v.1.93.122
- Licznik aktywnych questów (odznaki na planetach i gwiazdach) nie liczył: quest q0_supplies ma pole mapPref (nie map), a Tytan nie miał wpisu w PLANET_INFO. Naprawione: planetQuestCounts czyta mapPref; dodany wpis "titan" (titan_dome, titan_archive, titan_mines); poprawione przypisania map (tau_f_bastion do Tau Ceti f, uran_armory do Urana, vega do Wegi I).
- Questy bez mapy (np. zabijanie) nie są liczone w odznakach. Znane ograniczenie.

## v.1.93.121
- Dokumentacja: nowe dokumenty (zdobyte, nieotwarte) pokazują alert na przycisku "Dokumentacja" z licznikiem "❗ Dokumentacja (N nowe)". Otwarcie zakładki kasuje powiadomienie (save.docsSeen, js/hideout.js: unseenDocs, renderDocs, renderAll).

## v.1.93.120
- Oferta orbitalna: usunięta dopłata 250 kr. za poziom zwłoki. Cena to stałe 3000*(zakupy+1) kr.
- Podgląd przeciągania w siatce (zielone/czerwone kafelki i duszek): przeliczony przez skalę ekranu (CSS zoom), wcześniej przy zoomie lądował w złym miejscu (js/grid.js: gridScale, updateDrag). Nie zweryfikowane w przeglądarce.

## v.1.93.119
- Oferta orbitalna przywrócona: od poziomu 5*(zakupy+1). Implant regeneracji tkanki: +10 maks. HP na stałe. Cena 3000*(zakupy+1) + 250 kr. za każdy poziom zwłoki. Nie da się odrzucić (czeka do zakupu). Pokazuje się w panelu statusu schronu (renderBigOffer, hideout.js).
- Siatka ekwipunku: etykiety przedmiotów są przycinane do kafelka; przedmioty 1x1 pokazują tylko ikonę (etykieta w tooltipie). Naprawia rozjechane podpisy po zmianach CSS.

## v.1.93.118
- Liczba wrogów w pokojach 2D zależy od mapy: tutorial x0.55 (ok. -45%), Kopuła Tytana (titan_dome) x0.7 (ok. -30%). Mnożnik działa na wylosowany min i max (js/combat2d.js, v2dTryLive).
- Oferta orbitalna: potwierdzone usunięcie (brak kodu renderBigOffer, big-offer, bigOffer w zipie).

## v.1.93.116
- Usunięta oferta orbitalna (implant regeneracji tkanki, co 5 poziomów, rosnąca cena): funkcja renderBigOffer i jej wywołanie w hideout.js, style .big-offer w css/style.css. Pola save.bigOffersBought zostają w zapisach, ale nie są już używane.

## v.1.93.116
- Quest „Podstawowe Zaopatrzenie Medyczne” (q0_supplies): zamiast pola task (które robiło z niego zadanie rajdowe i powodowało „undefined” w celach) używa mapPref = titan_dome. applyQuestExtras (data/traders.js) czyta mapPref przed task.map. Cel wyjścia: Kopuła Tytana.
- Oferta orbitalna: w tym zipie nie ma kodu oferty implantu (opisanej w wpisach 1.93.86/87). Nie zmieniono.

## v.1.93.115
- Kamizelka Cywilna nie była widoczna u Dr Jany, bo zapis z panelu admina (localStorage gameData_overrides) podmieniał całą listę handlarzy i zostawiał stary stock i ceny stałe. loadOverrides (js/save.js) dokłada teraz do stocku i fixedPrices każdego handlarza brakujące pozycje z kodu. Reszta nadpisań zostaje. Uwaga: przedmiot usunięty celowo w panelu admina może wrócić do stocku, jeśli istnieje w kodzie.
- Test: stary zapis admina bez kamizelki → stock tier 0 zawiera vest_civil, cena 250 kr.

## v.1.93.114
- Tury OG wróciły do poprzednich wartości: titan_dome storm 24, titan_mines storm 20 (data/maps.js). Podwojenie burzy dotyczy tylko 2D (view2d.js).
- Nowy przedmiot „Kamizelka Cywilna” (vest_civil): pancerz, def 2 (-2 obrażeń), rozmiar 2x2, SVG w js/icons.js. Sprzedawany u Dr Jany (trader1) w stocku tier 0 za 250 kr (fixedPrices).
- Komenda terminala devKred1: +1200 kredytów. Działa jednorazowo na zapis (save.devOnce.devKred1). Dopisana do devlist0.

## v.1.93.113
- Burza 2x później (Tytan): w 2D czas startu to liczba pokoi × 22 s, a każde 10 odwiedzonych pokoi skraca o 50 s (view2d.js, v2dStormUpdate). Tlen na statkach bez zmian. W OG: titan_dome storm 24 → 48, titan_mines 20 → 40 (data/maps.js).
- Quest Dr Jane „Podstawowe Zaopatrzenie Medyczne” (q0_supplies) ma task.map = titan_dome. Wcześniej mapa była losowa, często Archiwum.
- Łom (i inne bronie białe) bił jak pięści: bez broni palnej getActiveWeaponObject zwracał pięści zamiast założonej broni białej. Teraz wybiera założoną broń białą (raid.js).
- Styl zamachu: obiekt broni z ITEMS nie ma pola id, więc tabela stylów (łuk, zasięg) nie była znajdowana. v2cMeleeMerge szuka teraz klucza po referencji (combat2d.js).

## v.1.93.112
- Schron (hideout): skalowanie ekranu tylko przy niewielkiej nadwyżce (zoom ≥ 90%). Wcześniej ekwipunek kurczył się do 61% na 720 px, zostawiając puste boki i drobny tekst. Teraz przy większej nadwyżce ekran zostaje w pełnym rozmiarze i przewija się w pionie (kontener game-container ma już overflow-y: auto).
- Kompromis: na niskich ekranach schron wymaga przewijania w pionie. Dotyczy to fitHubScreen w js/hideout.js.

## v.1.93.111
- Rajd treningowy (Mars, MAP.tutorial): na starcie plecak zawsze ma 30 sztuk amunicji 9 mm (initRaid, js/raid.js). Brakująca ilość jest doładowywana do plecaka; zestaw startowy (KITS) nie zmieniony, więc inne rajdy bez zmian.
- Test headless: rajd tutorial → 30 ammo9 w plecaku.

## v.1.93.110
- Noże dźgają zamiast robić zamach (2D): knife_throw dostał styl stab; każda broń z kategorią melee_short (noże) bez wpisu w V2C_MELEE_STYLE też dostaje dźgnięcie (js/combat2d.js). Dźgnięcie trwa 0,16 s (było 0,12 s), żeby ruch do przodu był czytelny.
- Ostrza długie (Ostrze Próżni, Ostrze Szumu itd.) nadal robią zamach.

## v.1.93.109
- Naprawa: schron (hideout) i rajd kurczyły się bez potrzeby (puste krawędzie, skakanie rozmiaru). Przyczyna: dopasowanie ekranu mierzyło także treść ucinaną przez przewijanie, więc zoom schodził do min. 55% nawet przy wolnym miejscu.
- Nowa funkcja screenNeededHeight(scr) (js/hideout.js, js/raid.js): dolna krawędź treści bez elementów ucinanych przez przewijany przodek. Zoom ustawiany tylko wtedy, gdy treść się nie mieści.
- Rajd: tryb zwarty (1.93.108) używa tej samej miary.
- Test headless: schron 1280x720 zoom 0,79 (treść naprawdę wyższa), 1366x768 i 1920x1080 bez zmniejszania; rajd bez przewijania we wszystkich rozmiarach.

## v.1.93.108
- Laptopy: cały ekran rajdu (2D) ma się mieścić bez przewijania, razem z panelem informacji o przedmiocie (opis, Użyj / Obróć / Wyrzuć) i wyposażeniem.
- fitRaidScreen (js/raid.js): jeśli ekran się nie mieści, najpierw włącza klasę .raid-compact: Personalny Sejf chowa się za przyciskiem „▸ Personalny Sejf” (#pocket-toggle, #pocket-wrap), a plecak pokazuje ok. 4 wiersze z przewijaniem (#bag-grid, max-height 184 px). Dopiero potem zmniejsza zoom (min 55%).
- Gdy wszystko się mieści, układ jest bez zmian. Tryb uproszczony nie jest zmieniony.
- Test headless: 1280x720 (zoom 0,76 po zaznaczeniu racji, panel kończy się na 708 px), 1366x768 i 1536x864 – wszystkie przyciski widoczne, brak przewijania strony.

## v.1.93.107
- Naprawa: w trybie 2D okno gry (#stage2d) nie było widoczne. Obszar zapadał się do ~2 px wysokości, bo miał min-height 0 i jedyne dziecko (#art) było absolutnie pozycjonowane. Teraz wysokość to clamp(300px, 56vh, 620px) (css/style.css, reguła .mode-2d #stage2d). Pomiar headless (Chromium): 1280x720 → płótno 377 px, 1366x768 → 428 px, 1920x1080 → 603 px; brak przewijania strony.
- Tryb uproszczony bez zmian (reguły scoped pod .mode-2d).

## v.1.93.106
- Karabin Chóru w 2D: 11% szans na Halucynacje przy strzale. Przez 3 kolejne ruchy (wejścia do pokojów) każdy ruch daje 25% szans na zjawę.
- Zjawa (2D): pojawia się w pobliżu gracza z mgłą, dryfuje ku niemu, nie zadaje obrażeń. Przy dotknięciu (co ~2,2 s) wysysa głód albo pragnienie 4-8%. Znika po 2 dotknięciach lub po 12 s, rozpływając się w cząsteczki. Nie da się jej zabić.
- Tracery pocisków karabinu Chóru są szare (#9ca3af).

## v.1.93.88
- Domyślny tryb widoku rajdu to 2D (wcześniej Uproszczony). Wybór "simple" w ustawieniach nadal działa.
- Domyślne celowanie w 2D to Mysz (wcześniej Auto). Wybór "Auto" nadal działa.

## v.1.93.87
- Sejf osobisty od poziomu 30: 3x4 (20-29: 3x3).
- Oferta implantu nie znika. Pojawia się od poziomu 5*(zakupy+1). Cena: 3000*(zakupy+1) + 250 kr. za każdy poziom zwłoki.
- Dźwignia ewakuacji (2D): stała pozycja w pokoju z ewakuacją. Otwiera się tylko po wyczyszczeniu pokoju i z bliska (G). Scenka 2,4 s: postać stoi, dźwignia się podnosi, zielone światła. Po scence ewakuacja otwarta.

## v.1.93.86
- Oferta zmieniona: pojawia się co 5 poziomów postaci (5, 10, 15...). Implant regeneracji tkanki: +10 maks. HP na stałe. Cena 3000 kr. za pierwszy zakup, każdy kolejny +3000 kr. Można odrzucić (oferta wraca dopiero na kolejnym progu).
- Sejf osobisty w rajdzie (pocket) rośnie z poziomem: 2x2 do poziomu 9, 2x3 od 10, 3x3 od 20 (także na 30, wg zgłoszenia).
- Usunięty warunek "co 4 udane ewakuacje".

## v.1.93.85
- Cofnięte utrzymanie schronu (zastąpione poniższym).
- Oferta orbitalna: co 4 udane ewakuacje pojawia się w schronie. Pancerz wzmocniony implantami: +20 maks. HP na stałe za 2500 kr. (każdy zakup +1000 kr. drożej). Można odrzucić.
- Questy: przycisk "Misje Handlarzy" ma alert "❗ ... do oddania" gdy coś jest gotowe; na mapie układu słonecznego każda planeta (i Tytan) pokazuje odznakę z liczbą aktywnych questów z jej map, a "!" przy gotowym do oddania.

## v.1.93.84
- Utrzymanie schronu: przed każdym rajdem pobierane jest 80 kr. za każdy poziom wszystkich modułów (np. suma poziomów 10 = 800 kr.). Bez kredytów rajd nie startuje. Kwota widoczna na przycisku "Wyrusz na rajd".
- Stały wydatek ogranicza gromadzenie kredytów i daje im ciągłe zastosowanie.

## v.1.93.83
- Koszty ulepszeń wszystkich modułów schronu x4 (poziomy 1 i wyżej; poziom 0 bez zmian), np. Warsztat 200 -> 800, Skaner orbitalny 300 -> 1200, Biosfera Eden 2200 -> 8800. Kredyty mają na co wpływać.

## v.1.93.82
- Kopalnie Prometeusz (titan_mines) mają teraz szyb wyciągowy (ekstrakt) przy śluzie wejściowej. Ewakuacja działa od razu, bez dźwigni.

## v.1.93.81
- Naprawa: brakujące funkcje (tarcza, dymne kule, Spaczenie) nie były zapisane w combat2d.js i rysowanie wroga wywalało błąd (ucinało widok gracza i FOV). Dopisane i sprawdzone w headless.

## v.1.93.80
- Środek każdego pokoju jest zawsze wolny od mebli (miejsce startu gracza), na każdej mapie.

## v.1.93.79
- Wypaczony (2D): tarcza liczona w trafieniach (3 lub 5), pokazana niebieską obwódką i segmentowym paskiem nad wrogiem. Trafienie w tarczę zdejmuje jedną sekcję zamiast HP.
- Wypaczony (2D) co ok. 4 s wystrzeliwuje 2-5 dymnych kul. Każda zawsze trafia i zadaje 11% maks. HP; 30% szans na Spaczenie (4,5 s: -50% prędkości, zawężone widzenie do ok. 150 px, -25% zadawanych obrażeń).
- Po udanej ewakuacji przycisk "Wróć do schronu" pojawia się na środku ekranu z 3-sekundową animacją.
- Tarcza i dymne kule tylko w trybie 2D (w trybie uproszczonym wariant zostaje z większym HP i obrażeniami).

## v.1.93.78
- Wariant "Wypaczony" (2D) ma wokół siebie czarny, neonowy dym i fioletowe/cyjanowe cząsteczki unoszące się w górę.

## v.1.93.77
- Rzadki wariant wroga (~6,8% szans na każdego zwykłego wroga, nie bossy): nazwa z przedrostkiem "Wypaczony", +30% rozmiaru (2D), +15% prędkości (2D, poza biegaczami), x1,75 obrażeń i x2,15 HP. Wariant działa też w trybie uproszczonym (tylko obrażenia i HP).

## v.1.93.76
- Spawn wrogów w 2D losowy: typ wroga losowany z puli mapy (zlecony wróg w pokoju ma wagę 6, pozostali wrogowie danej mapy wagę 1). Wrogowie spoza mapy nie pojawiają się.
- Liczba wrogów zależna od pokoju (v2dRollCount): duży pokój 4-8 (najczęściej 5), ~18% szans na mniej (w tym pusty); mniejszy pokój 0-4.
- Pusty pokój jest oczyszczony od razu (brak walki). Bossy bez zmian (1 sztuka).

## v.1.93.75
- Paski przewijania (boki ekranu i paneli) w stylu gry: ciemny tor, cyjanowy uchwyt (zamiast białych z przeglądarki).

## v.1.93.74
- Sklep handlarza: stała szerokość panelu (600 px) – układ nie rozjeżdża się przy wybranym przedmiocie i wymianie; przycisk wymiany zawija tekst.
- Suwaki (ilość przy zakupie i inne) stylizowane w kolorach gry (cyjan, ciemny tor, świecący uchwyt); wypełnienie aktualizuje się przy przesuwaniu.

## v.1.93.73
- Mapy z dźwignią ewakuacji (2D): po uruchomieniu dźwigni wyjście od razu, bez czekania w turach/sekundach.
- Melee w 2D nie bije automatycznie w zwarciu – zamach tylko na wciśnięcie ataku (SPACJA/LPM) albo gdy brak amunicji.
- HP zwykłych wrogów w 2D +15% (bossy bez zmian).

## v.1.93.72
- Naprawa układu schronu: statystyki rajdów wróciły do panelu statusu (wcześniej jako czwarta kolumna rozjeżdżająca układ).

## v.1.93.71
Raid (2D):
- Pociski gracza mają dłuższą smugę.
- Zielonkawe iskry krwi przy trafieniu wroga.
- Pomarańczowy rozbłysk pierścieniem przy śmierci wroga.
- Zielony błysk krawędzi ekranu po wyczyszczeniu pokoju (1,5 s).
- Przerywana linia celowania od postaci w kierunku patrzenia.
Poza raidem:
- Sklep handlarza: czytelna lista oferty pod siatką (nazwa, cena w kolorze dostępności, ile masz, przycisk „Kup”).
- Filtr „tylko na co mnie stać”.
- Przycisk „Kup” zablokowany z powodem (brak miejsca / za mało kredytów) w podpowiedzi.

## v.1.93.70
Raid (2D):
- Znak „!” nad wrogiem, który właśnie zauważył gracza (0,7 s).
- Ślady po zabitych wrogach na podłodze (25 s, max 40).
- Drobinki unoszące się w powietrzu (tło atmosfery).
- Czerwone znaczniki na krawędzi ekranu dla zauważonych wrogów poza kadrem.
- Po zabiciu nad wrogiem pojawia się „+XP”.
Poza raidem:
- Zakup u handlarza: kredyty pobierane tylko za sztuki, które weszły do magazynu; przy pełnym magazynie komunikat i brak pobrania.
- Komunikaty kupna i sprzedaży pokazują saldo.
- Przycisk „Misje Handlarzy” pokazuje liczbę gotowych zleceń.
- Przycisk „Wyrusz na rajd” przy HP poniżej 50% pokazuje „(niskie HP!)”.

## v.1.93.69
2D (feeling):
- Odrzut przy strzale: kadr lekko szarpie w stronę przeciwną do celowania.
- Ścisk wroga przy trafieniu (rozszerza się w bok, spłaszcza w pionie).
- Czerwony klin przy postaci pokazuje kierunek, skąd przyszło trafienie (0,5 s).
- Kamera podąża płynnie (lekkie opóźnienie); nowy pokój = natychmiastowy skok.
- Uderzenie: czerwony pierścień wokół postaci przy każdym trafieniu.
Poza rajdem:
- Statystyki rajdów w schronie (rajdy, ewakuacje, pokonani wrogowie) – zapis w save.raidStats.
- Ostatni rajd w schronie (wynik, wrogowie, XP) – save.lastRaid.
- Przed wyruszeniem przy HP poniżej 50% pytanie o potwierdzenie.
Etykieta wersji we wszystkich HTML: 1.93.69.

## v.1.93.68
- Przerwa w dostawie tlenu (raidEventKind, js/raid.js) tylko na statkach kosmicznych: Wega-7, Tau Ceti f – Stacja Obrony Orbitalnej, Tau Ceti f – Bastion Kryształowy. Pozostałe mapy (Neptun, Jowisz, Tau Ceti e, Wega IV, Uran) bez zdarzenia. Lista do potwierdzenia przez autora gry.

## v.1.93.67
- Filtr „GOTOWE DO ODDANIA” w Zleceniach używa teraz questReady(q) (js/hideout.js), czyli tych samych warunków co turnInQuest i mainBlocker, plus wyjście z mapy (mustExtract). Wcześniej liczył tylko magazyn+zestaw i ignorował ewakuację, moduł i zadanie w rajdzie.
- Etykieta wersji we wszystkich HTML zaktualizowana (była 1.89.8).

## v.1.93.65
- Trafienie bossa i jego śmierć: krótkie zatrzymanie kadru (hit-stop).
- Niskie HP (poniżej 30%): pulsująca czerwona winieta.
- Zmiana pokoju: krótkie przyciemnienie ekranu.
- Wejście do pokoju z bossem: czerwony baner „BOSS W POMIESZCZENIU” (2.5 s).

## v.1.93.64
- Wyciek tlenu ma własny efekt: zamiast deszczu i błyskawic – unoszące się pęcherzyki i ciemna winieta (w przerwie czerwona).

## v.1.93.63
- Minigra fazy ma dwa tryby: faza 2 = kolejność z numerów 1→5 (zła kolejność = od nowa); faza 3 = pamięć: pola zapalają się w losowej kolejności, potem powtórz ją (zły krok = pokaz od nowa).
- Baner pokazuje tryb, liczbę zaliczonych pól i czas.

## v.1.93.62
- Duże pokoje znów 2× ekranu (1440×840) jak wcześniej.
- Tylko „Serce Sygnału” ma 1.5× (node.bigScale = 1.5, 1080×630).

## v.1.93.61
- Minigra fazy przebudowana: 5 niebieskich pól w rzędzie naprzeciwko bossa, wszystkie od razu widoczne, bez rytmu. Trzeba stanąć na wszystkich w 15 s; po czasie wachlarz i nowy układ.
- Pokój „Serce Sygnału” dostał flagę big (wcześniej nie był powiększony): 1080×630.
- Baner minigry pokazuje liczbę zaliczonych pól i czas.

## v.1.93.60
- Boss: pociski 1.6× szybsze, żyją 4 s, większe i z dłuższym śladem (wyraźniej widać).
- Nowe wzory bossa: spirala, trzy salwy celowane w gracza, potrójny pierścień (enraged), podwójny dash (szarża ×2, szybsza).
- Minigra fazy: podkładki co 2.4 s, tylko jedna aktywna naraz, minimalny dystans między nimi 170 px.
- Duże pokoje: 1080×630 (1.5× zwykłego ekranu). Kamera centruje gracza w pokoju (sprawdzone).

## v.1.93.59
- Faza bossa: poprawiony start minigry (boss mógł nie dojść do środka przez meble; marsz max 2,5 s, potem odliczanie 3 s).
- Boss żywy = nie można wyjść z pokoju (blokada w move(), komunikat na logu).
- Duże pokoje: 900×525 (1.25× zwykłego ekranu) zamiast 1440×840.

## v.1.93.58
- Faza bossa: boss idzie na środek pokoju i pulsuje 3 s, zanim ruszy minigra.
- Baner na ekranie z instrukcją minigry (co robić, ile trafień, co znaczy pudło).
- Strażnik Sygnału: hybryda – stalowy szkielet, mechaniczne nogi, zarażona pulsująca tkanka z mackami, szepczące cząsteczki, migająca organiczna antena.

## v.1.93.57
- Strażnik Sygnału: nowy kształt (sześciokąt z antenką), bez oczu; Matka Archiwum: kolczasty kształt, bez oczu.
- HP bossów ×4 (Strażnik nie ginie już od dwóch strzałów z Ares).
- Fazy bossa (66% i 33% HP): boss nieśmiertelny, minigra rytmu 5/6 podkładek; porażka = wachlarz; po zaliczeniu boss znów podatny.
- Walka z bossem: gdy skończy się amunicja do broni palnej, spada po 1 sztuce co 3 s, aż do 6.
- Test headless: fazy i amunicja OK, bez błędów JS.

## v.1.93.56
- Dev: komenda terminala `devtier` ustawia tier wszystkich handlarzy na 1, a lekarkę (Dr Jana Vane, trader1) na 2.

## v.1.93.55
- Maksymalny stos amunicji x2 (9mm 60, 12G 40, 5.56 60, 7.62 40, .44 Magnum 36, plazma 30, szynowe 20).

## v.1.93.54
- Strażnik Sygnału w 2D: walka w pokoju. Co kilka sekund pojawia się sekwencja 4 podkładek (5 w fazie 2). Podkładka kurczy się do krawędzi; trzeba wejść na nią albo strzelić w nią w oknie czasowym (pierścień na krawędzi). Dobrze: -6% HP bossa i ogłuszenie 1.2 s. Źle: wachlarz pocisków.
- Prędkość gracza w 2D: +15% w dużych pokojach; -15% za każdą złamaną nogę (dwie = -30%); -3% za każdy siniak (sumują się).

## v.1.93.53
- Każdy wróg ma własny kolor (V2C_ENEMY_COLOR), nie tylko według zachowania.
- Matka Archiwum (boss) walczy w 2D w pokoju: większa (promień 26), wzory pocisków z telegrafem (pierścień 16/24 pocisków, wachlarz 7, szarża), faza 2 przy 60% HP (częstsze ataki, czerwona aura).
- Pasek HP bossa na górze ekranu: nazwa, duch opóźnienia, progi 60% i 30%, liczby i etykieta fazy.
- Animacja śmierci bossa: pierścienie, iskry, powiększenie i blaknięcie, na końcu krwawa plama.
- Strażnik Sygnału nadal w starym trybie (minigry i tury).

## v.1.93.52
- Duże pokoje 2D (flaga `big: true` w data/maps.js, 1–3 na mapę): 1440x840, kamera podąża za postacią. Pozostałe pokoje jak dotąd (720x420).
- Duże pokoje: Wydmy (Mars), Aleja Handlowa, Stacja Kolejki Szynowej, Zdziczały Ogród Biosfery (Tytan), Hala Kruszarek i Sortowni, Baza Narzędziowa Górników (Prometeusz), Sala Katalogowa, Sala Matki (Archiwum), Dok cumowniczy, Komora reaktora (Wega), Sala Chorych A (Genewa), Strzelnica Orbitalna, Magazyn Karabinów (Uran), Hala Serwerów (Neptun), Hala Lodowych Kryształów (Jowisz), Hala Montażowa, Plac Składowy (Helix), Rampa Konwojów, Sala Zebrań Chóru (Posterunek Chóru), Platforma Lądowania, Sektor Działek (Bastion), Pole Lodowe, Hala Pomp (Wega IV).
- Meble: dużym pokojom 2x liczba elementów.

## v.1.93.51
- Pokoje 2D są 2x większe (1440x840). Kamera podąża za postacią, widok nadal 720x420, granice pokoju nie pokazują się poza nim.
- Rysowanie podzielone na świat (kamera) i ekran (HUD, winieta, burza, mignięcie obrażeń).
- Celowanie myszką przelicza pozycję kursora z uwzględnieniem kamery.
- Więcej mebli w większych pokojach (2x liczba).

## v.1.93.50
- Burza tylko na mapach Tytana (titan_*). Na stacjach i statkach (Wega, Uran, Neptun, Jowisz, Tau Ceti, Wega IV) zamiast burzy: przerwa w dostawie tlenu.
- Tlen: start tak jak czas burzy. Max HP w raidzie: 95% na starcie, 80% po 4 turach (2D: ~36 s), potem -5% co 2 tury (~18 s), minimum 5%. Działa w OG (tury) i 2D (sekundy przeliczone na tury po 9 s). Po wyjściu/śmierci wraca normalnie.
- Burza 2D (3 HP co 6 s) nie działa poza Tytanem.

## v.1.93.49
- Strzelcy (przeciwnicy z pistoletami) strzelają seriami losowo 1–3 pocisków.
- Pociski wroga 544 px/s, czyli ~15% wolniej niż pocisk z pistoletu gracza (640 px/s).

## v.1.93.48
- Wrogowie nie mogą wejść w postać: twarda separacja (min. odległość = promień wroga + promień gracza).
- Odskok po ataku melee zwiększony do ~1.5 szerokości postaci (36 px), wróg też odskakuje 36 px.

## v.1.93.47
- Kolizja z wrogiem melee (2D): gdy wróg w zwarciu zaatakuje, gracz zwalnia na 0.5 s (połowa prędkości), a gracz i wróg odskakują od siebie o 6 px.
- Efekty Nebula Fizz (+12% celności, +10% obrażeń) i Orbital Vitalis (−20% obrażeń) działają też w OG, liczone w turach.
- Pokój za kartą: wejście blokowane bez karty w plecaku, z kartą karta zostaje zużyta. Itemy questowe nie spawnują się w zamkniętym pokoju.

## v.1.93.46
- Tryb OG bez zmian: brak odwodnienia HP, brak efektów Nebula/Vitalis w walce, stare wagi lootu (prowiant bez obniżenia, bez nowych napojów).
- Nowe itemy (5 napojów) i zmiany poza raidami zostają. Efekty Nebula/Vitalis i odwodnienie działają tylko w 2D.
- Dev: komenda terminala `devJuice1` daje po 1 sztuce każdego z 5 nowych napojów do magazynu.

## v.1.93.45
- Odwodnienie i głód: gdy średnia (jedzenie + picie) spada poniżej 60%, ubywa HP: 2 HP poniżej 60%, 4 HP poniżej 40%, 6 HP poniżej 25%. Co 5 s w 2D, co 5 tur w OG.
- 5 nowych napojów (SVG, pula respienia): Woda z recyklingu Tytan, Herbata z hydroponiki, Elektrolit Sol-Max (zwykłe); Nebula Fizz (12 tur +12% celności, +10% obrażeń), Orbital Vitalis (15 tur -20% obrażeń). Działają w OG i 2D.
- Prowiant (Racja żywnościowa): szansa spawnu obniżona o 40%, odpowiednia część wagi przeniesiona na napoje.

## v.1.93.44
- Strzał: błysk wylotu lufy (żółto-pomarańczowy rozbłysk na 0.08 s).
- Łuski: większe i wyraźniejsze.
- Krew: większe krople z ciemniejszym obrysem.
- Ślady kroków: wyraźniejsze.

## v.1.93.43
- Burza w 2D: licznik "Burza za: X s" odświeża się na żywo (wcześniej dopiero po wyjściu z pokoju).
- Ewakuacja w 2D: panel akcji (sekundy do ewakuacji) odświeża się na żywo.

## v.1.93.42 – Efekty UI, żywa grafika 2D (tylko tryb 2D)
- Ruch: ślady kroków (pierścienie co 0.25 s przy chodzeniu).
- Strzały: łuska wyrzucana z odbiciem i grawitacją.
- Obrażenia gracza: krople krwi, czerwony puls obramowania przy HP < 30%, shake i flash (z v.1.93.38).
- Wrogowie: wykrzyknik "!" przy zauważeniu gracza, rozbryzg krwi przy trafieniu, pył przy śmierci.
- Burza: smugi wiatru, błyskawice z lekkim wstrząsem ekranu.
- Przeszukiwanie: iskry po zakończeniu.
- Test headless: brak błędów strony.

## v.1.93.41
- Minigra odczytu terminala: limit 30 s z widocznym licznikiem i paskiem; co 4 s kody zmieniają kolejność; liczba kodów zależy od wysokości zadania (tier): 9 + 3×tier (max 21), 3 zgodne.
- Przeszukiwanie (2D): jeden licznik, kołowy wokół mebla (pasek nad postacią usunięty).

## v.1.93.40
- Minigra terminala: "Klucz dostępu" pokazuje kod ze stanu zadania (wcześniej [undefined] dla zadań bez kodu).

## v.1.93.39
- Naprawa: zadanie typu terminal bez kodu (np. z edytora) wywalało błąd (raid.js, makeTerminalCells). Teraz dostaje losowy 4-znakowy kod.

## v.1.93.38
- Efekty 2D: wstrząs ekranu i czerwony błysk przy obrażeniach (damage()).
- Burza: przyciemnienie, deszcz (ostatnie 30 s i w czasie burzy), błyskawice co 4-9 s.
- Przeszukiwanie: pierścień postępu wokół mebla i kropka krążąca po obwodzie.
- Trafienie wroga: odrzut (120 px/s zanikający), większy wybuch iskier i pierścień przy śmierci.
- Strzał: dodatkowa łuska (iskra).

## v.1.93.37
- Sytość (Racja) w 2D: +15 HP co 3 s (zamiast co pokój). Bufory odliczają się co turę (9 s) w 2D.
- Tryb uproszczony bez zmian (odliczanie w tick, +15 HP co turę).

## v.1.93.36
- Rok 2500: drewniane meble rysowane jako odpowiedniki (konsola biurowa, fotel polimerowy, stół modułowy, stół holo, stołek, ławka kompozytowa, szafa modułowa, kapsuła snu, koja polowa, szafka nocna, pulpit holo, lampa LED, kanapa modułowa). Kaplica (kamienne sale) zostaje bez zmian.
- Pola lodowe (Pole Lodowe, Śluza Lodowa, Magazyn Lodu, Szyb Kriogeniczny, Kriogeniczna Grota): lodowa podłoga i meble (lodowy blok, kriokapsuła, kriosłup).
- Do decyzji: podłogi z drewnem w Wedze (np. Kwatera Techników) zostały; można zamienić na kompozyt.

## v.1.93.35
- Burza w 2D: 3 HP co 6 s (zamiast 5 HP co 2 s).

## v.1.93.34
- Mechanika każdego wroga w 2D: tabela V2C_MECH (combat2d.js).
  - Szwendacz, Pełzacz, Kornik, Szeptoszczur, Wyznawca: rush (różne prędkości i cooldowny).
  - Pusty Pluj: plwacz (zasięg 170, stanie 1.2 s). Nosiciel żółci i Matka Archiwum: plwacz z kwasem.
  - Pusty Kolos, Zmutowany Górnik, Drapowiec, Głos Szumu: ciężcy (wolni, sygnał czerwonym kołem, potem uderzenie obszarowe).
  - Szabrownik Pustkowi, Szabrownik Syndykatu Tytana (seria 3), Śpiewak, Kantor (seria 3), Dyrygent, Strażnik Sygnału: strzelcy.
  - Wściekły Biegacz: sprint. Myślący Tropiciel: krąży i wyskakuje z cienia. Ecruwół: skok z dystansu.
  - Zjawa Szumu: dryfuje, nie atakuje dotykiem.
- Questowe przedmioty w 2D: trafiają do losowego kontenera pokoju (nie na ziemię).

## v.1.93.33
- POV (2D): zasięg na całą szerokość pokoju (740 px), kąt +15° (half 1.21 rad).
- Zamach jest przyklejony do postaci (nie w miejscu, gdzie zaczęliśmy bić).
- Lista akcji (lewy dół, 2D): "[X] Przeszukaj: <mebel>" tylko przy meblu z poświatą; przeszukanie pokoju w 2D ukryte.
- QTE w 2D: alert w liście akcji (nie w ukrytym panelu walki); ruch i walka zamrożone podczas QTE i minigry.
- Minigry zadań (T) otwierają się w 2D, ruch zamrożony podczas minigry.

## v.1.93.32
- Wściekły Biegacz: sprint (150 px/s), krótszy cooldown ataku.
- Nosiciel Żrącej Żółci: podchodzi do ~150 px, staje na 2 s i pluje (4 pociski), potem 1.5 s się odsuwa.
- Plwocina tworzy kałuże kwasu (5 s, -HP przy staniu w kałuży). Bezpośrednie trafienie daje efekt ŻÓŁĆ na 5 s (-2 HP/s).
- 2D: czas w sekundach. Burza = liczba pokoi × 11 s, -25 s za każde 10 odwiedzonych pokoi, potem co 2 s obrażenia.
- 2D: tura = 9 s (stała V2D_TURN_S, do zmiany). Ewakuacja w 2D odlicza sekundy (minTurns × 9).
- Tryb uproszczony bez zmian (guard w stormCheck i w renderze HUD).

## v.1.93.31
- Zwarcie (2D): wróg w okręgu FOV (46 px) dostaje automatyczny zamach białą bronią; bez amunicji zamiast strzału zamach.
- Biała broń: pięści (zasięg 50, cooldown 0.38 s) gdy brak broni w slocie; krótka/długa wg istniejących wartości.
- Zamach: ostrze przesuwa się po łuku, czas zależny od cooldownu broni.

## v.1.93.30
- Podłogi: każdy typ ma 3 warianty wybierane per pokój (metal: nity / blacha ryflowana / krata z łatami; drewno: deski / parkiet / deski z dywanem; kamień, ziemia, medyczne, ogród, aleja, serwer, kuchnia).
- Metal: pojedyncze panele mają rdzę albo łatę.
- Ruch 2D: bezwładność (przyspieszanie i hamowanie), pył z kroków, podskok przy chodzie, oddech postaci w bezruchu.

## v.1.93.29
- Przegląd wszystkich 131 pokoi: poprawione podłogi (Zalany Przelot, Lądowisko Posterunku, Pokój Archiwisty, Sala Kabli, Grodzie Archiwum, Wrak Modułu Mieszkalnego, Dormitorium Wyznawców).
- Zalane, śluzy, grodzie = metal; lądowiska = ziemia; archiwa = drewno.
- Do zrobienia: wiele pokoi wygląda rzadko (mało mebli na dużej powierzchni); dopasowanie do ścian i rozmieszczenie.

## v.1.93.28
- Meble: aleja handlowa ma stoiska i przewrócone stoiska; ogród biosfery ma koryta hydroponiczne, zbiorniki wody, rury, rośliny, drzewka, lampę UV (min. 1 drzewko i 1 lampa).
- Minimum 6 przedmiotów w każdym pokoju (131/131).
- Podłogi per pokój: biuro administracji = drewno (metal tylko w halach/tunelach/magazynach), ogród = trawa, aleja = bruk.
- Do zrobienia: pełniejsze rozmieszczenie mebli (dopasowanie do ścian/drzwi), test wizualny reszty pokoi.

