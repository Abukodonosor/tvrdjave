// Bitka za jednu tvrdjavu. cfg: { fort, kind: 'odbrana' | 'napad', owned }. Tezina tvrdjave (1..5) daje pocetni nivo i
// zlato, jacinu i broj neprijatelja; svaka osvojena tvrdjava povecava vojsku. up: trajna pojacanja (napredak.js).
import pohod from './pohod.js';
import odbrana from './odbrana.js';
import bosses from '../bosses/index.js';
import { layoutOf, seedOf } from '../../svet/bojiste.js';
import { lordsOf } from '../../svet/tvrdjave.js';
import { OSOBINE, traitOf, hazardOf } from '../../svet/osobine.js';
import { cleanUp } from '../../svet/napredak.js';

// ko brani i ko napada: vrsta vojske -> [jedinica, osnovni broj, od kog talasa]. Druga vojska tvrdjave pomaze prvoj.
const POOLS = {
  vojska: [['strazar', 9, 0], ['psoglav', 2.2, 0], ['todorac', 1.6, 2], ['oklopni-div', 0.55, 3]],
  suma: [['drekavac', 10, 0], ['vukodlak', 2.4, 0], ['ala', 1.5, 1], ['rusalka', 1, 2], ['bauk', 0.7, 3]],
  aveti: [['avet-zidara', 7, 0], ['vampir', 1.7, 0], ['drekavac', 4, 1], ['bauk', 0.7, 3]],
};
const HELP = { vojska: ['suma', 'aveti'], suma: ['aveti', 'vojska'], aveti: ['suma', 'vojska'] };

// snaga bosa zavisi od tezine tvrdjave, ne od toga ko je (stari bosovi su pravljeni za kasnu igru)
const LORD_HP = [4500, 8500, 14000, 19000, 25000],
  LORD_DMG = [45, 62, 72, 78, 84];

// Jacina neprijatelja po tezini tvrdjave (mereno: npm run balans). U odbrani pomazu zidine i ustajanje kod izvora, pa
// ista vojska mora da bude jaca nego u napadu. `boss` mnozi zivot bosa, a `dmg` stetu i vojske i bosa.
const F = (hp, dmg, boss) => ({ hp, dmg, boss });
const FOE = {
    odbrana: [F(1.8, 2.5, 1.7), F(1.8, 2.6, 1.6), F(2.2, 3.4, 2), F(2.7, 4.4, 2.4), F(3.2, 5.5, 2.8)],
    napad: [F(1.1, 1.2, 1.05), F(1.35, 1.7, 1.25), F(1.7, 2.4, 1.6), F(2, 3, 1.8), F(2.5, 3.9, 2.3)],
  },
  NATURE_DMG = [45, 70, 100, 130, 165];

// i = redni broj talasa u celoj bici: vise vrsta i vece grupe kako bitka odmice
function group(pool, i, power) {
  const list = POOLS[pool].filter(u => u[2] <= i);
  return list
    .map(([u, n], k) => [u, Math.round(n * power * (k && (i + k) % 2 ? 0.6 : 1))])
    .filter(([, n]) => n > 0);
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
};

export function makeBattle({ fort, kind, owned = 1, up, foe: probe }) {
  const d = Math.min(5, Math.max(1, fort.diff ?? 1)),
    pool = POOLS[fort.pool] ? fort.pool : 'vojska',
    hold = kind === 'odbrana',
    base = pohod.phases[0],
    gates = layoutOf(fort).gates.length,
    trait = OSOBINE[traitOf(fort)],
    count = trait.count ?? 1,
    U = cleanUp(up),
    foe = probe ?? FOE[hold ? 'odbrana' : 'napad'][d - 1]; // probe: samo za merenje (tools/balans.mjs --foe)
  const lords = lordsOf(fort).filter(id => bosses.some(b => b.id === id && b.boss)),
    boss = lords.at(-1),
    bossMult = Object.fromEntries(
      lords.map(id => {
        const b = bosses.find(o => o.id === id);
        return [id, { hp: (LORD_HP[d - 1] / b.hp) * (trait.boss?.hp ?? 1) * foe.boss, dmg: (LORD_DMG[d - 1] / b.dmg) * (trait.boss?.dmg ?? 1) * foe.dmg }];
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
      return a % 2 ? mix(group(pool, n, power * 0.65), group(help, n, power * 0.45)) : group(pool, n, power);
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
  const cap = Math.min(14, 5 + Math.floor(owned / 4) + Math.floor(U.vojska / 2)),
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
    arenaWipe: { wellDamage: 0.34, retry: 15 },
    phases: [
      {
        ...base,
        id: 'bitka',
        text: hold ? 'mode.odbrana' : 'mode.pohod',
        objective: hold ? 'obj.hold' : 'obj.trek',
        first: 20 + d * 3,
        bossMult,
        startLevel: 1 + (d - 1) * 4 + U.junak,
        foe: { hp: foe.hp * (trait.hp ?? 1), dmg: foe.dmg * (trait.dmg ?? 1), speed: trait.speed ?? 1 },
        gateHp: (trait.gate ?? 1) * (1 - U.sprave * 0.1),
        trait: { name: trait.name, text: trait[kind] },
        nature: { ...hazardOf(fort), dmg: NATURE_DMG[d - 1], every: 24 - d * 2 },
        army: { ...base.army, cap, tiers },
        ...(hold ? { hold: { ...odbrana.phases[0].hold, every: 20, loss: 0.5, core: { ...odbrana.phases[0].hold.core, hp: (2500 + d * 2500) * wall }, gate: { ...odbrana.phases[0].hold.gate, hp: ((1800 + d * 1100) * wall) / (trait.ram ?? 1) } } } : {}),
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
