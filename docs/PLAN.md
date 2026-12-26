# Plan: Tvrđave kao dobra samostalna igra

Osnova: `node tools/balans.mjs` (bot, 10 tvrđava, 3 junaka, obe vrste bitke), simulacija igrača koji samo stoji i
prolaz kroz pravi pregledač (tastatura 1280x720, telefon 844x390 sa dodirom). Mereno pre izmena.

## Šta je bilo pokvareno

| Greška | Posledica | Kako je viđeno |
|---|---|---|
| Neprijatelj sa metom ide pravo, bez obilaska zida | U odbrani bos zauvek stoji kod prve kapije, pa tvrđava ne može da padne; vojska igrača se u napadu kači za zidove | bos na z=90,49, kapija na z=89, 9 minuta bez pomeranja |
| Fokus ostaje na mapi posle „Brani“ | Enter ne pokreće bitku nego ponovo pritiska dugme na mapi | headless prolaz |
| Izlazak iz bitke nema cenu | Svaki poraz se izbegne dugmetom „Mapa“ | `ljuska.js`, poruka `back` |
| Na telefonu nema zvuka | Zvuk se otključava samo dodirom na stranicu domaćina, a nju pokriva kontroler | `main.js`, `pointerdown` |
| Talas, probijena kapija i pad izvora su bez zvuka | Igrač ne zna da gubi kapiju van ekrana | događaj `trek` ne stiže do zvuka |
| Traka „Bunar“ i „Težina 1“ u svakoj odbrani | Ekran ne pokazuje ono što se brani (izvor), ni težinu tvrđave | slike bitke |
| Dugmad „Soba“ i „Mapa“ preko „Izabran“ na telefonu | Pogrešan dodir na izboru junaka | slika lobija |
| `eslint.config.js` bez paketa i skripte | Lint nije mogao da se pokrene | `npx eslint .` |

## Šta najviše pojačava igru, po koristi

1. **Balans i težina.** Bot dobija 60 od 60 bitaka bez ijednog pada u odbrani, a posle popravke bosa odbranu dobija
   i igrač koji samo stoji. Bez mogućeg poraza ništa drugo nema smisla. Cilj: ko stoji, gubi; težina 1 je za početnika,
   a 4 i 5 traže pojačanja sa mape.
2. **Napredak između bitaka.** Osvajanje sada donosi samo broj na vrhu ekrana. Riznica: dukati za bitke i trajna
   pojačanja (vojska, zidine, opsadne sprave, junak), pa i izgubljena bitka nečemu vodi.
3. **Različitost tvrđava.** 62 tvrđave se razlikuju po bosu i zidu, a igraju se isto. Svaka dobija osobinu posade
   (horda, elita, konjica, bedemi, megdan), a svaki predeo svoju opasnost na bojištu. Vidi se na mapi pre napada.
4. Jasnoća borbe: život svake kapije na ekranu, strelica ka napadnutoj kapiji.
5. Kraći put do cilja: poglavlja po oblastima (62 tvrđave po 4 do 8 minuta je dugo bez međuciljeva).
6. Veličina paketa: bitka učitava oko 3,5 MB skripte bez sažimanja, a modovi koji se ne koriste su i dalje unutra.

Sve stavke, 1 do 6, su urađene, a zatim je igra proširena (dole).

## Šta je urađeno

1. **Balans** (`content/modes/bitka.js`, tabela `FOE`): posebna jačina za odbranu i napad po težini.
2. **Napredak** (`svet/napredak.js`, kartica Riznica): četiri pojačanja sa po pet nivoa. Poraz donosi četvrtinu nagrade,
   a odbrana tvrđave kojoj niko ne preti je vežba sa malom nagradom, da ne bi mogla da se ponavlja za dukate.
3. **Različitost** (`svet/osobine.js`): pet osobina posade i pet opasnosti predela, uvek najavljenih na tlu. Osobina se u
   editoru može promeniti.

Mereno botom, 12 bitaka po polju (dve tvrđave, tri junaka, dva semena), pobede:

| Težina | Odbrana bez pojačanja | Odbrana sa pojačanjima | Napad bez | Napad sa | Odbrana kad igrač stoji |
|---|---|---|---|---|---|
| 1 | 12 | 12 | 12 | 12 | 0 od 8 |
| 2 | 12 | 12 | 12 | 12 | 0 od 8 |
| 3 | 12 | 12 | 12 | 12 | 0 od 8 |
| 4 | 10 | 12 | 7 | 11 | 0 od 8 |
| 5 | 8 | 11 | 8 | 10 | 0 od 8 |

