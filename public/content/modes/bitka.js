// Bitka za jednu tvrdjavu. cfg: { fort, kind: 'odbrana' | 'napad', owned }. Tezina tvrdjave (1..5) daje pocetni nivo i
// zlato, jacinu i broj neprijatelja; svaka osvojena tvrdjava povecava vojsku. up: trajna pojacanja (napredak.js).
import pohod from './pohod.js';
import odbrana from './odbrana.js';
import tdMod from './td.js';
import bosses from '../bosses/index.js';
import { layoutOf, seedOf } from '../../svet/bojiste.js';
import { lordsOf, GOSPODARI } from '../../svet/tvrdjave.js';
import { relicEffect } from '../../svet/oblasti.js';
import { OSOBINE, traitOf, hazardOf } from '../../svet/osobine.js';
import { cleanUp, parOf, TEZINE, cleanLevel } from '../../svet/napredak.js';

// ko brani i ko napada: vrsta vojske -> [jedinica, osnovni broj, od kog talasa, samo u odbrani?]. Druga vojska tvrdjave pomaze prvoj.
const POOLS = {
  vojska: [['strazar', 9, 0], ['psoglav', 2.2, 0], ['strelac', 2.6, 1], ['todorac', 1.6, 2], ['zastavnik', 0.6, 2], ['ovan', 0.7, 2, true], ['oklopni-div', 0.55, 3]],
  suma: [['drekavac', 10, 0], ['vukodlak', 2.4, 0], ['ala', 1.5, 1], ['rusalka', 1, 2], ['lesnik', 0.8, 2], ['bauk', 0.7, 3]],
  aveti: [['avet-zidara', 7, 0], ['vampir', 1.7, 0], ['drekavac', 4, 1], ['mora', 1.8, 1], ['bauk', 0.7, 3]],
};
const HELP = { vojska: ['suma', 'aveti'], suma: ['aveti', 'vojska'], aveti: ['suma', 'vojska'] };

// snaga bosa zavisi od tezine tvrdjave, ne od toga ko je (stari bosovi su pravljeni za kasnu igru)
const LORD_HP = [4500, 8500, 14000, 19000, 25000],
  LORD_DMG = [45, 62, 72, 78, 84];

// Jacina neprijatelja po tezini tvrdjave (mereno: npm run balans). U odbrani pomazu zidine i ustajanje kod izvora, pa
// ista vojska mora da bude jaca nego u napadu. `boss` mnozi zivot bosa, a `dmg` stetu i vojske i bosa.
const F = (hp, dmg, boss) => ({ hp, dmg, boss });
const FOE = {
    odbrana: [F(1.8, 2.5, 1.7), F(2, 2.8, 1.8), F(3.1, 4.6, 2.9), F(4.2, 6.6, 3.9), F(4.7, 7.9, 4.4)],
    napad: [F(1.1, 1.2, 1.05), F(1.35, 1.7, 1.25), F(1.7, 2.4, 1.6), F(2, 3, 1.8), F(2.3, 3.5, 2.05)],
  },
  // teska bitka: slabe tvrdjave dobijaju i dodatak, inace bi ista mnozila tamo jedva osetili
  STEEP = { odbrana: [1.4, 1.75, 1.5, 1.05, 0.95], napad: [1.25, 1.4, 1.25, 1.05, 1] },
  NATURE_DMG = [45, 70, 100, 130, 165];

// i = redni broj talasa u celoj bici: vise vrsta i vece grupe kako bitka odmice
function group(pool, i, power, hold) {
  const list = POOLS[pool].filter(u => u[2] <= i && (hold || !u[3]));
  return list
    .map(([u, n], k) => [u, Math.round(n * power * (k && (i + k) % 2 ? 0.6 : 1))])
    .filter(([, n]) => n > 0);
}
// ko sve moze da se pojavi u bitki za tvrdjavu (za opis na mapi): njena vojska, pa pomocna
export function poolUnits(fort, kind) {
  const p = POOLS[fort.pool] ? fort.pool : 'vojska',
    all = [...POOLS[p], ...POOLS[HELP[p][seedOf(fort.id) % 2]]];
  return [...new Set(all.filter(u => kind === 'odbrana' || !u[3]).map(u => u[0]))];
}
const mix = (a, b) => {
  const m = new Map();
  for (const [u, n] of [...a, ...b]) m.set(u, (m.get(u) ?? 0) + n);
  return [...m];
};

