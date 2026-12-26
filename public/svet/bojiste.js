// Bojiste iz tvrdjave: osnova na mrezi 46x62 (editor je cuva kao `grid`) i mapa za engine. CISTO, bez DOM-a.
// Osnova: { grid: [62 reda po 46 znakova], gates: [{ x, z }], core: { x, z } }. Sever je gore; napad dolazi sa juga.
import { encodeTerrain, CODE } from '../engine/world/format.js';

export const AW = 46,
  AH = 62,
  ENTRY = { x: 23, z: 57 },
  GATE_W = 6;

export const PREDELI = {
  reka: { name: 'Uz reku', theme: 'reka', out: '~', yard: '=', court: 'c', trees: ['bor-mali'] },
  brdo: { name: 'Šumsko brdo', theme: 'suma', out: 'T', yard: '.', court: '=', round: true, trees: ['hrast', 'bor', 'jela'] },
  mocvara: { name: 'Močvara', theme: 'mocvara', out: '~', yard: '.', court: ',', round: true, trees: ['suvo-drvo', 'jela'] },
  stene: { name: 'Stene', theme: 'rusevine', out: '#', yard: ',', court: '=', trees: ['suvo-drvo'] },
  zgariste: { name: 'Zgarište', theme: 'zgariste', out: 'T', yard: ',', court: 'c', trees: ['suvo-drvo'] },
};

const hash = (a, b, s = 0) => {
  let n = Math.imul(a + 1 + s * 31, 374761393) ^ Math.imul(b + 7, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
export const seedOf = t => [...String(t)].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) | 0, 7) & 0xffff;

// Osnova iz predela i semena: prilaz, zidine u jednom do tri prstena, dvoriste sa izvorom
export function baseLayout(fort, seed = seedOf(fort.id)) {
  const P = PREDELI[fort.land] ?? PREDELI.brdo,
    R = i => hash(seed, i, 5),
    cx = AW / 2,
    n = fort.rings ?? (fort.diff >= 5 ? 3 : fort.diff >= 2 ? 2 : 1 + (R(9) > 0.5 ? 1 : 0)),
    walls = n === 1 ? [36] : n === 2 ? [43, 25] : [45, 33, 21],
    shape = fort.shape ?? (P.round ? 'krug' : R(3) > 0.6 ? 'trougao' : 'pravougaonik'),
    gates = walls.map((z, i) => ({ x: cx + Math.round((R(20 + i) - 0.5) * 16) * (i % 2 ? -1 : 1), z: z + 1 }));
  const half = z =>
    shape === 'trougao'
      ? Math.min(20, 9 + z * 0.42)
      : shape === 'krug'
        ? Math.min(20, 8 + Math.sqrt(Math.max(0, 1 - ((z - 26) / 27) ** 2)) * 12)
        : 17 + Math.round(R(4) * 2);
  const g = [];
  for (let z = 0; z < AH; z++) {
    let row = '';
    for (let x = 0; x < AW; x++) {
      const dx = Math.abs(x + 0.5 - cx),
        w = walls.some(q => z === q || z === q + 1),
        gate = gates.find(q => (z === q.z - 1 || z === q.z) && x >= q.x - 3 && x < q.x + 3);
      let c;
      if (gate) c = 'k';
      else if (z > walls[0] + 1) {
        const bend = (gates[0].x - cx) * ((AH - z) / (AH - walls[0]));
        c = dx > 15 - hash(x, z, seed) * 2 ? P.out : Math.abs(x + 0.5 - cx - bend) < 2.2 || (z >= AH - 7 && dx < 7) ? ',' : '.';
      } else if (z === walls[0] || z === walls[0] + 1) c = dx < 21 ? 'Z' : P.out;
      else if (dx > half(z) + 2) c = P.out;
      else if (dx > half(z) || z < 4 || w) c = 'Z';
      else c = z < walls[n - 1] ? P.court : P.yard;
      row += c;
    }
    g.push(row);
  }
  // ukrasne prepreke uz zidine
  for (let i = 0; i < 12; i++) {
    const z = 6 + Math.floor(R(40 + i) * (walls[0] - 9)),
      x = Math.floor(cx + (i % 2 ? 1 : -1) * (half(z) - 2 - R(60 + i) * 2));
    if (walls.some(w => Math.abs(w - z) < 4) || !'=.,c'.includes(g[z][x])) continue;
    g[z] = g[z].slice(0, x) + 'X' + g[z].slice(x + 1);
  }
  return { grid: g, gates, core: { x: cx, z: 9 } };
}

const okGrid = g => Array.isArray(g) && g.length === AH && g.every(r => typeof r === 'string' && r.length === AW);
export const layoutOf = f => (okGrid(f.grid) && f.gates && f.core ? f : baseLayout(f));

