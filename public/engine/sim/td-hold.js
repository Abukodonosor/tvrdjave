// Kule u odbrani tvrdjave: isti sistem kao TD mod (td.js, td-towers.js), ali bez lavirinta. Gradi se samo na mestima
// uz zidine i kapije (arena.slots, svet/bojiste.js), cudovista kule ne obilaze, a bosovi ih ruse u prolazu. Stanje je
// isto `s.td`, sa `hold: true`; zato rade isti panel, crtanje, komande i prikaz na telefonu.
import { decodeTerrain } from '../world/format.js';
import { giveGold } from './heroes.js';

export function initHoldTd(s, arena) {
  if (!s.mode.td || !arena.slots?.length) return;
  // drugi pokusaj posle pada: kule ostaju gde su, a rusevine se obnove
  if (s.td) {
    for (const t of s.td.towers) if (t.broken) ((t.broken = false), (t.hp = t.maxHp * 0.5));
    return;
  }
  const { w, h } = decodeTerrain(s.map),
    zone = new Uint8Array(w * h),
    slots = arena.slots.map(q => ({ cx: q.cx, cz: q.cz, x: q.cx + 1, z: q.cz + 1, gate: q.gate ?? -1 }));
  for (const q of slots) for (const z of [0, 1]) for (const x of [0, 1]) zone[(q.cz + z) * w + q.cx + x] = 1;
  s.td = {
    hold: true,
    area: arena.id,
    slots,
    grid: { w, h, zone, why: new Uint8Array(w * h), walk: zone, well: null, keep: 0 },
    lanes: [],
    towers: [],
    byId: new Map(),
    cell: new Map(), // indeks polja -> kula
    state: 'build',
    t: 0,
    wave: 0,
    open: [],
    nextId: 1,
    ver: 0,
    preview: new Map(),
  };
  // kule se placaju zlatom iz borbe; pocetna suma je za prve dve
  for (const x of s.heroes) giveGold(s, x, s.mode.td.startGold ?? 0);
}

export const slotFree = (T, q) => !T.cell.has(q.cz * T.grid.w + q.cx);
// Najblize mesto tacki (x, z): prvo slobodno; `max` = najdalje koliko se klik "lepi" za mesto
export function snapSlot(T, x, z, max = Infinity) {
  let best = null,
    bs = Infinity;
  for (const q of T.slots) {
    const d = Math.hypot(q.x - x, q.z - z);
    if (d > max) continue;
    const v = d + (slotFree(T, q) ? 0 : 1000);
    if (v < bs) ((bs = v), (best = q));
  }
  return best;
}

// Bot: gradi i unapredjuje gde stoji. want(s, h) = koju vrstu bi sada (bot.js). Vraca mesto na koje treba da ode, ili
// null kad nema posla. cmd = siegeCommand vezan za bota.
export function holdBuild(s, h, i, { want, cost, cmd, reach }) {
  const T = s.td;
  if (!T || s.area !== T.area) return null;
  const def = want(s, h),
    need = def ? cost(s, h, def) : Infinity,
    near = q => Math.hypot(q.x - h.x, q.z - h.z) <= reach - 0.4;
  // svaki bot ima svoja mesta, da se ne guraju; spoljna kapija koja jos stoji je prva
  const gates = s.dir.trek?.posts ?? [],
    alive = gates.findIndex(g => !g.dead),
    rank = q => (q.gate === alive ? 0 : q.gate > alive || q.gate < 0 ? 1 : 3) * 40 + Math.hypot(q.x - h.x, q.z - h.z) + ((T.slots.indexOf(q) + i) % 2) * 6;
  const free = T.slots.filter(q => slotFree(T, q) && rank(q) < 120).sort((a, b) => rank(a) - rank(b));
  if (def && h.gold >= need && free.length) {
    const here = free.find(near);
    if (here) cmd({ kind: 'build', type: def.id, cx: here.cx, cz: here.cz });
    else return free[0];
    return null;
  }
  for (const t of T.towers) {
    if (!near(t)) continue;
    if (t.broken || t.hp < t.maxHp * 0.6) cmd({ kind: 'repair', tower: t.id });
    else if (!free.length || t.level < 2) cmd({ kind: 'upgrade', tower: t.id, branch: t.level === 2 ? (i + T.towers.indexOf(t)) % 2 : undefined });
  }
  return null;
}
