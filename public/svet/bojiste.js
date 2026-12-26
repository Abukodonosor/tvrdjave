// Bojiste iz tvrdjave: osnova na mrezi 46x62 (editor je cuva kao `grid`) i mapa za engine. CISTO, bez DOM-a.
// Osnova: { grid: [62 reda po 46 znakova], gates: [{ x, z }], core: { x, z } }. Sever je gore; napad dolazi sa juga.
import { encodeTerrain, CODE, HEIGHT_STEP } from '../engine/world/format.js';
import { PREDELI, seedOf } from './predeli.js';
import { fortify, ZGRADE } from './utvrda.js';

export { PREDELI, seedOf };

export const AW = 46,
  AH = 62,
  ENTRY = { x: 23, z: 57 },
  GATE_W = 6;


const hash = (a, b, s = 0) => {
  let n = Math.imul(a + 1 + s * 31, 374761393) ^ Math.imul(b + 7, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};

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

// osnova iz editora je 46x62; stvarni nacrti (public/nacrti) imaju velicinu po tvrdjavi
export const okGrid = g => Array.isArray(g) && g.length >= 40 && g.length <= 120 && g.every(r => typeof r === 'string' && r.length === g[0].length && r.length >= 40 && r.length <= 120);
// smer u kom kapija gleda napolje
export const SMER = { S: [0, 1], N: [0, -1], E: [1, 0], W: [-1, 0] };
// polja kapije: 6 duz zida, 2 u dubinu
export function gateCells(q) {
  const flat = !SMER[q.dir ?? 'S'][0],
    out = [];
  for (let a = -3; a < 3; a++) for (const b of [-1, 0]) out.push(flat ? [q.x + a, q.z + b] : [q.x + b, q.z + a]);
  return out;
}
export const layoutOf = f => (okGrid(f.grid) && f.gates && f.core ? f : baseLayout(f));

// Polja iza kapije: sve sto se od izvora dohvati a da se kroz nju ne prodje.
function insideOf(get, aw, ah, ax, az, core, gate) {
  const shut = new Set(gateCells(gate).map(([x, z]) => z * aw + x)),
    walk = '=.,csbMfk',
    seen = new Uint8Array(aw * ah),
    q = [Math.floor(core.z) * aw + Math.floor(core.x)];
  seen[q[0]] = 1;
  while (q.length) {
    const i = q.pop(),
      x = i % aw,
      z = (i - x) / aw;
    for (const [dx, dz] of Object.values(SMER)) {
      const nx = x + dx,
        nz = z + dz,
        n = nz * aw + nx;
      if (nx < 0 || nz < 0 || nx >= aw || nz >= ah || seen[n] || shut.has(n) || !walk.includes(get(ax + nx, az + nz) ?? '_')) continue;
      seen[n] = 1;
      q.push(n);
    }
  }
  return seen;
}
// Mesta za kule u odbrani: 2x2 polja tik uz unutrasnju stranu zida, po cetiri oko svake kapije, i tri oko izvora.
// Nacrt sme da ih zada sam (`slots`: [{ x, z }] sredine u poljima osnove), npr. tamo gde kule stvarno stoje.
function slotsFor(get, L, gates, ax, az, foot) {
  const AW = L.grid[0].length,
    AH = L.grid.length;
  const open = '=.,csb',
    ok = (x, z) => [0, 1].every(i => [0, 1].every(j => open.includes(get(ax + x + i, az + z + j) ?? '_') && !foot.has((z + j) * AW + x + i))),
    walled = (x, z) => [[-1, 0], [-1, 1], [2, 0], [2, 1], [0, 2], [1, 2], [0, -1], [1, -1]].filter(([i, j]) => get(ax + x + i, az + z + j) === 'Z' || 'pK'.includes(get(ax + x + i, az + z + j) ?? '_')).length;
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
    if (L.plan) {
      // stvarni nacrt: zid ide u svim pravcima, pa se gleda sta je iza kapije i uz zid, najradije uz pravu kulu
      const inside = insideOf(get, AW, AH, ax, az, L.core, g);
      for (let z = 2; z < AH - 3; z++)
        for (let x = 2; x < AW - 3; x++) {
          const d = Math.hypot(x + 1 - g.x, z + 1 - g.z);
          if (d < 5.5 || d > 22 || !inside[z * AW + x] || !ok(x, z) || !walled(x, z)) continue;
          const t = Math.min(6, ...(L.towers ?? []).map(q => Math.hypot(q.x - x - 1, q.z - z - 1)));
          list.push({ x, z, s: d + t * 0.6 });
        }
      return pick(4, list, i);
    }
    for (let z = g.z - 9; z <= g.z - 3; z++)
      for (let x = g.x - 14; x <= g.x + 13; x++) {
        const dx = Math.abs(x + 1 - g.x);
        // prolaz kroz kapiju ostaje slobodan
        if (dx < 7 || z < 2 || !ok(x, z) || !walled(x, z)) continue;
        list.push({ x, z, s: dx + (g.z - z) * 1.5 });
      }
    pick(4, list, i);
  });
  const near = [],
    last = insideOf(get, AW, AH, ax, az, L.core, gates.at(-1));
  for (let z = 3; z < AH - 4; z++)
    for (let x = 3; x < AW - 4; x++) {
      const d = Math.hypot(x + 1 - L.core.x, z + 1 - L.core.z);
      if (d >= 5 && d <= 10 && last[z * AW + x] && ok(x, z)) near.push({ x, z, s: Math.abs(d - 6.5) + (z + 1 < L.core.z ? 2 : 0) - walled(x, z) * 0.3 });
    }
  pick(4, near, -1);
  return out;
}

