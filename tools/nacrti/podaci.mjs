// Stvarne tvrdjave: sredina (WGS84), sta se uzima iz OpenStreetMap linija i sta je dopunjeno rukom. Metri: x = istok,
// y = jug, nula je `at`. note: { izvor, verno, pretpostavka } ide u docs/TVRDJAVE.md. Pokretanje: node tools/nacrti/napravi.mjs <id>
import { OSTALE } from './podaci-ostale.mjs';

export const NACRT = {
  smederevo: {
    at: [44.66983, 20.92711],
    scale: 5.3,
    yardIn: true, // dvoriste je celo unutar bedema (kod nekih `yard` obuhvata i prilaz)
    outer: { d: 6, gate: { m: [-17, 209], dir: 'S' } }, // niski spoljni bedem je stvarno postojao; ovde je odmaknut da izmedju stane borba
    pad: { n: 1, s: 5, e: 1, w: 1 },
    rise: [2, 3, 4, 6],
    // spoljni niski bedem uz Dunav i ispred kopna (5522, 3418, 3419, 2751) je tanji od jednog polja uz glavni zid; ostatak
    // su rusevine crkve i hamama u dvoristu i danasnja ograda
    skip: [536615522, 176113418, 176113419, 537832751, 1136495245, 537153596, 241186461, 536615768, 536615769, 536615770, 536616012, 536616014, 536616015, 536616017, 1351520877, 536617156, 536617157, 536615526, 1220647502],
    seal: [[[-56, -16], [-46, -26]], [[108, -166], [113, -161]], [[168, -132], [190, -128]]],
    water: [
      [[-420, 175], [-262, 148], [-222, 92], [-95, -8], [60, -132], [150, -198], [212, -226], [260, -420], [-420, -420]],
      [[205, -226], [218, -222], [226, -120], [262, 60], [285, 230], [460, 235], [460, -420], [205, -420]],
    ],
    yard: [[[-245, 160], [-215, 95], [65, -120], [105, -168], [168, -130], [190, -128], [245, 190], [0, 175]]],
    court: [[[108, -166], [150, -186], [186, -180], [190, -128], [168, -132]]],
    moat: [
      { line: [[-360, 226], [-60, 238], [60, 246], [340, 264]], width: 15 },
      { line: [[92, -152], [120, -138], [165, -118], [192, -112]], width: 10 },
    ],
    towers: [
      { m: [113, -168], size: 16, keep: true },
      { m: [-47, 169], size: 11 },
    ],
    gates: [
      { m: [-17, 173], dir: 'S', name: 'glavna kapija prema varoši' },
      { m: [143, -143], dir: 'S', name: 'kapija Malog grada' },
    ],
    core: [160, -158],
    entry: [-17, 262],
    path: [[[-17, 262], [-17, 180]], [[-17, 165], [60, 20], [138, -108]]],
    trees: 0.02,
    note: {
      izvor: 'OpenStreetMap (zidine, kule, reka); sr.wikipedia: Smederevska tvrđava; galaxytravel.rs (šanac oko 14 m); vukovisadunava.com (donžon i izlaz na reku)',
      verno: 'Trougao na ušću, Dunav i Jezava, šanac s kopna, Mali grad u severnom temenu iza vodenog rova, položaj svih kula, donžon uz Dunav, glavna kapija na kopnenom zidu',
      pretpostavka: 'Kapija Malog grada je na jugozapadnom zidu, ali tačno mesto nije potvrđeno; druge kapije Velikog grada (izvori navode i pet) nisu ucrtane; niski spoljni bedem je odmaknut od glavnog i dobio je kapiju, da bi mogao da se brani',
    },
  },
  krusevac: {
    at: [43.58419, 21.3213],
    scale: 3.3,
    pad: { n: 5, s: 5, e: 8, w: 4 },
    ground: '.',
    only: [809578659, 809578660, 809578658, 809578661],
    noTower: [],
    extra: [
      // sacuvani delovi unutrasnjeg bedema spojeni u celu elipsu
      [[-84, 56], [-84, 64]], [[-82, 91], [-64, 100], [-46, 106]], [[57, 74], [70, 50], [84, 26], [92, 14]], [[4, -39], [8, -41]], [[17, -45], [38, -52], [57, -58]],
      // Mali grad: donzon u uglu, od njega bedem ka severu i ka istoku
      [[42, 8], [50, -12], [57, -33], [57, -50], [64, -62], [66, -92], [84, -92], [102, -66], [108, -30], [106, 8], [42, 8]],
      // spoljni pojas dvostrukog bedema
      [[-138, -14], [-130, 6], [-120, 28], [-112, 56], [-110, 92], [-84, 122], [-48, 136], [-14, 148], [44, 132], [78, 108], [98, 60], [118, 20], [106, 8]],
      [[-138, -14], [-106, -34], [-66, -52], [-30, -72], [14, -84], [66, -92]],
    ],
    towers: [
      { m: [42, 6], size: 12, keep: true },
      { m: [-45, -19], size: 10 }, { m: [-9, -37], size: 10 }, { m: [-68, 10], size: 10 }, { m: [-86, 79], size: 10 }, { m: [-15, 122], size: 10 },
      { m: [75, -91], size: 9 }, { m: [106, -30], size: 9 },
      { m: [-138, -14], size: 9 }, { m: [-66, -52], size: 9 }, { m: [-108, 94], size: 9 }, { m: [44, 131], size: 9 }, { m: [98, 60], size: 9 },
    ],
    yard: [[[-138, -14], [-66, -52], [14, -84], [66, -92], [84, -92], [108, -30], [118, 20], [78, 108], [44, 132], [-14, 148], [-84, 122], [-112, 56]]],
    court: [[[46, 4], [60, -40], [68, -88], [84, -88], [104, -30], [102, 4]], [[-34, -4], [22, -4], [22, 32], [-34, 32]]],
    // suvi rov ispred Donzona i bedema Malog grada (4,5 m dubok, do 9 m sirok) i spoljni rov ispred prvog bedema
    moat: [
      { line: [[46, -62], [44, -44], [34, -14], [26, 6], [30, 24], [60, 26], [96, 27]], width: 9, dry: true },
      { line: [[-40, -88], [-76, -72], [-116, -54], [-158, -26], [-148, 6], [-136, 34], [-130, 60], [-128, 100], [-98, 136], [-52, 154], [-14, 166]], width: 10 },
    ],
    // potok i podnozje brega na istoku, prema Rasini
    water: [[[122, -200], [134, -110], [126, -40], [138, 20], [128, 80], [140, 200], [260, 200], [260, -200]]],
    gates: [
      { m: [-119, 34], dir: 'W', name: 'kapija spoljnog bedema' },
      { m: [-84, 50], dir: 'W', name: 'zapadna kapija Velikog grada' },
      { m: [72, 9], dir: 'S', name: 'ulaz u Mali grad pored Donžona, sa mostom preko suvog rova' },
    ],
    core: [82, -22],
    entry: [-184, 36],
    path: [[[-184, 36], [-122, 34]], [[-116, 34], [-88, 48]], [[-80, 48], [-44, 40], [20, 44], [70, 44], [72, 14]], [[72, 4], [80, -14]]],
    rise: [2, 3, 4, 4],
    hill: [{ m: [-62, 86], l: 6 }, { m: [-20, 96], l: 6 }, { m: [-8, 14], l: 5 }, { m: [40, 70], l: 4 }, { m: [70, 44], l: 3 }, { m: [20, -30], l: 4 }, { m: [-76, 48], l: 4 }],
    zgrade: [
      { kind: 'crkva', m: [-8, 13], rot: -Math.PI / 2 },
      { kind: 'dvor', m: [-26, 88] },
      { kind: 'kovacnica', m: [-60, 84] },
      { kind: 'bunar', m: [22, -26] },
      { kind: 'kasarna', m: [80, -66] },
    ],
    trees: 0.05,
    note: {
      izvor: 'OpenStreetMap (sačuvani bedemi, Donžon, Lazarica); krusevacgrad.rs (Narodni muzej: Mali i Veliki grad, suvi rov, zapadna kapija); lazarica.rs (300×200 m, Donžon preko 20 m, pokretni most, knežev dvor, kovačnica); mycity-military.com (N. Đokić: dvostruki bedem, pet manjih kula)',
      verno: 'Elipsa Velikog grada sa sačuvanim zapadnim i južnim bedemom, dvostruki bedem, jedina kapija na zapadu, Mali grad na severoistoku, nižem delu platoa, Donžon u njegovom uglu, suvi rov uz Donžon i bedeme, Lazarica u jezgru, knežev dvor i kovačnica na najvišem, jugozapadnom delu, cisterna severno van Malog grada',
      pretpostavka: 'Istočna strana, tok spoljnog bedema i njegova kapija nisu sačuvani, pa su povučeni uporedo sa unutrašnjim; mesto mosta i kapije Malog grada nije poznato (stavljeni uz Donžon); kasarna stoji na ostacima u Malom gradu; Rasina je u stvari oko 1,5 km istočno, a ovde je potok u podnožju brega',
    },
  },
  golubac: {
    at: [44.66116, 21.67838],
    scale: 2.4,
    pad: { n: 9, s: 14, e: 8, w: 8 },
    ground: 'T',
    only: [1220649149, 1220649154, 1220649148, 1220649150, 808073689, 879036973, 877802560, 808073336, 877802552, 877802553, 877802554, 877802555, 877802556, 877802557, 877802558, 877802559],
    round: [808073336, 877802554, 877802559],
    seal: [[[3, -52], [9, -41]], [[47, -41], [48, -52]], [[48, -52], [77, -49]], [[77, -49], [72, -36]], [[-29, -22], [-32, -16]]],
    flood: [[-20, -80]],
    rock: [[[50, -50], [76, -47], [66, -36], [52, -34]], [[80, -50], [120, -40], [120, 30], [60, 20], [66, -10]]],
    yard: [[[-52, 28], [-66, -8], [-32, -14], [-10, -4], [52, -8], [40, 22], [2, 42], [-34, 42]], [[-120, 48], [-75, 36], [-50, 34], [-10, 52], [10, 90], [-120, 90]]],
    court: [[[-28, -20], [2, -50], [10, -40], [48, -40], [60, -26], [52, -8], [-10, -4]]],
    gates: [
      { m: [-34, 40], dir: 'S', name: 'ulazna kapija' },
      { m: [26, -4], dir: 'S', name: 'prolaz u donji grad uz Dunav' },
    ],
    core: [14, -24],
    entry: [-40, 74],
    path: [[[-40, 74], [-34, 44]], [[-34, 34], [24, 6]]],
    trees: 0.01,
    note: {
      izvor: 'OpenStreetMap (zidine, kule, ulazna kapija, obala); en.wikipedia: Golubac Fortress; vreme.com: Golubačka tvrđava',
      verno: 'Devet kula i obla topovska kula na svojim mestima, Šešir-kula na najvišoj, istočnoj steni, zid koji deli donji grad uz Dunav od gornjeg, zaliv Dunava uz zapadnu kulu, palata uz reku',
      pretpostavka: 'Prolaz između gornjeg i donjeg grada je stavljen na sredinu pregradnog zida; prvobitna ulazna kapija je srušena 1930-ih, pa je mesto po obnovljenoj',
    },
  },
  maglic: {
    at: [43.61371, 20.55237],
    outer: { d: 9 },
    scale: 1.7,
    pad: { n: 14, s: 5, e: 6, w: 6 },
    ground: 'T',
    only: [174929135],
    court: [[[-10, -32], [28, -36], [44, -36], [44, -30], [33, -28], [27, -10], [0, 10], [-20, 34], [-34, 30], [-32, 14], [-10, -10]]],
    yard: [[[-14, -30], [10, -30], [14, -62], [-20, -62]]],
    towers: [
      { m: [37, -33], size: 14, keep: true },
      { m: [-10, -30] }, { m: [17, 0] }, { m: [-3, 14] }, { m: [-24, 37] }, { m: [-32, 32] }, { m: [-41, 28] }, { m: [-27, 3] },
    ],
    gates: [{ m: [1, -33], dir: 'N', name: 'severna kapija' }],
    core: [-19, 14],
    entry: [-3, -52],
    path: [[[-3, -52], [1, -36]], [[1, -28], [4, -14], [-16, 10]]],
    note: {
      izvor: 'OpenStreetMap (obris bedema i kula, kapija); N1 i ekapija.com (110 m dužine, osam kula, donžon iznad rova)',
      verno: 'Izduženi greben, sedam kula i donžon na severoistočnom kraju, severna kapija, šuma na strminama sa svih strana',
      pretpostavka: 'Spoljni pojas je pretpostavka; izvori pominju i drugu, manju kapiju, bez mesta, pa nije ucrtana; crkva i dvorac su samo dvorište',
    },
  },
  beograd: {
    at: [44.8235, 20.44973],
    outer: { d: 8 },
    scale: 6.5,
    pad: { n: 5, s: 8, e: 14, w: 6 },
    only: [450824126, 967197274, 972579833, 967193830, 967193392, 972579832],
    asWall: [450824126],
    towers: [{ m: [65, -20], size: 10 }, { m: [100, -152] }, { m: [188, -30] }, { m: [-50, 165] }, { m: [-172, 60] }],
    yard: [[[120, 20], [220, 20], [220, 190], [-60, 190], [0, 120]]],
    court: [[[-170, 40], [-140, -10], [-70, -60], [80, -178], [110, -150], [205, -30], [80, 40], [-30, 120], [-60, 170], [-110, 70]]],
    courtChar: '.',
    ground: '.',
    // Sava je zapadno, podno Donjeg grada
    water: [[[-420, 300], [-420, -420], [-215, -420], [-215, 60], [-190, 300]]],
    // bastionski front sa suvim rovom prema varosi
    moat: [{ line: [[125, -165], [235, -40], [130, 60], [20, 128]], width: 14, dry: true }],
    gates: [{ m: [70, 45], dir: 'S', name: 'Sahat i Barokna kapija' }],
    core: [40, -60],
    entry: [140, 130],
    path: [[[140, 130], [75, 75], [70, 48]], [[70, 40], [42, -50]]],
    trees: 0.05,
    note: {
      izvor: 'OpenStreetMap (Beogradska tvrđava, imenovane kapije i kule); en.wikipedia: Belgrade Fortress',
      verno: 'Oblik Gornjeg grada nad ušćem, ulaz kroz Sahat i Baroknu kapiju sa jugoistoka, Despotova, Defterdarova i Mala kapija na svojim mestima, Sava sa zapada, rov prema varoši',
      pretpostavka: 'Prikazan je Gornji grad, a spoljni pojas zamenjuje bastionski front: Donji grad i spoljni bastionski pojas sa Karađorđevom i Stambol kapijom ne staju u istu razmeru; ostale kapije su zatvorene',
    },
  },
  petrovaradin: {
    at: [45.25208, 19.86615],
    scale: 16,
    pad: { n: 3, s: 12, e: 4, w: 6 },
    only: [152795360, 93207140, 1302939527],
    asWall: [152795360],
    towerMax: 60,
    // Dunav sa severa i zapada; bedemi Gornje tvrdjave po polozaju imenovanih kapija
    flood: [[-650, 0]],
    bank: [[[-545, -760], [-560, -600]], [[-90, 760], [-60, 640]]],
    extra: [
      [[-235, 300], [-88, 219], [60, 120], [97, 0]],
      [[-50, 420], [176, 430], [400, 440], [540, 450]],
      [[-450, 60], [-430, -60], [-300, -60], [-188, -30], [-140, 60], [-152, 108], [-230, 180], [-300, 200]],
    ],
    court: [[[-440, 50], [-420, -50], [-190, -30], [-150, 100], [-230, 170], [-300, 190]]],
    towers: [{ m: [-188, -30], size: 20 }, { m: [-154, -270], size: 20 }],
    gates: [
      { m: [176, 430], dir: 'S', name: 'kapija „Hornverk“' },
      { m: [-88, 219], dir: 'S', name: 'Kamenička kapija' },
      { m: [-152, 108], dir: 'E', name: 'Molinarijeva kapija' },
    ],
    open: [{ m: [160, 625], r: 75 }],
    core: [-290, 60],
    entry: [170, 760],
    trees: 0.02,
    note: {
      izvor: 'OpenStreetMap (zvezdasti obris bedema, Dunav, imenovane kapije)',
      verno: 'Zvezdasti obris cele tvrđave, Dunav sa zapada, Hornverk na jugu, redosled i položaj kapija Hornverk, Kamenička i Molinarijeva, Beogradska kapija na severu',
      pretpostavka: 'Unutrašnji bedemi Gornje tvrđave nisu ucrtani u OSM-u, pa su povučeni kroz položaje kapija; rovovi i podzemni hodnici nedostaju',
    },
  },
  bac: {
    at: [45.39288, 19.22164],
    inner: { w: 9, h: 8, dir: 'S' },
    scale: 2,
    pad: { n: 7, s: 12, e: 7, w: 7 },
    skip: [],
    round: true,
    towers: [{ m: [16, -10], size: 12, keep: true }, { m: [-27, -58], size: 14 }, { m: [-47, 24], size: 14, round: true }, { m: [48, -6], size: 14, round: true }],
    seal: [[[-4, 16], [8, 14]], [[-34, -52], [-28, -52]]],
    yard: [[[-34, -54], [10, -56], [46, -12], [38, 0], [6, 14], [-42, 18]]],
    // rukavac Mostonge oko cele tvrdjave
    moat: [{ line: [[-12, 34], [-62, 44], [-70, 20], [-50, -66], [14, -76], [70, -14], [58, 14], [26, 28], [-12, 34]], width: 13 }],
    gates: [{ m: [2, 16], dir: 'S', name: 'ulaz od barbakana' }],
    core: [-14, -26],
    entry: [16, 82],
    path: [[[16, 82], [6, 50], [2, 20]], [[2, 12], [-12, -20]]],
    note: {
      izvor: 'OpenStreetMap (bedemi, kule, donžon, barbakan); en.wikipedia i vreme.com: Bač (četiri kule i donžon, most i ulazna kula, rukavac Mostonge)',
      verno: 'Nepravilan petougao, dve oble i četvrtasta ugaona kula, donžon u dvorištu, ulaz sa juga preko barbakana i mosta',
      pretpostavka: 'Ograđeno dvorište oko izvora je pretpostavka; voda je vraćena oko cele tvrđave, jer je rukavac danas isušen; širina rova je procena',
    },
  },
  ram: {
    at: [44.8125, 21.33073],
    outer: { d: 9 },
    scale: 1.25,
    pad: { n: 6, s: 9, e: 16, w: 7 },
    only: [535685234],
    asWall: [535685234],
    towerMax: 10,
    towers: [{ m: [-59.5, -39.5], size: 7, round: true }, { m: [-38, -51], size: 6 }, { m: [-21, -37.5], size: 6 }, { m: [-15, -16.5], size: 6 }, { m: [-30, -2.5], size: 9, keep: true }],
    court: [[[-56, -40], [-40, -46], [-27, -38], [-18, -16], [-34, -7]]],
    flood: [[-79, 0]],
    bank: [[[-66, -72], [-60, -90]], [[-52, 20], [-49, 80]]],
    gates: [{ m: [-20, -9], dir: 'S', name: 'ulaz uz glavnu kulu' }],
    moat: [{ line: [[-64, -52], [-42, -63], [-24, -62], [-8, -40], [0, -14], [-14, 6], [-32, 12]], width: 3, dry: true }],
    core: [-41, -30],
    entry: [-2, 22],
    path: [[[-2, 22], [-20, -6]]],
    note: {
      izvor: 'OpenStreetMap (bedemi, pet kula, obala Dunava); vreme.com i danas.rs: Ram (petougao, suvi rov, ulaz kroz glavnu kulu na jugozapadu)',
      verno: 'Petougaona osnova, pet kula, Dunav odmah ispod zapadnog zida, rov sa kopnene strane, izvor u sredini dvorišta',
      pretpostavka: 'Spoljni pojas iza rova je pretpostavka; ulaz je vodio kroz samu glavnu kulu, sa više skretanja; ovde je kapija odmah uz nju',
    },
  },
  ...OSTALE,
};

// Koliko je nacrt stvaran: plan = obris iz OpenStreetMap-a, opis = sastavljen po merama i opisu iz izvora,
// pretpostavka = plan nije sacuvan ili nije nadjen (samo polozaj i pojedini podaci su stvarni)
export const VRSTA = { plan: 'po planu', opis: 'po opisu', pretpostavka: 'pretpostavka' };
export const vrstaNacrta = id => (NACRT[id].trag ? 'pretpostavka' : NACRT[id].osm === false ? 'opis' : 'plan');