„Sa pojačanjima" znači svako pojačanje na nivou težina minus jedan. Bot nije čovek: brojke treba proveriti igranjem.

## Drugi krug: ceo plan i širenje

Mera iznad je iz prvog kruga. Posle širenja (12 bitaka po polju, odbrana / napad):

| Težina | Bez pojačanja | Sa pojačanjima |
|---|---|---|
| 1 | 12 / 12 | 12 / 12 |
| 2 | 12 / 12 | 12 / 12 |
| 3 | 12 / 12 | 12 / 12 |
| 4 | 12 / 8 | 12 / 12 |
| 5 | 9 / 8 | 12 / 11 |

Čelična tvrđava uz punu riznicu i sve relikvije: odbrana 11 od 12, napad 6 od 12. Ko samo stoji i dalje gubi svaku odbranu.

### Odluke o dizajnu

| Odluka | Zašto |
|---|---|
| Svaka kapija ima traku, uzbunu na 60% i 30%, strelicu i znak na mini-mapi | Kapija van ekrana je padala neprimetno |
| Srušena kapija se između napada podiže na 40% | Jedna greška u prvom napadu je do kraja oduzimala prvu liniju |
| Ovan vidi samo kapije i izvor | Tera igrača da izađe pred zid; pojavljuje se samo u odbrani |
| Zastavnik, strelac, lesnik, mora | Svaki traži drugi odgovor: prvo nosioca zastave, priđi strelcu, beži od korenja, čuvaj se letača |
| Balačko i Veliki Todor su novi bosovi, iz pesme i iz banatskog predanja | Bosovi su se prečesto ponavljali |
| Morana može da padne, a mraz joj je blaži | Bila je napravljena samo za preživljavanje; kao bos je ubijala stajanjem u mrazu |
| Baš Čelik samo u Čeličnoj tvrđavi, koja se otvara kad su sve ostale naše | Put dobija kraj, a ne samo poslednji broj |
| Osam oblasti, svaka sa relikvijom koja važi dok je oblast cela | Međucilj na svakih 6 do 13 tvrđava, i razlog da se tvrđava brani |
| Tri zvezde (pobeda, bez pada, na vreme) i zvanje po zbiru | Razlog da se laka tvrđava odigra ponovo; dukate donosi samo nova zvezda |
| Novi pohod čuva riznicu i zvezde, a neprijatelj je 35% jači i nagrade 50% veće | Igra ne staje posle kraja |
| Peto pojačanje: strelci na zidinama | Pojačanje koje se vidi u bitki, ne samo u brojkama |
| Stara sačuvana igra dobija nove tvrđave; ono što je igrač obrisao posle toga se ne vraća | Niko ne gubi napredak |
| Paket je umanjen i zajednički deo se učitava jednom (6,8 na 2 MB) | Telefon je isti kod učitavao dva puta |

### Šta nije urađeno

- Kod starih modova Bunar Sage (`public/lobby`, `public/host`, `public/dev`, `public/logic`, TD) je ostao u repou. Deo više
  ničemu ne služi u ovoj igri, ali brisanje je zasebna odluka.
- Bot nije čovek: težinu i dužinu bitke treba proveriti igranjem, a zvuk po sluhu i na pravom telefonu.

## Treći krug: primedbe posle probe

| Odluka | Zašto |
|---|---|
| Svi izbori (talenti, poboljšanje, želja, prva magija) su u jednom uskom panelu sa strane; otvara ga samo igrač | Četiri prozora su iskakala preko sredine i birala sama posle 12 do 20 s |
| Kartice junaka su zbijen stubac uz ivicu; saigrači na telefonu imaju samo ime i život | Pet igrača je prekrivalo bojište |
| Držanje desnog tastera (desnog palca) napada bez prekida, i u prazno | Prelaz miša preko panela je gasio napad |
| Težina 1 do 3 zvezdice po izboru igrača; snaga tvrđave je osnova. Pobeda sada daje medalje (◆) | Zvezdice i medalje ne smeju da se mešaju. Lako daje najviše dve medalje |
| Teško ima dodatak na slabim tvrđavama (`STEEP`) | Isti množilac se na snazi 1 do 3 jedva osećao |
| U odbrani se grade kule (sistem iz TD moda) samo na zadatim mestima uz zidine; u napadu ih nema | Pravilo korisnika. Bez lavirinta: neprijatelj ide kroz kapije, a zidovi i zamke iz TD moda ne postoje |
| Kule ostaju i posle izgubljenog pokušaja, a bosovi ih ruše u prolazu | Zlato uloženo u kule ne sme da propadne zbog jedne greške |

### Učitavanje u paketima

