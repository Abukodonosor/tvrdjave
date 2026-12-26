- **Testovi i lint:** `npm test` (157 testova) i `npx eslint .` prolaze.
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
- **Na svakoj mapi:** `test/svaka-mapa.test.js` prolazi svih 70 tvrđava i završnu, odbranu i napad, po pravom nacrtu: cilj i
  strelica (mesto za kulu, svaka kapija redom, izvor; u napadu prodavnica i prva kapija), kula se zaista gradi tamo gde
  strelica pokazuje, bedem daje domet i štetu, zgrade postoje, statistika, magije i talenti imaju vrednosti. Isti test
  pada ako prikaz, crtač ili pravila pomenu neku tvrđavu po imenu. Nađeno i popravljeno: strateški pogled je bio zaključan na
  Smederevo i na računaru pretaman.
- **Strateški pogled u igri:** pogledan na Petrovaradinu, Kruševcu i Golupcu (računar) i Golupcu (telefon); delovi trake se ne
  preklapaju. Ostale tvrđave koriste isti kod, ali nisu slikane u tom pogledu.
- **Telefoni:** jedan server i jedan Chrome sa velikim ekranom i 1, pa 4 telefona (emulacija): QR se čita kao adresa sa
  kodom, ulazak sa nadimkom, izbor junaka, bitka kreće sama, palica pomera samo svog junaka, statistika na telefonu, a
  posle povratka na mapu sledeća bitka zadrži istu sobu i sve igrače. Bez greške stranice.
- **Brzina:** vreme crtanja istog kadra kod prve kapije, najviši kvalitet, integrisani Intel UHD: Smederevo sa 67 na 36 ms,
  Kruševac sada 36 ms. Slika je ista osim sitnica (do 0,3% piksela, iskre i treperenje). Kad računar ne stiže, automatski
  kvalitet i dalje spušta nivo: srednji je 28 ms (bio je 51), niski 13 (bio je 27).

**Nije provereno:** pravi telefon i više igrača na pravim uređajima, osećaj težine kod čoveka (merio je bot), zvuk po sluhu.
Mesta koja su u izvorima nejasna nisu dopunjavana kao činjenice, nego su upisana kao pretpostavka.
