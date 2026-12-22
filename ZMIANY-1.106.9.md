# Project Whisper 1.106.9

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
