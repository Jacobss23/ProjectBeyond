# Przegląd lore questów (v.1.91.9)

Sprawdzone: 171 questów (main, tier 0–2, finale). Źródło: data/traders.js (opisy, wymagania), data/lore.js, data/dialogues_main.js.

## 1. Najważniejsze: opis nie zgadza się z wymaganiami

W wielu questach liczby w opisie są inne niż w wymaganiach (gracz widzi opis, a oddaje wymagania). Przykłady:

| Quest | Opis | Wymagania |
|---|---|---|
| q0_defense | 10x Amunicja 9mm, 1x Przewody | 11x Amunicja 9mm, 2x Przewody |
| saga_trader1_1 | 6x Apteczka, 4x Morfina, 2x Szmata | 11x Apteczka, 7x Strzykawka morfiny, 4x Szmata |
| saga_trader1_4 | 1x Neuroprocesor, 3x Serum, 4x Koncentrat | 2x Neuroprocesor, 6x Serum, 8x Koncentrat |
| saga_trader2_1 | 60x 5.56mm, 40x 9mm, 3x Przewody | 111x 5.56mm, 74x 9mm, 6x Przewody |
| saga_trader6_1 | 60x 9mm, 4x Apteczka, 1x Instrukcja | 132x 9mm, 9x Apteczka, 3x Instrukcja |
| saga_trader4_4 | 1x Płyta, 3x Żel, 1x Neuroprocesor, 10x Złom | 3x Płyta, 7x Żel, 3x Neuroprocesor, 22x Złom |

Zalecenie: opis generować z wymagań (np. z req), a nie wpisywać liczb ręcznie.

## 2. Spójność postaci

- Dr Vane: w traders.js jest „Dr Jana Vane – Sanitariuszka Polowa” (żeński), opisy używają „prowadziła”. Spójne, ale starsza nazwa w zrzucie („Dr Jan Vane – Sanitariusz Polowy”) jest już nieaktualna. Trzeba potwierdzić jedną wersję.
- Val: „przechwyciła”, „ona” – spójne.

## 3. Lokacje

- saga_trader7_3: „Komora ciśnień na Jowiszu”, ale zadanie kończy się w Fabryce Helix na Tau Ceti e. Zmienić nazwę lokacji lub opis.
- saga_trader1_1 / saga_trader1_2: „silos na Tau Ceti e” i „laboratorium na Tau Ceti – Fabryka Helix”. Ujednolicić zapis (Tau Ceti e – Fabryka Helix).
- mt_trader7_terminal: „Ore Tytanu” – angielskie słowo, zamienić na „Ruda Tytanu”.
- saga_trader2_3: „Karabinek plazmowy Nova-7 Nova-7” – zdublowana nazwa.

## 4. Chór Szumu (nowa grupa przestępcza)

- Grupa istnieje tylko w LORE.gangs.choir i jednym tekście z dialogu (dialogues_main.js).
- Żaden quest nie wspomina o Chórze Szumu. Gracz nie ma skąd się dowiedzieć, kim są.
- Trzy dokumenty (LORE.docSnippets) są dopisywane jako przedmioty questowe w zadaniach tier 2/late, ale nie są powiązane z żadnym konkretnym questem ani mapą. Nie widać ich w opisie.
- Przywódcy (ostatni z organizacji Szeptu) nie mają ani postaci, ani miejsca w grze.
- Propozycja: 
  - w questach late (saga_trader*_3 i _4) dodać do opisu jedno zdanie o Chórze,
  - przypisać każdy dokument do jednego questa i jednej mapy,
  - dodać Chór jako przeciwnika w wybranych lokacjach (np. magazyny Ziemi, Tau Ceti f – Bastion).

## 5. Miejsce na lore nowych map

Obecnie intro mapy jest w maps.js (pole intro), a lore jest rozproszony po questach. Propozycja struktury:

- data/lore_maps.js – jeden wpis na mapę, klucz = id mapy (np. neptun_relay, titan_mines). Pola: intro, grupa (np. choir), dokumenty (id przedmiotów), questy powiązane.
- Quest: opcjonalne pole lore (tekst w stylu opisu) i map (id mapy, na której jest opisany).
- Nowa mapa dodaje się wtedy bez zmiany questów: wystarczy wpis w lore_maps.js i ewentualnie dokument.

## 6. Powtórzenia i styl (niekrytyczne)

- Tier 0 i 1 mają wiele podobnych zadań „Przynieś z rajdów: Skrzep patogenu Tytana” (q0_t3_2, q0_t3_4, q0_t5_1, q0_t5_3, q0_t5_4, q0_t8_1, q0_t8_3). Różnicować nazwy lub zmieniać liczby.
- „Relektro” w q1_t5_2, q2_t5_4 i saga_trader5_* – nieznane słowo, wyjaśnić, czy to marka, czy literówka.
- Liczba powtórzeń „Pieczęć dowódcy” i „Dokumentacja” w wielu questach – sprawdzić, czy to zamierzone (wg zasady jeden quest jeden item).

## Co zrobiono w tej wersji

- Tau Ceti: każda planeta ma inny kolor (e – niebieski, f – fioletowy, g – różowy, h – szary). Wcześniej wszystkie były #fdba74.

## Co nie zostało zmienione

- Treść questów i wymagania (to wymaga decyzji autora).
- Lore Chóru Szumu i wpisy dokumentów (do zatwierdzenia).
