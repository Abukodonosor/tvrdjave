// Od ravne osnove pravi utvrdjenje: prstenovi na razlicitoj visini, setnica po bedemu sa stepenistem, kule na koje se
// staje, dubok sanac i zgrade u dvoristu. CISTO i deterministicki: isto na domacinu, u testu i u alatima.
//   osnova sme da zada: rise [visina van zidina, prsten 1, 2, 3], hill [{ x, z, l }] (visine tacaka u prstenu),
//   zgrade [{ kind, x, z, rot }] (stvarna mesta); ostalo se rasporedjuje samo.
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]],
  GROUND = '=.,cf',
  WALK = '=.,csbMfkpK',
  RISE = [2, 3, 5, 6],
  TOP = 9,
  WALL = 3; // koliko je setnica visa od dvorista (nivoi po pola polja)

// Zgrade: otisak u poljima, model i ruina. Sta rade u bici: engine/sim/hold-zgrade.js
export const ZGRADE = {
  crkva: { name: 'Crkva', w: 4, d: 6, model: 'crkva-morava', ruin: 'rusevina-velika' },
  kasarna: { name: 'Kasarna', w: 5, d: 4, model: 'krcma', ruin: 'rusevina-velika' },
  kovacnica: { name: 'Kovačnica', w: 3, d: 3, model: 'kovacnica', ruin: 'rusevina-velika' },
  bunar: { name: 'Bunar', w: 2, d: 2, model: 'bunar-grada', ruin: 'rusevina-mala' },
  kuca: { name: 'Kuća', w: 3, d: 3, model: 'kuca-mala', ruin: 'rusevina-mala', decor: true }, // samo popunjava veliko dvoriste
  dvor: { name: 'Dvor', w: 7, d: 5, model: 'dvor', ruin: 'rusevina-velika' },
};
const REDOM = ['crkva', 'kasarna', 'kovacnica', 'bunar'];

