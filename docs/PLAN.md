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

Greške i stavke 1 do 3 su urađene. Stavke 4 do 6 su sledeće.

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
