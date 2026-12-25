// Bitka za jednu tvrdjavu. cfg: { fort, kind: 'odbrana' | 'napad', owned }. Tezina tvrdjave (1..5) daje pocetni nivo i
// zlato, jacinu i broj neprijatelja; svaka osvojena tvrdjava povecava vojsku.
import pohod from './pohod.js';
import odbrana from './odbrana.js';
import bosses from '../bosses/index.js';
import { layoutOf, seedOf } from '../../svet/bojiste.js';

import { lordsOf } from '../../svet/tvrdjave.js';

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

export function makeBattle({ fort, kind, owned = 1 }) {
  const d = Math.min(5, Math.max(1, fort.diff ?? 1)),
    pool = POOLS[fort.pool] ? fort.pool : 'vojska',
    hold = kind === 'odbrana',
    base = pohod.phases[0],
    gates = layoutOf(fort).gates.length;
  const lords = lordsOf(fort).filter(id => bosses.some(b => b.id === id && b.boss)),
    boss = lords.at(-1),
    bossMult = Object.fromEntries(
      lords.map(id => {
        const b = bosses.find(o => o.id === id);
        return [id, { hp: LORD_HP[d - 1] / b.hp, dmg: LORD_DMG[d - 1] / b.dmg }];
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
    waves: Array.from({ length: a === lords.length - 1 ? 3 : 2 }, (_, i) => {
      const n = w++,
        power = 1.05 + n * 0.17;
      return a % 2 ? mix(group(pool, n, power * 0.65), group(help, n, power * 0.45)) : group(pool, n, power);
    }),
  }));
  // napad: uz svaki stupanj straza druge vrste i njen zapovednik (poslednji bos ceka kod izvora)
  const stages = Array.from({ length: gates + 1 }, (_, i) =>
    i % 2 ? mix(group(pool, i + 1, 0.6), group(help, i + 1, 0.4)) : group(pool, i + 1, 0.85 + i * 0.12),
  );
  const guards = stages.map((_, i) => {
    const a = i - (stages.length - (lords.length - 1));
    return a >= 0 ? { boss: lords[a], k: k(a) } : null;
  });
  const cap = Math.min(12, 5 + Math.floor(owned / 4));
  return {
    ...pohod,
    id: 'bitka',
    name: hold ? 'Odbrana' : 'Napad',
    map: 'bojiste',
    objective: hold ? 'obj.hold' : 'obj.trek',
    economy: { ...pohod.economy, startGold: 500 + (d - 1) * 800 },
    arenaWipe: { wellDamage: 0.34, retry: 15 },
    phases: [
      {
        ...base,
        id: 'bitka',
        text: hold ? 'mode.odbrana' : 'mode.pohod',
        objective: hold ? 'obj.hold' : 'obj.trek',
        first: 20 + d * 3,
        bossMult,
        startLevel: 1 + (d - 1) * 4,
        army: { ...base.army, cap },
        ...(hold ? { hold: { ...odbrana.phases[0].hold, every: 20, loss: 0.5, core: { ...odbrana.phases[0].hold.core, hp: 5000 + d * 2500 }, gate: { ...odbrana.phases[0].hold.gate, hp: 1800 + d * 1100 } } } : {}),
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