// ctx: { get(x, z), set(x, z, c, l), AW, AH (mere osnove), gates [{ x, z, dir }], core, entry, L (osnova), inside(gate) -> Uint8Array, dirOf }
export function fortify({ get, set, AW, AH, gates, core, entry, L, inside, dirOf }) {
  const n = AW * AH,
    I = (x, z) => z * AW + x,
    ok = (x, z) => x >= 0 && z >= 0 && x < AW && z < AH,
    k = new Array(n),
    lv = new Int8Array(n),
    ring = new Uint8Array(n),
    foot = new Set(); // podnozje stepenista: ostaje slobodno
  for (let z = 0; z < AH; z++) for (let x = 0; x < AW; x++) k[I(x, z)] = get(x, z);
  gates.forEach((g, i) => inside(g).forEach((v, c) => v && (ring[c] = Math.max(ring[c], i + 1))));
  const ground = i => GROUND.includes(k[i]),
    each = (i, f) => {
      const x = i % AW,
        z = (i - x) / AW;
      for (const [dx, dz] of D4) if (ok(x + dx, z + dz)) f(I(x + dx, z + dz), dx, dz);
    },
    around = (i, r, f) => {
      const x = i % AW,
        z = (i - x) / AW;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if ((a || b) && ok(x + a, z + b)) f(I(x + a, z + b), a, b);
    },
    dist = (i, p) => Math.hypot((i % AW) + 0.5 - p.x, Math.floor(i / AW) + 0.5 - p.z);
  // udaljenost od izvora `from` po poljima koja `pass` propusta
  const flood = (from, pass) => {
    const d = new Int16Array(n).fill(-1),
      q = from.slice();
    for (const i of q) d[i] = 0;
    for (let a = 0; a < q.length; a++) each(q[a], j => d[j] < 0 && pass(j, q[a]) && ((d[j] = d[q[a]] + 1), q.push(j)));
    return d;
  };
  const where = f => {
    const o = [];
    for (let i = 0; i < n; i++) if (f(i)) o.push(i);
    return o;
  };
  // blizu kapije: along = duz zida, off = napolje (+) ili unutra (-)
  const atGate = (i, w, out, inn) =>
    gates.some(g => {
      const [ox, oz] = dirOf(g),
        dx = (i % AW) + 0.5 - g.x,
        dz = Math.floor(i / AW) + 0.5 - g.z,
        off = dx * ox + dz * oz;
      return Math.abs(oz ? dx : dz) < w && off < out && off > -inn;
    });

  // stvarna mesta zgrada se cuvaju pre bedema i stepenista
  const taken = new Set();
  for (const h of L.zgrade ?? []) {
    const Q = ZGRADE[h.kind],
      side = Math.abs(Math.sin(h.rot ?? 0)) > 0.5,
      [w, d] = side ? [Q.d, Q.w] : [Q.w, Q.d],
      x0 = Math.round(h.x - w / 2),
      z0 = Math.round(h.z - d / 2);
    for (let z = z0 - 1; z <= z0 + d; z++) for (let x = x0 - 1; x <= x0 + w; x++) if (ok(x, z)) taken.add(I(x, z));
  }

  // ---- visine: prsten po prsten, a prelaz je uvek stepenik po polju
  const rise = L.rise ?? RISE,
    fromWall = flood(where(i => k[i] === 'Z'), () => true),
    hill = (L.hill ?? []).map(p => ({ ...p, ring: ring[I(Math.floor(p.x), Math.floor(p.z))] ?? 0 })).filter(p => p.ring);
  for (let i = 0; i < n; i++) {
    if (!WALK.includes(k[i])) continue;
    const r = ring[i];
    let l = r ? rise[Math.min(r, rise.length - 1)] : fromWall[i] <= 9 ? rise[0] : Math.max(1, rise[0] - 1);
    const pts = hill.filter(p => p.ring === r);
    if (pts.length) {
      let s = 0,
        w = 0;
      for (const p of pts) {
        const q = 1 / (dist(i, p) ** 2 + 4);
        ((s += p.l * q), (w += q));
      }
      l = Math.round(s / w);
    }
    lv[i] = l;
  }
  const settle = () => {
    // najveca povrsina koja nigde ne raste vise od jednog nivoa po polju
    const q = [[], [], [], [], [], [], [], [], [], []];
    for (let i = 0; i < n; i++) if (WALK.includes(k[i])) q[Math.min(TOP, lv[i])].push(i);
    for (let l = 0; l <= TOP; l++)
      for (let a = 0; a < q[l].length; a++) {
        const i = q[l][a];
        if (lv[i] !== l) continue;
        each(i, j => WALK.includes(k[j]) && lv[j] > l + 1 && ((lv[j] = l + 1), q[l + 1].push(j)));
      }
  };
  settle();
  const doors = gates.map(g => {
    const flat = !dirOf(g)[0],
      c = [];
    for (let a = -3; a < 3; a++) for (const b of [-1, 0]) c.push(flat ? I(g.x + a, g.z + b) : I(g.x + b, g.z + a));
    return c;
  });
  for (const c of doors) {
    const l = Math.min(...c.map(i => lv[i]));
    for (const i of c) lv[i] = l;
  }
  settle();
  // most je ravan: u visini nize obale
  const base = Int8Array.from(lv);

  // ---- setnica: unutrasnja strana bedema koji deli prstenove, ako iza nje ostaje dovoljno mesta
  const free = flood(where(i => !ground(i) && !'bM'.includes(k[i]) && k[i] !== 'k'), () => true),
    low = new Uint8Array(n).fill(9),
    deep = new Uint8Array(n); // najdublji prsten uz taj zid: setnica je samo na njegovoj strani
  for (const i of where(c => k[c] === 'Z')) around(i, 2, j => k[j] !== 'Z' && ((low[i] = Math.min(low[i], '~#Tv_'.includes(k[j]) ? 0 : ring[j])), (deep[i] = Math.max(deep[i], ring[j]))));
  let way = where(i => {
    if (!ring[i] || !ground(i) || atGate(i, 4.2, 9, 9) || dist(i, core) < 5 || taken.has(i)) return false;
    let wall = false,
      room = false;
    around(i, 1, j => k[j] === 'Z' && low[j] < ring[i] && deep[j] <= ring[i] && (wall = true));
    if (wall) around(i, 3, j => ring[j] === ring[i] && free[j] >= 3 && (room = true));
    return wall && room;
  });
  const walls = [];
  {
    const S = new Set(way);
    way = [];
    while (S.size) {
      const c = [S.values().next().value];
      S.delete(c[0]);
      for (let a = 0; a < c.length; a++) each(c[a], j => S.delete(j) && c.push(j));
      if (c.length >= 6) walls.push(c);
    }
  }
  const stairs = [];
  for (const c of walls) {
    const S = new Set(c),
      list = [];
    for (const i of c)
      for (const [dx, dz] of D4) {
        const x = i % AW,
          z = (i - x) / AW,
          px = dz ? 1 : 0,
          pz = dx ? 1 : 0,
          cells = [];
        let good = S.has(I(x + px, z + pz)) && base[i] === base[I(x + px, z + pz)];
        for (let a = 1; a <= 4 && good; a++)
          for (const s of [0, 1]) {
            const X = x + dx * a + px * s,
              Z = z + dz * a + pz * s,
              j = I(X, Z);
            good &&= ok(X, Z) && ground(j) && !taken.has(j) && !S.has(j) && !walls.some(w => w !== c && w.includes(j)) && ring[j] === ring[i] && !atGate(j, 4.2, 8, 7) && dist(j, core) > 4.5 && Math.abs(base[j] - base[i]) <= (a < 3 ? 1 : 0);
            cells.push(j);
          }
        if (!good) continue;
        const g = Math.min(...gates.map(q => Math.hypot(x - q.x, z - q.z)));
        list.push({ i, cells, s: Math.abs(g - 9) });
      }
    list.sort((a, b) => a.s - b.s || a.i - b.i);
    const mine = [];
    for (const q of list) {
      if (mine.length >= Math.ceil(c.length / 18)) break;
      if (mine.some(o => dist(o.i, { x: q.i % AW, z: Math.floor(q.i / AW) }) < 11)) continue;
      mine.push(q);
    }
    // bez stepenista se ne moze ni gore ni dole: ostaje obican zid
    if (!mine.length) {
      for (const i of c) ((k[i] = 'Z'), (lv[i] = Math.min(TOP, base[i] + WALL)));
      continue;
    }
    for (const i of c) ((k[i] = 'p'), (lv[i] = Math.min(TOP, base[i] + WALL)), way.push(i));
    for (const q of mine) {
      const l = lv[q.i];
      q.cells.forEach((j, a) => {
        if (a < 4) ((k[j] = 'p'), (lv[j] = l - 1 - (a >> 1)));
        else foot.add(j);
      });
      stairs.push(q.i);
    }
  }

  // ---- kule na koje se staje: 4x4 polja (oble bez uglova), stepenik iznad setnice
  let towers = L.towers;
  if (!L.plan) {
    towers = [];
    for (const i of way) {
      const t = { x: i % AW, z: Math.floor(i / AW), auto: true };
      if (gates.some(g => Math.hypot(g.x - t.x, g.z - t.z) < 8) || towers.some(o => Math.hypot(o.x - t.x, o.z - t.z) < 12)) continue;
      towers.push(t);
    }
  }
  const stand = [],
    plain = [];
  const isStair = new Set(stairs.flatMap(i => [i]));
  for (const t of towers ?? []) {
    const c = [],
      round = t.model === 'kula-obla';
    for (let z = t.z - 2; z < t.z + 2; z++) for (let x = t.x - 2; x < t.x + 2; x++) if (ok(x, z) && !(round && Math.abs(x + 0.5 - t.x) + Math.abs(z + 0.5 - t.z) > 2.5)) c.push(I(x, z));
    let l = 0;
    const own = new Set(); // prstenovi cije setnice dodiruje: preko kule na spoju dva bedema zaobisla bi se kapija
    for (const i of c) around(i, 1, j => k[j] === 'p' && (own.add(ring[j]), way.includes(j)) && (l = Math.max(l, lv[j])));
    const bad = c.length < 12 || t.model === 'donzon' || !l || own.size > 1 || t.x < 4 || t.z < 4 || t.x > AW - 4 || t.z > AH - 4 || c.some(i => taken.has(i) || 'kbMXBK'.includes(k[i]) || foot.has(i) || isStair.has(i) || (k[i] === 'p' && lv[i] < l - 1) || atGate(i, 4.2, 9, 9)) || dist(c[0], core) < 7;
    if (bad) {
      if (!t.auto) plain.push(t);
      continue;
    }
    for (const i of c) ((k[i] = 'K'), (lv[i] = Math.min(TOP, l + 1)));
    stand.push({ x: t.x, z: t.z, round, l: Math.min(TOP, l + 1) });
  }

  // ---- zid je u visini setnice, a voda i rov su na dnu
  const reach = flood(where(i => WALK.includes(k[i]) && k[i] !== 'p' && k[i] !== 'K'), () => true),
    near = (i, r, pick, d) => {
      let v = d;
      around(i, r, j => (v = Math.max(v, pick(j))));
      return v;
    };
  for (const i of where(c => k[c] === 'Z')) {
    const p = near(i, 1, j => (k[j] === 'p' && way.includes(j) ? lv[j] : 0), 0),
      g = near(i, 2, j => (ground(j) || k[j] === 'k' ? base[j] : 0), 0);
    lv[i] = Math.min(TOP, p || (g || rise[0]) + WALL);
  }
  for (const i of where(c => k[c] === '~' || k[c] === 'v')) lv[i] = 0;
  // drvo i stena u visini najblizeg tla
  {
    const q = where(ground);
    const seen = new Uint8Array(n);
    for (const i of q) seen[i] = 1;
    for (let a = 0; a < q.length; a++)
      each(q[a], j => {
        if (seen[j] || !'T#X_'.includes(k[j])) return;
        seen[j] = 1;
        lv[j] = lv[q[a]];
        q.push(j);
      });
  }

  const pass = (j, i) => WALK.includes(k[j]) && Math.abs(lv[j] - lv[i]) <= 1,
    E = I(Math.floor(entry.x), Math.floor(entry.z)),
    O = I(Math.floor(core.x), Math.floor(core.z)),
    fine = () => {
      const d = flood([E], pass);
      return d[O] >= 0 && doors.every(c => c.some(i => d[i] >= 0));
    };
  const good = fine();
  // glavni put, da zgrada ne stane vojsci na put
  const road = new Set();
  {
    const d = flood([O], pass);
    for (let i = E, a = 0; d[i] > 0 && a < 999; a++) {
      road.add(i);
      let b = i;
      each(i, j => d[j] >= 0 && d[j] < d[b] && pass(j, i) && (b = j));
      if (b === i) break;
      i = b;
    }
  }

  // ---- zgrade u dvoristu
  const houses = [];
  const place = (kind, x, z, rot, real) => {
    const Q = ZGRADE[kind],
      side = Math.abs(Math.sin(rot)) > 0.5,
      w = side ? Q.d : Q.w,
      d = side ? Q.w : Q.d,
      x0 = Math.round(x - w / 2),
      z0 = Math.round(z - d / 2),
      c = [];
    let a = 99,
      b = 0;
    for (let q = z0 - 1; q <= z0 + d; q++)
      for (let p = x0 - 1; p <= x0 + w; p++) {
        const i = I(p, q),
          rim = p < x0 || q < z0 || p === x0 + w || q === z0 + d;
        if (!ok(p, q) || (!rim && (!ring[i] || !ground(i))) || (rim && !real && !ground(i)) || foot.has(i) || atGate(i, 5, 7, 7) || dist(i, core) < (real ? 4 : 5) || (!real && road.has(i))) return false;
        ((a = Math.min(a, lv[i])), (b = Math.max(b, ground(i) ? lv[i] : 0)));
        if (!rim) c.push(i);
      }
    if (b - a > (real ? 2 : 1)) return false;
    const was = c.map(i => [k[i], lv[i]]),
      l = Math.max(...c.map(i => lv[i]));
    for (const i of c) ((k[i] = 'B'), (lv[i] = l));
    if (good && !fine()) {
      c.forEach((i, q) => ([k[i], lv[i]] = was[q]));
      return false;
    }
    houses.push({ kind, x: x0 + w / 2, z: z0 + d / 2, w, d, rot, ring: ring[c[0]] });
    return true;
  };
  for (const h of L.zgrade ?? []) if (!place(h.kind, h.x, h.z, h.rot ?? 0, true)) houses.lost = [...(houses.lost ?? []), h.kind];
  REDOM.forEach((kind, a) => {
    if (houses.some(h => h.kind === kind)) return;
    const last = gates.length,
      want = Math.max(1, last - (a % 2)), // crkva i kovacnica dublje, kasarna i bunar blize spolja
      list = where(i => ring[i] && ground(i) && free[i] >= 2)
        .map(i => {
          const p = { x: i % AW, z: Math.floor(i / AW) },
            crowd = Math.min(9, ...houses.map(h => Math.hypot(h.x - p.x, h.z - p.z)));
          return { ...p, s: Math.abs(ring[i] - want) * 14 + Math.abs(dist(i, core) - 11) - crowd * 1.2 };
        })
        .sort((p, q) => p.s - q.s || p.z - q.z || p.x - q.x);
    for (const p of list) if (place(kind, p.x, p.z, 0, false)) break;
  });
  // donzon: stvarni, ili glavna kula uz izvor
  let keep = plain.find(t => t.model === 'donzon');
  if (!keep) {
    const list = where(i => ring[i] === gates.length && ground(i) && !foot.has(i) && !road.has(i))
      .map(i => ({ x: i % AW, z: Math.floor(i / AW), d: dist(i, core), f: free[i] }))
      .filter(p => p.d > 5 && p.d < 13)
      .sort((p, q) => Math.abs(p.d - 6.5) + p.f * 0.5 - Math.abs(q.d - 6.5) - q.f * 0.5 || p.z - q.z || p.x - q.x);
    for (const p of list) {
      const c = [];
      for (let z = p.z - 1; z <= p.z; z++) for (let x = p.x - 1; x <= p.x; x++) c.push(I(x, z));
      if (c.some(i => !ground(i) || road.has(i) || foot.has(i) || atGate(i, 5, 7, 7))) continue;
      const was = c.map(i => k[i]);
      for (const i of c) k[i] = 'Z';
      if (fine()) {
        for (const i of c) lv[i] = Math.min(TOP, base[i] + 1);
        plain.push((keep = { x: p.x, z: p.z, model: 'donzon', made: true }));
        break;
      }
      c.forEach((i, q) => (k[i] = was[q]));
    }
  }

  // varos u velikom dvoristu: kuce u razmaku, dalje od puta i od zgrada koje nesto rade
  {
    const list = where(i => ring[i] && ground(i) && free[i] >= 4 && dist(i, core) > 9),
      h = (a, b) => (((Math.imul(a + 3, 374761393) ^ Math.imul(b + 5, 668265263)) >>> 9) % 997) / 997;
    let left = Math.min(10, Math.floor(list.length / 260));
    for (const p of list.map(i => ({ x: i % AW, z: Math.floor(i / AW) })).sort((a, b) => h(a.x, a.z) - h(b.x, b.z))) {
      if (left <= 0) break;
      if (houses.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 8)) continue;
      if (place('kuca', p.x, p.z, 0, false)) left--;
    }
  }

  for (let z = 0; z < AH; z++) for (let x = 0; x < AW; x++) set(x, z, k[I(x, z)], lv[I(x, z)]);
  return { towers: plain, stand, houses, foot, stairs: stairs.length, way: way.map(i => ({ x: (i % AW) + 0.5, z: Math.floor(i / AW) + 0.5 })), keep, base, good, reach };
}
