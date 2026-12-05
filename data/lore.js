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
  // Dokumenty znajdowane przy zadaniach Tier 3 i 4 (dopisywane do opisu zadania w applyQuestExtras)
  docSnippets: [
    "lista nazwisk z pierwszej fali Szeptu. Trzy są przekreślone, a przy czwartym dopisek: \"Chór Szumu przejmuje.\"",
    "wewnętrzny raport Szeptu: \"Ostatni z nas wie, gdzie ukryto próbki. Chór Szumu nie może ich dostać.\"",
    "plan ewakuacji personelu Szeptu, podpisany przez kogoś z kierownictwa. Ten ktoś wciąż żyje i dowodzi bandą, którą wszyscy nazywają Chórem Szumu.",
  ],
};
