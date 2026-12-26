GOTOVO

# Izveštaj

Grana `feat/pojacanje`, bez pusha i deploya.

## Zahtevi

| Zahtev | Stanje | Slika |
|---|---|---|
| Igra za novog igrača: veliko dugme „Počni bitku”, tri predloga umesto 20 junaka, prava trava, početak u zamku, cilj, strelice i kratko uputstvo | gotovo | [izbor](slike/nov-izbor.jpg), [početak](slike/nov-pocetak.jpg), [pobeda](slike/nov-pobeda.jpg), [telefon](slike/telefon-cilj.jpg) |
| Magije, talenti i statistika na jednom mestu, uz karticu junaka; statistika se širi na klik | gotovo | [5 igrača](slike/kartica-pet.jpg), [telefon](slike/kartica-telefon.jpg) |
| Strateški pogled: donja traka kao celina (mapa, portret i statistika, magije i talenti, mreža komandi, resursi), bez preklapanja; i na telefonu | gotovo | [5 igrača](slike/strateski-odbrana.jpg), [telefon](slike/strateski-telefon.jpg) |
| Kruševac: visinske razlike, dva bedema, šanac, Donžon, Lazarica i dvor, nepravilan obris | gotovo | [iz bitke, kapija](tlocrti/krusevac-bitka-kapija.jpg), [iz bitke, Mali grad](tlocrti/krusevac-bitka-jezgro.jpg), [odozgo](tlocrti/krusevac-igra.jpg) |
| Složen zamak za odbranu: prstenovi, donžon, kule za stajanje, kapije redom, šanac sa mostom, stepenice, zgrade koje deluju, mesta za kule u svakom prstenu | gotovo | [Smederevo, iz bitke](tlocrti/smederevo-bitka-kapija.jpg), [odozgo](tlocrti/smederevo-igra.jpg) |
| Svih 70 tvrđava složeno i po stvarnom nacrtu gde postoji, a inače označena pretpostavka | gotovo | [spisak dole](#svih-70-tvrđava), [sve odjednom](slike/sve-tvrdjave.jpg), [izvori](TVRDJAVE.md) |
| Zidine i teren se vide kao 3D (jutarnje svetlo, kamera se penje sa timom) | gotovo | [odbrana](slike/bitka-odbrana.jpg), [napad](slike/bitka-napad.jpg), [telefon](slike/bitka-telefon.jpg) |
| Igrač bira ODBRANU ili NAPAD na svakoj tvrđavi, uz težinu i prikaz; pravilo osvajanja je u PLAN.md | gotovo | [slika](slike/meni-odbrana-napad.jpg), [pravilo](PLAN.md) |
| Još bosova iz predanja i istorije, sa različitim potezima (devet novih) | gotovo | [slika](slike/novi-bosovi.jpg), [u bitki](slike/bitka-bos.jpg) |
| U odbrani junak i kule, u napadu kao do sada | gotovo | [računar](slike/kule-racunar.jpg), [telefon](slike/kule-telefon.jpg) |
| Izbor težine 1 do 3 zvezdice, pamti se, veća nagrada, medalje odvojene | gotovo | [slika](slike/meni-tezina.jpg) |
| Bosovi: najava gospodara, Jerina i ostali se sigurno pojavljuju | gotovo | [spisak bosova](TVRDJAVE.md#gospodari-i-bosovi) |
| Izbor poboljšanja u malom panelu sa strane, bez samootvaranja | gotovo | [računar](slike/kartica-magije.jpg), [telefon](slike/kartica-telefon.jpg) |
| Male kartice junaka za 4 do 5 igrača | gotovo | [računar](slike/racunar-5.jpg), [telefon](slike/telefon-5.jpg) |
| Držanje desnog klika ili desnog palca neprekidno napada | gotovo | test `npm run prolaz` |
| Brzo učitavanje u paketima | gotovo | [merenja](PLAN.md) |
| Strateški pogled kao mod igre: jasno vidljiv izbor uz Odbranu i Napad, na svih 70 tvrđava, za obe vrste bitke, pamti se | gotovo | [izbor](slike/meni-mod.jpg), [tri tvrđave](slike/strateski-sve.jpg) |
| Sve novo važi na svakoj mapi (strateški pogled, traka, statistika, magije, talenti, cilj, strelice, kule, visine, ubrzanje) | gotovo | test `test/svaka-mapa.test.js` |
| Izgled kao Bunar Saga, samo prostiji: isti jezik na mapi, u meniju i u bitki, računar i telefon | gotovo | [slika](slike/izgled.jpg) |
| QR kod kao u Bunar Sagi: igrači ulaze telefonom kao kontrolerom, telefon kreće u 3D; server, Containerfile i komanda za port 8846 | gotovo | [slika](slike/telefoni.jpg), [komanda](../README.md) |
| Strateški pogled: tanka traka umesto table, kretanje na klik, a kad svi igraju telefonom na monitoru skoro ništa | gotovo | [računar](slike/strateski-traka.jpg), [telefoni](slike/telefoni.jpg) |
| Usporenje na Smederevu kod kapije | gotovo | [merenje](#kako-je-provereno) |
| Plan, greške i širenje igre iz tiketa | gotovo | [PLAN.md](PLAN.md) |

## Kako je provereno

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

## Svih 70 tvrđava

Svaka ima najmanje dve kapije koje padaju redom, prstenove na različitim visinama, bedeme na koje se penje, četiri
zgrade koje pomažu, donžon i mesta za kule u svakom prstenu; to traži test `test/utvrda.test.js`, a bot je svaku odigrao
do kraja. Obris je po planu za 43, po opisu iz izvora za 16, a za 11 plan nije sačuvan ili nije nađen, pa je
raspored verodostojna pretpostavka. Šta je tačno stvarno a šta nije piše za svaku u [TVRDJAVE.md](TVRDJAVE.md).

| # | Tvrđava | Stanje | Nacrt | Kapije | Mesta za kule | Gospodar | Slika |
|---|---|---|---|---|---|---|---|
| 1 | **Kruševac**, Kruševac | gotovo | po planu | 3 | 16 | Zmaj | [u igri](tlocrti/krusevac-igra.jpg), [plan](tlocrti/krusevac.png) |
| 2 | **Golubac**, Golubac | gotovo | po planu | 2 | 12 | Golubački paša | [u igri](tlocrti/golubac-igra.jpg), [plan](tlocrti/golubac.png) |
| 3 | **Žrnov**, Avala, Beograd | gotovo | po opisu | 3 | 16 | Porča od Avale | [u igri](tlocrti/zrnov-igra.jpg) |
| 4 | **Trojanov grad**, Cer | gotovo | pretpostavka | 3 | 15 | Car Trojan | [u igri](tlocrti/trojanov-grad-igra.jpg) |
| 5 | **Stalać**, Stalać | gotovo | po planu | 2 | 12 | Carski vojskovođa | [u igri](tlocrti/stalac-igra.jpg), [plan](tlocrti/stalac.png) |
| 6 | **Smederevo**, Smederevo | gotovo | po planu | 3 | 11 | Prokleta Jerina | [u igri](tlocrti/smederevo-igra.jpg), [plan](tlocrti/smederevo.png) |
| 7 | **Maglič**, Kraljevo | gotovo | po planu | 2 | 12 | Prokleta Jerina | [u igri](tlocrti/maglic-igra.jpg), [plan](tlocrti/maglic.png) |
| 8 | **Koznik**, Aleksandrovac | gotovo | po planu | 2 | 12 | Prokleta Jerina | [u igri](tlocrti/koznik-igra.jpg), [plan](tlocrti/koznik.png) |
| 9 | **Ram**, Veliko Gradište | gotovo | po planu | 2 | 12 | Golubački paša | [u igri](tlocrti/ram-igra.jpg), [plan](tlocrti/ram.png) |
| 10 | **Markovo kale**, Vranje | gotovo | po planu | 3 | 16 | Musa | [u igri](tlocrti/markovo-kale-igra.jpg), [plan](tlocrti/markovo-kale.png) |
| 11 | **Hisar**, Prokuplje | gotovo | po planu | 3 | 16 | Carski vojskovođa | [u igri](tlocrti/prokuplje-igra.jpg), [plan](tlocrti/prokuplje.png) |
| 12 | **Koprijan**, Doljevac | gotovo | po planu | 3 | 16 | Baba Roga | [u igri](tlocrti/kurvingrad-igra.jpg), [plan](tlocrti/kurvingrad.png) |
| 13 | **Beogradska tvrđava**, Beograd | gotovo | po planu | 2 | 12 | Mehmed Osvajač | [u igri](tlocrti/beograd-igra.jpg), [plan](tlocrti/beograd.png) |
| 14 | **Zemunska tvrđava**, Zemun | gotovo | po planu | 2 | 12 | Evgenije Savojski | [u igri](tlocrti/zemun-igra.jpg), [plan](tlocrti/zemun.png) |
| 15 | **Bač**, Bač | gotovo | po planu | 2 | 11 | Ala | [u igri](tlocrti/bac-igra.jpg), [plan](tlocrti/bac.png) |
| 16 | **Petrovaradin**, Novi Sad | gotovo | po planu | 3 | 13 | Evgenije Savojski | [u igri](tlocrti/petrovaradin-igra.jpg), [plan](tlocrti/petrovaradin.png) |
| 17 | **Vrdnička kula**, Vrdnik | gotovo | po planu | 2 | 12 | Baba Roga | [u igri](tlocrti/vrdnik-igra.jpg), [plan](tlocrti/vrdnik.png) |
| 18 | **Vršačka kula**, Vršac | gotovo | po opisu | 3 | 16 | Zmaj | [u igri](tlocrti/vrsac-igra.jpg) |
| 19 | **Pančevo**, Pančevo | gotovo | pretpostavka | 2 | 12 | Veliki Todor | [u igri](tlocrti/pancevo-igra.jpg) |
| 20 | **Kovin**, Kovin | gotovo | po opisu | 3 | 16 | Ala | [u igri](tlocrti/kovin-igra.jpg) |
| 21 | **Kulič**, Smederevo | gotovo | po planu | 2 | 12 | Golubački paša | [u igri](tlocrti/kulic-igra.jpg), [plan](tlocrti/kulic.png) |
| 22 | **Kupinik**, Kupinovo | gotovo | po planu | 2 | 12 | Zmaj | [u igri](tlocrti/kupinik-igra.jpg), [plan](tlocrti/kupinik.png) |
| 23 | **Fetislam**, Kladovo | gotovo | po planu | 2 | 12 | Golubački paša | [u igri](tlocrti/fetislam-igra.jpg), [plan](tlocrti/fetislam.png) |
| 24 | **Dijana**, Kladovo | gotovo | po planu | 2 | 12 | Car Dukljan | [u igri](tlocrti/dijana-igra.jpg), [plan](tlocrti/dijana.png) |
| 25 | **Gamzigrad**, Zaječar | gotovo | po opisu | 2 | 12 | Car Dukljan | [u igri](tlocrti/gamzigrad-igra.jpg) |
| 26 | **Soko Grad**, Sokobanja | gotovo | po planu | 4 | 20 | Ala | [u igri](tlocrti/soko-banja-igra.jpg), [plan](tlocrti/soko-banja.png) |
| 27 | **Šabac**, Šabac | gotovo | po planu | 2 | 12 | Kulin-kapetan | [u igri](tlocrti/sabac-igra.jpg), [plan](tlocrti/sabac.png) |
| 28 | **Vidin grad**, Lešnica | gotovo | po opisu | 2 | 12 | Car Trojan | [u igri](tlocrti/vidin-grad-igra.jpg) |
| 29 | **Soko Grad**, Ljubovija | gotovo | po planu | 3 | 16 | Zmaj | [u igri](tlocrti/soko-ljubovija-igra.jpg), [plan](tlocrti/soko-ljubovija.png) |
| 30 | **Jerinin grad**, Brangović | gotovo | po planu | 3 | 16 | Prokleta Jerina | [u igri](tlocrti/jerinin-brangovic-igra.jpg), [plan](tlocrti/jerinin-brangovic.png) |
| 31 | **Kula Nenadovića**, Valjevo | gotovo | pretpostavka | 2 | 12 | Sava Savanović | [u igri](tlocrti/kula-nenadovica-igra.jpg) |
| 32 | **Anište**, Ljig | gotovo | pretpostavka | 2 | 12 | Veštica | [u igri](tlocrti/aniste-igra.jpg) |
| 33 | **Užički grad**, Užice | gotovo | po planu | 4 | 20 | Carski vojskovođa | [u igri](tlocrti/uzice-igra.jpg), [plan](tlocrti/uzice.png) |
| 34 | **Kovin**, Prijepolje | gotovo | po opisu | 3 | 16 | Ala | [u igri](tlocrti/kovin-prijepolje-igra.jpg) |
| 35 | **Mileševac**, Prijepolje | gotovo | po planu | 3 | 16 | Zmaj | [u igri](tlocrti/milesevac-igra.jpg), [plan](tlocrti/milesevac.png) |
| 36 | **Borač**, Knić | gotovo | po opisu | 4 | 20 | Carski vojskovođa | [u igri](tlocrti/borac-igra.jpg) |
| 37 | **Ostrvica**, Rudnik | gotovo | po opisu | 3 | 16 | Prokleta Jerina | [u igri](tlocrti/ostrvica-igra.jpg) |
| 38 | **Jerinin grad**, Trstenik | gotovo | po opisu | 3 | 16 | Prokleta Jerina | [u igri](tlocrti/jerinin-trstenik-igra.jpg) |
| 39 | **Stari Ras**, Novi Pazar | gotovo | po planu | 2 | 12 | Musa | [u igri](tlocrti/stari-ras-igra.jpg), [plan](tlocrti/stari-ras.png) |
| 40 | **Jeleč**, Novi Pazar | gotovo | po opisu | 2 | 12 | Morana | [u igri](tlocrti/jelec-igra.jpg) |
| 41 | **Novopazarska tvrđava**, Novi Pazar | gotovo | po planu | 3 | 16 | Golubački paša | [u igri](tlocrti/novi-pazar-igra.jpg), [plan](tlocrti/novi-pazar.png) |
| 42 | **Brvenik**, Raška | gotovo | po planu | 3 | 16 | Porča od Avale | [u igri](tlocrti/brvenik-igra.jpg), [plan](tlocrti/brvenik.png) |
| 43 | **Manasija**, Despotovac | gotovo | po planu | 2 | 12 | Zmaj | [u igri](tlocrti/manasija-igra.jpg), [plan](tlocrti/manasija.png) |
| 44 | **Ravanica**, Ćuprija | gotovo | po planu | 2 | 12 | Carski vojskovođa | [u igri](tlocrti/ravanica-igra.jpg), [plan](tlocrti/ravanica.png) |
| 45 | **Petrus**, Paraćin | gotovo | po opisu | 2 | 12 | Baba Roga | [u igri](tlocrti/petrus-igra.jpg) |
| 46 | **Niška tvrđava**, Niš | gotovo | po planu | 2 | 12 | Golubački paša | [u igri](tlocrti/nis-igra.jpg), [plan](tlocrti/nis.png) |
| 47 | **Bolvan**, Aleksinac | gotovo | po opisu | 3 | 16 | Ala | [u igri](tlocrti/bolvan-igra.jpg) |
| 48 | **Pirotski grad**, Pirot | gotovo | po planu | 3 | 16 | Nevera Vidosava | [u igri](tlocrti/pirot-igra.jpg), [plan](tlocrti/pirot.png) |
| 49 | **Atanas**, Krupac | gotovo | pretpostavka | 2 | 12 | Avet protomajstora | [u igri](tlocrti/atanas-igra.jpg) |
| 50 | **Belopalanačka tvrđava**, Bela Palanka | gotovo | po planu | 3 | 16 | Golubački paša | [u igri](tlocrti/bela-palanka-igra.jpg), [plan](tlocrti/bela-palanka.png) |
| 51 | **Zelen-grad**, Vučje | gotovo | po planu | 3 | 16 | Veštica | [u igri](tlocrti/zelen-grad-igra.jpg), [plan](tlocrti/zelen-grad.png) |
| 52 | **Novo Brdo**, Novo Brdo | gotovo | po planu | 3 | 16 | Mehmed Osvajač | [u igri](tlocrti/novo-brdo-igra.jpg), [plan](tlocrti/novo-brdo.png) |
| 53 | **Prilepac**, Novo Brdo | gotovo | po opisu | 3 | 16 | Porča od Avale | [u igri](tlocrti/prilepac-igra.jpg) |
| 54 | **Prizrenac**, Novo Brdo | gotovo | po opisu | 3 | 16 | Baba Roga | [u igri](tlocrti/prizrenac-igra.jpg) |
| 55 | **Kaljaja**, Prizren | gotovo | po planu | 3 | 16 | Musa | [u igri](tlocrti/prizren-igra.jpg), [plan](tlocrti/prizren.png) |
| 56 | **Zvečan**, Zvečan | gotovo | po planu | 3 | 16 | Zmaj | [u igri](tlocrti/zvecan-igra.jpg), [plan](tlocrti/zvecan.png) |
| 57 | **Kula Vojinovića**, Vučitrn | gotovo | po planu | 2 | 12 | Balačko vojvoda | [u igri](tlocrti/vojinovica-kula-igra.jpg), [plan](tlocrti/vojinovica-kula.png) |
| 58 | **Duboc**, Vučitrn | gotovo | pretpostavka | 3 | 16 | Zmaj | [u igri](tlocrti/duboc-igra.jpg) |
| 59 | **Zatrić**, Orahovac | gotovo | pretpostavka | 3 | 16 | Ala | [u igri](tlocrti/zatric-igra.jpg) |
| 60 | **Ariljača**, Kosovo Polje | gotovo | po planu | 3 | 16 | Čuma | [u igri](tlocrti/ariljaca-igra.jpg), [plan](tlocrti/ariljaca.png) |
| 61 | **Dardana**, Kosovska Kamenica | gotovo | po planu | 3 | 16 | Sava Savanović | [u igri](tlocrti/dardana-igra.jpg), [plan](tlocrti/dardana.png) |
| 62 | **Viminacijum**, Stari Kostolac | gotovo | po planu | 2 | 12 | Atila | [u igri](tlocrti/viminacijum-igra.jpg), [plan](tlocrti/viminacijum.png) |
| 63 | **Sirmijum**, Sremska Mitrovica | gotovo | pretpostavka | 2 | 12 | Car Dukljan | [u igri](tlocrti/sirmijum-igra.jpg) |
| 64 | **Bečejski grad**, Novi Bečej | gotovo | po opisu | 2 | 12 | Bukavac | [u igri](tlocrti/becej-igra.jpg) |
| 65 | **Caričin grad**, Lebane | gotovo | po planu | 3 | 15 | Avet protomajstora | [u igri](tlocrti/caricin-grad-igra.jpg), [plan](tlocrti/caricin-grad.png) |
| 66 | **Hisar**, Leskovac | gotovo | pretpostavka | 2 | 12 | Veliki Todor | [u igri](tlocrti/leskovac-hisar-igra.jpg) |
| 67 | **Svrljiški grad**, Svrljig | gotovo | po opisu | 3 | 16 | Balačko vojvoda | [u igri](tlocrti/svrljig-igra.jpg) |
| 68 | **Gurgusovačka kula**, Knjaževac | gotovo | po planu | 2 | 12 | Sava Savanović | [u igri](tlocrti/gurgusovac-igra.jpg), [plan](tlocrti/gurgusovac.png) |
| 69 | **Grad na Kablaru**, Čačak | gotovo | pretpostavka | 2 | 12 | Morana | [u igri](tlocrti/kablar-igra.jpg), [plan](tlocrti/kablar.png) |
| 70 | **Gradište**, Podgrađe | gotovo | pretpostavka | 2 | 12 | Zmaj | [u igri](tlocrti/gradiste-igra.jpg) |

Čelična tvrđava (završna, iz bajke) nema stvarni nacrt, ali ima isto složeno utvrđenje.
