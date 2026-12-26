- **Testovi i lint:** `npm test` (118 testova) i `npx eslint .` prolaze.
- **Balans, sve tvrđave × obe vrste bitke × 3 junaka (426 bitaka, bot, pojačanja po težini):** pobede u odbrani po
  težini 1 do 5: 6/6, 28/30, 56/57, 80/87, 22/30; u napadu 6/6, 30/30, 53/57, 73/87, 24/33. Nijednu tvrđavu ne gube sva
  tri junaka. Ko samo stoji gubi svaku odbranu. Posle toga je početak odbrane premešten na prvu kapiju, pa je
  odbrana ponovo podešena i izmerena na 11 tvrđava: 3/3, 12/12 (težina 3), 9/9 (težina 4), 7/9 (težina 5).
- **Kao nov igrač:** Kruševac, od mape do pobede samo mišem i tastaturom (klik na „Počni bitku”, kule klikom na krug,
  talenti, magije, desni klik), 7:17 vremena igre. Šta je usput zapinjalo popravljeno je.
- **U pregledaču (Chrome bez prozora):** ceo prolaz tastaturom i dodirom (mapa, napad, osvajanje, riznica, odbrana tuđe
  tvrđave koja je osvaja, povlačenje, završna tvrđava, nov pohod), i još sedam celih bitaka do pobede: odbrana Smedereva,
  Novog Brda, Kupinika, Niša i Šapca (telefon), napad na Kruševac i Novo Brdo. Bez greške stranice. Svaka od 70 tvrđava je
  otvorena i slikana u igri.
  Posle poslednje izmene ponovo je pušten ceo prolaz (tastatura i telefon) i izmereno je da se na položenom telefonu
  otvoren panel junaka ne preklapa sa najavom i ciljem.
- **Brzina:** Kruševac je kao pre izmena (28 do 33 ms po frejmu). Smederevo je 23 ms u dvorištu, a 33 do 40 ms usred borbe
  kod kapije, gde je ranije bilo oko 20: sporije je, jer se sada tamo vidi više kula i borbe. Telefon (emulacija): 29 ms.

**Nije provereno:** pravi telefon i više igrača na pravim uređajima, osećaj težine kod čoveka (merio je bot), zvuk po sluhu.
Mesta koja su u izvorima nejasna nisu dopunjavana kao činjenice, nego su upisana kao pretpostavka.
