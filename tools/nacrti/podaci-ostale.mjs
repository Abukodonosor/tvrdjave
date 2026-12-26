// Nacrti manjih tvrdjava. Obris je u metrima (x istok, y jug, nula je `at`), prenet iz OpenStreetMap linija kad ih ima
// (`osm`), inace sastavljen iz opisa u navedenim izvorima; sta je pretpostavka pise u note.
const W = 'https://sr.wikipedia.org/wiki/';
const K = 'spoljni pojas sa kapijom je pretpostavka (radi više prstenova u igri)';
// obris: zatvoren bedem; `walls`: pregradni zidovi
// trag: plan nije sacuvan ili nije nadjen, pa je raspored pretpostavka
const grad = (at, scale, obris, { walls = [], osm = true, trag = false, izvor, verno, pret, ...o }) => ({
  at, scale, only: [], extra: [[...obris, obris[0]], ...walls], yard: [obris], trees: 0.05,
  ...(osm ? {} : { osm: false }),
  ...o,
  trag,
  note: { izvor: (osm ? 'OpenStreetMap (obris bedema i kula); ' : '') + izvor, verno, pretpostavka: pret },
});
const oval = (rx, ry, n = 14, x = 0, y = 0) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * Math.PI * 2) * rx, y + Math.sin((i / n) * Math.PI * 2) * ry].map(v => Math.round(v * 10) / 10));
const T = (...l) => l.map(([x, y, size = 9, f = '']) => ({ m: [x, y], size, round: f.includes('o'), keep: f.includes('d') }));
// pravilna bastionska osnova: n strana, poluprecnik kurtine r, vrh bastiona R
const bastioni = (n, r, R) => Array.from({ length: n }, (_, i) => [[-0.16, r], [-0.1, (r + R) / 2], [0, R], [0.1, (r + R) / 2], [0.16, r]].map(([t, q]) => [Math.cos(((i + 0.5 + t) / n) * Math.PI * 2) * q, Math.sin(((i + 0.5 + t) / n) * Math.PI * 2) * q].map(v => Math.round(v)))).flat();