Mapa se učitava prva i sama. 3D engine, protivnici i bosovi baš te tvrđave, kule (samo odbrana), nacrt tvrđave, junaci,
muzika i editor su zasebni paketi. Polovina čekanja nije bila mreža: igra je modele pravila po 6 ms po kadru i iza zavese,
pa je svaki ulazak čekao pun rok od 8 s.

Mereno `TDA_GPU=1 node tools/merenje.cjs golubac`, prazan keš, gzip:

| | Mapa pre | Mapa posle | Bitka pre | Bitka posle |
|---|---|---|---|---|
| Računar, 50 Mbit | 0,2 s, 51 KB | 0,2 s, 18 KB | 8,8 s | 2,1 s |
| Telefon, 50 Mbit | 0,5 s, 51 KB | 0,2 s, 18 KB | 8,9 s | 2,2 s |
| Računar, 1,6 Mbit | 0,8 s, 51 KB | 0,5 s, 18 KB | 12,2 s | 6,4 s |
| Telefon, 1,6 Mbit | 1,5 s, 51 KB | 0,5 s, 18 KB | 10,8 s | 6,5 s |

Bitka preuzima oko 570 KB (pre 578): dobitak je u tome što sve kreće odjednom i što se modeli prave brzo. Od veličine bitke oko dve trećine je Three.js, koji treba svakoj bitki. Alati, stari lobi i serverski deo Bunar Sage ne
ulaze u paket; TD kod ulazi jer ga odbrana koristi.

### Strateški pogled (mod igre)

Izbor „Mod igre” (Uz junaka / Strateški) stoji na tabli svake tvrđave odmah iznad Odbrane i Napada, važi za obe vrste
bitke i pamti se. Isti motor, pravila i tasteri; menja se kamera (stalan ugao, skoro paralelna projekcija) i, na računaru,
donja komandna traka. Svetlo je isto jutarnje kao u običnom prikazu. Sve je naše: modeli, ikonice i boje iz igre.
Počeo je kao prototip na Smederevu; sada nijedan deo prikaza ne zna za pojedinačnu tvrđavu (`test/svaka-mapa.test.js`).

### Telefoni kao kontroleri (`server.cjs`, `siege/soba.js`, `phone/tel.js`)

Server i sobe su preneti iz Bunar Sage. Veliki ekran sam proveri da li server postoji (`/info`); ako ne postoji, igra radi
lokalno kao i ranije, bez QR koda. Odluke:

- Prvi telefon koji uđe pretvara veliki ekran u prikaz; ko želi i tastaturu, vraća se jednim dugmetom.
- Telefon prvo dobije podatke bitke od velikog ekrana, pa tek onda učita kontroler, uvek u 3D prikazu izbliza.
- Soba traje između bitaka (mesto se čuva pola sata), pa se QR skenira jednom.
- Bitka počinje sama kad su svi spremni.

### Strateški pogled između strategije i MOBA igre

Kamera je strateška, a igra se kao MOBA: desni klik vodi junaka (put oko zidova i kroz kapije), klik na neprijatelja ga
zaključava i junak staje na dometu, 1 do 4 su magije ka mišu, WASD i dalje radi. Umesto table je jedna traka; statistika je
na klik na lik. Kad svi igraju telefonom, trake nema: na monitoru ostaju izvor, kapije, vreme, bos i mala mapa.

### Izgled kao Bunar Saga, ali prostije

Boje, fontovi i ukrasi (tamni kamen, zlato) su u jednom fajlu, `engine/ui/izgled.css`, i važe za mapu, meni, bitku i
telefon. Spoljni fontovi su izbačeni. Na svakom ekranu je jedno zlatno dugme. Meni tvrđave ima tri reda (bitka, mod,
težina), a ostalo je sklopljeno. Izbor junaka: tri kartice i jedna rečenica. U bitki su stalno vidljivi izvor, cilj, vreme,
moj junak i mapa; brzina, auto, zvuk i tasteri su iza ☰, a prazna torba se ne crta. Na telefonu su AUTO i prikaz u
podešavanjima.

### Brzina kod kapije

Usko grlo je bila boja piksela, ne broj trouglova. Dve izmene u `render/three` daju istu sliku: piksel preskače tačkasto
svetlo koje do njega ne dopire (u bazenu ih je 12), a teren prvo upisuje samo dubinu, pa se šum i svetla računaju jednom po
pikselu iako se zidovi i kule preklapaju. Važi za svaku mapu, jer je u crtaču.

## Četvrti krug: složeni zamkovi, svih 70 nacrta, izbor vrste bitke, novi bosovi

### Složeni zamak (`svet/utvrda.js`)