// ime i tekst napada po bosu koji ga vodi
const NAPAD = {
  'janjicarski-aga': ['Juriš janjičara', 'Aga vodi prvu četu pravo na kapiju.'],
  'carski-vojskovodja': ['Opsada', 'Vojskovođa dovodi topove i pojačanje.'],
  'golubacki-pasa': ['Pašin napad', 'Paša šalje stražu i tuče topovima.'],
  porca: ['Porčin juriš', 'Porča vrti topuz i pušta vukove.'],
  'car-trojan': ['Noć cara Trojana', 'Izdržite do zore, sunce ga topi.'],
  prijezda: ['Duh iz kule', 'Vojvodin duh ne poznaje prijatelje.'],
  jerina: ['Jerinina kletva', 'Aveti zidara ustaju uz nju.'],
  musa: ['Musin megdan', 'Musa dolazi lično.'],
  zmaj: ['Zmajev let', 'Vatra sa neba! Ne stojte zajedno.'],
  babaroga: ['Noć Babe Roge', 'Čuvajte se njenog kotla.'],
  'ala-oluja': ['Oluja', 'Ala nosi grad i munje.'],
  'sava-savanovic': ['Vampirska noć', 'Sava Savanović je izašao iz vodenice.'],
  vestica: ['Veštičje raskršće', 'Kletve lete izdaleka, priđite joj.'],
  protomajstor: ['Ustanak zidara', 'Protomajstor diže svoje zidare.'],
  balacko: ['Balačkov megdan', 'Iz jedne glave plamen, iz druge ledeni vetar.'],
  'veliki-todor': ['Todorova noć', 'Hromi jahač vodi konjicu pravo na kapiju.'],
  vidosava: ['Vidosavina izdaja', 'Kapija je možda već otvorena iznutra.'],
  brodarica: ['Naplata gaza', 'Vila brodarica diže reku na zidine.'],
  cuma: ['Čuma kuca', 'Njen dah truje. Ne stojte zajedno.'],
  atila: ['Hunska horda', 'Tri naleta zaredom! Izmičite se u stranu.'],
  'car-dukljan': ['Pukli su okovi', 'Lanac vuče, a karike biju. Držite odstojanje.'],
  'crni-arapin': ['Svadbarina', 'Došao je po danak i skače na najdaljeg.'],
  'djerzelez-alija': ['Topuz pod oblake', 'Pada tri puta, a svaki krug je veći.'],
  'mehmed-osvajac': ['Sultanovi topovi', 'Ovnovi idu na kapiju. Pred veliki top u zaklon!'],
  'kulin-kapetan': ['Kulinov juriš', 'Njegova zastava ubrzava celu vojsku.'],
  bukavac: ['Buka iz bare', 'Kad zaćuti, sledi skok.'],
  'ljutica-bogdan': ['Pregažen vinograd', 'Loza sapinje noge. Ne gazite zeleno.'],
  'evgenije-savojski': ['Plotun u zoru', 'Puca red po red. Pređite u red koji je opalio.'],
  morana: ['Moranina zima', 'Mraz ostaje na tlu. Ne stojte u mestu!'],
  bascelik: ['Čelični gnev', 'Dok ptica leti, neranjiv je. Oborite pticu!'],
};

// Kule u odbrani: sve sto gadja ili pomaze iz TD moda; zidovi, zamke i ostalo za lavirint nemaju smisla uz bedem.
const LAVIRINT = new Set(['zid', 'velesovo-blato', 'siljci', 'svetogorov-kamen']);
const KULE = tdMod.td.towers.filter(t => !LAVIRINT.has(t.id)).map(t => (t.cat === 'lavirint' ? { ...t, cat: 'magija' } : t));
const tdHold = d => ({
  ...tdMod.td,
  towers: KULE,
  favorites: Object.fromEntries(Object.entries(tdMod.td.favorites).map(([h, l]) => [h, l.filter(id => !LAVIRINT.has(id))])),
  build: { ...tdMod.td.build, reach: 5, smash: 2 },
  startGold: 160 + d * 40,
});