// Mesta za kule u odbrani: 2x2 polja tik uz unutrasnju stranu zida, po cetiri oko svake kapije, i tri oko izvora.
// Nacrt sme da ih zada sam (`slots`: [{ x, z }] sredine u poljima osnove), npr. tamo gde kule stvarno stoje.
function slotsFor(get, L, gates, ax, az) {
  if (L.slots) return L.slots.map(q => ({ cx: ax + Math.round(q.x) - 1, cz: az + Math.round(q.z) - 1, gate: gates.findIndex(g => g.z > q.z && !gates.some(o => o.z > q.z && o.z < g.z)) }));
  const open = '=.,csb',
    ok = (x, z) => [0, 1].every(i => [0, 1].every(j => open.includes(get(ax + x + i, az + z + j) ?? '_'))),
    walled = (x, z) => [[-1, 0], [-1, 1], [2, 0], [2, 1], [0, 2], [1, 2], [0, -1], [1, -1]].filter(([i, j]) => get(ax + x + i, az + z + j) === 'Z').length;
  const out = [],
    far = (x, z, d) => out.every(o => Math.hypot(o.cx - ax - x, o.cz - az - z) >= d);
  const pick = (n, list, gate) => {
    for (const q of list.sort((a, b) => a.s - b.s || a.x - b.x)) {
      if (n <= 0) return;
      if (far(q.x, q.z, 4)) (out.push({ cx: ax + q.x, cz: az + q.z, gate }), n--);
    }
  };
  gates.forEach((g, i) => {
    const list = [];
    for (let z = g.z - 9; z <= g.z - 3; z++)
      for (let x = g.x - 14; x <= g.x + 13; x++) {
        const dx = Math.abs(x + 1 - g.x);
        // prolaz kroz kapiju ostaje slobodan
        if (dx < 7 || z < 2 || !ok(x, z) || !walled(x, z)) continue;
        list.push({ x, z, s: dx + (g.z - z) * 1.5 });
      }
    pick(4, list, i);
  });
  const near = [];
  for (let z = 3; z < AH - 4; z++)
    for (let x = 3; x < AW - 4; x++) {
      const d = Math.hypot(x + 1 - L.core.x, z + 1 - L.core.z);
      if (d >= 5 && d <= 10 && ok(x, z)) near.push({ x, z, s: Math.abs(d - 6.5) + (z + 1 < L.core.z ? 2 : 0) - walled(x, z) * 0.3 });
    }
  pick(3, near, -1);
  return out;
}