Kruševac je bio ravan kvadrat. Umesto ručnog doterivanja sedamdeset mapa, jedan sloj od svake osnove pravi utvrđenje:

- **Prstenovi i visine.** Svaki prsten je na svojoj visini (`rise`, `hill`), a prelaz je uvek stepenik po polju, pa se
  svuda može hodati. Visina ide do 9 nivoa (bilo je 4), a kamera se penje sa timom.
- **Bedem se penje.** Šetnica je tri nivoa iznad dvorišta, do nje vode stepeništa, a kule 4×4 su mesta na koja se staje.
  Šetnica: domet +1,5, šteta +15%, primljena šteta −20%; kula: +2,5, +30%, −30%. Važi u obe vrste bitke.
- **Šanac** je na dnu (voda ili suvi rov), a preko njega ide drveni most.
- **Zgrade** (`engine/sim/hold-zgrade.js`) pomažu odbrani dok stoje, a neprijatelj ih ruši u prolazu. Srušena se diže
  oslabljena pred sledeći napad. U napadu su samo zaklon, jer napad ostaje kakav je bio.
- **Donžon** je poslednja odbrana: gađa uvek, a kad padne poslednja kapija dalje i dvostruko brže.
- Kula na spoju dva bedema nije za stajanje, jer bi se preko nje zaobišla kapija. To proverava `provera.mjs`.
- **Jutarnje svetlo** (`MOODS.zora`) umesto noći: u mraku se bedemi i rovovi nisu videli.
- Mreža ide do 120×120 polja (bilo je 46×62).

### Odbrana ili napad po izboru (`svet/pravila.js`)

Igrač na svakoj tvrđavi bira vrstu bitke, a šta je na kocki zavisi samo od toga čija je tvrđava:

| Tvrđava | Odbrana | Napad | Pobeda | Poraz |
|---|---|---|---|---|
| Tuđa, na dohvatu | predstraža ju je zauzela na prepad, izdržite | rušite kapije | osvojena je | ništa se ne gubi |
| Naša, ugrožena | branite zidine | ispad na opsadnika | spasena je | gubi se |
| Naša, mirna | vežba | vežba | četvrtina nagrade | ništa se ne gubi |
| Tuđa, daleko | proba | proba | ništa | ništa |

Vežba nije potez na mapi, pa zbog nje ugrožena tvrđava ne pada. Ranije je poraz u odbrani mirne tvrđave značio gubitak:
to je ukinuto, jer sada i nju igrač bira slobodno.

### Novi bosovi

Devet, vezanih za mesta gde su ratovali ili gde ih pesma pamti. Svaki ima potez koji drugi nemaju, a test traži da
nijedna dva nemaju isti skup poteza: Atila (tri naleta zaredom), Car Dukljan (lanac koji vuče i ograda od lanca), Crni
Arapin (skok na najdaljeg i danak), Đerzelez Alija (topuz pada tri puta, sve šire), Mehmed Osvajač (veliki top pred
kojim se beži u zaklon, ovnovi na kapiju), Kulin-kapetan (zastava koja ubrzava vojsku), Bukavac (skok, buka u
talasima, jezik), Ljutica Bogdan (loza koja sapinje), Evgenije Savojski (plotuni red po red, magla, mine).

### Igra za novog igrača

Proba je pokazala da nov igrač ne zna ni kako da počne ni šta da radi. Odluke:

- **Izbor junaka** (`siege/izbor-junaka.js`): jedna tabla sa tri predloga (izdržljiv, izdaleka, lečenje), ostalih 17 na
  jedan klik, i veliko dugme „Počni bitku". Hodanje duha oko fontane je izbačeno. Ostalo je iza „Podešavanja".
- **Odbrana počinje iza prve kapije**, a ne u logoru: odmah se vide zidine, prilaz i mesta za kule. Priprema traje 32 s i
  može da se preskoči (Enter). Kupuje se i iz zamka.
- **Vodič** (`siege/vodic.js`): jedna rečenica cilja, koraci pripreme sa štikliranjem, strelica ka mestu i podsetnik na
  neiskorišćen izbor ili zlato. Tasteri se mogu sakriti, cilj ostaje. Telefon dobija isti cilj svojim rečima.
- **Jedno mesto za junaka**: na kartici (dole levo) su magije, zvezda za talente i statistika. Zeleni plus znači da magija
  može da se pojača. Strateški pogled ima isto u donjoj traci.
  Na telefonu najava, cilj i poruke idu pored otvorenog panela, a cilj se skloni dok najava traje.
- Trava u lobiju je bila crna jer naličje vlati ima okrenutu normalu; sada se osvetljava kao tlo.
