// Ziva kapija zatvara oblast iza sebe, na koju god stranu gledala: protivnik koji bi se nasao unutra (hodom, skokom,
// blinkom) vraca se na poslednje dozvoljeno mesto. Oblast se racuna jednom po kapiji.
const memo = new WeakMap();

// polja oko kapije 6 x 2 (duz zida x u dubinu); face je smer napolje
function shutCells(g) {
  const flat = Math.abs(Math.cos(g.face ?? Math.PI / 2)) < 0.5,
    out = new Set();
  for (let a = -3; a < 3; a++) for (const b of [-1, 0]) out.add(flat ? `${g.x + a},${g.z + b}` : `${g.x + b},${g.z + a}`);
  return out;
}

// arena: { rect, bossSpawn }, gate: { x, z, face }. Vraca (x, z) => da li je tacka iza kapije (ili u njoj)
export function behindGate(s, arena, gate) {
  let f = memo.get(gate);
  if (f) return f;
  const [rx, rz, rw, rh] = arena.rect,
    shut = shutCells(gate),
    seen = new Uint8Array(rw * rh),
    q = [[Math.floor(arena.bossSpawn.x), Math.floor(arena.bossSpawn.z)]],
    { nav } = s;
  const mark = (x, z) => (seen[(z - rz) * rw + x - rx] = 1);
  mark(...q[0]);
  while (q.length) {
    const [x, z] = q.pop();
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx,
        nz = z + dz;
      if (nx < rx || nz < rz || nx >= rx + rw || nz >= rz + rh || seen[(nz - rz) * rw + nx - rx]) continue;
      if (shut.has(`${nx},${nz}`) || !nav.walkable(nx + 0.5, nz + 0.5) || Math.abs(nav.level[nz * nav.w + nx] - nav.level[z * nav.w + x]) > 1) continue;
      mark(nx, nz);
      q.push([nx, nz]);
    }
  }
  for (const k of shut) {
    const [x, z] = k.split(',').map(Number);
    if (x >= rx && z >= rz && x < rx + rw && z < rz + rh) mark(x, z);
  }
  f = (x, z) => seen[(Math.floor(z) - rz) * rw + Math.floor(x) - rx] === 1;
  memo.set(gate, f);
  return f;
}

// Zadrzi jedinicu ispred kapije; vraca true kad je vracena. `ok` pamti poslednje dozvoljeno mesto po jedinici.
export function holdOut(u, behind) {
  if (behind(u.x, u.z)) {
    if (!u.outAt) return false; // stvoren je unutra (prizvan): ne izbacuje se
    u.x = u.outAt.x;
    u.z = u.outAt.z;
    return true;
  }
  (u.outAt ??= {}).x = u.x;
  u.outAt.z = u.z;
  return false;
}
