// Głosy postaci i sceny zleceń. Cele i nagrody pochodzą z aktywnego zlecenia.
const CREW_VOICE = {
  "trader1": {
    "intro": "Jana Vane. Prowadzę ambulatorium. Jeśli krwawisz, powiedz teraz. Reszta może poczekać.",
    "ask": "Dopytam o zalecenia.",
    "reply": "Spisałam wszystko, póki mam chwilę między obchodami.",
    "wait": "Zaczekaj, sprawdzę kartę.",
    "idle": [
      "Ktoś zostawił mi kwiaty pod drzwiami. W pojemniku na próbki. Czystym, co mnie mile zaskoczyło.",
      "Dziś pierwszy raz od miesiąca mam wolne łóżko. Siedzę na nim i jem śniadanie.",
      "Nie przepraszaj za telefon. Lubię czasem usłyszeć kogoś, kto oddycha bez pomocy aparatu.",
      "Miałam tu długopis. Jeśli zobaczysz sanitariusza z trzema w kieszeni, przyślij mi go."
    ]
  },
  "trader2": {
    "intro": "Karras. Rusznikarz. Pokaż, z czym przychodzisz. Tylko lufą w drugą stronę, do cholery.",
    "ask": "Pokaż, czego brakuje.",
    "reply": "Masz kartkę z warsztatu. Tłusta plama jest po smarze.",
    "wait": "Mam tu jeszcze otwarty twój kwit.",
    "idle": [
      "Proteza umie podnieść śrubkę z podłogi. A jak mam zapiąć guzik przy szyi, to pół godziny z głowy.",
      "Dzisiaj niczego już nie składam. Wypiłem. Możemy pogadać, jeśli ci się nie spieszy.",
      "Przynieśli mi karabin owinięty w dziecięcy koc. Karabin jak karabin. Koc uprałem, czeka na odbiór.",
      "Najgorzej jak ktoś mówi, że mu została jedna część i on już wie, że zbędna."
    ]
  },
  "trader3": {
    "intro": "Borys. Chwila, tylko zdejmę gogle… A, na głowie. Dobra. W czym pomóc?",
    "ask": "Masz gdzieś schemat?",
    "reply": "Na odwrocie masz listę części. Rysunki na marginesie możesz zignorować.",
    "wait": "Dobrze, że dzwonisz. Już patrzę, na czym stoimy.",
    "idle": [
      "Udało mi się naprawić ekspres. Przez pierwsze dwa dni robił wyłącznie gorącą wodę, ale i tak ustawiała się kolejka.",
      "Gdyby ktoś pytał, ten sweter zawsze miał jeden rękaw krótszy. Tokarka nie miała z tym nic wspólnego.",
      "Słyszysz ten szum? Ja też nie. Cały ranek ustawiałem łożysko, żeby móc ci to powiedzieć.",
      "Odłożyłem dla ciebie krzesło. Usiądziesz, jak tylko zdejmę z niego silnik."
    ]
  },
  "trader4": {
    "intro": "Lucia Wolfstein. Prowadzę magazyn. Jak coś cię uwiera, powiedz od razu. Potem już wszyscy mówią, że da się wytrzymać.",
    "ask": "Pokaż mi przydział.",
    "reply": "Proszę. Jeśli coś się nie zgadza, poprawimy to teraz.",
    "wait": "Mam przed sobą twój wykaz.",
    "idle": [
      "Nie wyrzucaj tej kamizelki. Przesunę klamrę o dwa palce i przestanie ci drętwieć ręka.",
      "Masz chwilę? Trafiło mi się porządne, kwaśne jabłko. Podzielę się, ale tę większą połowę biorę ja.",
      "Ktoś mi znów układa buty według koloru. Znajdę go. Dam mu do pary dwie lewe czterdziestki.",
      "Wczoraj chłopak zwrócił kurtkę, bo znalazł w kieszeni obrączkę. Pół zmiany szukaliśmy właściciela. Warto było."
    ]
  },
  "trader5": {
    "intro": "Val. Jeśli obraz się zatnie, mów dalej. Tak wyglądam, kiedy słucham.",
    "ask": "Podeślij szczegóły.",
    "reply": "Wysyłam kopię. Jak dojdziesz do końca, sama się nie skasuje. Niestety.",
    "wait": "Otwieram nasz wątek. Sekunda.",
    "idle": [
      "Nie, nie pożyczę ci pendrive’a. Widzisz, gdzie go mam?",
      "Czasem wyłączam powiadomienia i patrzę, ile osób przyjdzie osobiście. Rekord to jedna. Po cukier.",
      "Dostałem wiadomość od siebie sprzed roku. Pisze, żebym się wyspał. Strasznie się wtedy wymądrzałem.",
      "Ktoś nazwał kamerę nad moimi drzwiami „akwarium”. Śmieszne. Zmieniłem hasło do stołówki."
    ]
  },
  "trader6": {
    "intro": "Kapitan Sławiński. Masz bezpośrednią linię do mnie. Używaj jej rozsądnie.",
    "ask": "Poproszę o rozkazy.",
    "reply": "Przekazuję wyciąg z odprawy.",
    "wait": "Sprawdzam meldunek.",
    "idle": [
      "Nie pytaj o znak na czole na otwartym kanale.",
      "Na odprawie kazałem im mówić po kolei. Pierwszy raz od tygodnia usłyszałem, co ma do powiedzenia medyk.",
      "Jeżeli wrócisz bez broni, napiszesz raport. Jeżeli zostawisz człowieka, żeby ją odzyskać, przyjdziesz do mnie.",
      "Dziś na zachodzie cisza. Pozwoliłem im zdjąć buty. Połowie naraz."
    ]
  },
  "trader7": {
    "intro": "Thorne, geolog. Proszę przesunąć lampę. O, teraz widzę, z kim rozmawiam.",
    "ask": "Mogę zobaczyć notatki?",
    "reply": "Oczywiście. Przepisane na czysto, dla dobra nas obojga.",
    "wait": "Chwileczkę, mam tu gdzieś zakładkę.",
    "idle": [
      "Moja najstarsza próbka służy za przycisk do papieru. Od dwóch miliardów lat nic jej się nie stało, zatem chyba wolno.",
      "Wolałbym czasem dostać kamień z opisem miejsca znalezienia niż skrzynię kryształów z dopiskiem „gdzieś na dole”.",
      "Siedzę od rana nad pięknym okazem szkliwa. Borys właśnie rozpoznał kawałek swojego kubka.",
      "Ludzie przynoszą mi kamienie na szczęście. Nie wierzę w to. Wszystkie trzymam w lewej kieszeni."
    ]
  },
  "trader8": {
    "intro": "Jax. Zajmuję się odzyskiem. Jak ktoś mówi „szabrownik”, też się odwracam.",
    "ask": "Co wchodzi w umowę?",
    "reply": "Masz spis. Drobnym drukiem jest tylko mój podpis.",
    "wait": "Zerknę, co nam jeszcze wisi.",
    "idle": [
      "Mam dwa autentyczne klucze do pierwszej śluzy na Tytanie. Przyznam ci się do czegoś. Była na kartę.",
      "Bransoletka z imieniem? Zostaw pod ladą. Tych rzeczy nie wystawiam.",
      "Zamieniłem dziś zegarek na godzinę pod prysznicem. Rzadko się zdarza taki uczciwy kurs.",
      "Jak usłyszysz, że zginąłem, dowiedz się najpierw, komu jestem winien pieniądze."
    ]
  }
};
const MAIN_DIALOGS = {
  "q0_supplies": {
    "start": "Na tym stole wczoraj jadłam obiad. Dziś zszywam na nim ludzi. Potrzebuję ambulatorium, kawałka metalu i czystego materiału.",
    "ask": "Co zrobisz ze złomem?",
    "reply": "Uchwyt na lampę. Jeśli jeszcze raz będę trzymała latarkę w zębach przez trzy godziny, to szlag mnie trafi.",
    "end": "Popatrz. Obie ręce wolne.",
    "follow": "W końcu zjesz obiad?",
    "answer": "Jak go znajdę. Ktoś mi podpisał pudełko „materiał biologiczny”.",
    "mail": "Pierwszy zabieg pod nową lampą skończony. Trzy szwy, żadnych poprawek."
  },
  "q0_defense": {
    "start": "Daj tu ucho. Słyszysz ten drugi stuk? Kalibrator liczy jeden strzał dwa razy. Potrzebuję przewodu i dziewiątek. A po Kopule dalej łazi ten szwendacz.",
    "ask": "To twoja ręka tak stuka?",
    "reply": "Prawa chodzi jak zegarek. Lewą muszę rano przekonywać. Dobra, jeszcze raz. Słuchaj po strzale.",
    "end": "Jeden huk, jedno wskazanie. Tyle roboty przez kawałek miedzi.",
    "follow": "A drugi stuk?",
    "answer": "Teraz to już ręka. Masz, kurwa, słuch.",
    "mail": "Kalibrator trzyma zero. Zostawiłem na nim twoje inicjały."
  },
  "q1_titan_tissue": {
    "start": "W Izolacji zapisali dwie próbki pod tym samym nazwiskiem. Potrzebuję obu i odczytu z terminala.",
    "ask": "Ktoś pomylił etykiety?",
    "reply": "Oby. Według tych kart pacjent wrócił na oddział trzy dni po własnej sekcji.",
    "end": "Szczep przenosi się między gatunkami. A tutaj… wreszcie, numer łóżka.",
    "follow": "Ilu było pacjentów?",
    "answer": "Dwóch. Przy przyjęciu drugiego skopiowali kartę pierwszego. Teraz muszę ustalić, komu właściwie podałam leki.",
    "mail": "Rozdzieliłam karty. Obie rodziny dostały właściwe nazwiska."
  },
  "q1_titan_firepower": {
    "start": "Chłopak z warty przyniósł mi pustą dwunastkę i spytał, czy naprawię. Wystrzelał cały śrut w biegacza.",
    "ask": "I co mu powiedziałeś?",
    "reply": "Że jutro ćwiczymy. Jak już człowiek sam przyjdzie się przyznać, po cholerę go dobijać?",
    "end": "Piętnaście sztuk. Po pięć na każdą zmianę.",
    "follow": "A twój uczeń?",
    "answer": "Pierwszy na liście. Sam się wpisał. Dwa razy.",
    "mail": "Chłopak wrócił na wartę. Teraz sprawdza zapas za całą zmianę."
  },
  "q1_titan_filter": {
    "start": "Rozmawiam z tobą z wnętrza wentylatora. Jakby ktoś pytał, z własnej woli. Podepnij mi przewody w tunelu i przywieź filtr.",
    "ask": "Jak cię stamtąd wyciągnąć?",
    "reply": "Za buty, bardzo proszę. Ale najpierw sprawdźmy, czemu czujnik pokazuje czyste powietrze, kiedy tu jest szaro od pyłu.",
    "end": "O, wskazówka drgnęła. Aż miło patrzeć.",
    "follow": "Przecież jest na czerwonym.",
    "answer": "Właśnie! Przez pół roku kłamała na zielono. Teraz wiem, które piętro zamknąć do wymiany filtrów.",
    "mail": "Na trzecim już można zdjąć maskę. Nawet przy otwartych drzwiach."
  },
  "q1_titan_core": {
    "start": "Znasz się na rdzeniach? Mam pancerz, który potrafi podnieść pół tony. Na razie czterech ludzi musi podnosić pancerz.",
    "ask": "Kto ma go nosić?",
    "reply": "Ty, jeśli warsztat wytrzyma montaż. Potrzebuję kogoś, kto po pierwszym wyjściu powie mi dokładnie, gdzie obciera.",
    "end": "Prawy bark niżej. Jeszcze trochę. Teraz zapnij.",
    "follow": "Skąd wiesz, że pasuje?",
    "answer": "Bo właśnie sięgasz po klamrę bez pomocy. Wczoraj do tego ruchu potrzebowaliśmy podnośnika.",
    "mail": "W szufladzie przy stole masz komplet podkładek pod prawy bark."
  },
  "q1_val_quantum": {
    "start": "Helix właśnie potwierdził odbiór wiadomości, której jeszcze nie wysłałem. Odczytaj terminal w sterowni. Rdzeń też mi się przyda.",
    "ask": "Może już ją wysłałeś?",
    "reply": "Zdarzało się. Dlatego od miesiąca zapisuję każdą wysyłkę na papierze. Śmiej się, papier działa.",
    "end": "W środku są dwa zegary. Jeden idzie siedem minut do przodu.",
    "follow": "Zagadka rozwiązana?",
    "answer": "Jedna. Drugi zegar odlicza w dół.",
    "mail": "Jeśli ktoś podpisze się moim imieniem, zapytaj o te siedem minut."
  },
  "q1_thorne_ore": {
    "start": "Na przekroju Prometeusza ktoś zamalował fragment szybu. Proszę otworzyć zamek i przynieść rudę oraz hel z tego poziomu.",
    "ask": "Podejrzewa pan fałszerstwo?",
    "reply": "Podejrzewam kawę. Gdybym za każdą plamą widział spisek, dawno przestałbym być geologiem.",
    "end": "Proszę spojrzeć pod światło. Dwie różne warstwy w jednej bryle.",
    "follow": "A plama?",
    "answer": "Kawa. Pod nią odręczna adnotacja „nie wiercić”.",
    "mail": "Przekrój wisi już nad moim biurkiem. Filiżankę przeniosłem."
  },
  "q1_jax_relic": {
    "start": "Mam kupca na ziemski relikt i jednego górnika, który bardzo nie chce mnie do niego dopuścić. Umowa pół na pół?",
    "ask": "Którą połowę dostanę?",
    "reply": "Tę ze złota. Ja biorę ryzyko, że w środku będzie czyjaś kolekcja mlecznych zębów.",
    "end": "O cholera. Na spodzie jest imię.",
    "follow": "Co powiesz kupcowi?",
    "answer": "Że górnik mnie zeżarł. Tobie zapłacę ze swoich. Najpierw poszukam właściciela.",
    "mail": "Kupiec złożył mi kondolencje. Bardzo ładne."
  },
  "mt_trader1_terminal": {
    "start": "ZETA-7. Przez pięć lat uważałam, że to numer szafki. Dziś zobaczyłam go na wyniku sekcji. Potrzebuję oryginalnego zapisu z Izolacji.",
    "ask": "Kto podpisał wynik?",
    "reply": "Ja. Dlatego tak cholernie zależy mi na dacie.",
    "end": "Zobacz, kiedy dodali tę adnotację.",
    "follow": "Po twoim podpisie?",
    "answer": "Sześć lat po. A niżej ktoś zostawił miejsce na następną.",
    "mail": "Kopię wyniku schowałam poza siecią. Oryginał zostaje w aktach."
  },
  "mt_trader2_terminal": {
    "start": "W skrytce na Alei jest mój stary dziennik. Zamek wymieniony, klucza brak. Ktoś sobie urządził sklep na mój rachunek.",
    "ask": "Poznasz własne wpisy?",
    "reply": "Pewnie. Ja piszę „sztuk”. Księgowy pisze „jednostek”. A złodziej zwykle stawia kreskę.",
    "end": "Dziesięć dziewiątek poszło na lewo. Śrut od ciebie wpisałem osobno.",
    "follow": "Kto pokwitował odbiór?",
    "answer": "Trzy kreski i znak Chóru. Za mało na wyrok. Do zmiany zamka w sam raz.",
    "mail": "Zrobiłem ci zapasowy klucz. Tym razem bez numeru skrytki na breloku."
  },
  "mt_trader3_terminal": {
    "start": "Kiedy włączam wyciąg, w kuchni ktoś dostaje przeciągu. Tylko że kuchnia jest dwa sektory dalej. Pomożesz mi prześledzić obwód?",
    "ask": "Skąd wiesz o kuchni?",
    "reply": "Kucharz dzwoni. Zawsze dokładnie trzy sekundy po włączeniu. Najlepszy czujnik na statku.",
    "end": "Wtyczki na miejscu. Wkładam ogniwo. Raz, dwa, trzy…",
    "follow": "I co?",
    "answer": "Cisza. Chyba pierwszy raz w życiu tęsknię za tym, jak na mnie wrzeszczy.",
    "mail": "Kucharz przysłał garnek zupy. Uznajmy to za odbiór techniczny."
  },
  "mt_trader4_terminal": {
    "start": "W Hab-4 ktoś nadal pobiera przydział na mieszkanie, które od zimy stoi puste. Otwórz rejestr. I znajdź mi kamizelkę w dobrym stanie.",
    "ask": "Chcesz złapać złodzieja?",
    "reply": "Chcę wiedzieć, czy w tym mieszkaniu ktoś śpi. Jeśli tak, od trzech miesięcy wysyłam mu racje dla dwóch osób. A mieszkało tam pięć.",
    "end": "Pięć nazwisk. Cała rodzina jest teraz pod jednym numerem w schronie.",
    "follow": "Co z kamizelką?",
    "answer": "Dla najstarszej. Od jutra rozwozi paczki. I zanim spytasz, tak, dostanie też własny przydział.",
    "mail": "Pierwsza dostawa dotarła. Dziewczyna z Hab-4 poprawiła mi dwie trasy."
  },
  "mt_trader5_terminal": {
    "start": "Na stacji kolejki automat co noc kasuje jeden bilet. Ostatni pociąg rozebrali na części. Zgraj mi logi na dwa chipy.",
    "ask": "Po co ci dwie kopie?",
    "reply": "Pierwszą otworzę. Drugą porównam z tym, co zostanie z pierwszej.",
    "end": "Ktoś ręcznie przestawił zwrotnicę 6HM1. I skasował bilet ulgowy. Co noc o drugiej czternaście. I za każdym razem inny peron.",
    "follow": "Automat sam wybiera?",
    "answer": "Nie. Ktoś sprawdza po kolei, które kamery jeszcze działają.",
    "mail": "Wyłączyłem podgląd peronów. Bilety dalej się kasują."
  },
  "mt_trader6_terminal": {
    "start": "Dowódca stacji na Wedze zamknął raport w laboratorium. Potrzebuję oryginału. Pośrednik zgubił już dwie kopie.",
    "ask": "Co się stało z pośrednikiem?",
    "reply": "Nadal pracuje dla mnie. Teraz nosi puste koperty. Obserwuję, kto je otwiera.",
    "end": "Treść się zgadza. Brakuje podpisu.",
    "follow": "Może zapomniał?",
    "answer": "Dowódca podpisywał nawet listy poległych, na których był jego syn. Tego nie przeoczył.",
    "mail": "Raport zabezpieczony. Jeśli ktoś spyta, przesyłka nie dotarła."
  },
  "mt_trader7_terminal": {
    "start": "Sonda nad złożem ksenonitu narysowała wczoraj drugie dno kopalni. Proszę sprawdzić połączenia i zabrać dwie próbki rudy.",
    "ask": "Co jeśli to tylko echo?",
    "reply": "Wówczas wyjdę na durnia przed sześcioma osobami. Przywykłem. Gorsza byłaby pomyłka przy wytyczaniu szybu.",
    "end": "Po poprawieniu przewodów drugie dno zostało. Za to pierwsze zniknęło.",
    "follow": "Cała mapa jest błędna?",
    "answer": "O dziewiętnaście metrów. Proszę mi podać telefon do brygadzisty. Natychmiast.",
    "mail": "Brygada dostała nową mapę przed zjazdem. Zdążyliśmy."
  },
  "mt_trader8_terminal": {
    "start": "Matka Archiwum pilnuje rejestru skarbca. Potrzebuję ziemskiego reliktu z jej sali. Najchętniej takiego z czytelnym numerem.",
    "ask": "Co ci po numerze?",
    "reply": "Mogę sprawdzić, czyj to depozyt. Jak figuruje jako darowizna, sprzedaję. Inaczej zaczyna się pieprzona papierologia.",
    "end": "Numer jest. Właściciel też. A wiesz, kto widnieje jako odbiorca?",
    "follow": "Kto?",
    "answer": "„Okaziciel”. Zawsze marzyłem o takim krewnym.",
    "mail": "Skarbiec potwierdził odbiór. Podpisałem się wyjątkowo czytelnie."
  },
  "saga_trader1_1": {
    "start": "Rano obiecałam chłopakowi z izolatki, że poszukam dla niego leku. W Helix zostały zapisy z chłodni. Od tego zacznę.",
    "ask": "Ile ma czasu?",
    "reply": "Wczoraj pytał o przyszły tydzień. Dziś pyta, czy doczeka kolacji.",
    "end": "Chłodnię zamknięto z zewnątrz. Ktoś płacił za chłodzenie próbek jeszcze długo po zamknięciu fabryki.",
    "follow": "Znasz nazwisko?",
    "answer": "Mam numer konta. Nazwisko zostawiam Valowi. Teraz muszę zanieść chłopakowi kolację.",
    "mail": "Zjadł wszystko. Nawet tę paskudną marchew."
  },
  "saga_trader1_2": {
    "start": "W silosie zostały próbki z pierwszej fali. Ich kolejność jest równie ważna jak to, co jest w środku.",
    "ask": "Szukasz pierwszego chorego?",
    "reply": "Szukam ostatniej godziny, w której można było mu pomóc.",
    "end": "Tutaj. Wynik zmienił się, zanim wystąpiła gorączka.",
    "follow": "O ile wcześniej?",
    "answer": "Na razie widzę sześć godzin różnicy. Sprawdzę zegary, zanim kogokolwiek obudzę.",
    "mail": "Zegary chodziły równo. Zleciłam ponowne badanie."
  },
  "saga_trader1_3": {
    "start": "Pod lodem Wegi zachowała się linia do produkcji preparatów. Trzeba przywrócić zasilanie przy reaktorze.",
    "ask": "To ta szczepionka, o której mówią na korytarzu?",
    "reply": "Na korytarzu już ją nawet sprzedają. Jeśli znajdziesz tego skurwiela, przyślij go do mnie.",
    "end": "Pierwsza partia przeszła kontrolę. Dwie następne do utylizacji.",
    "follow": "Powiesz ludziom?",
    "answer": "Tak. O wszystkich trzech.",
    "mail": "Na drzwiach kliniki wiszą wyniki. Nikt dziś nie sprzedaje miejsc w kolejce."
  },
  "saga_trader1_4": {
    "start": "Została jedna dawka. Zanim ją podam, potrzebuję stabilnego zasilania i odpowiedzi pacjenta na jedno pytanie.",
    "ask": "A jeśli odmówi?",
    "reply": "Wtedy odłożę strzykawkę. Naprawdę tak trudno w to uwierzyć?",
    "end": "Zgodził się. Od godziny sam oddycha.",
    "follow": "Udało się?",
    "answer": "O to samo spytał. Powiedziałam, że na dziś może mi już dać święty spokój. Roześmiał się.",
    "mail": "Poprosił o otwarcie okna. Musiałam mu przypomnieć, gdzie jesteśmy."
  },
  "saga_trader2_1": {
    "start": "Na Tau Ceti f chcą otworzyć strzelnicę. Na Tytanie leżą kwity przewozowe. Podobno wysłałem im cały zapas amunicji.",
    "ask": "Wysłałeś?",
    "reply": "Skrzynie tak. W środku był piach do kulochwytu. Mam nadzieję, że nikt go jeszcze nie próbował ładować.",
    "end": "Magazynier policzył wagę jak leci. Sześćset kilo nabojów, kurwa mać.",
    "follow": "Teraz wystarczy?",
    "answer": "Na pierwszą zmianę. Reszta niech patrzy. Patrzenie też uczy.",
    "mail": "Pierwsza zmiana skończyła. Kulochwyt mamy znakomity."
  },
  "saga_trader2_2": {
    "start": "Przy kruszarce stoi szafa, której przez lata nie mogłem otworzyć. Dziś wiem, gdzie idzie kabel od zamka.",
    "ask": "Czemu nie rozwalić drzwi?",
    "reply": "Bo za nimi siedzi sprężyna wielkości twojego uda. Ja już raz sprawdzałem, co jest mocniejsze.",
    "end": "Sprężyna cała. Zamek ktoś zablokował od środka.",
    "follow": "Został tam ktoś?",
    "answer": "Tylko rękawica. Lewa. Moją prawą możesz sobie obejrzeć na ekranie.",
    "mail": "Szafę unieruchomiłem. Nikt więcej nie straci przy niej palców."
  },
  "saga_trader2_3": {
    "start": "Cewka w dziale straży pękła wzdłuż spawu. Potrzebuję karabinka na części i odczytu celownika z Helix.",
    "ask": "Nie szkoda sprawnej broni?",
    "reply": "Szkoda jak cholera. Ale z karabinkiem muszę postawić człowieka na zewnątrz. Działo obsłuży zza grodzi.",
    "end": "Pierwsza próba przestrzeliła środek tarczy.",
    "follow": "A druga?",
    "answer": "Nie było. Zaślepka odpadła mi na but. Nie mów chłopakom.",
    "mail": "Zaślepka przykręcona. But spisany na straty."
  },
  "saga_trader2_4": {
    "start": "Rozpoznaję ten splot przewodów przy pompach. Sam ich tego uczyłem. Zamknęli zbrojownię, kiedy już wiedzieli, że nie wyjdą.",
    "ask": "Chcesz ją otworzyć?",
    "reply": "Chcę ich stamtąd zabrać. Karabiny mogą poczekać.",
    "end": "Znalazłem ich nazwiska na odwrocie tabliczki bezpieczników.",
    "follow": "Nalać ci?",
    "answer": "Nie. Schowaj to, zanim zmienię zdanie. Przeczytam ci nazwiska.",
    "mail": "Tabliczka wisi nad stołem. Wreszcie pamiętam całą zmianę."
  },
  "saga_trader3_1": {
    "start": "Mam dla ciebie piękną wiadomość. W Prometeuszu znaleźli piętnaście kawałków złomu dokładnie w moim rozmiarze.",
    "ask": "Masz swój rozmiar złomu?",
    "reply": "Pewnie. Taki, który zmieści się w windzie i którego nie trzeba z niej potem wycinać.",
    "end": "Podpięte. Słyszysz, jak mruczy?",
    "follow": "Słyszę twój czajnik.",
    "answer": "Owszem. Pierwszy raz od tygodnia gotuję wodę bez gaszenia światła.",
    "mail": "Herbata czeka w termosie. Nie spiesz się."
  },
  "saga_trader3_2": {
    "start": "Filtr z kopalni puścił pył bokiem. Najchętniej zajrzałbym w logi sprzed awarii, zanim znów zacznę obwiniać uszczelki.",
    "ask": "Co masz do uszczelek?",
    "reply": "Od trzydziestu lat psują mi reputację. Czasem nawet zasłużenie.",
    "end": "O rany. Wentylator chodził na odwrót.",
    "follow": "Czyli uszczelki niewinne?",
    "answer": "Przeprosiłem każdą z osobna. Teraz idę przeprosić ludzi na dole.",
    "mail": "Załoga chce nazwać filtr moim imieniem. Nie wiem, czy to komplement."
  },
  "saga_trader3_3": {
    "start": "Sonda w Helix ma rdzeń wielkości garnka. Zasilimy nim posterunek na rok, jeśli uda się dostać do sterownika.",
    "ask": "Co dostaniesz za taki rdzeń?",
    "reply": "Pewnie rachunek za montaż. Ale mam tam wnuczkę. Jej pokój pierwszy marznie, kiedy wyłączają grzanie.",
    "end": "Na próbę włączyłem wszystkie grzejniki.",
    "follow": "Ile wytrzymał?",
    "answer": "Do tej pory chodzi. Młoda właśnie zadzwoniła, żebym przestał, bo jej gorąco.",
    "mail": "Przysłała mi rysunek słońca. Przykleję go na obudowie."
  },
  "saga_trader3_4": {
    "start": "Chcę, żeby odzysk działał też wtedy, kiedy śpię. W parku jest stary sterownik, który potrafi uruchomić całą linię.",
    "ask": "A co ty będziesz wtedy robił?",
    "reply": "Na początek pośpię. Potem otworzę szufladę z rzeczami, których nigdy nie miałem czasu naprawić.",
    "end": "Cała linia wystartowała sama. Ani razu nie musiałem kopnąć obudowy.",
    "follow": "Co było w szufladzie?",
    "answer": "Mała mechaniczna kaczka. Chcesz zobaczyć, jak chodzi?",
    "mail": "Kaczka skręca tylko w lewo. Jeszcze nad tym pracuję."
  },
  "saga_trader4_1": {
    "start": "Wydaję kamizelki według rozmiaru. Dowództwo przysłało mi listę według stopnia. Zdobądź rejestr z kolejki, sprawdzę, kto naprawdę jeździ na pierwszą linię.",
    "ask": "Co zrobisz z listą dowództwa?",
    "reply": "Podłożę pod krótszą nogę stołu. Od miesiąca kroję na nim materiał i wszystko mi zjeżdża.",
    "end": "Pierwsze trzy sztuki idą do ludzi, którzy wynoszą rannych.",
    "follow": "Nie do straży?",
    "answer": "Straż przynajmniej może się położyć. Spróbuj to zrobić z noszami w rękach.",
    "mail": "Pierwsza kamizelka wróciła z rozprutym szwem. Właściciel przyszedł w niej osobiście. Lubię takie reklamacje."
  },
  "saga_trader4_2": {
    "start": "W bunkrze zostało stanowisko do testów pancerza. Potrzebuję zasilania i kogoś, kto sprawdzi, czy w hełmie da się sensownie walczyć.",
    "ask": "Naprawdę muszę mieć hełm?",
    "reply": "Tak. Na papierze kołnierz ma dwa centymetry luzu. Przy pierwszym obrocie głowy można sobie tym cholerstwem wybić zęby.",
    "end": "Pięciu pokonanych. Hełm cały. Pokaż mi teraz, jak się oglądasz za siebie.",
    "follow": "Tak? Dalej już nie mogę.",
    "answer": "Właśnie. Zetnę lewy rant. A temu, kto wpisał „pełny zakres ruchu”, każę w tym zjeść zupę.",
    "mail": "Poprawiony kołnierz przeszedł próbę. Zupę też."
  },
  "saga_trader4_3": {
    "start": "W kaplicy ktoś rozdziela paczki według starej listy. Na wschodzie brakuje jedzenia, a ja dostałam zwrot sześciu racji.",
    "ask": "Czemu ich po prostu nie wyślesz drugi raz?",
    "reply": "Bo znowu wrócą. Trzeba poprawić kolejność wydań na miejscu. Słuchaj, wyłączę na chwilę Bacha, bo słabo cię słyszę.",
    "end": "Listy przewozowe w modlitewniku. Sprytne. Tym razem mam sześć podpisów. Jeden zrobiony kciukiem.",
    "follow": "Ktoś ranny?",
    "answer": "Nie. Znam to odbicie. Stary Orłowski od lat udaje, że nie umie pisać, kiedy podsuwam mu rachunek.",
    "mail": "Orłowski dopisał na opakowaniu „dziękuję”. I tak wiem, że umie."
  },
  "saga_trader4_4": {
    "start": "Pancerz jest prawie gotowy. Na Wedze potrzebuję dostępu do reaktora. Zanim zamknę obudowę, chcę sprawdzić jeszcze jedną rzecz.",
    "ask": "Co cię martwi?",
    "reply": "Jak z niego wyjdziesz, gdy zabraknie prądu. Konstruktor przewidział do tego elektryczny zamek. Genialne, prawda?",
    "end": "Odłączyłam zasilanie. Pociągnij za czerwony uchwyt.",
    "follow": "Puściło. To już mój?",
    "answer": "Twój. A jeśli ktoś ci powie, że ten uchwyt szpeci płytę, odeślij go do mnie.",
    "mail": "Do każdej następnej sztuki dodaję twój uchwyt. W dokumentacji nazwałam go wyjściem awaryjnym."
  },
  "saga_trader5_1": {
    "start": "Neptun urwał połączenie w połowie słowa. Kopia sygnału powinna siedzieć w buforze Izolacji. Potrzebuję reszty.",
    "ask": "Pół słowa cię tak ruszyło?",
    "reply": "Pół biedy, gdyby padło raz. Mam czterysta identycznych początków. Co do milisekundy.",
    "end": "Dobra. Mam końcówkę. Zgaś u siebie głośnik.",
    "follow": "Co mówią?",
    "answer": "„Dom”. I teraz, kurwa, chciałbym wiedzieć, czemu brzmię tak na nagraniu sprzed moich narodzin.",
    "mail": "Zablokowałem automatyczne odtwarzanie. Wreszcie mogę zasnąć."
  },
  "saga_trader5_2": {
    "start": "Na Ziemi używali tego klucza przez jeden dzień. W skarbcu na Tytanie zachował się terminal z tamtej zmiany.",
    "ask": "Jeden dzień? Skąd taka pewność?",
    "reply": "Bo na drugi dzień zmienili kalendarz w systemie. Data urodzenia połowy kolonii to teraz wtorek.",
    "end": "Odczytałem nagłówek. Genewa. Numer przesyłki kończy się trójką.",
    "follow": "A zawartość?",
    "answer": "Brak. Ktoś starannie zostawił nam samą datę. Wiesz, jak trudno usunąć wszystko oprócz daty?",
    "mail": "Zrobiłem kopię. Tym razem na papierze i bez wtorków."
  },
  "saga_trader5_3": {
    "start": "Znalazłem kopię sygnału z Neptuna w sterowniku chłodzenia na Tytanie. Kto normalny słucha radia przez chłodnicę?",
    "ask": "Ty, najwyraźniej.",
    "reply": "Dobra, punkt dla ciebie. Ale to ja mam teraz w logach godzinę każdego uruchomienia pomp.",
    "end": "Nadajnik cichnie, kiedy staje wentylator.",
    "follow": "Czyli zagłusza go silnik?",
    "answer": "Odwrotnie. Silnik robi za głośnik. Od dwóch tygodni siedzę pół metra od identycznego modelu.",
    "mail": "Przeniosłem biurko. Teraz śpię przy drzwiach."
  },
  "saga_trader5_4": {
    "start": "Na polu lodowym Wegi jest zapis ostatnich minut przekaźnika. Jak zobaczysz podgląd, zostaw dźwięk wyłączony. Proszę.",
    "ask": "Od kiedy mówisz „proszę”?",
    "reply": "Od kiedy słuchałem poprzedniego pliku przez słuchawki i przez dwie godziny nie poznałem własnego głosu.",
    "end": "Widać ludzi na płycie. Wszyscy patrzą na operatora. Ktoś podchodzi i zasłania obiektyw.",
    "follow": "Włączysz dźwięk?",
    "answer": "Już włączyłem. Ktoś mówi „teraz ty”. Potem słychać przesuwane krzesło. To wszystko.",
    "mail": "Zamknąłem nagranie w sejfie. Hasło pamiętam, niestety."
  },
  "saga_trader6_1": {
    "start": "Zachodni patrol wrócił w piątkę. Dowództwo twierdzi, że wysłałem pięciu. Odczytaj rejestr odpraw na lądowisku.",
    "ask": "Ilu wysłałeś?",
    "reply": "Sześciu. Ostatni trzymał drzwi, kiedy wychodziłem z sali.",
    "end": "Sześć podpisów. Ślad prowadzi do szpitala. Teraz mogę otworzyć poszukiwania.",
    "follow": "Dopiero teraz?",
    "answer": "Ludzie wyszli godzinę temu. Teraz dostaną za to żołd.",
    "mail": "Rodzina szóstego dostała kopię rozkazu. Podpisałem osobiście."
  },
  "saga_trader6_2": {
    "start": "Posterunek zamilkł. W szpitalu jest drugie zasilanie linii. Przywróć je. Do tego czasu nikt nie wchodzi głównym wejściem.",
    "ask": "A jeśli w środku są ranni?",
    "reply": "Dlatego przy bocznym czeka sanitariusz. Nie każę mu iść po omacku.",
    "end": "Słyszę posterunek. Dwóch rannych. Obsada na miejscu.",
    "follow": "Kto wyłączył linię?",
    "answer": "Ja. Zamknąłem sektor. Na mojej mapie szpital miał osobne zasilanie.",
    "mail": "Mapę wycofano. Mojego nazwiska z raportu nie usuwaj."
  },
  "saga_trader6_3": {
    "start": "Na południu wystrzelają zapas przed świtem. Skrzynie są w sektorze mieszkalnym. Otwórz skład.",
    "ask": "Mieszkają tam ludzie?",
    "reply": "Jeszcze tak. Jeśli zobaczysz białą taśmę na drzwiach, zostaw je w spokoju. Za nimi czekają na transport.",
    "end": "Transport przeszedł. Kordon wytrzyma tydzień.",
    "follow": "A potem?",
    "answer": "Potem będę miał pusty sektor. Mogę oddać wrogowi puste budynki.",
    "mail": "Ostatni autobus przekroczył granicę sektora o świcie."
  },
  "saga_trader6_4": {
    "start": "Dostałem rozkaz utrzymania kopuły za wszelką cenę. Jego kopia trafiła do archiwum technicznego w kopalni. Sprawdź sekwencję.",
    "ask": "Zamierzasz odmówić?",
    "reply": "Najpierw ustalę, kto wydał rozkaz. Potem zdecyduję, czy ma jeszcze prawo wydawać następne.",
    "end": "Brak nadawcy. Zdejmuję posterunki z zewnętrznego pierścienia.",
    "follow": "Co powiesz dowództwu?",
    "answer": "Gdzie mnie znaleźć.",
    "mail": "Odwrót zakończony. Kopię rozkazu dostał każdy dowódca zmiany."
  },
  "saga_trader7_1": {
    "start": "Przy kruszarce leżą odłamki z dna szybu. Proszę uruchomić sondę, zanim zabierze je następna zmiana.",
    "ask": "Co może zostać w kamieniu po przejściu przez kruszarkę?",
    "reply": "Na przykład odcisk czegoś, czego w tej warstwie być nie powinno. Lubię takie niespodzianki. Zwykle.",
    "end": "Ta sieć drobnych kanałów występuje też w ksenonicie.",
    "follow": "Ślad Szeptu?",
    "answer": "Możliwe. Proszę mi przypomnieć, żebym jutro spróbował obalić ten pomysł. Dziś za bardzo mi się podoba.",
    "mail": "Pierwsza próba obalenia hipotezy nieudana. Zamówiłem drugą serię."
  },
  "saga_trader7_2": {
    "start": "Podobno szyb helowy zalano po wstrząsie. Zapis z jaskini powinien nam powiedzieć, o której dokładnie godzinie.",
    "ask": "Po co taka dokładność?",
    "reply": "Przez ostatnie dwadzieścia lat mierzyłem te wstrząsy. Tego jednego jakoś nie pamiętam.",
    "end": "No proszę. Zawór otwarto osiem minut przed pierwszym drgnięciem.",
    "follow": "Kto wiedział wcześniej?",
    "answer": "Ktoś z dostępem do pulpitu. Albo ktoś, kto sam wywołał drgania. Tę drugą możliwość wolałbym wykluczyć.",
    "mail": "Osiem minut potwierdzone na dwóch niezależnych zegarach."
  },
  "saga_trader7_3": {
    "start": "Komorę na Jowiszu zmontowano w Helix. W hali montażowej powinna zostać kopia ustawień fabrycznych. Proszę mi ją udostępnić.",
    "ask": "Nie da się sprawdzić na miejscu?",
    "reply": "Da się. Tyle że ostatnia osoba, która otworzyła tam właz, wróciła z pękniętym wizjerem. Wolę zacząć od papierów.",
    "end": "Fabryka dopuszczała połowę obecnego ciśnienia.",
    "follow": "Pomyłka w jednostkach?",
    "answer": "Też na to liczyłem. Ktoś ręcznie potwierdził ostrzeżenie. Jedenaście razy.",
    "mail": "Wysłaliśmy na Jowisza oryginalną tabelę nastaw. Czekam na odpowiedź."
  },
  "saga_trader7_4": {
    "start": "Pompy na Wedze pracują nawet przy zamkniętym obiegu. Trzeba odciąć sterowanie, zanim rozsadzi nam ostatni czujnik.",
    "ask": "Czego szukamy pod lodem?",
    "reply": "Przez lata odpowiadałem na to pytanie „skał”. Dziś wystarczy mi jedna minuta zupełnej ciszy.",
    "end": "Pompy stoją. Proszę położyć palec na obudowie głośnika.",
    "follow": "Czuję trzy uderzenia.",
    "answer": "Ja też. Zostawmy zapis w spokoju. Chcę, żeby ktoś jeszcze policzył je samodzielnie.",
    "mail": "Trzeci obserwator oddał mi kartkę z trzema kreskami."
  },
  "saga_trader8_1": {
    "start": "Dwóch gości zostawiło w Archiwum po zegarku. W spisie napisali „złom”. Znam ich. Za złomem by się tyle razy nie oglądali.",
    "ask": "Co mają w środku?",
    "reply": "Połóż jeden obok drugiego, to ci powiem. Osobno są warte tyle, co łańcuszek.",
    "end": "Słyszysz? Jeden wybija godziny, drugi dogrywa melodię.",
    "follow": "Ile za parę?",
    "answer": "Już sprzedane. Właścicielom. Za dwie kolejki, z czego jedną stawiam ja.",
    "mail": "Zegarki znowu chodzą razem. Ja po tych kolejkach ledwo."
  },
  "saga_trader8_2": {
    "start": "Znalazłem mapę sztabu. Ktoś wyskrobał trasę do skarbca. Mam za to portret faceta, który siedział naprzeciwko mapy.",
    "ask": "Chcesz go zapytać o drogę?",
    "reply": "Chcę powiększyć odbicie w jego okularach. Nie patrz tak. Sam wpadłem.",
    "end": "W lewym szkle są schody. W prawym numer sali. Pasują do mapy z dziennika dostaw.",
    "follow": "A co na tabliczce?",
    "answer": "Cena za wstęp. Nawet przed końcem świata ktoś tu nieźle kroił turystów.",
    "mail": "Schody stoją. Kasa biletowa, na szczęście, pusta."
  },
  "saga_trader8_3": {
    "start": "Górnicy zrobili sejf, który otwiera się tylko wtedy, gdy trzymasz uchwyt obiema rękami. Zgadnij, czego wtedy brakuje.",
    "ask": "Trzeciej ręki?",
    "reply": "Mnie zabrakło kogoś, komu ufam na tyle, żeby przy nim otworzyć sejf. Ale cewka też da radę.",
    "end": "Chwyt działa. Sprawdź, co w środku.",
    "follow": "Pusto. Okradli nas?",
    "answer": "Przecież sam go wczoraj opróżniłem. Chciałem zobaczyć, czy mi powiesz prawdę. Teraz wiem, komu dać drugi klucz.",
    "mail": "Klucz jest pod ladą. Oddam ci go, jak przestaniesz na mnie tak patrzeć."
  },
  "saga_trader8_4": {
    "start": "Ostatnie drzwi. Mam już trasę i sprawny chwyt. Brakuje mi kogoś, kto przeżyje spotkanie z Matką i odetnie przewody przy skarbcu.",
    "ask": "I co tym razem chcesz sprzedać?",
    "reply": "Jeśli w środku jest to, czego szukam, to będę musiał zamknąć interes na parę dni.",
    "end": "Cały regał pudełek. Na każdym imię i adres na Ziemi. Na jednym moje nazwisko.",
    "follow": "Otworzysz je?",
    "answer": "Tak. Ale najpierw się rozłącz. Pierwszy raz od dawna nie chcę mieć klienta przy ladzie.",
    "mail": "Sklep jutro zamknięty. Dzięki, że nie pytasz."
  }
};
