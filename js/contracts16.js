// Kolejność z danych kampanii. Druga gałąź wymaga przyjęcia pierwszej.
const parallelJobs={mt_trader2_terminal:"q1_titan_firepower",mt_trader4_terminal:"q1_titan_core"};
function storyOpen(q,s){
 const jobs=QUESTS.filter(x=>x.isMain&&x.traderId===q.traderId);
 const stage=jobs.findIndex(x=>x.id===q.id);
 if(stage<0||jobs.filter(x=>s.quests[x.id]==="active").length>=2)return false;
 return jobs.slice(0,stage).every(x=>s.quests[x.id]==="completed"||
   (parallelJobs[q.id]===x.id&&s.quests[x.id]==="active"));
}
function takeSide(q){
 if(q.isMain||getQuestAvailability(q,save)!=="available")return;
 save.quests[q.id]="active";
 say("Przyjęto zlecenie „"+q.title+"”.","hit");persist();
}
// Każda linia rozwija wątek z poprzedniej fazy danego handlarza.
const sideVoices={
  "q0_t1_1": "Przytrzymaj mi koniec bandaża. O, właśnie tyle zostało na cały dyżur.",
  "q0_t1_2": "Rury po dezynfekcji przeciekają. Borys naprawi je, jeśli dam mu z czego.",
  "q0_t1_3": "Sterylizator grzeje tylko wtedy, kiedy kopnę w przewód. Kończy mi się cierpliwość.",
  "q0_t1_4": "Wczoraj uciskałam ranę przez pół drogi do śluzy. Wolałabym mieć wolną rękę.",
  "q0_t1_final": "Stół już stoi. Daj mi jeszcze opatrunki i coś do jedzenia dla ludzi na nocnej zmianie.",
  "q1_t1_1": "Na gorączkę mam już lek. Teraz muszę utrzymać pacjenta przy życiu, aż zadziała.",
  "q1_t1_2": "Chłodziarka ma własny alarm. Od godziny słucham, jak psuje mi się zawartość.",
  "q1_t1_3": "Czujnik toksyn pokazuje zero nawet nad otwartym zbiornikiem. Wymieniam płytkę.",
  "q1_t1_4": "Przed kolejną serią zastrzyków muszę odkazić salę. Ostatni chętny wniósł mi tu pół kopalni.",
  "q1_t1_final": "Otwieram drugą salę. Próbki zostaw w śluzie i, na litość boską, niczego tam nie dotykaj.",
  "q2_t1_1": "Wolałabym, żeby przespał noc. Zaczyna krzyczeć, kiedy tylko słyszy wózek.",
  "q2_t1_2": "W sektorze H zostały jeszcze dwa mieszkania. Do rana muszę wpuścić tam ludzi.",
  "q2_t1_3": "Odczyn wraca po sześciu godzinach. Tym razem przygotuję coś na ból zawczasu.",
  "q2_t1_4": "Val pożyczył mi skaner. Zapomniał wspomnieć, że wyjął rdzeń.",
  "q2_t1_final": "Dziś pierwszy pacjent poruszył palcami protezy. Najpierw pokazał mi środkowy. Doskonała precyzja.",
  "q0_t2_1": "Na warcie ćwiczą na sucho. Pięknie im idzie, dopóki nic nie odpowie.",
  "q0_t2_2": "Ta osłona parzy przez rękawicę. Wygnę nową z byle blachy.",
  "q0_t2_3": "Przynieś topór z całym ostrzem. Chcę sprawdzić, co przetrwało pożar.",
  "q0_t2_4": "Potrzebuję drutu do sprężyn. I odsuń tę szklankę od imadła.",
  "q0_t2_final": "Otwieram okienko wydawania broni. Na początek wystarczą dziewiątki.",
  "q1_t2_1": "Dwunastki odkładaj osobno. Ktoś wczoraj nasypał mi śrutu do kawy.",
  "q1_t2_2": "Klin w drzwiach zbrojowni puścił. Teraz albo topór, albo wchodzimy przez okno.",
  "q1_t2_3": "W końcu zgodzili się na jeden kaliber. Zgadnij, którego akurat nie mam.",
  "q1_t2_4": "Podajnik znowu pożarł płytkę. Zrobię mu metalową obudowę.",
  "q1_t2_final": "Pokażę im, jak wygląda kompletna skrzynia szturmowa. Potem mogą ją sobie sami nosić.",
  "q2_t2_1": "Chcę sprawdzić nowy układ na zwykłym karabinie. Jak padnie, przynajmniej wiem dlaczego.",
  "q2_t2_2": "Potrzebuję dwóch kalibrów na próbę. I kogoś, komu nie przeszkadza huk.",
  "q2_t2_3": "Robię próbę udarową. Tak, toporem. Masz lepszy pomysł?",
  "q2_t2_4": "Sterownik przebicia liczy do trzech i się wiesza. Val chce za naprawę więcej niż za nowy.",
  "q2_t2_final": "Zanim wydam Dragoona, strzelnica ma przejść próbę obciążenia. Zaczniemy od strzelb.",
  "q0_t3_1": "Coś obrasta miedziane przewody. Weź próbkę do słoika, tylko nie tego po konfiturach.",
  "q0_t3_2": "Wytapiam stare styki. Chcę wiedzieć, czy ten osad przeżyje piec.",
  "q0_t3_3": "Do płytki dostałbym się śrubokrętem, gdyby ktoś nie zaspawał klapy.",
  "q0_t3_4": "Na ogniwie znowu wykwitł ten sam osad. Sprawdzę, czy ciągnie go do ciepła.",
  "q0_t3_final": "Pierwszy rozruch! Jak przygasną światła, to znaczy, że wreszcie coś podłączyłem.",
  "q1_t3_1": "Wentylatory ruszają razem i wybijają korki. Dam im osobne zasilanie.",
  "q1_t3_2": "Pompa potrzebuje własnego rdzenia. Mój czajnik też, ale poczeka.",
  "q1_t3_3": "Znalazłem kopię programu. Wiesz, czego mi brakuje? Czegoś, na co ją zgram.",
  "q1_t3_4": "W magazynie narzędzi zaciął się czytnik. Najpierw spróbuję chipem.",
  "q1_t3_final": "Zepnę wszystko w jedną sieć. Potem zrobimy herbatę i posłuchamy, czy gdzieś syczy.",
  "q2_t3_1": "Zwykły przewód stopił się jak masło. Trzeba będzie zaszaleć z platyną.",
  "q2_t3_2": "Lekarka dała mi próbki. Teraz potrzebuję porównania i miejsca na wyniki.",
  "q2_t3_3": "Filtr ma pamiętać, co zatrzymał. Ja już tego wszystkiego nie spamiętam.",
  "q2_t3_4": "Do ostatniego uzwojenia zabrakło mi dosłownie takiego kawałka. Zawsze tak jest.",
  "q2_t3_final": "Dziś włączam pole. Jeśli sweter stanie mi dęba, wyciągasz wtyczkę.",
  "q0_t4_1": "Mam sześć kompletów i pięć sprawnych zapięć. Zrobimy szóste.",
  "q0_t4_2": "Zostaw blachę przy prasie. Sama wybiorę kawałki, które wytrzymają drugie tłoczenie.",
  "q0_t4_3": "W hełmach sprawdzam też paski. Zgubiony hełm ma dokładnie zero ochrony.",
  "q0_t4_4": "Chcę rozpruć uszkodzony pancerz i zważyć warstwy. Ktoś tu oszczędza na wkładach.",
  "q0_t4_final": "Pierwsza zmiana dostanie pełne komplety. Pilnuj, żeby hełmy dotarły razem z płytami.",
  "q1_t4_1": "Zwiadowcy wracają z obtartymi barkami. Przesunę szwy w kamizelkach.",
  "q1_t4_2": "Straż poprosiła o taki sam krój. Dobrze, że zapisałam wymiary.",
  "q1_t4_3": "Po ostatniej dostawie zostały same lewe płyty. Dorobię prawe.",
  "q1_t4_4": "Próbny egzemplarz wrócił w całości. Teraz ubieramy resztę patrolu.",
  "q1_t4_final": "Ułożę dwie warstwy. Pomożesz mi potem sprawdzić, czy da się w tym wejść po schodach?",
  "q2_t4_1": "Pod egzoszkieletem też trzeba coś nosić. Najlepiej coś, co oddycha.",
  "q2_t4_2": "Przetopię rudę ze starą płytą. Zobaczymy, ile uda się urwać z wagi.",
  "q2_t4_3": "Potrzebuję dwóch krojów do porównania. Przymierzysz oba.",
  "q2_t4_4": "Do osłony reaktora dochodzi chłodzenie. Ostatnio aż stopiły się klamry.",
  "q2_t4_final": "Wpisuję ostatnią dostawę do rejestru. Potem zamykam magazyn i puszczam sobie Bacha.",
  "q2_t5_archive": "Terminal archiwum trzyma się na jednej śrubie. Zacznijmy od obudowy.",
  "q0_t5_1": "Terminal ma czytnik biologiczny. Wiem, obrzydliwe. Też bym wolał hasło.",
  "q0_t5_2": "Po kablu nikt mi się nie włamie z drugiego końca stacji. Chyba.",
  "q0_t5_3": "Płytka odrzuca wzorzec. Daj mi inną próbkę, zanim wywalę to przez śluzę.",
  "q0_t5_4": "Czarne skrzynki chcą potwierdzenia tożsamości za każdym razem. Każdym, kurwa, razem.",
  "q0_t5_final": "Stawiam serwer. Jak ktoś pyta, to bardzo drogi grzejnik.",
  "q1_t5_1": "Ten szyfr rozpoznaje strukturę kryształu. Ktoś miał stanowczo za duży budżet.",
  "q1_t5_2": "Dekoder pobiera więcej prądu niż całe piętro. Zorganizuj mu rdzeń.",
  "q1_t5_3": "Węzeł działa, dopóki nie zaloguje się druga osoba. Dorzuć zasilanie.",
  "q1_t5_4": "Sygnał jest czysty. Potrzebuję fizycznego odczepu, zanim ktoś zmieni kanał.",
  "q1_t5_final": "Mam własne łącze. Teraz trzeba sprawić, żeby nie świeciło na każdej cholernej konsoli.",
  "q2_t5_1": "Przewody w rdzeniu muszą wytrzymać skoki napięcia. Platyna powinna dać radę.",
  "q2_t5_2": "Zrób mi obudowę, która wygląda jak sterta śmieci. Dosłownie.",
  "q2_t5_3": "Drugi skaner ukryję tak samo. Pierwszego nawet ja wczoraj nie znalazłem.",
  "q2_t5_4": "Ten rejestrator przeżył pożar. Przy podłączeniu nie będę oszczędzał na przewodach.",
  "q2_t5_final": "Mam listę odbiorców. Ziemski relikt posłuży za klucz, rdzeń zajmie się resztą.",
  "q0_t6_1": "Patrol ma wrócić nawet po utracie łączności. Każdy dostanie nóż i amunicję.",
  "q0_t6_2": "Sektor zamknięty od wewnątrz. Zespół wejściowy potrzebuje łomów.",
  "q0_t6_3": "Obrona śluzy przechodzi na strzelby. Uzupełnij śrut.",
  "q0_t6_4": "Wyrwy w trasie załatamy płytami. Potrzebuję metalu.",
  "q0_t6_final": "Stawiam stały posterunek. Ludzie przejmą broń za pokwitowaniem.",
  "q1_t6_1": "Najpierw zabezpiecz rannych. Zwierzyna może poczekać.",
  "q1_t6_2": "Na jedną zmianę zostało pół skrzynki. Przynieś amunicję.",
  "q1_t6_3": "Obsługa ciężkiej broni potrzebuje broni zapasowej. Wydam im pistolety.",
  "q1_t6_4": "Kamizelki dostaną najpierw ci, którzy otwierają drzwi.",
  "q1_t6_final": "Garnizon przyjmuje też próbki z kwarantanny. Zapakuj je osobno od broni.",
  "q2_t6_1": "W korytarzach użyjemy śrutu. Dowieź zapas.",
  "q2_t6_2": "Pierwsza para rozbije blokadę. Druga ją osłoni. Sprawdź listę.",
  "q2_t6_3": "Sektor C ma być czysty przed powrotem mieszkańców. Masz czas do zmiany warty.",
  "q2_t6_4": "Strzelby na przednią linię. Zostaw przy śluzie.",
  "q2_t6_final": "Po akcji chcę odzyskać broń i materiał do badań. Będziemy wiedzieć, co tam zginęło.",
  "q0_t7_1": "Pył przeszedł przez rękawice. Zanim wrócimy na dół, sprawdzę maski.",
  "q0_t7_2": "Proszę o odłamki metalu z wyrobiska. Porównam je z rdzą na podporach.",
  "q0_t7_3": "Zbiornik wymaga uziemienia. Przewody zostaw przy włazie.",
  "q0_t7_4": "Wiertło utknęło. Będę potrzebował klucza i materiału na podkładki.",
  "q0_t7_final": "Stacja gotowa do prób. Hel i rudę proszę dostarczyć oddzielnie.",
  "q1_t7_1": "Piec do oczyszczania rudy pożera rdzenie. Pierwszy pomiar trwał osiem minut.",
  "q1_t7_2": "Reaktor helowy wymaga niezależnego rozruchu. Znów potrzebuję rdzenia.",
  "q1_t7_3": "Kryształ reaguje na pole wokół rdzenia. Chcę to powtórzyć.",
  "q1_t7_4": "Z głębi dostaję więcej pomiarów, niż mogę zapisać. Zasilanie też siada.",
  "q1_t7_final": "Rafineria ruszy, gdy dostaniemy hel i kryształ. Zapraszam na pierwszy odlew.",
  "q2_t7_1": "Diament z tej głębokości ma w środku pęcherzyk gazu. Szukam drugiego.",
  "q2_t7_2": "Licznik izotopów wymaga ekranowania. Proszę o metal i elektronikę.",
  "q2_t7_3": "Do drugiej sondy potrzebuję takiego samego zestawu. Porównamy odczyty.",
  "q2_t7_4": "Plazma zniszczyła okienko pomiarowe. Spróbuję diamentu.",
  "q2_t7_final": "Oba kryształy mają tę samą skazę. To może być mapa całego złoża.",
  "q2_t8_boss": "Matka zostawiła po sobie coś cenniejszego niż trofeum. Wyciągnij mi rdzeń.",
  "q0_t8_1": "Pliki otworzą się na próbkę biologiczną. Sprzedawca nie wspomniał o zapachu.",
  "q0_t8_2": "Zamek elektroniczny, drzwi przedwojenne. Weź jedno i drugie.",
  "q0_t8_3": "Ogniwo reaguje na tkankę. Mój kupiec uwielbia takie paskudztwa.",
  "q0_t8_4": "Złom sprzedam na wagę. Historię o jego pochodzeniu policzę osobno.",
  "q0_t8_final": "Pierwsza noc targowa. Daj mi światło i miejsce na rachunki.",
  "q1_t8_1": "Kolekcjoner chce oprawę z platyny. Oczywiście płaci po odbiorze.",
  "q1_t8_2": "Drut poszedł też na styki. Zgadnij, kto właśnie zamówił drugi egzemplarz.",
  "q1_t8_3": "Na giełdzie platyna znowu skoczyła. Zdążymy przed zamknięciem?",
  "q1_t8_4": "Potrzebuję sprawnego czytnika i zasilania. Klient chce pokaz na żywo.",
  "q1_t8_final": "Za ziemski relikt dostanę statek. Jeśli dołożymy złoto, może nawet z silnikiem.",
  "q2_t8_1": "Gość od Dragoona bierze strzelbę w rozliczeniu. Dziwny facet, ale wypłacalny.",
  "q2_t8_2": "Skarbiec otwiera się na kulę. Diamenty to dopiero towar w środku.",
  "q2_t8_3": "Klient dopłaci za drugą kulę. Podobno mają stać po obu stronach kominka.",
  "q2_t8_4": "Ostatnia kula idzie na aukcję. Tym razem licytuję osobiście.",
  "q2_t8_final": "Złoto, diament i kawałek Ziemi. Po tej transakcji będę musiał zacząć wystawiać faktury."
};
function sideLine(q){return sideVoices[q.id]||"Potrzebuję dostawy. Szczegóły masz na liście."}
const closingOffers={
 q0_supplies:["Mam jeszcze dyżur. Chcesz zostać i nauczyć się szyć, czy doliczyć ci za transport?","Pokaż mi, jak trzymać igłę.","Ręka niżej. Szyjemy na skórce od pomarańczy. Pacjent się zgodził.","Dolicz transport.","Wpiszę kurs nocny. Oboje wiemy, ile trwał."],
 mt_trader2_terminal:["Mogę ci zapłacić za drugi kurs albo pokazać, jak poznałem przerobione numery.","Pokaż mi te numery.","Pod światło. Widzisz? Pod siódemką ktoś zostawił brzuch trójki.","Wolę dopłatę.","Uczciwie. Sam też bym wziął kasę."],
 mt_trader4_terminal:["Moja nowa kurierka zna skrót przez Hab-4. Idziesz z nami czy rozliczamy dziś kilometrówkę?","Przejdę z wami trasę.","Dobrze. Weź jabłko na drogę. I patrz, gdzie stawia nogi. Ja za pierwszym razem wpadłam po pas.","Rozliczmy kilometrówkę.","Uwzględniłam objazd. Na tej mapie od dawna brakuje jednego mostu."],
 mt_trader5_terminal:["Za logi mam premię. Możesz ją wziąć albo posiedzieć ze mną przy zapisie z kamer.","Przewiń do drugiej czternaście.","Widzisz odbicie w szybie? Kamera patrzy w ścianę, a my i tak mamy peron.","Biorę premię.","Jasne. W tytule przelewu masz „konserwacja kasownika”."]
};
function settleLines(q,lines){
 const a=closingOffers[q.id];if(!a)return lines;
 const t=text=>({speaker:q.traderId,text});
 return [...lines,t(a[0]),{choice:[{label:a[1]+"  ·  +75 XP",text:a[1],result:"lesson",lines:[t(a[2])]},
 {label:a[3]+"  ·  +250 kr",text:a[3],result:"pay",lines:[t(a[4])]}]}];
}
function questPayout(q,result){
 const r={...q.reward};
 if(closingOffers[q.id]){
  if(result==="pay")r.credits+=250;
  if(result==="lesson")r.xp+=75;
 }
 return r;
}