export function makeMap(fort, kind_ = 'napad') {
  const P = PREDELI[fort.land] ?? PREDELI.brdo,
    L = layoutOf(fort),
    AW = L.grid[0].length,
    AH = L.grid.length,
    IN = L.entry ?? ENTRY,
    W = Math.max(64, AW + 18),
    CAMP = 40,
    H = CAMP + 6 + AH + 2,
    ax = Math.floor((W - AW) / 2),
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
  const mid = Math.floor(W / 2);
  for (let z = 0; z < CAMP; z++)
    for (let x = 0; x < W; x++) {
      const d = Math.hypot((x + 0.5 - mid) / 1.4, z + 0.5 - 20) + hash(x, z) * 2;
      set(x, z, d > 17 ? 'T' : d < 6 ? 'c' : d < 7.5 ? ',' : '.', 1);
    }
  for (let z = 19; z < 22; z++) for (let x = mid - 1; x < mid + 2; x++) set(x, z, 'W');
  const well = { x: mid + 0.5, z: 20.5 };
  prop('well', well.x, well.z, { light: { color: '#7fd8ff', r: 11, flicker: 0 } });
  const shops = [
    ['oruzje', mid - 12, 14],
    ['oklop', mid + 12, 14],
    ['knjige', mid - 12, 26],
    ['napici', mid + 12, 26],
  ].map(([k, x, z]) => {
    for (let q = z - 1; q <= z + 1; q++) for (let p = x - 1; p <= x + 1; p++) set(p, q, 'S');
    prop(`kula-${k}`, x + 0.5, z + 0.5);
    return { id: `prodavnica-${k}`, kind: k, x: x + 0.5, z: z + 0.5, r: 4 };
  });
  for (const [x, z] of [[mid - 6, 8], [mid + 6, 8]]) block('sator', x, z);
  for (const [x, z] of [[mid - 6, 15], [mid + 6, 15], [mid - 6, 25], [mid + 6, 25]]) block('zar', x, z, { light: FIRE });

  // tvrdjava sa mreze; ivica od dva polja je uvek zatvorena, a ulaz uvek otvoren
  const wet = c => c === '~';
  for (let z = 0; z < AH; z++)
    for (let x = 0; x < AW; x++) {
      const edge = x < 2 || z < 2 || x >= AW - 2 || z >= AH - 2;
      let c = L.grid[z][x];
      if (CODE[c] === undefined) c = '.';
      if (edge && L.plan) c = '~#TZ'.includes(c) ? c : P.out === '~' ? '#' : P.out;
      else if (edge) c = P.out === '~' && z < AH - 2 ? '~' : P.out === '~' ? '#' : P.out;
      else if (Math.hypot(x + 0.5 - IN.x, z + 0.5 - IN.z) < 3 || Math.hypot(x + 0.5 - L.core.x, z + 0.5 - L.core.z) < 3.2)
        c = '=.,cfbM'.includes(c) ? c : ',';
      set(ax + x, az + z, c, wet(c) ? 0 : c === '#' && !edge ? 2 : 1);
      if (c === 'X') prop(['bure', 'sanduci', 'kola', 'stub-srusen', 'kamen-mahovina'][Math.floor(hash(x, z, 8) * 5)], ax + x + 0.5, az + z + 0.5);
    }
  // stvarni nacrt zadaje red kapija (od spoljne ka izvoru); inace od juga ka severu
  const gates = L.plan ? L.gates : [...L.gates].sort((a, b) => b.z - a.z);
  for (const t of L.towers ?? []) for (let z = t.z - 1; z <= t.z; z++) for (let x = t.x - 1; x <= t.x; x++) if (get(ax + x, az + z) !== '~') set(ax + x, az + z, 'Z', 1);
  for (const q of gates) for (const [x, z] of gateCells(q)) set(ax + x, az + z, 'k', 1);
  const fort3 = fortify({
    get: (x, z) => get(ax + x, az + z),
    set: (x, z, c, l) => set(ax + x, az + z, c, l),
    AW, AH, gates, core: L.core, entry: IN, L,
    inside: g => insideOf(get, AW, AH, ax, az, L.core, g),
    dirOf: g => SMER[g.dir ?? 'S'],
  });
  const lvl = (x, z) => level[Math.floor(z) * W + Math.floor(x)];
  // kula iz modela stoji na tlu, a ne na vrhu zida koji je oko nje
  const onGround = (model, x, z, o = {}) => prop(model, x, z, { far: 1, dy: -Math.max(0, lvl(x, z) - o.base) * HEIGHT_STEP - 0.4, ...o });
  const baseAt = (x, z) => {
    let b = 9;
    for (let j = -3; j <= 2; j++) for (let i = -3; i <= 2; i++) if ('=.,cfk'.includes(get(Math.floor(x) + i, Math.floor(z) + j) ?? '_')) b = Math.min(b, lvl(Math.floor(x) + i, Math.floor(z) + j));
    return b === 9 ? 2 : b;
  };
  for (const t of fort3.towers) onGround(t.model ?? 'kula-cetvrtasta', ax + t.x, az + t.z, { rot: t.rot ?? 0, base: baseAt(ax + t.x, az + t.z) + (t.model === 'donzon' ? 2 : 0) });
  for (const t of fort3.stand) prop('barjak-kule', ax + t.x, az + t.z, { far: 1 });
  const stages = gates.map(q => {
    const [ox, oz] = SMER[q.dir ?? 'S'],
      // tacka ispred kapije: `out` polja napolje, `side` duz zida
      at = (side, out) => ({ x: ax + q.x + (oz ? side : out * ox), z: az + q.z + (oz ? out * oz : side) });
    for (const s of [-4, 4]) {
      const p = at(s, 0);
      // stvarna kula vec stoji uz kapiju: ne dodaje se izmisljena
      if (!fort3.towers.some(t => Math.hypot(ax + t.x - p.x, az + t.z - p.z) < 2.6)) onGround(L.plan ? 'kula-cetvrtasta' : 'kula-zamak', p.x, p.z, { base: baseAt(p.x, p.z) });
    }
    for (const s of [-5, 4]) {
      const p = at(s, 2);
      if ('=.,c'.includes(get(p.x, p.z) ?? '_')) block('baklja-stub', p.x, p.z, { light: FIRE });
    }
    return {
      gate: { x: ax + q.x, z: az + q.z, face: Math.atan2(oz, ox) },
      spots: [at(-4.5, 5), at(4.5, 5), at(0, 6.5)].map(p => ({ x: Math.max(ax + 3, Math.min(ax + AW - 4, p.x)), z: Math.max(az + 3, Math.min(az + AH - 4, p.z)) })),
      front: at(0, 2),
    };
  });
  const core = { x: ax + L.core.x, z: az + L.core.z };
  stages.push({ spots: (L.plan ? [[-3, 3], [3, 3], [0, 4]] : [[-6, 6], [6, 6], [0, 8]]).map(([dx, dz]) => ({ x: core.x + dx, z: core.z + dz })) });
  for (const s of [-6, 5]) {
    const x = Math.floor(core.x + s),
      z = Math.floor(core.z - 2);
    if ('=.,c'.includes(get(x, z))) block('zar', x, z, { light: FIRE });
  }
  const slots = slotsFor(get, L, gates, ax, az, fort3.foot);
  if (kind_ === 'odbrana') for (const q of slots) prop('postolje', q.cx + 1, q.cz + 1);
  // mesto straze mora biti prohodno: pomeri ga ka kapiji ili izvoru dok ne bude
  const walk = '=.,csbMfk';
  stages.forEach(st => {
    const home = st.gate ? st.front : { x: core.x, z: core.z + 3 };
    for (const p of st.spots)
      for (let k = 0; k < 10 && !walk.includes(get(Math.floor(p.x), Math.floor(p.z)) ?? '_'); k++) {
        p.x += (home.x - p.x) * 0.3;
        p.z += (home.z - p.z) * 0.3;
      }
  });

  const houses = fort3.houses.map((h, i) => ({ id: `zgrada-${i}`, kind: h.kind, name: ZGRADE[h.kind].name, x: ax + h.x, z: az + h.z, r: Math.min(h.w, h.d) / 2, rot: h.rot, model: ZGRADE[h.kind].model, ruin: ZGRADE[h.kind].ruin, decor: !!ZGRADE[h.kind].decor }));
  return {
    id: 'bojiste',
    name: fort.name,
    layout: `bojiste-${seedOf(JSON.stringify([2, L.grid, L.gates, L.core, L.rise, L.hill, L.zgrade, fort.land, kind_]))}`,
    size: [W, H],
    play: [0, 0, W, CAMP],
    regions: [
      { id: 'logor', theme: 'suma', rect: [0, 0, W, CAMP], trees: ['hrast', 'jela', 'bor', 'breza'], edgeTrees: ['hrast-mali', 'jela-mala'], decor: [['paprat', '.', 0.04], ['cvece', '.', 0.03]] },
    ],
    well,
    shop: { x: shops[3].x, z: shops[3].z, r: 4 },
    shops,
    // horde nema; staze postoje zbog formata mape
    lanes: [mid - 16.5, mid + 17.5].map((x, i) => ({ id: `staza-${i + 1}`, order: i + 1, spawn: { x, z: 20.5 }, barracks: { x, z: 19.5 }, iceTower: { x, z: 18.5 } })),
    arenas: [
      { id: 'tvrdjava', theme: P.theme, trees: P.trees, decor: [['kamen-mahovina', P.court, 0.012], ['paprat', '.', 0.03]], rect: [ax, az, AW, AH], entry: { x: ax + IN.x, z: az + IN.z }, bossSpawn: core, stages, slots, tall: true,
        walls: fort3.way.map(p => ({ x: ax + p.x, z: az + p.z })),
        keep: fort3.keep ? { x: ax + fort3.keep.x, z: az + fort3.keep.z } : null,
        houses },
    ],
    props,
    outposts: houses, // teren ih crta cele ili kao rusevinu (buildings.js, buildingStateOf)
    terrain: encodeTerrain(W, H, Uint8Array.from(kind, c => CODE[c]), level),
  };
}
