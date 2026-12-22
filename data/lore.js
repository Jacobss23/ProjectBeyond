// === SEKCJA: LORE - WIRUS "SZEPT" ===
// Dane fabularne (bez logiki). Zmiana nazw i opisów tutaj nie wpływa na mechanikę.
// Przynależność wroga do odmiany ustawiona jest w polu `strain` w data/enemies.js.
const LORE = {
  virus: {
    name: "Szept",
    desc: "Wirus, który od sześćdziesięciu lat przeskakuje między układami słonecznymi i galaktykami. Nie zabija od razu: zmienia gatunki, każdy po swojemu. Nie ma jednego lekarstwa, a im dłużej trwa zakażenie, tym mniej zostaje z człowieka.",
  },
  strains: {
    umysl: {
      name: "Szept-Umysł",
      desc: "Zarażeni, którzy zachowali część inteligencji, a nawet ją wzmocnili. Działają w grupach, zastawiają pułapki i potrafią przekazywać sobie rozkazy.",
    },
    furia: {
      name: "Szept-Furia",
      desc: "Mutacja, która zwiększa agresję i szybkość. Zarażeni tracą kontrolę nad ciałem, ale nie nad atakiem. Są szybcy, wściekli i trudni do zatrzymania.",
    },
    pustka: {
      name: "Szept-Pustka",
      desc: "Stadium końcowe. Człowieczeństwo zniknęło, pozostał głód i instynkt. Chodzą powoli, ale jest ich wielu, a ich ciała nie czują bólu.",
    },
  },
  factions: {
    human: "Ludzie, którzy jeszcze nie są zakażeni: szabrownicy, syndykaty i strażnicy. Część z nich zarabia na tym, że pilnuje ruin i kopalń.",
  },
  // Bandyci. Ich przywódcy to ostatni żyjący ludzie z organizacji, która stworzyła Szept. Prawdę znają tylko dokumenty z zadań Tier 3 i 4.
  gangs: {
    choir: {
      name: "Chór Szumu",
      desc: "Kontra Szeptu. Na szept odpowiadają szumem: pieśnią i hałasem zagłuszają to, co szepcze z ciemności. Dziś to przede wszystkim bandyci z ruin i magazynów, którzy napadają na transporty i kradną amunicję.",
      leaders: "Przywódcy to ostatni żyjący ludzie z organizacji, która stworzyła Szept. Nikt tego nie wie, a dokumenty z zadań Tier 3 i 4 o tym mówią.",
      hierarchy: "Wyznawca Chóru (najniżej, większość w terenie), Śpiewak Szumu, Kantor Chóru, Dyrygent Szumu (najwyżej, przy przywódcach).",
    },
  },
  // Opisy wrogów do wiki (tylko fabuła, bez mechaniki). Klucze = id z data/enemies.js
  enemies: {
    zombie_walker: "Najczęstsza forma Szeptu-Pustki. Dawny mieszkaniec kolonii, który przestał być człowiekiem i błądzi bez celu, ciągnąc za zapachem żywych. Nie czuje bólu, więc nie cofa się nawet po mocnym trafieniu.",
    zombie_crawler: "Ten sam wirus, ale ciało przestało się prostować. Pełzacz porusza się przy ziemi i chwyta za nogi, zanim ofiara zauważy go w ciemności. Najczęściej siedzi w wąskich korytarzach i pod stołami.",
    zombie_spitter: "Zarażeni, których żołądki zaczęły produkować żrący kwas. Pluj wypluwa go na odległość, a ślady kwasu zostają na ścianach przez wiele godzin. Trzyma się z tyłu grupy i czeka, aż ktoś się odsłoni.",
    zombie_brute: "Największy z Pustych, dawny robotnik lub żołnierz, którego ciało rozrosło się ponad miarę. Kolos prawie nie reaguje na ból, ale jednym ciosem potrafi zmiażdżyć metalowe drzwi.",
    raider: "Człowiek, który wybrał szabru zamiast strażnicy. Żyje z ruin, rozbiórki i handlu zakażonymi częściami, a jego broń to to, co udało mu się wymienić na amunicję. Nie jest zarażony, ale w ruinach zakażenie to tylko kwestia czasu.",
    infected_runner: "Mutacja Szeptu-Furii, która zwiększa szybkość i agresję kosztem kontroli nad ciałem. Biegacz potrafi przebiec całą salę, zanim ktokolwiek zareaguje. Kopuła Nowego Ereb jest pełna takich po zamknięciu szpitala.",
    infected_stalker: "Szept-Umysł, który zachował część inteligencji i nauczył się polować w ciszy. Tropiciel czeka w cieniu, aż ofiara odwróci wzrok, po czym wyprowadza błyskawiczne cięcie. Potrafi przekazać sygnał innym.",
    infected_spitter_heavy: "Furia w odmianie, w której wątroba wytwarza biokwas zamiast żółci. Nosiciel wypluwa go strumieniem, który przepala pancerz i skórę. Zwykle widać go z daleka po zapachu.",
    infected_brute_miner: "Dawny górnik z szybów Prometeusza, zarażony tak dawno, że jego ciało zrosło się z maszynami. Wciąż próbuje kopać świdrem przemysłowym nawet w walce. Jest wolny, ale jeden cios potrafi rozłupać beton.",
    titan_raider: "Człowiek z syndykatu, który kontroluje wejścia do kopuł. Nie jest zarażony, ale działa na zlecenie tych, którzy na zarazie zarabiają. Dobrze uzbrojony, z przewagą ognia ze strzelby.",
    archive_mother: "Jedna z form Szeptu-Umysłu, która przetrwała w podziemnym archiwum kolonii. Jej odnóża wbite są w pancerz z dawnych ekspedycji, a w jej ciele zachowały się zapisy wszystkich zarażonych. Przy 60% zdrowia wpada w szał.",
    signal_warden: "Strażnik nadajnika, który przez lata emitował sygnał utrzymujący Szept przy życiu. Jego ciało stało się częścią konstrukcji, a walka wymaga odszyfrowania sygnału, zanim zakłóci działanie gracza.",
    szeptoszczur: "Gryzonie z Tau Ceti E, zarażone Szeptem przez odpadki z fabryk Helix. Są małe, ale stadne i potrafią rozszarpać nogawkę w kilka sekund.",
    ecruwol: "Zwierzę przypominające wilka, zarażone Szeptem-Furią. Wyje, żeby przywołać resztę stada, i rzuca się na ofiarę w dzikim szale.",
    kornik_szumowy: "Owad zarażony Szeptem z mokradeł Tau Ceti E. Osiada na skórze i wkłuwa jad, który podrażnia tkankę, zanim człowiek zauważy ukąszenie.",
    drapowiec: "Pustka w postaci ciężkiego stwora o łbie wzmocnionym kością. Potrafi wyrzucić hak, który przyciąga ofiarę, a potem ładuje wokół siebie koło wyziewu. Nie ma w nim nic, co mogłoby go powstrzymać, tylko odległość.",
    zjawa_chor: "Nie jest prawdziwa. To halucynacja Szeptu, która pojawia się przy długiej wymianie ognia. Znika po kilku wymianach i nic po niej nie zostaje.",
    vega_guard: "Ochrona stacji Wega-7 zatrudniona przez korporację, która nadal prowadzi badania nad Vega-4X. Strażnicy nie wiedzą, czego pilnują, tylko że nie wolno nikogo wypuścić. Przy wejściu do laboratorium strzelają bez ostrzeżenia.",
    vega_soldier: "Żołnierze orbitalnej placówki, którzy nie wrócili na Ziemię po upadku Wegi IV. Nosią białe pancerze wojskowe i dark visory, jakby cała stacja miała ich chronić przed resztą świata. Dla nich laboratorium jest jedyną rzeczą, za którą warto umrzeć.",
    vega_mini_boss: "Eksperyment K-7 to zakażony okaz z najdłuższej serii badań nad paleowirusem. Przez lata był karmiony, mierzony i modyfikowany, aż jego ciało stało się częścią aparatury podtrzymującej. Kiedy komora pęka, uwalnia nagromadzoną furię i tarczę, którą wytworzyły badania.",
    choir_glos: "Przywódca Chóru Szumu w terenie. Dowodzi grupami i wyśpiewuje rozkazy. Podobno zna prawdę o pierwszej fali Szeptu, dlatego nie kończy walki, dopóki nie wyśpiewa ostatniej nuty.",
    choir_wyznawca: "Najniższy stopień Chóru Szumu. Większość bandy to właśnie wyznawcy. Szepczą modlitwy przed atakiem i rzucają się z nożem, bo wierzą, że cisza wroga jest grzechem.",
    choir_spiewak: "Członek Chóru, który przejął rolę głosu w grupie: wyśpiewuje rozkazy i prowadzi strzelców. Ma karabin i zna miejsca, z których można strzelać bez odpowiedzi.",
    choir_kantor: "Dowódca pododdziału Chóru, odpowiedzialny za dyscyplinę w szeregach. Wydaje komendy i ciągnie wyznawców do walki serią z karabinu.",
    choir_dyrygent: "Najwyższy stopień w terenie i bezpośredni podwładny przywódców Chóru. Prowadzi chór ciosów i celnych strzałów. Jego obecność zwykle oznacza, że cała grupa jest blisko.",
  },
  // Dokumenty znajdowane przy zadaniach Tier 3 i 4 (dopisywane do opisu zadania w applyQuestExtras)
  docSnippets: [
    "lista nazwisk z pierwszej fali Szeptu. Trzy są przekreślone, a przy czwartym dopisek: \"Chór Szumu przejmuje.\"",
    "wewnętrzny raport Szeptu: \"Ostatni z nas wie, gdzie ukryto próbki. Chór Szumu nie może ich dostać.\"",
    "plan ewakuacji personelu Szeptu, podpisany przez kogoś z kierownictwa. Ten ktoś wciąż żyje i dowodzi bandą, którą wszyscy nazywają Chórem Szumu.",
  ],
};