export function makeMap(fort, kind_ = 'napad') {
  const P = PREDELI[fort.land] ?? PREDELI.brdo,
    L = layoutOf(fort),
    W = 64,
    CAMP = 40,
    H = CAMP + 6 + AH + 2,
    ax = 9,
    az = CAMP + 5,
    kind = new Array(W * H).fill('_'),
    level = new Uint8Array(W * H),
    props = [],
    FIRE = { color: '#ff9a3c', r: 6, flicker: 0.3 };
  const get = (x, z) => kind[z * W + x];
  const set = (x, z, c, l) => {
    if (x < 0 || z < 0 || x >= W || z >= H) return;
    kind[z * W + x] = c;
    if (l !== undefined) level[z * W + x] = l;
  };
  const prop = (model, x, z, o = {}) => props.push({ model, x, z, rot: 0, ...o });
  const block = (model, x, z, o) => (set(x, z, 'X'), prop(model, x + 0.5, z + 0.5, o));

  // logor: bunar u sredini i cetiri prodavnice
  for (let z = 0; z < CAMP; z++)
    for (let x = 0; x < W; x++) {
      const d = Math.hypot((x + 0.5 - 32) / 1.4, z + 0.5 - 20) + hash(x, z) * 2;
      set(x, z, d > 17 ? 'T' : d < 6 ? 'c' : d < 7.5 ? ',' : '.', 1);
    }
  for (let z = 19; z < 22; z++) for (let x = 31; x < 34; x++) set(x, z, 'W');
  const well = { x: 32.5, z: 20.5 };
  prop('well', well.x, well.z, { light: { color: '#7fd8ff', r: 11, flicker: 0 } });
  const shops = [
    ['oruzje', 20, 14],
    ['oklop', 44, 14],
    ['knjige', 20, 26],
    ['napici', 44, 26],
  ].map(([k, x, z]) => {
    for (let q = z - 1; q <= z + 1; q++) for (let p = x - 1; p <= x + 1; p++) set(p, q, 'S');
    prop(`kula-${k}`, x + 0.5, z + 0.5);
    return { id: `prodavnica-${k}`, kind: k, x: x + 0.5, z: z + 0.5, r: 4 };
  });
  for (const [x, z] of [[26, 8], [38, 8]]) block('sator', x, z);
  for (const [x, z] of [[26, 15], [38, 15], [26, 25], [38, 25]]) block('zar', x, z, { light: FIRE });

  // tvrdjava sa mreze; ivica od dva polja je uvek zatvorena, a ulaz uvek otvoren
  const wet = c => c === '~';
  for (let z = 0; z < AH; z++)
    for (let x = 0; x < AW; x++) {
      const edge = x < 2 || z < 2 || x >= AW - 2 || z >= AH - 2;
      let c = L.grid[z][x];
      if (CODE[c] === undefined) c = '.';
      if (edge) c = P.out === '~' && z < AH - 2 ? '~' : P.out === '~' ? '#' : P.out;
      else if (Math.hypot(x + 0.5 - ENTRY.x, z + 0.5 - ENTRY.z) < 3 || Math.hypot(x + 0.5 - L.core.x, z + 0.5 - L.core.z) < 3.2)
        c = '=.,cfb'.includes(c) ? c : ',';
      set(ax + x, az + z, c, wet(c) ? 0 : c === '#' && !edge ? 2 : 1);
      if (c === 'X') prop(['bure', 'sanduci', 'kola', 'stub-srusen', 'kamen-mahovina'][Math.floor(hash(x, z, 8) * 5)], ax + x + 0.5, az + z + 0.5);
    }
  const gates = [...L.gates].sort((a, b) => b.z - a.z); // od juga ka severu
  const stages = gates.map(q => {
    for (let x = q.x - 3; x < q.x + 3; x++) for (const z of [q.z - 1, q.z]) set(ax + x, az + z, 'k', 1);
    for (const s of [-4, 4]) prop('kula-zamak', ax + q.x + s, az + q.z, { far: 1 });
    for (const s of [-5, 4]) if ('=.,c'.includes(get(ax + q.x + s, az + q.z + 2))) block('baklja-stub', ax + q.x + s, az + q.z + 2, { light: FIRE });
    return {
      gate: { x: ax + q.x, z: az + q.z },
      spots: [[-4.5, 5], [4.5, 5], [0, 6.5]].map(([dx, dz]) => ({ x: ax + q.x + dx, z: Math.min(az + AH - 4, az + q.z + dz) })),
    };
  });
  const core = { x: ax + L.core.x, z: az + L.core.z };
  stages.push({ spots: [[-6, 6], [6, 6], [0, 8]].map(([dx, dz]) => ({ x: core.x + dx, z: core.z + dz })) });
  for (const s of [-6, 5]) {
    const x = Math.floor(core.x + s),
      z = Math.floor(core.z - 2);
    if ('=.,c'.includes(get(x, z))) block('zar', x, z, { light: FIRE });
  }
  const slots = slotsFor(get, L, gates, ax, az);
  if (kind_ === 'odbrana') for (const q of slots) prop('postolje', q.cx + 1, q.cz + 1);
  // mesto straze mora biti prohodno: pomeri ga ka kapiji ili izvoru dok ne bude
  const walk = '=.,csbfk';
  stages.forEach(st => {
    const home = st.gate ? { x: st.gate.x, z: st.gate.z + 2 } : { x: core.x, z: core.z + 3 };
    for (const p of st.spots)
      for (let k = 0; k < 10 && !walk.includes(get(Math.floor(p.x), Math.floor(p.z)) ?? '_'); k++) {
        p.x += (home.x - p.x) * 0.3;
        p.z += (home.z - p.z) * 0.3;
      }
  });

  return {
    id: 'bojiste',
    name: fort.name,
    layout: `bojiste-${seedOf(JSON.stringify([L.grid, L.gates, L.core, fort.land, kind_]))}`,
    size: [W, H],
    play: [0, 0, W, CAMP],
    regions: [
      { id: 'logor', theme: 'suma', rect: [0, 0, W, CAMP], trees: ['hrast', 'jela', 'bor', 'breza'], edgeTrees: ['hrast-mali', 'jela-mala'], decor: [['paprat', '.', 0.04], ['cvece', '.', 0.03]] },
    ],
    well,
    shop: { x: shops[3].x, z: shops[3].z, r: 4 },
    shops,
    // horde nema; staze postoje zbog formata mape
    lanes: [15.5, 49.5].map((x, i) => ({ id: `staza-${i + 1}`, order: i + 1, spawn: { x, z: 20.5 }, barracks: { x, z: 19.5 }, iceTower: { x, z: 18.5 } })),
    arenas: [
      { id: 'tvrdjava', theme: P.theme, trees: P.trees, decor: [['kamen-mahovina', P.court, 0.012], ['paprat', '.', 0.03]], rect: [ax, az, AW, AH], entry: { x: ax + ENTRY.x, z: az + ENTRY.z }, bossSpawn: core, stages, slots },
    ],
    props,
    terrain: encodeTerrain(W, H, Uint8Array.from(kind, c => CODE[c]), level),
  };
}
