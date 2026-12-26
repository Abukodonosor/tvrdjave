// Zgrade u dvoristu dok branimo: svaka ima zivot i neprijatelj je rusi u prolazu, a dok stoji pomaze odbrani.
//   crkva: leci junake u blizini i ubrzava ustajanje palih · kasarna: salje vojnike na kapiju
//   kovacnica: popravlja kapije koje stoje · bunar: magije se u blizini pune dvaput brze
//   donzon: poslednja odbrana, gadja uvek, a kad padne poslednja kapija dalje i dvostruko brze
// Brojke: phase.hold.houses (content/modes/bitka.js). Srusena zgrada se podize oslabljena pred sledeci napad.
import { spawnSummon } from './spawn.js';
import { fireProjectile } from './projectiles.js';
import { nearest } from './hash.js';
import { emit, heal } from './units.js';

const ctxOf = arena => ({ caster: {}, level: 1, power: 1, mult: 1, side: 0, area: arena.id, tags: [] });

function raise(s, arena, H, h) {
  const K = H.houses,
    m = spawnSummon(s, ctxOf(arena), { model: h.model, hp: K.hp, armor: K.armor ?? 6, radius: h.r, speed: 0, dmg: 0, dur: 1e6 }, h.x, h.z);
  m.building = h.kind; // crta je teren (cela ili rusevina), jedinica nosi samo zivot
  return m;
}
export function initHouses(s, T, arena) {
  const H = T.ph.hold;
  if (!H.houses) return;
  T.houses = (arena.houses ?? []).filter(h => !h.decor).map(h => ({ ...h, unit: raise(s, arena, H, h), t: 4, men: [] }));
  T.keepT = 0;
}
// pred svaki sledeci napad: srusene ustaju sa delom zivota, ostecene se poprave
export function restHouses(s, T, arena) {
  const H = T.ph.hold;
  for (const h of T.houses ?? []) {
    if (h.unit.dead) {
      h.unit = raise(s, arena, H, h);
      h.unit.hp = h.unit.maxHp * (H.rebuild ?? 0.4);
      h.fell = false;
    } else h.unit.hp = Math.min(h.unit.maxHp, h.unit.hp + h.unit.maxHp * (H.heal ?? 0.4));
  }
}
const close = (s, h, r, f) => {
  for (const u of s.heroes) if (!u.dead && u.area === s.area && Math.hypot(u.x - h.x, u.z - h.z) <= r + h.r) f(u);
};

export function tickHouses(s, T, arena, dt, say) {
  const K = T.ph.hold.houses;
  if (!T.houses) return;
  const second = Math.floor(s.t) !== Math.floor(s.t - dt),
    door = T.posts.find(p => !p.dead);
  for (const h of T.houses) {
    if (h.unit.dead) {
      if (!h.fell) ((h.fell = true), say(s, 'house', { x: h.x, z: h.z, name: h.name }));
      continue;
    }
    if (h.kind === 'crkva') {
      if (second) close(s, h, K.near, u => u.hp < u.maxHp && heal(s, h.unit, u, u.maxHp * K.heal));
      for (const u of s.heroes) if (u.dead && u.respawnT > 0.1) u.respawnT = Math.max(0.1, u.respawnT - dt * K.rise);
    } else if (h.kind === 'bunar') close(s, h, K.near, u => u.cds.forEach((c, i) => c > 0 && (u.cds[i] = Math.max(0, c - dt))));
    else if (h.kind === 'kovacnica') {
      for (const p of T.posts) if (!p.dead && p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * K.mend * dt);
    } else if (h.kind === 'kasarna') {
      h.men = h.men.filter(m => !m.dead);
      for (const m of h.men) m.home = door ?? T.core;
      if ((h.t -= dt) > 0 || h.men.length >= K.men) continue;
      h.t = K.every;
      const out = [[0, h.r + 2.5], [h.r + 3, 0], [-h.r - 3, 0], [0, -h.r - 2.5]].map(([x, z]) => ({ x: h.x + x, z: h.z + z })).find(p => s.nav.walkable(p.x, p.z) && Number.isFinite(s.nav.distTo(s.nav.flowTo(T.core.x, T.core.z), p.x, p.z)));
      if (!out) continue;
      const m = spawnSummon(s, ctxOf(arena), K.unit, out.x, out.z);
      m.home = door ?? T.core;
      h.men.push(m);
      emit(s, { e: 'pulse', kind: 'spawn', id: m.id, x: m.x, z: m.z });
    }
  }
  const D = arena.keep;
  if (!D || !K.keep) return;
  const last = !door;
  if ((T.keepT -= dt) > 0) return;
  const t = nearest(s.hash[1], D.x, D.z, K.keep.range * (last ? 1.4 : 1), null);
  if (!t) return;
  T.keepT = K.keep.cd * (last ? 0.5 : 1);
  T.keepUnit ??= { id: 0, side: 0, x: D.x, z: D.z, area: arena.id, dmg: K.keep.dmg };
  fireProjectile(s, T.keepUnit, t, K.keep.dmg, { kind: 'strela', speed: 20 });
}

// Prednost visine: ko stoji na setnici ili kuli gadja dalje i jace, a odozdo ga slabije pogadjaju (i u napadu)
export function tickHigh(s) {
  const { nav, mode } = s,
    H = mode.high;
  if (!H || s.area === 'main') return;
  for (const u of s.heroes) {
    const c = !u.dead && u.area === s.area ? nav.charAt(u.x, u.z) : '',
      v = c === 'K' ? H.tower : c === 'p' && nav.height(u.x, u.z) >= 1.2 ? H.wall : null;
    u.high = v ? v.range : 0;
    u.cover = v ? v.cover : 0;
    const b = u.buffs.find(q => q.src === 'visina');
    if (v && b) ((b.t = 0.6), (b.v = v.dmg));
    else if (v) u.buffs.push({ stat: 'dmg', v: v.dmg, t: 0.6, src: 'visina' });
  }
}