export const OSTALE = {
  nis: grad([43.32592, 21.89572], 9.5, [[-365, 128], [-335, 65], [-312, 68], [-285, -62], [-303, -72], [-303, -135], [-260, -138], [-245, -117], [-207, -142], [-198, -168], [-168, -160], [-127, -188], [-138, -215], [-115, -265], [-70, -250], [-64, -232], [0, -245], [45, -240], [68, -293], [102, -272], [120, -238], [150, -260], [205, -267], [180, -208], [287, -142], [305, -158], [367, -135], [302, -95], [218, 0], [226, 18], [198, 45], [160, 100], [166, 145], [118, 175], [107, 218], [12, 266], [-40, 288], [-80, 268], [-103, 162], [-175, 156], [-258, 125], [-268, 145]], {
    ditch: { from: 2.2, to: 4.4 }, outer: { d: 7 }, pad: { n: 2, s: 3, e: 2, w: 2 }, water: [[[-700, 470], [-100, 425], [300, 440], [800, 400], [800, 470], [300, 505], [-100, 490], [-700, 540]]],
    far: true, gates: [{ m: [-32, 283], dir: 'S', name: 'Stambol kapija' }], core: [-10, -60], entry: [-32, 545], path: [[[-32, 545], [-32, 300]], [[-32, 270], [-10, -40]]],
    towers: T([-92, 215, 10], [215, -20, 10], [100, -245, 10]), rise: [2, 3, 5, 5],
    izvor: `${W}Нишка_тврђава`, verno: 'Nepravilni bastionski obris iz 1719–1723, Stambol kapija na jugu prema mostu na Nišavi, Beogradska, Jagodinska i Vidinska kapija kao kule na svojim mestima, vodeni rov', pret: 'Ulaz je samo kroz Stambol kapiju; spoljni nasip iza rova je pojednostavljen; raspored zgrada nije stvaran',
  }),
  fetislam: grad([44.61575, 22.60174], 5.6, [[-135, -247], [-195, -120], [-285, -20], [-280, -8], [-183, 45], [-118, 117], [-42, 158], [28, 240], [40, 248], [145, 233], [147, 213], [205, 214], [207, 231], [245, 232], [247, 196], [232, 188], [258, 82], [275, 85], [288, 50], [257, 30], [245, 40], [88, -98], [30, -155]], {
    walls: [[[-46, -196], [-44, -98], [14, -22], [100, -86]]], pad: { n: 3, s: 5, e: 3, w: 3 },
    water: [[[-420, -430], [-250, -345], [-125, -268], [32, -172], [100, -104], [262, 18], [306, 50], [292, 92], [262, 190], [262, 260], [420, 330], [560, 330], [560, -430]]], ditch: { from: 2.4, to: 4.6, dry: true },
    gates: [{ m: [96, 240], dir: 'S', name: 'Varoš kapija' }, { m: [-16, -62], dir: 'S', name: 'kapija Malog grada' }], core: [22, -98], entry: [96, 330], path: [[[96, 330], [96, 250]], [[96, 228], [-10, -40]]],
    towers: T([-46, -98, 9, 'o'], [14, -24, 9, 'o'], [96, -90, 9, 'o'], [30, -150, 9, 'o'], [-165, 28], [240, 205], [-240, -14], [-140, -225], [270, 60]), rise: [2, 3, 5, 5],
    izvor: `Saopštenja XVIII (1986), heritage.gov.rs; ${W}Фетислам`, verno: 'Bastionski Veliki grad uz Dunav, Mali grad na obali sa oblim kulama, Varoš kapija na jugu, suvi rov sa kopna', pret: 'Mali grad je uvećan (stvarno 90×60 m) da bi u njemu moglo da se bori; kapije Orospi i Dunavska su zatvorene',
  }),
  manasija: grad([44.10083, 21.46966], 2, [[-15, -47], [10, -52], [35, -54], [47, -21], [43, -2], [50, 3], [30, 24], [37, 30], [13, 46], [18, 54], [8, 50], [-4, 55], [-6, 62], [-12, 60], [-10, 52], [-33, 24], [-42, 8], [-40, -18], [-28, -35]], {
    ditch: { from: 3, to: 5.4, dry: true }, outer: { d: 9 }, gates: [{ m: [-37, 14], dir: 'W', name: 'kapija između dve kule' }], core: [2, -30], entry: [-100, 14], path: [[[-100, 14], [-40, 14]], [[-32, 14], [0, -20]]],
    towers: T([-22, -43, 16, 'd'], [-48, -16, 10], [4, -57], [31, -58], [50, 2], [34, 31], [17, 56], [-8, 62], [-32, 42], [-24, 52]), zgrade: [{ kind: 'crkva', m: [12, 2], rot: -Math.PI / 2 }], court: [[[-10, -40], [30, -40], [36, 10], [-10, 24]]],
    izvor: `Saopštenja XXIV (1992), heritage.gov.rs; ${W}Манастир_Манасија`, verno: 'Obzidje sa jedanaest kula, Despotova kula (14,5×14,5 m) kao donžon na severozapadu, rov, niži spoljni zid, crkva u sredini', pret: 'Strana kapije nije navedena u izvorima (stavljena na zapad, gde su kule najgušće); spoljni zid je odmaknut da se između njega i rova može boriti',
  }),
  ravanica: grad([43.97271, 21.49677], 1.6, [[-20, -36], [-8, -39], [14, -32], [28, -28], [33, 0], [33, 30], [27, 38], [-9, 41], [-15, 39], [-25, 34], [-28, 22], [-30, 12], [-30, -8], [-28, -16]], {
    outer: { d: 9 }, gates: [{ m: [-30, 3], dir: 'W', name: 'glavna kapija' }], core: [2, -18], entry: [-80, 3], path: [[[-80, 3], [-34, 3]], [[-24, 3], [0, -10]]],
    towers: T([18, -12, 12, 'd'], [-22, -40], [13, -39], [-34, -14], [-34, 19], [-13, 43], [32, 38]), zgrade: [{ kind: 'crkva', m: [4, 14], rot: -Math.PI / 2 }],
    izvor: `Saopštenja VII (1966), heritage.gov.rs; ${W}Манастир_Раваница`, verno: 'Obris sa sedam kula, glavna kapija na zapadu, crkva u dvorištu, Lazareva kula kao donžon', pret: `Istočni bedem je sačuvan samo delom; ${K}`,
  }),
  dijana: grad([44.65374, 22.5445], 2.4, [[-30, -86], [-16, -84], [66, -34], [72, -22], [12, 82], [0, 87], [-86, 34], [-94, 20], [-40, -78]], {
    outer: { d: 8 }, ditch: { from: 3, to: 5, dry: true }, water: [[[-200, -210], [30, -150], [110, -92], [200, -20], [260, -20], [260, -260], [-200, -260]]],
    reka: ['N'], gates: [{ m: [-44, 60], dir: 'S', name: 'južna kapija između oblih kula' }], core: [-6, -22], entry: [-44, 150], path: [[[-44, 150], [-44, 66]], [[-44, 54], [-10, -10]]],
    towers: T([-28, -84], [70, -28], [6, 86], [-92, 24], [20, -62], [-50, -54, 9, 'o'], [-66, -20], [-68, 45], [48, 18], [-16, 76, 9, 'o']),
    izvor: `${W}Дијана_(тврђава)`, verno: 'Zaobljen pravougaonik rimskog kastela, kule na uglovima i stranama, južna kapija između oblih kula, Dunav na severu', pret: `Od četiri kapije otvorena je južna, odakle je pretila opasnost; rov nije potvrđen; ${K}`,
  }),
  gamzigrad: grad([43.89891, 22.18598], 3.2, [[-120, -66], [-60, -84], [-10, -100], [60, -82], [118, -60], [122, 0], [114, 58], [60, 76], [12, 95], [-60, 80], [-114, 66], [-124, 0]], {
    osm: false, walls: [[[-92, -48], [-8, -73], [90, -44], [92, 0], [87, 42], [10, 70], [-88, 48], [-94, 0], [-92, -48]]], gates: [{ m: [121, 0], dir: 'E', name: 'istočna kapija spoljnog bedema' }, { m: [92, 0], dir: 'E', name: 'istočna kapija starijeg bedema' }],
    core: [-44, -18], entry: [190, 0], path: [[[190, 0], [124, 0]], [[116, 0], [96, 0]], [[86, 0], [-36, -16]]],
    towers: T([-120, -66, 14, 'o'], [-62, -84, 14, 'o'], [-10, -100, 14, 'o'], [58, -83, 14, 'o'], [118, -60, 14, 'o'], [114, 58, 14, 'o'], [60, 77, 14, 'o'], [12, 95, 14, 'o'], [-60, 81, 14, 'o'], [-114, 66, 14, 'o'], [-124, 0, 14, 'o']), zgrade: [{ kind: 'dvor', m: [-58, -40] }],
    izvor: `${W}Гамзиград; en.wikipedia.org/wiki/Gamzigrad`, verno: 'Dva uporedna bedema (stariji unutrašnji, mlađi spoljni sa ogromnim višestranim kulama), romboidan oblik oko 240×190 m, istočna i zapadna kapija, palata na severozapadu', pret: 'Tlocrta u OSM-u nema, pa je obris sastavljen po merama iz izvora; od dvadeset kula ucrtano je jedanaest; zapadna kapija je zatvorena',
  }),
  sabac: grad([44.76421, 19.70356], 1.35, [[-12, -33], [29, 0], [14, 32], [-31, 10]], {
    outer: { d: 9 }, ditch: { from: 2.8, to: 5 }, water: [[[-60, -140], [-10, -84], [22, -58], [60, -8], [110, 60], [200, 60], [200, -160]]],
    gates: [{ m: [-8, 22], dir: 'S', name: 'kapija južnog bedema' }], core: [0, -5], entry: [-8, 80], path: [[[-8, 80], [-8, 26]]],
    towers: T([-12, -34, 12, 'o'], [31, 0, 12, 'o'], [14, 34, 12, 'o'], [-33, 10, 12, 'o']),
    izvor: `${W}Шабачка_тврђава`, verno: 'Pravilan četvorougao sa četiri oble ugaone kule, Sava na severoistoku', pret: 'Severnu polovinu je odnela Sava, pa je dopunjena; spoljni pojas zamenjuje zvezdastu fortifikaciju čiji raspored nije poznat; mesto kapije i rov su pretpostavka',
  }),
  stalac: grad([43.67054, 21.40429], 1.5, [[-30, -12], [13, -44], [30, -18], [30, -6], [14, 26], [1, 35], [-25, 35]], {
    outer: { d: 11 }, ditch: { from: 3, to: 5.4, dry: true }, water: [[[92, -160], [96, -20], [76, 50], [90, 160], [220, 160], [220, -160]]],
    reka: ['E'], gates: [{ m: [-28, 12], dir: 'W', name: 'most i kapija Malog grada' }], core: [2, -14], entry: [-96, 12], path: [[[-96, 12], [-32, 12]], [[-22, 12], [0, -8]]],
    towers: T([10, 35, 12, 'd']), zgrade: [{ kind: 'dvor', m: [0, 12] }], rise: [2, 3, 5, 5],
    izvor: `${W}Тврђава_Сталаћ; jabooka.org.rs (Arheološka nalazišta)`, verno: 'Obris Malog grada, donžon na jugoistoku, palata u dvorištu, pokretni most između Velikog i Malog grada, bez drugih kula, Južna Morava ispod kule', pret: 'Veliki grad (ukupno 400×200 m) nije ucrtan u OSM-u: ovde je pojas oko Malog; strana mosta nije poznata',
  }),
  koznik: grad([43.45498, 20.94081], 1.05, [[-24, -27], [-6, -30], [3, -31], [15, -32], [26, -25], [3, -2], [-14, 6], [-9, 19], [-21, 27], [-26, 12], [-27, -4]], {
    outer: { d: 8 }, gates: [{ m: [12, -32], dir: 'N', name: 'severoistočna kapija' }], core: [-12, -13], entry: [12, -80], path: [[[12, -80], [12, -35]], [[12, -29], [-8, -16]]], trees: 0.12, rim: '#',
    towers: T([-1, -29, 10, 'd'], [-26, -25], [27, -26], [4, 0], [-6, 20], [-23, 29], [-28, 2]), rise: [2, 3, 5, 5],
    izvor: `${W}Тврђава_Козник; tvrdjave.rs/en/koznik-2`, verno: 'Nepravilan obris 58×44 m, donžon na sredini severnog bedema, četvrtaste kule, kapija na severnom bedemu', pret: `Podgrađe na jugu nije ucrtano; ${K}`,
  }),
  'markovo-kale': grad([42.58165, 21.88853], 1.65, [[6, -58], [3, -20], [4, 0], [6, 30], [8, 40], [4, 50], [-9, 56], [-27, 62], [-38, 40], [-40, 13], [-34, -15], [-22, -45], [-8, -58]], {
    walls: [[[4, -6], [-37, -6]]], pad: { n: 5, s: 5, e: 8, w: 8 }, rock: [[[-10, -90], [-24, -48], [-36, -16], [-42, 13], [-40, 42], [-30, 66], [-46, 110], [-140, 110], [-140, -90]]],
    outer: { d: 9 }, gates: [{ m: [-12, 58], dir: 'S', name: 'južna kapija sa rampom' }, { m: [-16, -6], dir: 'S', name: 'kapija Gornjeg grada' }], core: [-14, -30], entry: [-12, 110], path: [[[-12, 110], [-12, 60]], [[-12, 52], [-16, -2]]],
    towers: T([0, -52, 12, 'd'], [8, 42]), zgrade: [{ kind: 'crkva', m: [-18, 22], rot: -Math.PI / 2 }, { kind: 'bunar', m: [-24, -20] }], rise: [2, 3, 5, 6],
    izvor: `srbija3d.rs/EN/lokacija_17; ${W}Марково_кале`, verno: 'Izdužen trougao, istočni i južni bedem, litica na zapadu, donžon na severu, ugaona kula na jugoistoku, Gornji i Donji grad, krstoobrazna crkva, cisterna gore', pret: `Severni deo je proširen da bi stala borba; mesto pregrade Gornjeg i Donjeg grada je procena; ${K}`,
  }),
  prokuplje: grad([43.22712, 21.57841], 1.75, [[42, -10], [22, 14], [2, 30], [-16, 38], [-32, 50], [-32, 64], [-17, 68], [-3, 68], [10, 60], [20, 48], [36, 36], [50, 20], [52, 0]], {
    walls: [[[50, 18], [80, 30], [88, 70], [48, 117], [20, 96], [-3, 68]]], pad: { n: 5, s: 5, e: 5, w: 5 }, ditch: { from: 2.8, to: 5, dry: true }, outer: { d: 9 },
    water: [[[-260, -120], [-60, -100], [-78, 20], [-80, 90], [-30, 170], [70, 190], [70, 260], [-260, 260]]],
    reka: ['W', 'S'], gates: [{ m: [85, 52], dir: 'E', name: 'kapija podgrađa' }, { m: [22, 47], dir: 'S', name: 'kapija gornjeg grada' }], core: [-8, 52], entry: [150, 52], path: [[[150, 52], [88, 52]], [[80, 52], [24, 62]], [[20, 42], [-2, 50]]],
    yard: [[[42, -10], [-32, 50], [-32, 64], [-3, 68], [20, 96], [48, 117], [88, 70], [80, 30], [52, 0]]],
    towers: T([42, 10, 11, 'd'], [48, 116], [88, 70], [20, 96]), rise: [2, 3, 4, 6],
    izvor: `srbija3d.rs/EN/lokacija_10; en.wikipedia.org/wiki/Prokuplje_Fortress`, verno: 'Izduženi gornji grad na grebenu, podgrađe na jugoistoku sa tri kule, donžon uz ulaz, suvi rov sa istoka, Toplica oko brda', pret: `Kula Jug Bogdana dole uz Toplicu je van bojišta; drugo podgrađe je pojednostavljeno u spoljni pojas; gornji grad je nešto proširen`,
  }),
  kurvingrad: grad([43.22144, 21.84506], 1.2, [[-37, -22], [-22, -37], [8, -36], [27, -6], [33, 35], [2, 38], [-28, 12]], {
    walls: [[[-6, 0], [28, 0]], [[-6, 0], [0, 38]]], ditch: { from: 2.8, to: 5, dry: true }, outer: { d: 9 },
    gates: [{ m: [-6, -37], dir: 'N', name: 'glavna kapija' }, { m: [9, 0], dir: 'N', name: 'kapija Malog grada' }], core: [14, 18], entry: [-6, -90], path: [[[-6, -90], [-6, -40]], [[-6, -33], [9, -4]]],
    towers: T([26, 28, 10, 'd'], [-32, -33], [32, 14], [34, 34], [-28, 12]), rise: [2, 3, 4, 6],
    izvor: `${W}Копријан`, verno: 'Nepravilan četvorougao oko 80×50 m, Mali grad uz istočni bedem, jedna kapija na severu, suvi rov sa svih strana', pret: `Zapadni bedem nije ucrtan u OSM-u, pa je povučen po opisu; opis kula u izvoru je protivrečan; ${K}`,
  }),
  zemun: grad([44.84831, 20.40976], 1, [[-22, -9], [6, -23], [23, 8], [-7, 21]], {
    outer: { d: 10 }, water: [[[62, -160], [66, -20], [78, 60], [70, 160], [220, 160], [220, -160]]], reka: ['E'], gates: [{ m: [6, 16], dir: 'S', name: 'kapija citadele' }], core: [0, -5], entry: [6, 62], path: [[[6, 62], [6, 20]]],
    towers: T([-23, -9, 11, 'o'], [8, -24, 11, 'o'], [25, 9, 11, 'o'], [-8, 23, 11, 'o']), rise: [2, 3, 5, 5],
    izvor: `${W}Земунска_тврђава`, verno: 'Četvorougaona citadela sa četiri velike oble ugaone kule, Dunav ispod', pret: 'Milenijumska kula iz 1896. je izostavljena jer nije srednjovekovna; mesto kapije nije poznato; spoljni grad je postojao, ali mu raspored nije poznat',
  }),
  kulic: grad([44.71466, 21.02928], 1.9, oval(42, 42, 6), {
    ditch: { from: 2.6, to: 5 }, outer: { d: 9 }, water: [[[-200, -170], [-20, -112], [80, -84], [98, 20], [90, 200], [240, 200], [240, -240], [-200, -240]]],
    reka: ['N', 'E'], gates: [{ m: [0, 36], dir: 'S', name: 'južna kapija' }], core: [0, -8], entry: [0, 110], path: [[[0, 110], [0, 40]]], towers: T([-21, -36], [21, -36], [42, 0], [-42, 0]),
    izvor: `${W}Тврђава_Кулич`, verno: 'Šestougaon oblik prečnika oko 70 m, vodeni rov povezan sa Dunavom, ušće Morave na istoku', pret: 'Slabo istraženo: kule, strane dve kapije i nasip iza rova su pretpostavka',
  }),
  kupinik: grad([44.69774, 20.0343], 1.55, [[17, -36], [33, 20], [-17, 37], [-34, -18]], {
    ditch: { from: 3, to: 5.4 }, outer: { d: 9 }, gates: [{ m: [25, -8], dir: 'E', name: 'istočna kapija' }], core: [-8, -4], entry: [86, -8], path: [[[86, -8], [28, -8]], [[20, -8], [0, -4]]],
    towers: T([17, -37, 11, 'o'], [34, 21, 11, 'o'], [-17, 38, 11, 'o'], [-35, -19, 11, 'o']), zgrade: [{ kind: 'dvor', m: [-10, 18] }],
    izvor: `${W}Тврђава_Купиник_у_Купинову; tvrdjave.rs/kupinik`, verno: 'Četvorougao 57×57 m sa četiri isturene ugaone kule, jedina kapija na sredini severoistočne strane sa pokretnim mostom, vodeni rov i Obedska bara', pret: `Severna i istočna kula su u stvari šestougaona i osmougaona; položaj dvora unutra nije poznat; ${K}`,
  }),
  vrdnik: grad([45.14399, 19.77525], 1.3, [[-28, -22], [4, -26], [20, -18], [29, -6], [29, 6], [20, 18], [4, 26], [-28, 22]], {
    ditch: { from: 2.8, to: 5, dry: true }, outer: { d: 10 }, gates: [{ m: [29, 0], dir: 'E', name: 'istočna kapija sa pokretnim mostom' }], core: [2, 2], entry: [82, 0], path: [[[82, 0], [32, 0]], [[25, 0], [8, 2]]],
    towers: T([-17, 0, 13, 'd'], [28, 12], [28, -12]), rise: [2, 3, 5, 5], rim: 'T', trees: 0.12,
    izvor: `tvrdjave.rs/en/vrdnik-tower; ${W}Врдничка_кула`, verno: 'Izdužena polukružna osnova oko 50×60 m, donžon visok 18 m na najvišoj tački, istočna kapija sa mostom preko suvog rova, podgrađe ograđeno zidom ispred ulaza', pret: 'Podgrađe je u igri pojas oko cele tvrđave; zgrade unutra nisu poznate',
  }),
  vrsac: grad([45.1231, 21.3245], 0.72, [[-23, -9], [23, -9], [23, 9], [-23, 9]], {
    osm: false, walls: [[[0, -9], [0, 9]]], outer: { d: 9 }, gates: [{ m: [-13, -9], dir: 'N', name: 'severna kapija' }, { m: [0, 0], dir: 'W', name: 'prolaz u istočno dvorište' }], core: [11, -1], entry: [-13, -34], path: [[[-13, -34], [-13, -10]], [[-13, -6], [-2, 0]]],
    towers: T([22, 0, 9, 'd'], [-23, 0, 10, 'o']), zgrade: [{ kind: 'dvor', m: [8, 6] }, { kind: 'bunar', m: [16, 6] }], rise: [2, 3, 5, 6], trees: 0.1,
    izvor: `${W}Вршачка_кула`, verno: 'Osnova 46×18 m, donžon u sredini istočnog bedema, obla kula na zapadu, severna kapija, pregradni zid koji deli dvorište, palata uz južni bedem, cisterna', pret: `Mesto prolaza u pregradnom zidu; ${K}`,
  }),
  pancevo: grad([44.8706, 20.6403], 3.4, bastioni(4, 66, 108), {
    osm: false, ditch: { from: 2.6, to: 4.8 }, outer: { d: 8 }, water: [[[-400, 260], [-215, 200], [-190, 0], [-215, -260], [-400, -260]]], reka: ['W'], gates: [{ m: [0, 66], dir: 'S', name: 'južna kapija' }], core: [0, -22], entry: [0, 172], path: [[[0, 172], [0, 70]], [[0, 60], [0, -8]]],
    towers: T([76, 76], [-76, 76], [-76, -76], [76, -76]),
    trag: true, izvor: `${W}Панчево; en.wikipedia.org/wiki/List_of_fortifications_in_Serbia`, verno: 'Bastionska tvrđava iz 1716–1720. na Tamišu', pret: 'Plan nije pronađen u dostupnim izvorima: broj bastiona, kapija, rov i mere su verodostojna pretpostavka po uzoru na tvrđave istog doba',
  }),
  kovin: grad([44.7415, 20.9705], 2.9, [[-75, -66], [75, -66], [75, 64], [-75, 64]], {
    osm: false, open: [{ m: [0, 64], r: 13 }], walls: [[[-75, 64], [-62, 86]], [[75, 64], [62, 86]], [[-62, 86], [62, 86], [40, 130], [6, 158], [-34, 130], [-62, 86]]], moat: [{ line: [[-120, 75], [120, 75]], width: 12, dry: true }], pad: { n: 5, s: 6, e: 8, w: 8 },
    yard: [[[-75, -66], [75, -66], [75, 64], [62, 86], [40, 130], [6, 158], [-34, 130], [-62, 86], [-75, 64]]], water: [[[-300, -10], [-108, -20], [-100, 90], [-66, 150], [6, 186], [70, 150], [100, 90], [108, -20], [300, -10], [300, 300], [-300, 300]]],
    outer: { d: 9 }, gates: [{ m: [0, -66], dir: 'N', name: 'severna kapija' }, { m: [0, 86], dir: 'N', name: 'most u južni deo' }], core: [2, 112], entry: [0, -140], path: [[[0, -140], [0, -70]], [[0, -60], [0, 82]]],
    towers: T([-75, -66], [75, -66], [75, 64], [-75, 64], [6, 156]), rise: [2, 3, 4, 5],
    izvor: 'tvrdjave.rs/en/kovin-2', verno: 'Severni pravougaonik oko 150×130 m sa jednom kapijom na severu, južni trougao, rov između njih, močvara sa tri strane', pret: `Kule osim jedne nisu poznate; duža osa je ispravljena; ${K}`,
  }),
  'vidin-grad': grad([44.655, 19.31], 1.05, oval(25, 25, 16), {
    osm: false, ditch: { from: 3, to: 5.4, dry: true }, outer: { d: 9 }, gates: [{ m: [0, 25], dir: 'S', name: 'južna kapija' }], core: [0, -6], entry: [0, 74], path: [[[0, 74], [0, 28]]], towers: T([-24, -8], [24, -8]), trees: 0.12, rise: [2, 3, 5, 5],
    izvor: `${W}Видин_град`, verno: 'Kružan plato prečnika oko 50 m, prstenast suvi rov, bar dve kule', pret: `Strana kapije i mesto kula nisu poznati; ${K}`,
  }),
  'kula-nenadovica': grad([44.277, 19.898], 0.95, [[-22, -22], [22, -22], [22, 22], [-22, 22]], {
    osm: false, ditch: { from: 2.8, to: 5, dry: true }, outer: { d: 8 }, gates: [{ m: [0, 22], dir: 'S', name: 'kapija šanca' }], core: [2, 0], entry: [0, 66], path: [[[0, 66], [0, 24]]], towers: T([-8, -10, 10, 'd'], [-22, -22], [22, -22], [22, 22], [-22, 22]),
    trag: true, izvor: `${W}Кула_Ненадовића`, verno: 'Usamljena četvrtasta kula 9,8×9,8 m, visoka 17,5 m, na brdu Kličevac (ovde donžon)', pret: 'Kula je stajala sama: šanac i bedemi oko nje su pretpostavka po ustaničkim šančevima',
  }),
  zrnov: grad([44.6883, 20.5152], 1.35, [[-36, -28], [-24, -40], [-6, -32], [26, -8], [32, 14], [10, 22], [-22, -2]], {
    osm: false, walls: [[[-36, -28], [-44, 0], [-40, 30], [-12, 48], [20, 46], [32, 14]]], yard: [[[-36, -28], [-24, -40], [26, -8], [32, 14], [20, 46], [-12, 48], [-40, 30], [-44, 0]]],
    ditch: { from: 2.8, to: 5, dry: true }, outer: { d: 9 }, gates: [{ m: [-43, 14], dir: 'W', name: 'ulaz u Donji grad' }, { m: [-4, 12], dir: 'S', name: 'kapi-kula Malog grada' }], core: [4, -8], entry: [-104, 14], path: [[[-104, 14], [-46, 14]], [[-38, 14], [-8, 26]]],
    towers: T([-30, -34, 14, 'o'], [2, -28, 9, 'o'], [30, 4, 9, 'o'], [10, 24], [-42, 28], [20, 46]), rise: [2, 3, 4, 6], trees: 0.12,
    izvor: `${W}Жрнов`, verno: 'Izdužen petougaoni Mali grad, jaka obla kula na severozapadu, Donji grad sa zapada i juga, ulaz na jugozapadu, kapi-kula na južnom uglu, suvi rov oko cele tvrđave', pret: `Mere delova nisu navedene (ukupno oko 3.500 m²); tvrđava je minirana 1934; ${K}`,
  }),
  'trojanov-grad': grad([44.6, 19.5], 1.5, [[-34, -26], [34, -26], [34, 26], [-34, 26]], {
    osm: false, ditch: { from: 3, to: 5.4, dry: true }, outer: { d: 9 }, inner: { w: 9, h: 8, dir: 'S' }, gates: [{ m: [0, 26], dir: 'S', name: 'južna kapija' }], core: [4, -8], entry: [0, 90], path: [[[0, 90], [0, 30]]], towers: T([-34, -26], [34, -26], [34, 26], [-34, 26]), trees: 0.14,
    trag: true, izvor: `${W}Тројанов_град`, verno: 'Rimsko utvrđenje na mestu starije gradine sa bedemom i rovom okolo', pret: 'Oblik, mere, kule i kapije nisu poznati (vidi se samo ostatak bedema): četvorougao je pretpostavka po rimskim utvrđenjima istog doba',
  }),
  'jerinin-trstenik': grad([43.62, 21.0], 1.8, [[-60, -6], [-24, -22], [56, -14], [62, -6], [22, 16], [-20, 22]], {
    osm: false, walls: [[[-60, -6], [-84, 20], [-58, 56], [0, 54], [2, 19]]], yard: [[[-60, -6], [-24, -22], [56, -14], [62, -6], [22, 16], [0, 54], [-58, 56], [-84, 20]]], ditch: { from: 2.8, to: 5, dry: true }, outer: { d: 8 }, water: [[[-300, -120], [0, -100], [300, -120], [300, -260], [-300, -260]]],
    reka: ['N'], gates: [{ m: [-30, 55], dir: 'S', name: 'kapija Donjeg grada' }, { m: [-12, 21], dir: 'S', name: 'kapija Gornjeg grada' }], core: [6, -2], entry: [-30, 118], path: [[[-30, 118], [-30, 58]], [[-30, 50], [-12, 25]]], towers: T([-58, -6], [58, -10], [-84, 20]), rise: [2, 3, 4, 6],
    izvor: `tvrdjave.rs/grabovac; ${W}Јеринин_Град_(моравски)`, verno: 'Gornji grad kao „brod” oko 120×40 m, trapezasti Donji grad sa jugozapada (jedini prilaz) i rov uz njega, dve kule gore, Zapadna Morava na severu', pret: `Mesta kapija nisu poznata; treća kula nad rekom je izostavljena; ${K}`,
  }),
  becej: grad([45.5925, 20.12], 2.3, [[-50, -46], [0, -39], [50, -46], [44, 0], [50, 46], [0, 39], [-50, 46], [-44, 0]], {
    osm: false, ditch: { from: 2.6, to: 5.4 }, outer: { d: 9 }, water: [[[-260, -260], [-110, -260], [-98, 0], [-110, 260], [-260, 260]]], reka: ['W'], gates: [{ m: [45, 0], dir: 'E', name: 'most ka obali' }], core: [-8, 0], entry: [124, 0], path: [[[124, 0], [48, 0]], [[40, 0], [0, 0]]],
    towers: T([-50, -46, 11, 'o'], [50, -46, 11, 'o'], [50, 46, 11, 'o'], [-50, 46, 11, 'o']),
    izvor: `${W}Тврђава_Бечеј; novibechej.com`, verno: 'Četvorougao sa zidovima povijenim ka sredini i kulama na uglovima (Koletov plan iz 1701), širok vodeni rov, nasip sa palisadom, Tisa', pret: 'Tačnost Koletovog plana je osporavana; strana kapije je procena',
  }),
  sirmijum: grad([44.966, 19.61], 5, [[-190, -150], [190, -150], [200, 130], [60, 146], [-200, 140]], {
    osm: false, walls: [[[-70, -146], [-70, 24], [120, 24], [120, -146]]], pad: { n: 3, s: 4, e: 3, w: 3 }, water: [[[-500, 196], [0, 206], [500, 190], [500, 240], [0, 256], [-500, 246]]], ditch: { from: 2.2, to: 4.2, dry: true },
    far: true, gates: [{ m: [-40, 143], dir: 'S', name: 'kapija prema mostu na Savi' }, { m: [24, 24], dir: 'S', name: 'kapija carske palate' }], core: [40, -56], entry: [-40, 300], path: [[[-40, 300], [-40, 150]], [[-40, 134], [24, 34]]],
    towers: T([-190, -150], [0, -150], [190, -150], [196, 0], [200, 130], [60, 146, 12, 'o'], [-130, 142], [-200, 140], [-196, 0]), zgrade: [{ kind: 'dvor', m: [66, -100] }],
    trag: true, izvor: `${W}Сирмијум; propylaeum (Univerzitet Hajdelberg)`, verno: 'Gradski bedem i rov, carska palata sa sopstvenim zidom, most preko Save, obla kula na bedemu', pret: 'Grad je imao oko 74 ha: prikazan je umanjen, a obris, broj kula i kapije su pretpostavka jer je pod današnjom Mitrovicom',
  }),
  'leskovac-hisar': grad([43.0, 21.935], 2, oval(46, 36, 12), {
    osm: false, ditch: { from: 2.8, to: 5, dry: true }, outer: { d: 9 }, water: [[[110, -200], [118, 0], [104, 200], [240, 200], [240, -200]]], reka: ['E'], gates: [{ m: [0, 36], dir: 'S', name: 'južna kapija' }], core: [0, -10], entry: [0, 100], path: [[[0, 100], [0, 40]]], towers: T([-40, -18], [40, -18], [-40, 18], [40, 18]), rise: [2, 3, 5, 5], trees: 0.1,
    trag: true, izvor: `${W}Хисар_(Лесковац)`, verno: 'Brdo nad Veternicom, dubok rov i drvena palisada praistorijskog naselja, rimski bedem ukopan u njega', pret: 'Obris bedema, kule i kapije nisu poznati: oval prati zaravan brda',
  }),
  svrljig: grad([43.4, 22.12], 1.45, [[-47, -12], [-20, -15], [20, -16], [45, -8], [48, 6], [10, 16], [-30, 15], [-47, 12]], {
    osm: false, walls: [[[6, -16], [6, 16]], [[-76, -40], [-76, 40]]], pad: { n: 9, s: 9, e: 7, w: 5 }, rock: [[[-82, -90], [-82, -18], [-50, -16], [-20, -19], [20, -20], [54, -10], [90, 0], [90, -90]], [[-82, 90], [-82, 18], [-50, 16], [-30, 19], [10, 20], [54, 8], [90, 0], [90, 90]]],
    far: true, gates: [{ m: [-76, 0], dir: 'W', name: 'procep u steni sa kulom' }, { m: [-47, 0], dir: 'W', name: 'kapija grada' }, { m: [6, 0], dir: 'W', name: 'pregrada gornjeg dela' }], core: [24, 0], entry: [-104, 0], path: [[[-104, 0], [-78, 0]], [[-72, 0], [-50, 0]], [[-42, 0], [2, 0]]],
    yard: [[[-76, -16], [-47, -12], [20, -16], [45, -8], [48, 6], [10, 16], [-47, 12], [-76, 16]], [[-130, -30], [-78, -30], [-78, 30], [-130, 30]]], towers: T([-44, -12], [40, -10, 11, 'o']), rise: [2, 3, 4, 5],
    izvor: `${W}Сврљиг_(тврђава)`, verno: 'Uzan grad duž grebena (95×28,5 m), četvrtasta zapadna i obla severoistočna kula, jedini prilaz sa zapada kroz procep u steni, litice sa ostalih strana', pret: 'Pregrada u sredini grada i mesto kapije',
  }),
  gradiste: grad([43.222, 22.24], 0.8, oval(19, 14, 12), {
    osm: false, outer: { d: 10 }, inner: undefined, gates: [{ m: [19, 0], dir: 'E', name: 'istočna kapija' }], core: [-4, 0], entry: [62, 0], path: [[[62, 0], [22, 0]]], towers: T([-8, -14], [-8, 14], [12, -12]), rise: [2, 3, 5, 5], trees: 0.14,
    trag: true, izvor: `tvrdjave.rs/cuka-gradiste; ${W}Списак_тврђава_у_Србији`, verno: 'Eliptičan bedem oko vrha brda (oko 20×30 m), litica sa jugozapada, lakši prilaz od sela', pret: `Ime „Gradište” nosi više lokaliteta, a uzet je Čuka-Gradište kod Bele Palanke; kule i kapija nisu poznati; ${K}`,
  }),
  aniste: grad([44.2, 20.27], 1.3, oval(32, 25, 12), {
    osm: false, ditch: { from: 2.8, to: 5, dry: true }, outer: { d: 9 }, gates: [{ m: [0, 25], dir: 'S', name: 'južna kapija' }], core: [0, -6], entry: [0, 78], path: [[[0, 78], [0, 28]]], towers: T([-28, -12], [28, -12]), trees: 0.12, rise: [2, 3, 5, 5],
    trag: true, izvor: `${W}Аниште`, verno: 'Položaj istočno od ušća Ljiga u Kolubaru', pret: 'Plana nema: ostalo je vrlo malo tragova. Ceo raspored je pretpostavka po manjim srednjovekovnim gradovima',
  }),
  'kovin-prijepolje': grad([43.35, 19.66], 1.3, [[-26, -34], [18, -36], [32, -2], [22, 34], [-20, 34], [-32, 0]], {
    osm: false, walls: [[[-32, -2], [32, -2]]], outer: { d: 9 }, water: [[[76, -200], [84, 0], [72, 200], [240, 200], [240, -200]]], reka: ['E'], gates: [{ m: [-4, 34], dir: 'S', name: 'kapija donje terase' }, { m: [4, -2], dir: 'S', name: 'stepenice na gornji plato' }], core: [4, -18], entry: [-4, 88], path: [[[-4, 88], [-4, 38]], [[-4, 30], [4, 2]]],
    towers: T([-14, -22, 12, 'd'], [22, 33], [-20, 33]), zgrade: [{ kind: 'bunar', m: [18, -22] }], rise: [2, 3, 4, 7],
    izvor: `${W}Ковин_(тврђава); tvrdjave.rs/kovin-na-limu`, verno: 'Donžon 12,5×9,2 m na samom vrhu, terase sa stepenicama uklesanim u stenu, prilaz sa jugozapada, cisterna, Lim na istoku', pret: `Obris bedema i kapije nisu poznati; ${K}`,
  }),
  borac: grad([43.95, 20.62], 1.75, [[-78, 40], [-50, 62], [0, 38], [52, 8], [82, -34], [62, -58], [18, -42], [-42, -4]], {
    osm: false, walls: [[[2, -30], [22, 25]], [[-40, -5], [-14, 45]]], outer: { d: 8 }, gates: [{ m: [40, -50], dir: 'N', name: 'kapija Velikog grada' }, { m: [12, -4], dir: 'E', name: 'unutrašnji bedem Velikog grada' }, { m: [-27, 20], dir: 'E', name: 'kapija Malog grada' }], core: [-50, 32], entry: [40, -118], path: [[[40, -118], [40, -54]], [[40, -46], [18, -4]], [[8, -4], [-22, 20]]],
    towers: T([20, -42], [62, -57], [80, -34], [-62, 44, 12, 'd']), rise: [2, 3, 4, 5, 6],
    izvor: `${W}Борач_на_Кршу; tvrdjave.rs/borac`, verno: 'Izdužen grad oko 150×70 m, tri četvrtaste kule na severoistočnom bedemu, Veliki grad podeljen unutrašnjim bedemom, Mali grad na jugozapadu, kapija na severoistoku', pret: `Neistraženo, mere delova su procena; bedema sa jugoistoka stvarno nema jer je litica; ${K}`,
  }),
  ostrvica: grad([44.13, 20.46], 1.75, [[-72, -20], [-40, -46], [10, -46], [44, -30], [50, 10], [20, 30], [-40, 32], [-72, 18]], {
    osm: false, walls: [[[-26, -46], [-26, 32]], [[12, -46], [12, 31]]], moat: [{ line: [[-60, 44], [0, 42], [40, 38]], width: 7, dry: true }], gates: [{ m: [-72, 0], dir: 'W', name: 'kapija Donjeg grada' }, { m: [-26, -6], dir: 'W', name: 'kapija Srednjeg grada' }, { m: [12, -6], dir: 'W', name: 'kapija citadele' }], core: [30, -8], entry: [-122, 0], path: [[[-122, 0], [-75, 0]], [[-68, 0], [-30, -6]], [[-22, -6], [8, -6]]],
    towers: T([-72, -20], [-40, -46], [44, -30], [46, 14]), rise: [2, 3, 5, 6], rim: '#', trees: 0.08,
    izvor: `${W}Острвица_(тврђава); tvrdjave.rs/ostrvica`, verno: 'Citadela na vrhu oštre kupe, Srednji i Donji grad na zapadnoj padini, suvi šanac sa juga, prilaz sa severozapada', pret: 'Mere, kule i kapije nisu poznate; dva vrha citadele su spojena u jedan prsten',
  }),
  jelec: grad([43.1, 20.42], 0.95, [[-22, -16], [14, -21], [21, 15], [-24, 16]], {
    osm: false, outer: { d: 9 }, gates: [{ m: [-1, 16], dir: 'S', name: 'južna kapija iznad serpentina' }], core: [-2, -5], entry: [-1, 58], path: [[[-1, 58], [-1, 19]]], towers: T([-24, 0, 9, 'o'], [18, -4, 9, 'o'], [14, -21]), rise: [2, 3, 5, 5], rim: '#', trees: 0.08,
    izvor: `tvrdjave.rs/jelec; ${W}Јелеч_рашки_(тврђава)`, verno: 'Nepravilan trapez (južna strana oko 45 m, istočna 35 m), višestrane kule na istoku i zapadu, kapija na jugu, velika cisterna', pret: K[0].toUpperCase() + K.slice(1),
  }),
  petrus: grad([43.86, 21.55], 3, [[-145, 4], [-100, -36], [60, -34], [140, -8], [92, 32], [-92, 40]], {
    osm: false, walls: [[[-66, -36], [-66, 40]]], moat: [{ line: [[-56, -34], [-56, 38]], width: 10, dry: true }, { line: [[-128, -56], [-166, 6], [-120, 60]], width: 10, dry: true }], water: [[[-100, 100], [60, 92], [190, 40], [190, -60], [260, -60], [260, 200], [-100, 200]]],
    reka: ['E', 'S'], gates: [{ m: [66, -33], dir: 'N', name: 'kapija Velikog grada' }, { m: [-66, 0], dir: 'E', name: 'kapija Malog grada iza rova' }], core: [-96, 2], entry: [66, -104], path: [[[66, -104], [66, -36]], [[66, -28], [-50, 0]]],
    towers: T([-118, 8, 12, 'd'], [134, -6], [60, 32], [-40, 38], [-20, -35]), rise: [2, 3, 5, 5],
    izvor: `${W}Петрус; tvrdjave.rs/petrus`, verno: 'Izdužen šestougao dug 290 m, Mali grad sa donžonom na zapadu iza suvog šanca, četvrtasta kula na istočnom kraju, Crnica okolo', pret: 'Kapije nisu poznate; napad ide kroz Veliki grad, iako je stvarni lakši prilaz bio sa zapada',
  }),
  bolvan: grad([43.64, 21.7], 0.85, [[-13, -4], [13, -4], [13, 24], [-13, 24]], {
    osm: false, walls: [[[-13, -4], [-17, -26], [-10, -50], [10, -50], [17, -26], [13, -4]]], yard: [[[-13, 24], [-13, -4], [-17, -26], [-10, -50], [10, -50], [17, -26], [13, -4], [13, 24]]], moat: [{ line: [[-30, 34], [30, 34]], width: 5, dry: true }], outer: { d: 9 }, water: [[[52, 120], [58, -20], [40, -92], [-60, -100], [-60, -180], [200, -180], [200, 120]]],
    reka: ['N', 'E'], gates: [{ m: [-17, -27], dir: 'W', name: 'kapija na prevoju' }, { m: [0, -4], dir: 'N', name: 'severna kapija grada' }], core: [-1, 9], entry: [-66, -27], path: [[[-66, -27], [-20, -27]], [[-13, -27], [0, -8]]], towers: T([8, 19, 9, 'd'], [-13, 24], [0, -50]), rise: [2, 3, 4, 6],
    izvor: `tvrdjave.rs/bovan; ${W}Тврђава_Болван`, verno: 'Pravougaoni grad oko 27×20 m sa donžonom u jugoistočnom uglu, severna kapija prema prevoju, kula na manjem vrhu spojena bedemom, šanac na jugu, Moravica sa severa i istoka', pret: `Tok zidova do manjeg vrha; ${K}`,
  }),
  atanas: grad([43.09, 22.65], 1.3, oval(30, 26, 10), {
    osm: false, ditch: { from: 2.8, to: 5, dry: true }, outer: { d: 9 }, gates: [{ m: [0, 26], dir: 'S', name: 'južna kapija' }], core: [2, -4], entry: [0, 78], path: [[[0, 78], [0, 29]]], towers: T([-12, -12, 10, 'd'], [28, -10], [-28, 8]), trees: 0.12, rise: [2, 3, 5, 5],
    trag: true, izvor: `${W}Атанас_(тврђава); en.wikipedia.org/wiki/Atanas_(fortress)`, verno: 'Donžon, čiji se ostaci vide', pret: 'Plan nije objavljen u dostupnim izvorima: obris, kule, rov i kapije su pretpostavka',
  }),
  prilepac: grad([42.57, 21.46], 1.9, [[-44, -58], [30, -62], [46, -10], [42, 58], [-36, 60], [-48, 4]], {
    osm: false, ditch: { from: 2.8, to: 5.2, dry: true }, outer: { d: 9 }, inner: { w: 10, h: 9, dir: 'E' }, gates: [{ m: [45, 0], dir: 'E', name: 'istočna kapija' }], core: [-20, -6], entry: [122, 0], path: [[[122, 0], [50, 0]], [[40, 0], [2, -6]]], towers: T([42, 57, 14, 'o'], [-44, -57], [30, -61], [-36, 59]), rise: [2, 3, 4, 6],
    izvor: `${W}Прилепац_на_Прилепници`, verno: 'Nepravilan četvorougao oko 120×90 m, velika obla kula na jugoistočnom uglu, dubok suvi rov i prilaz sa istoka', pret: `Ostale kule, kapija i unutrašnji grad su pretpostavka; ${K}`,
  }),
  prizrenac: grad([42.55, 21.38], 1.4, [[0, -46], [-24, -8], [24, -8]], {
    osm: false, walls: [[[-24, -8], [-46, 26], [-52, 50], [0, 64], [52, 50], [46, 26], [24, -8]], [[-50, 26], [50, 26]]], yard: [[[0, -46], [-24, -8], [-52, 50], [0, 64], [52, 50], [24, -8]]], gates: [{ m: [0, 63], dir: 'S', name: 'kapija podgrađa' }, { m: [0, 26], dir: 'S', name: 'poprečni bedem' }, { m: [0, -8], dir: 'S', name: 'kapija Gornjeg grada' }], core: [0, -20], entry: [0, 104], path: [[[0, 104], [0, 66]], [[0, 60], [0, 30]], [[0, 22], [0, -5]]],
    towers: T([0, -40, 11, 'd'], [-25, -8, 9, 'o'], [25, -8, 9, 'o'], [-50, 50], [50, 50]), rise: [2, 3, 5, 7],
    izvor: `${W}Призренац_(тврђава)`, verno: 'Trougaoni Gornji grad sa donžonom na vrhu i dve pune oble kule, podgrađe lepezasto niz padinu, podeljeno poprečnim bedemom', pret: 'Gornji grad je uvećan (stvarne strane su 15, 17 i 27 m); kapije nisu poznate',
  }),
  duboc: grad([42.75, 20.87], 3.4, [[-150, -20], [-90, -52], [20, -56], [110, -34], [150, 22], [90, 58], [-40, 50], [-130, 26]], {
    osm: false, inner: { w: 11, h: 8, dir: 'E' }, outer: { d: 7 }, gates: [{ m: [10, 54], dir: 'S', name: 'južna kapija' }], core: [-50, 0], entry: [10, 130], path: [[[10, 130], [10, 58]], [[10, 48], [-6, 0]]], towers: T([-150, -20], [-90, -52], [110, -34], [150, 22], [90, 58]), trees: 0.1,
    trag: true, izvor: 'en.wikipedia.org/wiki/Duboc_Fortress', verno: 'Bedem dug oko 900 m duž grebena Čičavice, parovi naspramnih kapija', pret: 'Oblik osnove, kule i unutrašnji grad nisu poznati: obris prati pružanje grebena, a otvorena je jedna kapija',
  }),
  zatric: grad([42.41, 20.6], 1.6, [[-50, -20], [-20, -44], [24, -44], [50, -16], [42, 28], [0, 44], [-40, 30]], {
    osm: false, inner: { w: 10, h: 9, dir: 'N' }, outer: { d: 8 }, rock: [[[60, -120], [58, -10], [50, 40], [0, 58], [-50, 44], [-60, 120], [160, 120], [160, -120]]], gates: [{ m: [0, -44], dir: 'N', name: 'severna kapija' }], core: [2, 8], entry: [0, -104], path: [[[0, -104], [0, -48]], [[0, -40], [2, -8]]], towers: T([-50, -20], [50, -16], [42, 28], [-40, 30]), rise: [2, 3, 4, 7],
    trag: true, izvor: `${W}Затрич; en.wikipedia.org/wiki/Zatriq_(fortress)`, verno: 'Gornji grad na oštrom vrhu, donji raširen oko njega, litice na jugu i istoku, zaravan na severu', pret: 'Danas se skoro ništa ne vidi: obris, kule i kapije su pretpostavka',
  }),
  viminacijum: grad([44.7356, 21.2223], 6.2, [[-132, -176], [-112, -176], [226, -62], [240, -44], [106, 342], [84, 348], [-252, 234], [-264, 214]], {
    pad: { n: 5, s: 2, e: 2, w: 2 }, ditch: { from: 2.2, to: 4.2, dry: true }, inner: { w: 11, h: 10, dir: 'N' }, gates: [{ m: [52, -120], dir: 'N', name: 'severna kapija' }], core: [-14, 80], entry: [52, -250], path: [[[52, -250], [52, -124]], [[52, -112], [-14, 10]]],
    towers: T([-120, -174], [234, -52], [96, 346], [-258, 224], [-60, -156], [150, -86], [-172, -40], [-216, 90], [192, 90], [150, 210], [-80, 292]), zgrade: [{ kind: 'dvor', m: [-14, 118] }],
    izvor: `${W}Виминацијум; en.wikipedia.org/wiki/Viminacium`, verno: 'Pravougaoni legijski logor 443×387 m sa zaobljenim uglovima, stvarni položaj, otkriven severozapadni ugao, severna kapija, rovovi, komandna zgrada (principija) u sredini', pret: 'Principija je u igri ograđena kao unutrašnji grad; položaj kula je pravilno raspoređen jer nisu sve otkopane',
  }),
  'caricin-grad': grad([42.952, 21.66971], 5.2, [[-105, -155], [-80, -196], [-40, -212], [20, -226], [80, -182], [74, -140], [60, -20], [56, 6], [-46, 20], [-42, -60], [-62, -108]], {
    walls: [[[-40, -212], [-6, -176], [-6, -124], [-62, -108]], [[56, 6], [58, 120], [52, 224], [-10, 230], [-56, 216], [-50, 120], [-46, 20]]], yard: [[[-105, -155], [-80, -196], [20, -226], [80, -182], [60, -20], [58, 120], [52, 224], [-10, 230], [-56, 216], [-46, 20], [-62, -108]]], pad: { n: 3, s: 4, e: 12, w: 12 }, moat: [{ line: [[-80, 246], [0, 252], [76, 244]], width: 10 }],
    gates: [{ m: [22, 227], dir: 'S', name: 'južna kapija' }, { m: [4, 12], dir: 'S', name: 'kapija Gornjeg grada' }, { m: [-6, -150], dir: 'E', name: 'istočna kapija Akropolja' }], core: [-54, -158], entry: [22, 300], path: [[[22, 300], [22, 232]], [[22, 220], [4, 18]], [[4, 6], [20, -100], [0, -150]]],
    towers: T([-105, -155, 10, 'o'], [-80, -196, 10, 'o'], [-40, -212], [20, -226], [80, -182], [-6, -176, 9, 'o'], [-6, -124, 9, 'o'], [56, 6], [-46, 20], [52, 224], [-56, 216], [58, 120], [-50, 120]), zgrade: [{ kind: 'crkva', m: [-66, -184], rot: Math.PI / 2 }], rise: [2, 3, 4, 6],
    izvor: `srbija3d.rs/EN/lokacija_33; ${W}Царичин_град`, verno: 'Tri dela: Akropolj na najvišem mestu, Gornji i Donji grad, južna i istočna kapija, katedrala i dvor na Akropolju, vodeni rov na jugu', pret: 'Obris bedema je uprošćen prema otkopanim delovima; istočna kapija Gornjeg grada je zatvorena',
  }),
  gurgusovac: grad([43.56484, 22.25647], 1.15, [[-22, -33], [29, -30], [22, 0], [12, 34], [-23, 16], [-19, 7], [-29, 0]], {
    outer: { d: 9 }, ditch: { from: 3, to: 5.2, dry: true }, gates: [{ m: [-6, 25], dir: 'S', name: 'ulazna kapija' }], core: [6, -4], entry: [-6, 82], path: [[[-6, 82], [-6, 29]]], towers: T([-6, -20, 12, 'd'], [28, -30], [12, 33], [-28, 0]),
    izvor: `${W}Гургусовачка_кула`, verno: 'Četvorougaona osnova na uzvišenju iznad grada, mesto starijeg šanca, palisada oko kule, kapija i zid sa puškarnicama; glavna kula je donžon', pret: 'Kula je spaljena 1859, pa je njen položaj unutar obrisa procena; rov nije potvrđen',
  }),
  ariljaca: grad([42.57837, 20.99763], 2.3, [[-92, 26], [-86, 4], [-20, -20], [6, -28], [33, -46], [52, -48], [72, -40], [88, -10], [90, 40], [84, 48], [-67, 46]], {
    walls: [[[-26, -18], [-12, 14], [-12, 46]]], outer: { d: 8 }, gates: [{ m: [88, 12], dir: 'E', name: 'istočna kapija' }, { m: [-12, 26], dir: 'E', name: 'pregrada zapadnog dela' }], core: [-52, 18], entry: [152, 12], path: [[[152, 12], [92, 12]], [[82, 12], [-6, 26]]], towers: T([-88, 14], [6, -28], [52, -48], [90, 44], [30, 47], [-40, 46]), zgrade: [{ kind: 'crkva', m: [34, 18], rot: -Math.PI / 2 }], rise: [2, 3, 4, 6],
    izvor: 'en.wikipedia.org/wiki/Harilaq_Fortress; harilaqcastle.blogspot.com', verno: 'Obris bedema (oko 1,3 ha) i podela na istočni i zapadni deo, trobrodna crkva', pret: `Kule i kapije nisu opisane u dostupnim izvorima; ${K}`,
  }),
  dardana: grad([42.59338, 21.56124], 2, [[-66, 4], [-20, -26], [6, -40], [20, -53], [40, -41], [67, -13], [46, 31], [18, 51], [-35, 53], [-50, 41], [-68, 21]], {
    outer: { d: 9 }, inner: { w: 10, h: 8, dir: 'S' }, gates: [{ m: [-8, 52], dir: 'S', name: 'južna kapija' }], core: [8, -8], entry: [-8, 124], path: [[[-8, 124], [-8, 56]], [[-8, 46], [8, 12]]], towers: T([-66, 12], [20, -52], [66, -13], [46, 31], [-36, 52]),
    izvor: 'en.wikipedia.org/wiki/Dardana_Fortress', verno: 'Obris prati brdo (oko 3 ha), dva pojasa bedema', pret: 'Kule, kapije i unutrašnji grad nisu opisani u izvorima, pa su pretpostavka',
  }),
  brvenik: grad([43.35835, 20.63953], 1.35, [[-14, -50], [14, -50], [22, -16], [20, 18], [12, 54], [-12, 54], [-22, 16], [-20, -18]], {
    walls: [[[-21, 2], [21, 2]]], moat: [{ line: [[-44, -62], [0, -66], [44, -62]], width: 6, dry: true }], outer: { d: 9 }, water: [[[86, -200], [92, 0], [80, 200], [220, 200], [220, -200]]], reka: ['E'], gates: [{ m: [0, -50], dir: 'N', name: 'severna kapija iza rova' }, { m: [0, 2], dir: 'N', name: 'kapija citadele' }], core: [0, 22], entry: [0, -112], path: [[[0, -112], [0, -54]], [[0, -46], [0, -2]]],
    towers: T([-14, -50, 10, 'o'], [0, 54, 10, 'o'], [21, 2]), rise: [2, 3, 4, 6],
    izvor: `${W}Брвеник_(тврђава); raskaturizam.rs`, verno: 'Izdužena citadela na vrhu, obla kula na severu, polukružna isturena na jugu, suvi rov na severu (najlakši prilaz), Ibar na istoku', pret: `Mere i kapije nisu poznate; u OSM-u je samo mali ostatak; ${K}`,
  }),
  'zelen-grad': grad([42.85018, 21.91153], 1.25, [[-36, -15], [-6, -15], [-6, 17], [-36, 17]], {
    walls: [[[-6, -15], [30, -22], [36, -2], [36, 8], [26, 22], [-6, 17]], [[30, -22], [62, -18], [66, 0], [62, 24], [26, 22]]], yard: [[[-36, -15], [30, -22], [62, -18], [66, 0], [62, 24], [-6, 17], [-36, 17]]], moat: [{ line: [[-50, -34], [0, -38], [60, -36]], width: 6, dry: true }],
    gates: [{ m: [65, 2], dir: 'E', name: 'kapija podgrađa' }, { m: [36, 3], dir: 'E', name: 'kapija Donjeg grada' }, { m: [-6, 1], dir: 'E', name: 'kapija Gornjeg grada' }], core: [-19, 2], entry: [96, 2], path: [[[96, 2], [68, 2]], [[62, 2], [40, 3]], [[32, 3], [-2, 1]]], towers: T([-32, -11, 10, 'd'], [-6, 17], [30, -21], [62, 23]), rise: [2, 3, 4, 6],
    izvor: `${W}Скобаљић_град`, verno: 'Gornji grad (približno kvadrat) sa donžonom na severozapadu i kulom uz kapiju, Donji grad istočno, podgrađe još istočnije, rov na severu', pret: 'Izvori ovaj grad vode kao Skobaljić grad kod Vučja; mere delova su procena',
  }),
  kablar: grad([43.91085, 20.21614], 1.1, oval(24, 20, 10), {
    outer: { d: 9 }, water: [[[-200, 72], [-20, 84], [60, 62], [72, -40], [200, -60], [200, 200], [-200, 200]]], reka: ['S', 'E'], gates: [{ m: [-24, 0], dir: 'W', name: 'zapadna kapija' }], core: [2, 1], entry: [-76, 0], path: [[[-76, 0], [-28, 0]]], towers: T([13, -9, 10, 'd'], [-14, -16], [-14, 16]), trees: 0.12, rise: [2, 3, 5, 5],
    trag: true, izvor: 'tvrdjave.rs/en/kulina-uspenje-monastery; atlasobscura.com (Kula Gradina)', verno: 'Malo utvrđenje sa donžonom na strmom brdu u meandru Zapadne Morave', pret: 'Oblik bedema, kapije i kule osim glavne nisu poznati; lokalitet na Kablaru u izvorima nosi ime Kulina',
  }),
  milesevac: grad([43.3627, 19.72768], 1.45, [[-42, 48], [-24, 43], [-7, 46], [12, 52], [21, 53], [50, 46], [54, 26], [58, 14], [44, -10], [8, -10], [-18, 6], [-42, 30]], {
    walls: [[[-26, 8], [-6, 30], [20, 34], [60, 22]]], outer: { d: 9 }, rock: [[[-60, 30], [-42, 28], [-18, 4], [8, -13], [46, -13], [62, 14], [100, 10], [100, -90], [-90, -90], [-90, 30]]], gates: [{ m: [34, 50], dir: 'S', name: 'kapija Donjeg grada' }, { m: [22, 34], dir: 'S', name: 'ulaz u Gornji grad' }], core: [26, 10], entry: [34, 108], path: [[[34, 108], [34, 54]], [[34, 46], [22, 37]]],
    towers: T([4, 6, 11, 'd'], [52, 26], [-8, 47]), rise: [2, 3, 5, 7],
    izvor: `${W}Милешевац; tvrdjave.rs/milesevac`, verno: 'Citadela sa zapadnom kulom kao donžonom na najvišoj tački, kula u Donjem gradu, litice sa istoka, severa i zapada, prilaz i podgrađe sa juga', pret: `Kapija Donjeg grada nije sigurna; severna ivica citadele prati liticu; ${K}`,
  }),
  uzice: grad([43.85296, 19.82795], 1.6, [[32, 60], [72, 60], [98, 92], [94, 122], [78, 152], [28, 160], [16, 130], [22, 92]], {
    walls: [[[23, 90], [96, 90]], [[18, 121], [94, 121]]], outer: { d: 8 }, water: [[[-14, -40], [-20, 60], [-14, 120], [-12, 180], [26, 212], [84, 204], [150, 150], [260, 110], [260, 170], [150, 200], [90, 260], [10, 262], [-60, 200], [-60, -40]]],
    reka: ['W', 'E', 'S'], gates: [{ m: [52, 60], dir: 'N', name: 'severna kapija' }, { m: [58, 90], dir: 'N', name: 'kapija Srednjeg grada' }, { m: [50, 121], dir: 'N', name: 'kapija citadele' }], core: [56, 140], entry: [52, 0], path: [[[52, 0], [52, 56]], [[52, 64], [58, 86]], [[58, 94], [50, 117]]],
    towers: T([32, 60], [96, 90], [22, 156, 12, 'o'], [92, 122], [76, 151, 10, 'o'], [34, 140, 11, 'd']), rise: [2, 3, 4, 6, 7],
    izvor: `${W}Ужички_град; odbrana.mod.gov.rs (Odbrana 259)`, verno: 'Donji, Srednji i Gornji grad, prilaz samo sa severa, Đetinja sa tri strane, polukružne kule, citadela na vrhu', pret: 'Obris je proširen prema ostacima u OSM-u; Vodena kula dole na reci je van bojišta; mesta pregradnih zidova su procena',
  }),
  'stari-ras': grad([43.1284, 20.41549], 1.9, [[10, -88], [22, -89], [40, -82], [52, -72], [40, -62], [34, -48], [35, -20], [40, 20], [38, 34], [26, 60], [4, 68], [-28, 74], [-44, 82], [-46, 62], [-44, 46], [-24, 14], [-19, 2], [8, -52], [13, -66]], {
    outer: { d: 9 }, rock: [[[56, -120], [58, -70], [42, -48], [44, 20], [44, 40], [30, 66], [60, 120], [140, 120], [140, -120]]], gates: [{ m: [-36, 30], dir: 'W', name: 'zapadna kapija' }], core: [12, -4], entry: [-104, 30], path: [[[-104, 30], [-40, 30]], [[-30, 30], [8, 4]]],
    towers: T([10, -82, 13, 'd'], [-12, -10, 9, 'o'], [-24, 10, 9, 'o'], [-44, 46, 9, 'o'], [-46, 80, 11, 'o']), zgrade: [{ kind: 'dvor', m: [22, -64] }], rise: [2, 3, 5, 5],
    izvor: `tvrdjave.rs/stari-ras; ${W}Рас_(тврђава)`, verno: 'Izdužen obris 180×20–60 m, polukružne kule na zapadnom zidu, najveća (prečnik 8 m) kao donžon, zapadna kapija na blažoj padini, spoljni zemljani bedem ispred nje, stene na istoku', pret: 'Dvorac uz najveću kulu je postavljen po opisu; izvor nije siguran da je najveća kula donžon',
  }),
  'novi-pazar': grad([43.13881, 20.51723], 2.7, [[46, -95], [63, -108], [74, -96], [80, -40], [80, 40], [74, 86], [42, 104], [-10, 108], [-44, 92], [-60, 62], [-82, 32], [-62, 14], [-12, -24]], {
    ditch: { from: 2.8, to: 5 }, outer: { d: 8 }, inner: { w: 10, h: 9, dir: 'S' }, gates: [{ m: [10, 107], dir: 'S', name: 'južna kapija' }], core: [24, 22], entry: [10, 196], path: [[[10, 196], [10, 110]], [[10, 102], [24, 48]]],
    towers: T([62, -100, 14], [-74, 30, 14], [72, 76, 14], [-14, -24, 11, 'o']),
    izvor: `${W}Новопазарска_тврђава`, verno: 'Trougaona osnova sa stranama oko 200 m, tri ugaona bastiona, osmougaona Kula motrilja između severnog i zapadnog, vodeni šanac, unutrašnji grad', pret: `Strane kapija i raspored unutrašnjeg grada nisu poznati; ${K}`,
  }),
  pirot: grad([43.15912, 22.58151], 0.9, [[-15, -23], [-1, -33], [15, -26], [20, -21], [29, -3], [31, 8], [36, 32], [11, 27], [-28, 22], [-37, 14], [-36, 7], [-28, 4], [-31, -4], [-24, -6]], {
    walls: [[[-15, -22], [-10, -19], [0, -19], [4, -14], [13, -8], [18, -1], [10, 0], [-11, 10], [-28, 5]]], ditch: { from: 2.8, to: 5 }, outer: { d: 10 }, gates: [{ m: [0, 25], dir: 'S', name: 'južna kapija Srednjeg grada' }, { m: [-13, 9], dir: 'S', name: 'kapija Gornjeg grada' }], core: [-9, -6], entry: [0, 74], path: [[[0, 74], [0, 28]], [[0, 22], [-13, 13]]],
    towers: T([2, -17, 9, 'd'], [-26, 0], [15, -5], [-34, 14], [34, 30]), rise: [2, 3, 4, 7],
    izvor: `tvrdjave.rs/pirotski-grad; ${W}Пиротски_град`, verno: 'Gornji grad na steni sa donžonom na severnom bedemu, Srednji oko njega sa kapijom na jugu, Donji grad sa vodenim kanalom', pret: 'Donji grad (180×130 m) je u igri uži pojas; od njegove tri kapije (Niška, Stambol, Knjaževačka) otvorena je jedna',
  }),
  'bela-palanka': grad([43.21928, 22.31132], 2.5, [[-43, -38], [81, 21], [38, 112], [-82, 42]], {
    outer: { d: 8 }, inner: { w: 10, h: 8, dir: 'S' }, gates: [{ m: [-24, 77], dir: 'S', name: 'jugozapadna kapija ispod kule' }], core: [2, 26], entry: [-24, 164], path: [[[-24, 164], [-24, 80]], [[-24, 72], [2, 48]]],
    towers: T([-43, -38, 12, 'o'], [81, 21, 12, 'o'], [38, 112, 12, 'o'], [-82, 42, 12, 'o'], [19, -8, 11, 'o'], [60, 66, 11, 'o'], [-62, 2, 11, 'o'], [8, 94, 11, 'o']),
    izvor: `${W}Белопаланачки_град`, verno: 'Četvorougao sa stranama 140, 110, 140 i 95 m, četiri oble ugaone kule i po jedna polukružna na sredini strana, kapija na jugozapadu', pret: `Južni deo nije u OSM-u, pa je dopunjen po merama; Tabija iz 1867. je izostavljena; unutrašnji grad oko izvora i ${K}`,
  }),
  prizren: grad([42.2095, 20.74556], 2.3, [[-5, -104], [5, -106], [21, -82], [28, -68], [41, -48], [54, 0], [64, 16], [66, 36], [62, 56], [58, 72], [42, 106], [6, 98], [-28, 90], [-30, 74], [-46, 60], [-57, 40], [-58, 5], [-53, -15], [-42, -42], [-22, -84]], {
    walls: [[[-10, 97], [-10, 28], [62, 14]]], outer: { d: 8 }, gates: [{ m: [-58, 22], dir: 'W', name: 'glavna zapadna kapija' }, { m: [-10, 62], dir: 'W', name: 'kapija Gornjeg grada' }], core: [28, 60], entry: [-140, 22], path: [[[-140, 22], [-62, 22]], [[-54, 22], [-14, 62]]],
    towers: T([42, 104, 11], [64, 20, 10, 'o'], [24, -76], [-4, -104], [-56, -8], [-28, 88]), zgrade: [{ kind: 'kasarna', m: [-30, -20] }], rise: [2, 3, 4, 6],
    izvor: `nasledje.gov.rs; ${W}Призренски_град`, verno: 'Elipsasti obris 190×150 m, glavna kapija na zapadu, povišen Gornji grad na jugoistoku sa sopstvenim bedemom i zapadnom kapijom, južna i istočna kula', pret: `Tok pregradnog bedema je procena; ${K}`,
  }),
  zvecan: grad([42.90459, 20.84773], 1.6, [[-52, -44], [-62, -30], [-54, 8], [-46, 22], [-28, 37], [5, 46], [31, 42], [61, 12]], {
    walls: [[[-60, -16], [-10, 2], [50, 22]]], outer: { d: 9 }, gates: [{ m: [-53, 6], dir: 'W', name: 'glavni ulaz na zapadu Donjeg grada' }, { m: [-12, 1], dir: 'S', name: 'kapija Gornjeg grada' }], core: [-28, -18], entry: [-118, 6], path: [[[-118, 6], [-58, 6]], [[-48, 8], [-12, 8]]],
    towers: T([-44, -34, 12, 'd'], [-52, -43], [-14, -26], [22, -8], [58, 12], [-30, 36], [30, 41]), zgrade: [{ kind: 'crkva', m: [4, 26], rot: -Math.PI / 2 }], rise: [2, 3, 4, 7],
    izvor: `${W}Тврђава_Звечан`, verno: 'Gornji grad sa donžonom na vrhu vulkanske kupe, Donji grad na južnoj padini, glavni ulaz na njegovom zapadnom kraju, crkva Svetog Đorđa', pret: `Obris je uprošćen poligon iz OSM-a; pregrada i raspored kula su procena; donžon je u stvari osmougaon; ${K}`,
  }),
  'novo-brdo': grad([42.61509, 21.41719], 1.8, [[0, -34], [24, -24], [29, 0], [20, 28], [-6, 33], [-28, 12], [-28, -20]], {
    walls: [[[0, -34], [-50, -50], [-112, -36], [-118, 30], [-60, 50], [-6, 33]]], yard: [[[24, -24], [29, 0], [20, 28], [-6, 33], [-60, 50], [-118, 30], [-112, -36], [-50, -50], [0, -34]]], ditch: { from: 2.8, to: 5, dry: true }, outer: { d: 8 }, pad: { n: 3, s: 5, e: 3, w: 3 },
    gates: [{ m: [-38, 44], dir: 'S', name: 'kolska kapija sa rampom' }, { m: [-28, -4], dir: 'W', name: 'zapadna kapija Gornjeg grada' }], core: [2, -2], entry: [-38, 118], path: [[[-38, 118], [-38, 48]], [[-38, 40], [-34, -4]]],
    towers: T([26, 0, 13, 'd'], [2, -34, 11], [22, -24, 11], [18, 28, 11], [-28, 14, 11], [-28, -20, 11], [-60, 50, 11, 'o'], [-50, -50, 11, 'o']), zgrade: [{ kind: 'bunar', m: [4, 18] }], rise: [2, 3, 4, 7],
    izvor: `${W}Тврђава_Ново_Брдо`, verno: 'Šestougaoni Gornji grad sa šest kula i donžonom na istoku, Donji grad lepezasto na zapad sa dve višestrane kule, zapadna kapija gornjeg i kolska kapija donjeg grada, suvi šanac, izvor unutra', pret: 'Gornji grad je uvećan oko 1,5 puta u odnosu na Donji da bi u njemu moglo da se bori; spoljni pojas je pretpostavka',
  }),
  'soko-banja': grad([43.63492, 21.89316], 1.2, [[-37, -26], [-35, -40], [-22, -50], [-10, -51], [-4, -40], [-4, -24], [12, -13], [26, 7], [38, 27], [38, 38], [30, 44], [10, 45], [-4, 50], [-24, 38], [-30, 20], [-30, -4]], {
    walls: [[[-30, 14], [31, 14]], [[-34, -16], [0, -21]]], outer: { d: 8 }, rock: [[[48, -120], [46, -10], [56, 30], [52, 60], [110, 100], [110, -120]]], gates: [{ m: [12, 45], dir: 'S', name: 'glavna kapija Donjeg grada' }, { m: [-6, 14], dir: 'S', name: 'ulazna kula Gornjeg grada' }, { m: [-18, -18], dir: 'S', name: 'kapija citadele' }], core: [-20, -35], entry: [12, 94], path: [[[12, 94], [12, 48]], [[12, 42], [-6, 17]], [[-6, 11], [-18, -15]]],
    towers: T([-7, -40, 9, 'd'], [-32, -4], [24, 6], [38, 34], [-24, 38]), rise: [2, 3, 4, 6, 7],
    izvor: `tvrdjave.rs/sokograd; ${W}Соко_град_(Сокобања)`, verno: 'Donji grad, Gornji sa ulaznom kulom i citadela na vrhu, ostaci bedema na svojim mestima, klisura Moravice', pret: `Ostaci bedema su spojeni u celinu; strane kapija nisu navedene; ${K}`,
  }),
  'soko-ljubovija': grad([44.27046, 19.42935], 1.6, [[-28, -15], [-12, -31], [12, -49], [30, -57], [42, -36], [58, -8], [-16, 45], [-29, 57], [-46, 48], [-58, 38], [-57, 26], [-48, 24]], {
    walls: [[[-28, -15], [-22, 10], [-14, 44]]], outer: { d: 8 }, gates: [{ m: [48, -26], dir: 'E', name: 'kapija podgrađa' }, { m: [-22, 12], dir: 'E', name: 'kula-ulaz u citadelu' }], core: [-38, 34], entry: [112, -26], path: [[[112, -26], [52, -26]], [[44, -26], [-16, 12]]],
    towers: T([-36, 10, 11, 'd'], [-30, 56], [30, -56], [57, -8], [12, -49], [20, 19]), rise: [2, 3, 4, 7], rim: '#',
    izvor: `tvrdjave.rs/soko-grad-drinski; ${W}Соко_град`, verno: 'Citadela na steni na zapadu sa severnom glavnom i južnom kulom, ulaz kroz kulu, podgrađe istočno opasano bedemom 78×70 m sa puškarnicama', pret: `Strana prilaza nije navedena (stavljena na istok, gde je podgrađe); ${K}`,
  }),
  'jerinin-brangovic': grad([44.22151, 19.85838], 2.7, [[-78, -42], [19, -52], [51, -63], [120, -38], [126, -24], [0, 27], [-124, 64], [-100, 11], [-85, -2]], {
    walls: [[[44, -60], [46, 8]]], outer: { d: 7 }, pad: { n: 5, s: 4, e: 3, w: 3 }, gates: [{ m: [-46, 41], dir: 'S', name: 'kapija prema Donjem gradu i reci' }, { m: [45, -24], dir: 'W', name: 'kapija gornjeg dela' }], core: [76, -28], entry: [-46, 116], path: [[[-46, 116], [-46, 45]], [[-46, 36], [40, -24]]],
    towers: T([108, -32, 11, 'd'], [-116, 58], [-78, -42], [51, -62], [0, 27]), zgrade: [{ kind: 'crkva', m: [-84, 28], rot: -Math.PI / 2 }], rise: [2, 3, 4, 7],
    izvor: `${W}Јеринин_град_(Ваљево)`, verno: 'Nepravilan višeugao, donžon na najvišoj, istočnoj koti, kula na najnižoj zapadnoj, episkopska crkva u jugozapadnom uglu', pret: `OSM obris je manji od mera u izvoru (320×220 m); kapije nisu poznate; pregrada i ${K}`,
  }),
  'vojinovica-kula': grad([42.82224, 20.96749], 0.85, [[-17, -11], [17, -12], [17, 22], [-17, 21]], {
    outer: { d: 9 }, ditch: { from: 3, to: 5.2, dry: true }, gates: [{ m: [17, 6], dir: 'E', name: 'nova istočna kapija' }], core: [-3, 5], entry: [62, 6], path: [[[62, 6], [20, 6]], [[14, 6], [2, 5]]], towers: T([5, -14, 11, 'd'], [-17, -11], [17, 22], [-17, 21]),
    izvor: `${W}Војиновића_кула; OpenStreetMap obris kule i dvorišta`, verno: 'Kvadratno dvorište sa donžonom u severnom bedemu, istočna kapija', pret: `Putopisci pominju još kula, ali im broj i mesto nisu poznati (stavljene na uglove); rov nije potvrđen; ${K}`,
  }),
};
