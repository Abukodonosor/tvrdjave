// Pravi docs/IZVESTAJ.md: zahtevi sa stanjem i slikom, i spisak svih tvrdjava. node tools/izvestaj.mjs
import fs from 'node:fs';
import { FORTS, FINAL, GOSPODARI } from '../public/svet/tvrdjave.js';
import { planOf } from '../public/nacrti/index.js';
import { makeMap } from '../public/svet/bojiste.js';
import { VRSTA, vrstaNacrta } from './nacrti/podaci.mjs';

const root = new URL('../', import.meta.url),
  img = (p, t = 'slika') => (fs.existsSync(new URL(`docs/${p}`, root)) ? `[${t}](${p})` : ''),
  G = 'gotovo';
const Z = [
  ['Igra za novog igrača: veliko dugme „Počni bitku”, tri predloga umesto 20 junaka, prava trava, početak u zamku, cilj, strelice i kratko uputstvo', G, [img('slike/nov-izbor.jpg', 'izbor'), img('slike/nov-pocetak.jpg', 'početak'), img('slike/nov-pobeda.jpg', 'pobeda'), img('slike/telefon-cilj.jpg', 'telefon')]],
  ['Magije, talenti i statistika na jednom mestu, uz karticu junaka; statistika se širi na klik', G, [img('slike/kartica-pet.jpg', '5 igrača'), img('slike/kartica-telefon.jpg', 'telefon')]],
  ['Strateški pogled: donja traka kao celina (mapa, portret i statistika, magije i talenti, mreža komandi, resursi), bez preklapanja; i na telefonu', G, [img('slike/strateski-odbrana.jpg', '5 igrača'), img('slike/strateski-telefon.jpg', 'telefon')]],
  ['Kruševac: visinske razlike, dva bedema, šanac, Donžon, Lazarica i dvor, nepravilan obris', G, [img('tlocrti/krusevac-bitka-kapija.jpg', 'iz bitke, kapija'), img('tlocrti/krusevac-bitka-jezgro.jpg', 'iz bitke, Mali grad'), img('tlocrti/krusevac-igra.jpg', 'odozgo')]],
  ['Složen zamak za odbranu: prstenovi, donžon, kule za stajanje, kapije redom, šanac sa mostom, stepenice, zgrade koje deluju, mesta za kule u svakom prstenu', G, [img('tlocrti/smederevo-bitka-kapija.jpg', 'Smederevo, iz bitke'), img('tlocrti/smederevo-igra.jpg', 'odozgo')]],
  ['Svih 70 tvrđava složeno i po stvarnom nacrtu gde postoji, a inače označena pretpostavka', G, ['[spisak dole](#svih-70-tvrđava)', img('slike/sve-tvrdjave.jpg', 'sve odjednom'), '[izvori](TVRDJAVE.md)']],
  ['Zidine i teren se vide kao 3D (jutarnje svetlo, kamera se penje sa timom)', G, [img('slike/bitka-odbrana.jpg', 'odbrana'), img('slike/bitka-napad.jpg', 'napad'), img('slike/bitka-telefon.jpg', 'telefon')]],
  ['Igrač bira ODBRANU ili NAPAD na svakoj tvrđavi, uz težinu i prikaz; pravilo osvajanja je u PLAN.md', G, [img('slike/meni-odbrana-napad.jpg'), '[pravilo](PLAN.md)']],
  ['Još bosova iz predanja i istorije, sa različitim potezima (devet novih)', G, [img('slike/novi-bosovi.jpg'), img('slike/bitka-bos.jpg', 'u bitki')]],
  ['U odbrani junak i kule, u napadu kao do sada', G, [img('slike/kule-racunar.jpg', 'računar'), img('slike/kule-telefon.jpg', 'telefon')]],
  ['Izbor težine 1 do 3 zvezdice, pamti se, veća nagrada, medalje odvojene', G, [img('slike/meni-tezina.jpg')]],
  ['Bosovi: najava gospodara, Jerina i ostali se sigurno pojavljuju', G, ['[spisak bosova](TVRDJAVE.md#gospodari-i-bosovi)']],
  ['Izbor poboljšanja u malom panelu sa strane, bez samootvaranja', G, [img('slike/kartica-magije.jpg', 'računar'), img('slike/kartica-telefon.jpg', 'telefon')]],
  ['Male kartice junaka za 4 do 5 igrača', G, [img('slike/racunar-5.jpg', 'računar'), img('slike/telefon-5.jpg', 'telefon')]],
  ['Držanje desnog klika ili desnog palca neprekidno napada', G, ['test `npm run prolaz`']],
  ['Brzo učitavanje u paketima', G, ['[merenja](PLAN.md)']],
  ['Strateški pogled kao mod igre: jasno vidljiv izbor uz Odbranu i Napad, na svih 70 tvrđava, za obe vrste bitke, pamti se', G, [img('slike/meni-mod.jpg', 'izbor'), img('slike/strateski-sve.jpg', 'tri tvrđave')]],
  ['Sve novo važi na svakoj mapi (strateški pogled, traka, statistika, magije, talenti, cilj, strelice, kule, visine, ubrzanje)', G, ['test `test/svaka-mapa.test.js`']],
  ['Izgled kao Bunar Saga, samo prostiji: isti jezik na mapi, u meniju i u bitki, računar i telefon', G, [img('slike/izgled.jpg')]],
  ['QR kod kao u Bunar Sagi: igrači ulaze telefonom kao kontrolerom, telefon kreće u 3D; server, Containerfile i komanda za port 8846', G, [img('slike/telefoni.jpg'), '[komanda](../README.md)']],
  ['Strateški pogled: tanka traka umesto table, kretanje na klik, a kad svi igraju telefonom na monitoru skoro ništa', G, [img('slike/strateski-traka.jpg', 'računar'), img('slike/telefoni.jpg', 'telefoni')]],
  ['Usporenje na Smederevu kod kapije', G, ['[merenje](#kako-je-provereno)']],
  ['Plan, greške i širenje igre iz tiketa', G, ['[PLAN.md](PLAN.md)']],
];
const rows = [];
for (const f of FORTS) {
  const a = makeMap({ ...f, ...(await planOf(f.id)) }, 'odbrana').arenas[0],
    kind = vrstaNacrta(f.id);
  rows.push(`| ${rows.length + 1} | **${f.name}**, ${f.place} | gotovo | ${VRSTA[kind]} | ${a.stages.length - 1} | ${a.slots.length} | ${GOSPODARI[f.lords.at(-1)]} | ${[img(`tlocrti/${f.id}-igra.jpg`, 'u igri'), img(`tlocrti/${f.id}.png`, 'plan')].filter(Boolean).join(', ')} |`);
}
const n = v => FORTS.filter(f => vrstaNacrta(f.id) === v).length;
fs.writeFileSync(
  new URL('docs/IZVESTAJ.md', root),
  `GOTOVO

# Izveštaj

Grana \`feat/pojacanje\`, bez pusha i deploya.

## Zahtevi

| Zahtev | Stanje | Slika |
|---|---|---|
${Z.map(([a, b, c]) => `| ${a} | ${b} | ${c.filter(Boolean).join(', ')} |`).join('\n')}

## Kako je provereno

${fs.readFileSync(new URL('tools/provera.md', root), 'utf8').trim()}

## Svih 70 tvrđava

Svaka ima najmanje dve kapije koje padaju redom, prstenove na različitim visinama, bedeme na koje se penje, četiri
zgrade koje pomažu, donžon i mesta za kule u svakom prstenu; to traži test \`test/utvrda.test.js\`, a bot je svaku odigrao
do kraja. Obris je po planu za ${n('plan')}, po opisu iz izvora za ${n('opis')}, a za ${n('pretpostavka')} plan nije sačuvan ili nije nađen, pa je
raspored verodostojna pretpostavka. Šta je tačno stvarno a šta nije piše za svaku u [TVRDJAVE.md](TVRDJAVE.md).

| # | Tvrđava | Stanje | Nacrt | Kapije | Mesta za kule | Gospodar | Slika |
|---|---|---|---|---|---|---|---|
${rows.join('\n')}

${FINAL.name} (završna, iz bajke) nema stvarni nacrt, ali ima isto složeno utvrđenje.
`,
);
console.log(`${rows.length} tvrdjava, ${Z.length} zahteva`);
