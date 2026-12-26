// Od stvarnih linija (metri, sever gore) pravi bojiste: mreza znakova kao u svet/bojiste.js, kapije, kule, izvor, ulaz.
// Podesavanja po tvrdjavi su u podaci.mjs. Nista se ne dopisuje samo: svaki rucni dodatak je polje podesavanja
// (`seal`, `extra`, `gates`...), a razlog stoji u `note`, pa ide u docs/TVRDJAVE.md.
import { isWall, isTower, isWater } from './osm.mjs';

const inPoly = (p, [x, y]) => {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[i],
      [d, e] = p[j];
    if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c;
  }
  return c;
};
const box = pts => {
  const xs = pts.map(p => p[0]),
    ys = pts.map(p => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
const segDist = ([x, y], [a, b], [c, d]) => {
  const l = (c - a) ** 2 + (d - b) ** 2,
    t = l ? Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / l)) : 0;
  return Math.hypot(x - a - t * (c - a), y - b - t * (d - b));
};
const noise = (x, z) => (((Math.imul(x + 11, 374761393) ^ Math.imul(z + 7, 668265263)) >>> 7) % 1000) / 1000;

export function raster(cfg0, osm) {
  const cfg = { ...cfg0 };
  // Ulaz 9 do 13 polja ispred spoljnog pojasa: ni u njemu, ni usred praznog polja. `far` = pravi razlog za dalji (most na reci)
  if (cfg.outer && !cfg.far) {
    const g = cfg.gates[0],
      [dx, dy] = { S: [0, 1], N: [0, -1], E: [1, 0], W: [-1, 0] }[g.dir],
      have = (cfg.entry[0] - g.m[0]) * dx + (cfg.entry[1] - g.m[1]) * dy,
      d = cfg.outer.d ?? 8,
      move = Math.max((d + 9) * cfg.scale, Math.min(have, (d + 13) * cfg.scale)) - have;
    cfg.entry = [cfg.entry[0] + dx * move, cfg.entry[1] + dy * move];
  }
  const k = cfg.scale,
    rot = ((cfg.rot ?? 0) * Math.PI) / 180,
    turn = ([x, y]) => [x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot)];
  const lines = osm.lines.map(l => ({ ...l, pts: l.pts.map(turn) }));
  const skip = new Set(cfg.skip ?? []),
    byId = new Map(lines.map(l => [l.id, l])),
    small = l => {
      const [a, b, c, d] = box(l.pts);
      return c - a < (cfg.towerMax ?? 24) && d - b < (cfg.towerMax ?? 24);
    },
    mine = l => !skip.has(l.id) && (!cfg.only || cfg.only.includes(l.id));
  const walls = lines.filter(l => mine(l) && (isWall(l.tags) || cfg.asWall?.includes(l.id)) && !(small(l) && (l.closed || l.pts.length > 3))).map(l => l.pts);
  for (const e of cfg.extra ?? []) walls.push(e.map(turn));
  const poly = v => (typeof v === 'number' ? byId.get(v).pts : v.map(turn));
  const court = (cfg.court ?? []).map(poly),
    yard = (cfg.yard ?? []).map(poly),
    water = (cfg.water ?? []).map(poly),
    rock = (cfg.rock ?? []).map(poly);
  // kule: mali zatvoreni oblici uz zid, plus rucno zadate
  const tw = lines.filter(l => mine(l) && (isTower(l.tags) || isWall(l.tags)) && small(l) && (l.closed || l.pts.length > 3) && !cfg.noTower?.includes(l.id)).map(l => {
    const [a, b, c, d] = box(l.pts);
    return { m: [(a + c) / 2, (b + d) / 2], size: Math.max(c - a, d - b), round: cfg.round === true || cfg.round?.includes?.(l.id) || (l.pts.length > 8 && cfg.round !== false) };
  });
  for (const t of cfg.towers ?? []) tw.push({ m: turn(t.m), size: t.size ?? 10, round: !!t.round, keep: !!t.keep });
  const more = cfg.outer ? (cfg.outer.d ?? 8) + 1 : 0,
    pad0 = { n: 5, s: 5, e: 5, w: 5, ...cfg.pad },
    pad = Object.fromEntries(Object.entries(pad0).map(([q, v]) => [q, v + (cfg.outer?.no?.includes(q) ? 0 : more)])),
    // ulaz uvek staje u okvir, sa pet polja iza sebe
    e0 = turn(cfg.entry),
    all = [...walls.flat(), ...tw.map(t => t.m)],
    room = Math.max(0, 5 * k),
    B = box(all),
    [x0, y0, x1, y1] = [Math.min(B[0], e0[0] - room + pad.w * k), Math.min(B[1], e0[1] - room + pad.n * k), Math.max(B[2], e0[0] + room - pad.e * k), Math.max(B[3], e0[1] + room - pad.s * k)];
  const w = Math.max(44, Math.round((x1 - x0) / k) + pad.e + pad.w),
    h = Math.max(44, Math.round((y1 - y0) / k) + pad.n + pad.s),
    ox = (x0 + x1) / 2 - ((w + pad.w - pad.e) / 2) * k,
    oy = y0 - pad.n * k;
  const cell = ([x, y]) => [(x - ox) / k, (y - oy) / k],
    mid = (x, z) => [ox + (x + 0.5) * k, oy + (z + 0.5) * k];
  const at = v => cell(turn(v)).map(Math.round);
  const gates = cfg.gates.map(g => ({ x: at(g.m)[0], z: at(g.m)[1], dir: g.dir, name: g.name })),
    core = at(cfg.core),
    entry = at(cfg.entry);
  const g = Array.from({ length: h }, () => new Array(w).fill(cfg.ground ?? '.')),
    put = (x, z, c) => x >= 0 && z >= 0 && x < w && z < h && (g[z][x] = c);
  for (let z = 0; z < h; z++)
    for (let x = 0; x < w; x++) {
      const p = mid(x, z);
      if (rock.some(q => inPoly(q, p))) g[z][x] = cfg.rockChar ?? '#';
      if (yard.some(q => inPoly(q, p))) g[z][x] = cfg.yardChar ?? '.';
      if (court.some(q => inPoly(q, p))) g[z][x] = cfg.courtChar ?? 'c';
      if (water.some(q => inPoly(q, p))) g[z][x] = '~';
      for (const m of cfg.moat ?? []) {
        const pts = m.line.map(turn);
        for (let i = 1; i < pts.length; i++) if (segDist(p, pts[i - 1], pts[i]) < m.width / 2) g[z][x] = m.dry ? 'v' : '~';
      }
    }
  const lineCells = (a, b, f) => {
    const [ax, az] = cell(a),
      [bx, bz] = cell(b),
      n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) * 4));
    let px = Math.floor(ax),
      pz = Math.floor(az);
    f(px, pz);
    for (let i = 1; i <= n; i++) {
      const x = Math.floor(ax + ((bx - ax) * i) / n),
        z = Math.floor(az + ((bz - az) * i) / n);
      if (x !== px && z !== pz) f(x, pz);
      f(x, z);
      px = x;
      pz = z;
    }
  };
  // voda: obala iz OSM-a je granica, a `flood` tacke kazu sa koje je strane reka
  if (cfg.flood) {
    const bank = new Set();
    for (const l of lines) if (isWater(l.tags) && !cfg.dryLines?.includes(l.id)) for (let i = 1; i < l.pts.length; i++) lineCells(l.pts[i - 1], l.pts[i], (x, z) => bank.add(`${x},${z}`));
    for (const e of cfg.bank ?? []) for (let i = 1; i < e.length; i++) lineCells(turn(e[i - 1]), turn(e[i]), (x, z) => bank.add(`${x},${z}`));
    const q = cfg.flood.map(v => cell(turn(v)).map(Math.floor)).map(([x, z]) => [Math.max(0, Math.min(w - 1, x)), Math.max(0, Math.min(h - 1, z))]),
      seen = new Set(q.map(String));
    while (q.length) {
      const [x, z] = q.pop();
      g[z][x] = '~';
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = x + dx,
          b = z + dz;
        if (a < 0 || b < 0 || a >= w || b >= h || seen.has(`${a},${b}`) || bank.has(`${a},${b}`)) continue;
        seen.add(`${a},${b}`);
        q.push([a, b]);
      }
    }
  }
  // Reka uz ivicu okvira (`reka`: strane sveta): u stvari je dalje od zidina, ali mora da se vidi sa koje je strane
  for (const side of cfg.reka ?? [])
    for (let z = 0; z < h; z++)
      for (let x = 0; x < w; x++) {
        const d = { W: x, E: w - 1 - x, N: z, S: h - 1 - z }[side],
          along = side === 'W' || side === 'E' ? z : x;
        if (d < 5.6 + Math.sin(along / 7) * 1.1 + Math.sin(along / 3.1) * 0.5) g[z][x] = '~';
      }
  // zid: svako polje kroz koje linija prolazi, bez dijagonalnih rupa
  for (const l of walls) for (let i = 1; i < l.length; i++) lineCells(l[i - 1], l[i], (x, z) => put(x, z, 'Z'));
  for (const [a, b] of cfg.seal ?? []) lineCells(turn(a), turn(b), (x, z) => put(x, z, 'Z'));
  for (const o of cfg.open ?? []) {
    const [cx, cz] = cell(turn(o.m));
    for (let z = 0; z < h; z++) for (let x = 0; x < w; x++) if (Math.hypot(x + 0.5 - cx, z + 0.5 - cz) < o.r / k && g[z][x] === 'Z') g[z][x] = o.c ?? cfg.yardChar ?? '.';
  }
  // Spoljni pojas (outer: { d, no?, gate? }): bedem na `d` polja oko stvarnog, i unutrasnji grad (inner: { w, h, dir }) oko
  // izvora. Oba su pretpostavka i to pise u note.
  const DIR = { S: [0, 1], N: [0, -1], E: [1, 0], W: [-1, 0] };
  if (cfg.outer || cfg.ditch) {
    const d = cfg.outer?.d ?? 8,
      D = cfg.ditch,
      out = new Uint8Array(w * h),
      q = [],
      wallCells = [];
    for (let z = 0; z < h; z++) for (let x = 0; x < w; x++) {
      if ('Z'.includes(g[z][x])) wallCells.push([x, z]);
      if (!x || !z || x === w - 1 || z === h - 1) if (g[z][x] !== 'Z') ((out[z * w + x] = 1), q.push([x, z]));
    }
    const shut = new Set(gates.flatMap(o => Array.from({ length: 12 }, (_, i) => (DIR[o.dir][0] ? `${o.x - (i % 2)},${o.z - 3 + (i >> 1)}` : `${o.x - 3 + (i >> 1)},${o.z - (i % 2)}`))));
    while (q.length) {
      const [x, z] = q.pop();
      for (const [a, b] of Object.values(DIR)) {
        const X = x + a,
          Z = z + b;
        if (X < 0 || Z < 0 || X >= w || Z >= h || out[Z * w + X] || g[Z][X] === 'Z' || [...court, ...(cfg.yardIn ? yard : [])].some(q => inPoly(q, mid(X, Z))) || shut.has(`${X},${Z}`)) continue;
        out[Z * w + X] = 1;
        q.push([X, Z]);
      }
    }
    for (let z = 1; z < h - 1; z++) for (let x = 1; x < w - 1; x++) {
      if (!out[z * w + x] || g[z][x] === '~' || cfg.outer?.skip?.some(p => inPoly(p.map(turn), mid(x, z)))) continue;
      let m = 99;
      for (const [a, b] of wallCells) m = Math.min(m, Math.hypot(a - x, b - z));
      if (D && m >= (D.from ?? 2.6) && m < (D.to ?? 5)) g[z][x] = D.dry ? 'v' : '~';
      else if (cfg.outer && m < d && g[z][x] !== 'v') g[z][x] = cfg.outer.c ?? '.';
      if (cfg.outer && m >= d && m < d + 1.45) g[z][x] = 'Z';
    }
    const o = gates[0],
      [dx, dz] = DIR[o.dir];
    if (cfg.outer) {
    let step = 3; // kod otvora u zidu pojas udje blize kapiji
    while (step < 40 && g[o.z + dz * step]?.[o.x + dx * step] !== 'Z') step++;
    const [ax, az] = cfg.outer.gate ? at(cfg.outer.gate.m) : [o.x + dx * step, o.z + dz * step];
    gates.unshift({ x: ax, z: az, dir: cfg.outer.gate?.dir ?? o.dir, name: 'kapija spoljnog bedema' });
    }
  }
  if (cfg.inner) {
    const { w: iw = 11, h: ih = 9, dir = 'S', dx = 0, dz = 0 } = cfg.inner,
      [cx, cz] = [core[0] + dx, core[1] + dz];
    for (let z = cz - ih; z <= cz + ih; z++) for (let x = cx - iw; x <= cx + iw; x++) if ((Math.abs(x - cx) === iw || Math.abs(z - cz) === ih) && '.,=c'.includes(g[z]?.[x] ?? '_')) g[z][x] = 'Z';
    const [ox, oz] = DIR[dir];
    gates.push({ x: cx + ox * iw + (cfg.inner.gx ?? 0), z: cz + oz * ih + (cfg.inner.gz ?? 0), dir, name: 'kapija unutrašnjeg grada' });
  }
  // zid sa obe strane kapije, da ne moze da se obidje
  for (const q of gates) {
    const flat = q.dir === 'S' || q.dir === 'N';
    for (let a = -5; a < 5; a++) for (const b of [-1, 0]) if (a < -3 || a >= 3) (flat ? put(q.x + a, q.z + b, 'Z') : put(q.x + b, q.z + a, 'Z'));
    for (let a = -3; a < 3; a++) for (const b of [-1, 0]) (flat ? put(q.x + a, q.z + b, 'k') : put(q.x + b, q.z + a, 'k'));
    // krajevi se spoje sa najblizim zidom na svojoj strani, inace bi se kapija obilazila
    for (const s of [-1, 1]) {
      const ex = flat ? q.x + (s < 0 ? -5 : 4) : q.x,
        ez = flat ? q.z : q.z + (s < 0 ? -5 : 4);
      let best = null,
        bd = 14;
      for (let z = 0; z < h; z++)
        for (let x = 0; x < w; x++) {
          if (g[z][x] !== 'Z') continue;
          const a = (flat ? x - ex : z - ez) * s;
          if (a < 1 || (flat ? Math.abs(z - ez) <= 1 && a < 1 : Math.abs(x - ex) <= 1 && a < 1)) continue;
          const d = Math.hypot(x - ex, z - ez);
          if (d < bd) ((bd = d), (best = [x, z]));
        }
      if (best && bd > 1.5) {
        const n = Math.ceil(bd * 3);
        let px = ex,
          pz = ez;
        for (let i = 1; i <= n; i++) {
          const x = Math.round(ex + ((best[0] - ex) * i) / n),
            z = Math.round(ez + ((best[1] - ez) * i) / n);
          if (x !== px && z !== pz) put(x, pz, 'Z');
          put(x, z, 'Z');
          ((px = x), (pz = z));
        }
      }
    }
    // prilaz: tri do pet polja ispred i iza kapije su prohodna (most preko vode)
    const [dx, dz] = { S: [0, 1], N: [0, -1], E: [1, 0], W: [-1, 0] }[q.dir];
    for (let o = -4; o <= (cfg.apron ?? 5); o++) {
      if (o === 0 || o === -1) continue;
      for (let a = -3; a < 3; a++) {
        const x = q.x + (dz ? a : 0) + dx * o + (dx < 0 && o > 0 ? -1 : 0),
          z = q.z + (dx ? a : 0) + dz * o + (dz < 0 && o > 0 ? -1 : 0);
        const c = g[z]?.[x];
        if (c === '~') put(x, z, 'b');
        else if (c === 'v') put(x, z, 'M');
        else if (c && '#TZ'.includes(c)) put(x, z, ',');
      }
    }
  }
  // put od ulaza do kapije i kroz tvrdjavu (samo izgled; rute racuna motor)
  for (const p of cfg.path ?? [])
    for (let i = 1; i < p.length; i++) lineCells(turn(p[i - 1]), turn(p[i]), (x, z) => (g[z]?.[x] === '~' || g[z]?.[x] === 'v' ? [-1, 0, 1, 2] : [0, 1]).forEach(d => '.,=c#T~v'.includes(g[z]?.[x + d] ?? '_') && put(x + d, z, g[z][x + d] === '~' ? 'b' : g[z][x + d] === 'v' ? 'M' : ',')));
  // drvece po obodu i retko po polju
  for (let z = 0; z < h; z++)
    for (let x = 0; x < w; x++) {
      const rim = Math.min(x, z, w - 1 - x, h - 1 - z);
      if (g[z][x] !== '.' && g[z][x] !== ',') continue;
      if (gates.some(q => Math.hypot(x - q.x, z - q.z) < 9)) continue; // pred kapijom se bori, ne raste suma
      const inside = [...yard, ...court].some(q => inPoly(q, mid(x, z)));
      if (!inside && rim < 3 && Math.hypot(x - entry[0], z - entry[1]) > 5) g[z][x] = cfg.rim ?? 'T';
      else if (!inside && noise(x, z) < (cfg.trees ?? 0.03) && Math.hypot(x - entry[0], z - entry[1]) > 5) g[z][x] = 'T';
    }
  const towers = tw.map(t => {
    const [x, z] = cell(t.m).map(Math.round);
    return { x, z, model: t.keep ? 'donzon' : t.round ? 'kula-obla' : 'kula-cetvrtasta' };
  });
  // kula ne sme da zatvori kapiju ni izvor
  const free = towers.filter(t => gates.every(q => {
    const along = q.dir === 'S' || q.dir === 'N' ? Math.abs(t.x - q.x) : Math.abs(t.z - q.z),
      off = q.dir === 'S' || q.dir === 'N' ? Math.abs(t.z - q.z) : Math.abs(t.x - q.x);
    return along >= 4 || off >= 4;
  }) && Math.hypot(t.x - core[0], t.z - core[1]) > 4);
  // visine i stvarna mesta zgrada (svet/utvrda.js)
  const extras = {};
  if (cfg.rise) extras.rise = cfg.rise;
  if (cfg.hill) extras.hill = cfg.hill.map(q => ({ x: at(q.m)[0], z: at(q.m)[1], l: q.l }));
  if (cfg.zgrade) extras.zgrade = cfg.zgrade.map(q => ({ kind: q.kind, x: at(q.m)[0], z: at(q.m)[1], rot: q.rot ?? 0 }));
  return {
    layout: { plan: true, grid: g.map(r => r.join('')), gates: gates.map(({ x, z, dir }) => ({ x, z, dir })), core: { x: core[0], z: core[1] }, entry: { x: entry[0], z: entry[1] }, towers: free, ...extras },
    gates,
    dropped: towers.length - free.length,
    towers: towers.length,
    toCell: v => cell(turn(v)),
    size: [w, h],
  };
}