// strelci na zidinama (pojacanje `strelci`): po dva iza svake kapije, stoje i gadjaju
const archers = (n, d) =>
  n > 0
    ? { count: 2, unit: { model: 'vojnik-luk', hp: 300 + d * 220, dmg: (9 + d * 8) * (1 + (n - 1) * 0.5), armor: 3, speed: 0, range: 8, atkCd: 1.1, attack: 'ranged', projectile: 'strela', dur: 1e6 } }
    : null;

// zgrade u dvoristu (engine/sim/hold-zgrade.js)
const houses = (d, wall) => ({
  hp: (900 + d * 700) * wall,
  near: 5,
  heal: 0.04, // crkva: deo zivota u sekundi
  rise: 0.35, // crkva: koliko brze ustaju pali
  mend: 0.004, // kovacnica: deo zivota kapije u sekundi
  men: 2 + Math.floor(d / 3),
  every: 14,
  unit: { model: 'vojnik-2', hp: 260 + d * 240, dmg: 12 + d * 12, armor: 4, speed: 3.6, range: 1.3, atkCd: 1, dur: 1e6 },
  keep: { range: 11, cd: 1.1, dmg: 14 + d * 16 },
});

export function makeBattle({ fort, kind, owned = 1, up, relics, round = 0, level, foe: probe }) {
  const d = Math.min(5, Math.max(1, fort.diff ?? 1)),
    pool = POOLS[fort.pool] ? fort.pool : 'vojska',
    hold = kind === 'odbrana',
    base = pohod.phases[0],
    gates = layoutOf(fort).gates.length,
    trait = OSOBINE[traitOf(fort)],
    count = trait.count ?? 1,
    U = cleanUp(up),
    R = relicEffect(relics),
    L = TEZINE[cleanLevel(level) - 1],
    again = 1 + Math.min(20, Math.max(0, round || 0)) * 0.35, // svaki sledeci pohod je tezi
    steep = cleanLevel(level) === 3 ? STEEP[hold ? 'odbrana' : 'napad'][d - 1] : 1,
    HP = again * L.hp * steep,
    DMG = again * L.dmg * steep,
    foe = probe ?? FOE[hold ? 'odbrana' : 'napad'][d - 1]; // probe: samo za merenje (tools/balans.mjs --foe)
  const lords = lordsOf(fort).filter(id => bosses.some(b => b.id === id && b.boss)),
    boss = lords.at(-1),
    bossMult = Object.fromEntries(
      lords.map(id => {
        const b = bosses.find(o => o.id === id);
        return [id, { hp: (LORD_HP[d - 1] / b.hp) * (trait.boss?.hp ?? 1) * foe.boss * R.boss * HP, dmg: (LORD_DMG[d - 1] / b.dmg) * (trait.boss?.dmg ?? 1) * foe.dmg * DMG }];
      }),
    ),
    // slabiji bosovi pre glavnog
    k = i => (i === lords.length - 1 ? 1 : 0.4 + 0.15 * i),
    help = HELP[pool][seedOf(fort.id) % 2];
  // odbrana: svaki bos vodi svoj napad; svaki drugi napad dovodi i drugu vojsku
  let w = 0;
  const acts = lords.map((id, a) => ({
    name: NAPAD[id]?.[0] ?? 'Napad',
    text: NAPAD[id]?.[1] ?? 'Neprijatelj kreće na zidine.',
    boss: id,
    k: k(a),
    gold: 150 + d * 60,
    waves: Array.from({ length: a === lords.length - 1 ? 3 : 2 }, () => {
      const n = w++,
        power = (1.05 + n * 0.17) * count;
      return a % 2 ? mix(group(pool, n, power * 0.65, true), group(help, n, power * 0.45, true)) : group(pool, n, power, true);
    }),
  }));
  // napad: uz svaki stupanj straza druge vrste i njen zapovednik (poslednji bos ceka kod izvora)
  const stages = Array.from({ length: gates + 1 }, (_, i) =>
    i % 2 ? mix(group(pool, i + 1, 0.6 * count), group(help, i + 1, 0.4 * count)) : group(pool, i + 1, (0.85 + i * 0.12) * count),
  );
  const guards = stages.map((_, i) => {
    const a = i - (stages.length - (lords.length - 1));
    return a >= 0 ? { boss: lords[a], k: k(a) } : null;
  });
  const cap = Math.min(14, 5 + Math.floor(owned / 4) + Math.floor(U.vojska / 2)) + R.cap,
    strong = 1 + U.vojska * 0.15,
    grow = v => ({ base: v.base * strong, perLevel: v.perLevel * strong }),
    tiers = base.army.tiers.map(t => ({ ...t, unit: { ...t.unit, hp: grow(t.unit.hp), dmg: grow(t.unit.dmg) } })),
    wall = 1 + U.zidine * 0.2;
  return {
    ...pohod,
    id: 'bitka',
    name: hold ? 'Odbrana' : 'Napad',
    map: 'bojiste',
    objective: hold ? 'obj.hold' : 'obj.trek',
    economy: { ...pohod.economy, startGold: 500 + (d - 1) * 800 + U.junak * 150 },
    fortDiff: d,
    tezina: cleanLevel(level),
    // ponude za izbor ne iskacu, nego cekaju igraca: poboljsanja se ne uzimaju sama usred borbe, prva magija tek kad
    // bitka krene, a zelja bunara ima vise vremena
    ...(hold ? { td: tdHold(d), statuses: tdMod.statuses } : {}),
    talents: { first: 20 + d * 3 },
    upgrades: { ...pohod.upgrades, auto: 600 },
    wishes: { ...pohod.wishes, vote: 45 },
    par: parOf(kind, d),
    team: R.team,
    high: { wall: { range: 1.5, dmg: 0.15, cover: 0.2 }, tower: { range: 2.5, dmg: 0.3, cover: 0.3 } }, // setnica i kula (hold-zgrade.js)
    arenaWipe: { wellDamage: 0.34, retry: 15 },
    phases: [
      {
        ...base,
        id: 'bitka',
        text: hold ? 'mode.odbrana' : 'mode.pohod',
        objective: hold ? 'obj.hold' : 'obj.trek',
        // odbrana pocinje odmah u zamku (logor je zbunjivao: ni zamak se nije video); kupuje se i odatle
        first: hold ? 0 : 20 + d * 3,
        holdFirst: 32, // vreme da se podignu prve kule i stane na kapiju; Enter krece odmah
        bossMult,
        startLevel: 1 + (d - 1) * 4 + U.junak,
        foe: { hp: foe.hp * (trait.hp ?? 1) * HP, dmg: foe.dmg * (trait.dmg ?? 1) * DMG, speed: trait.speed ?? 1 },
        gateHp: (trait.gate ?? 1) * (1 - U.sprave * 0.1),
        trait: { name: trait.name, text: trait[kind], lord: GOSPODARI[boss] },
        nature: { ...hazardOf(fort), dmg: NATURE_DMG[d - 1] * L.dmg, every: 24 - d * 2 },
        army: { ...base.army, cap, tiers },
        ...(hold ? { hold: { ...odbrana.phases[0].hold, every: 20, repair: 0.1 * R.repair, heal: 0.4 * R.repair, archers: archers(U.strelci, d), loss: 0.5, retry: 4, houses: houses(d, wall), core: { ...odbrana.phases[0].hold.core, hp: (2500 + d * 2500) * wall }, gate: { ...odbrana.phases[0].hold.gate, hp: ((1800 + d * 1100) * wall) / (trait.ram ?? 1) } } } : {}),
        chapters: [
          {
            id: 'bitka',
            arena: 'tvrdjava',
            name: fort.name,
            story: (fort.story || (hold ? 'Neprijatelj je pred zidinama. Čuvajte kapije i izvor!' : 'Tvrđava je u tuđim rukama. Srušite kapije!')).slice(0, 150),
            win: hold ? `${fort.name}: tvrđava je odbranjena!` : `${fort.name}: tvrđava je osvojena!`,
            power: (d - 1) * 8,
            acts,
            stages,
            guards,
            boss,
            reward: { gold: 0, xp: 0 },
          },
        ],
      },
    ],
  };
}