const COLOR = { M: '#b07a3a', v: '#5a4636', Z: '#8c2f1c', k: '#ffd23f', '~': '#7fb7d8', '#': '#6b6a70', T: '#4d7a48', '.': '#a9c27e', ',': '#c8aa77', '=': '#b9b4aa', c: '#d9cfb8', b: '#b07a3a', X: '#d9763a' };
export function gridSvg(L, u = 9) {
  const h = L.grid.length,
    w = L.grid[0].length,
    out = [];
  L.grid.forEach((r, z) => [...r].forEach((c, x) => out.push(`<rect x="${x * u}" y="${z * u}" width="${u + 0.3}" height="${u + 0.3}" fill="${COLOR[c] ?? '#f0f'}"/>`)));
  for (const t of L.towers ?? []) out.push(t.model === 'kula-obla' ? `<circle cx="${t.x * u}" cy="${t.z * u}" r="${u * 1.2}" fill="#5c2e8a" stroke="#fff"/>` : `<rect x="${(t.x - 1.1) * u}" y="${(t.z - 1.1) * u}" width="${u * 2.2}" height="${u * 2.2}" fill="${t.model === 'donzon' ? '#111' : '#5c2e8a'}" stroke="#fff"/>`);
  out.push(`<circle cx="${L.core.x * u}" cy="${L.core.z * u}" r="${u * 1.6}" fill="#7fe3ff" stroke="#024"/><circle cx="${L.entry.x * u}" cy="${L.entry.z * u}" r="${u * 1.6}" fill="#ff6a4a" stroke="#400"/>`);
  L.gates.forEach((q, i) => out.push(`<text x="${q.x * u}" y="${q.z * u + 4}" font-size="14" font-weight="700" text-anchor="middle">${i + 1}</text>`));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w * u}" height="${h * u}">${out.join('')}</svg>`;
}
