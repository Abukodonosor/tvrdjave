// Odbrana tvrdjave: poglavlje pohoda (`trek`) u fazi sa `hold`. Tim je unutra, brani izvor (jezgro) iza dve kapije, a
// talasi dolaze sa juga; posle poslednjeg talasa dolazi boss. Kapije i izvor su nepokretne jedinice nase strane, pa ih
// neprijatelji nalaze i ruse istim pravilima kao junake. Pali junaci ustaju kod izvora dok on stoji.
//   phase.hold: { every, repair, heal, rebuild, archers?: { count, unit }, core: { model, hp, armor, r }, gate: { model, hp, armor, r }, loss, retry }
//   chapter.acts: [{ name, text, waves: [[[jedinica, broj], ...], ...], boss, k, gold }]: vise napada zaredom, svaki sa bosom
//   chapter.waves: mesta kapija su arena.stages[].gate, izvor je na arena.bossSpawn
import { spawnEnemy, spawnSummon } from './spawn.js';
import { teleport } from './director.js';
import { lordScale, foeScale } from './trek.js';
import { giveGold } from './heroes.js';
import { initHoldTd } from './td-hold.js';
import { behindGate, holdOut } from './trek-gate.js';
import { initHouses, restHouses, tickHouses } from './hold-zgrade.js';

const ALARM = [0.6, 0.3];

function post(s, T, d, x, z, arena) {
  const ctx = { caster: {}, level: 1, power: 1, mult: 1, side: 0, area: arena.id, tags: [] };
  const hp = d.hp * (1 + (T.ph.hold.growth ?? 0.4) * T.idx);
  const u = { model: d.model, hp, armor: d.armor, radius: d.r, speed: 0, dmg: 0, dur: 1e6 };
  const m = spawnSummon(s, ctx, u, x, z);
  m.face = Math.PI / 2;
  m.post = true;
  return m;
}

export function enterHold(s, T, arena) {
  const H = T.ph.hold,
    c = arena.bossSpawn;
  // vojska i ustajanje su kod izvora, a tim pocinje iza prve kapije: tu se odmah vidi sta se brani i odakle napadaju
  teleport(s, { ...arena, entry: { x: c.x, z: c.z + 4 } });
  const g = arena.stages.find(a => a.gate)?.gate;
  if (g)
    s.heroes.forEach((h, i) => {
      if (h.dead) return;
      const f = g.face ?? Math.PI / 2;
      // u redu iza kapije, najblize slobodno polje ka unutra
      for (let back = 5; back <= 9; back++) {
        const side = ((i % 5) - 2) * 1.3,
          x = g.x - Math.cos(f) * back - Math.sin(f) * side,
          z = g.z - Math.sin(f) * back + Math.cos(f) * side;
        if (s.nav.walkable(x, z) && Number.isFinite(s.nav.distTo(s.nav.flowTo(c.x, c.z), x, z))) return void Object.assign(h, { x, z });
      }
    });
  T.state = 'hold';
  T.t = T.ph.holdFirst ?? 5;
  T.foes = [];
  T.core = post(s, T, H.core, c.x, c.z, arena);
  T.archers = [];
  T.posts = arena.stages.filter(a => a.gate).map(a => Object.assign(post(s, T, H.gate, a.gate.x, a.gate.z, arena), { face: a.gate.face ?? Math.PI / 2 }));
  manWalls(s, T, arena);
  initHouses(s, T, arena);
  initHoldTd(s, arena);
}

// strelci iza kapija (hold.archers): stanu na pocetku i ponovo pred svaki napad; kapija ne mora da stoji
function manWalls(s, T, arena) {
  const A = T.ph.hold.archers;
  if (!A) return;
  T.archers = T.archers.filter(m => !m.dead);
  for (const st of arena.stages)
    for (let i = 0; st.gate && i < A.count; i++) {
      const f = st.gate.face ?? Math.PI / 2,
        side = i % 2 ? 2.2 : -2.2,
        // na setnici uz kapiju ako je ima, inace odmah iza kapije
        up = onWall(arena, st.gate, f, i),
        x = up?.x ?? st.gate.x - Math.cos(f) * 2.6 - Math.sin(f) * side,
        z = up?.z ?? st.gate.z - Math.sin(f) * 2.6 + Math.cos(f) * side;
      if (T.archers.some(m => Math.hypot(m.x - x, m.z - z) < 1)) continue;
      const ctx = { caster: {}, level: 1, power: 1, mult: 1, side: 0, area: arena.id, tags: [] };
      const m = spawnSummon(s, ctx, A.unit, x, z);
      m.face = f;
      T.archers.push(m);
    }
}

// polje setnice najblize kapiji, sa leve (paran i) ili desne strane
function onWall(arena, g, f, i) {
  let best = null,
    bd = 11;
  for (const p of arena.walls ?? []) {
    const dx = p.x - g.x,
      dz = p.z - g.z,
      side = -dx * Math.sin(f) + dz * Math.cos(f),
      d = Math.hypot(dx, dz) + (Math.floor(i / 2) ? Math.abs(Math.hypot(dx, dz) - 8) : 0);
    if (side > 0 === (i % 2 === 0) && d < bd) ((bd = d), (best = p));
  }
  return best;
}

function march(s, T, kind, i, arena, scale, extra = {}) {
  const a = i * 2.4,
    r = 0.5 + (i % 6) * 0.5;
  const x = arena.entry.x + Math.cos(a) * r,
    z = arena.entry.z + Math.sin(a) * r * 0.6;
  const at = s.nav.walkable(x, z) ? { x, z } : arena.entry;
  const e = spawnEnemy(s, kind, at.x, at.z, { area: arena.id, scale, aggroR: 5.5, ...extra });
  e.march = T.core;
  T.foes.push(e);
}

export const actOf = (T, ch) => ch.acts?.[T.act] ?? ch;

// Vraca 'won' kad je boss pao, 'lost' kad je izvor srusen, inace null.
export function tickHold(s, T, ch, arena, dt, say) {
  if (T.core.dead) return 'lost';
  // gradi se uvek; `build` je zatisje izmedju napada (panel tada ostaje otvoren)
  if (s.td) s.td.state = s.enemies.some(e => !e.dead && e.area === s.area) ? 'wave' : 'build';
  // cela kapija drzi neprijatelje napolju; nasi izlaze i ulaze slobodno
  const doors = arena.stages.filter(a => a.gate).map(a => a.gate);
  for (const [i, g] of T.posts.entries()) {
    if (g.dead) {
      if (!g.fell) ((g.fell = true), say(s, 'breach', { x: g.x, z: g.z }));
      continue;
    }
    // uzbuna: kapija van ekrana inace padne neprimetno. hurtT vodi strelicu, a natpis ide na 60% i 30%
    if (g.hp < (g.seen ?? g.maxHp) - 0.5) g.hurtT = s.t;
    const was = (g.seen ?? g.maxHp) / g.maxHp,
      now = g.hp / g.maxHp;
    g.seen = g.hp;
    if (ALARM.some(a => was > a && now <= a)) say(s, 'ram', { x: g.x, z: g.z, n: T.posts.indexOf(g) + 1, hp: Math.ceil(now * 100) });
    const behind = behindGate(s, arena, doors[i]);
    for (const e of s.enemies)
      if (!e.dead && e.area === s.area && holdOut(e, behind)) {
        // ko je iza kapije ne moze da mu bude meta: rusi kapiju (inace je junak iza nje cuva samim stajanjem)
        const t = s.byId.get(e.aggro);
        if (!t || behind(t.x, t.z)) e.aggro = g.id;
      }
  }
  tickHouses(s, T, arena, dt, say);
  // boss priziva i pratioce: i oni idu na izvor
  for (const e of s.enemies) if (!e.march && e.area === s.area) e.march = T.core;
  const clear = T.foes.every(e => e.dead);
  const A = actOf(T, ch);
  if (T.state === 'boss') {
    if (!clear) return null;
    if (T.act + 1 >= (ch.acts?.length ?? 1)) return 'won';
    // napad odbijen: zlato, popravka i kratak predah pre sledeceg
    for (const h of s.heroes) giveGold(s, h, A.gold ?? 0);
    for (const p of [T.core, ...T.posts]) if (!p.dead) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * (T.ph.hold.heal ?? 0.4));
    // srusena kapija se podize oslabljena, pa svaki napad opet pocinje na zidinama
    const gates = arena.stages.filter(a => a.gate);
    T.posts = T.posts.map((p, i) => {
      if (!p.dead) return p;
      const g = post(s, T, T.ph.hold.gate, gates[i].gate.x, gates[i].gate.z, arena);
      g.face = gates[i].gate.face ?? Math.PI / 2;
      g.hp = g.seen = g.maxHp * (T.ph.hold.rebuild ?? 0.4);
      return g;
    });
    manWalls(s, T, arena);
    restHouses(s, T, arena);
    T.act++;
    T.stage = 0;
    T.state = 'hold';
    T.t = T.ph.hold.rest ?? 14;
    T.told = false;
    const N = actOf(T, ch);
    say(s, 'act', { n: T.act + 1, of: ch.acts.length, name: N.name, text: N.text });
    return null;
  }
  T.t -= dt;
  if (T.stage < A.waves.length) {
    if (T.t > 0 && !(clear && T.stage > 0 && T.t > 3 && ((T.t = 3), true))) return null;
    if (T.t > 0) return null;
    const team = 1 + (s.heroes.length - 1) * (T.ph.perPlayer ?? 0.5);
    s.dir.wave = Math.max(s.dir.wave, (ch.power ?? 0) + T.act * 2 + T.stage);
    T.foes = T.foes.filter(e => !e.dead);
    let i = 0;
    for (const [kind, n] of A.waves[T.stage])
      for (let k = 0; k < Math.round(n * team * (s.mods.count || 1)); k++) march(s, T, kind, i++, arena, foeScale(s, T.ph));
    for (const p of [T.core, ...T.posts])
      if (!p.dead) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * (T.ph.hold.repair ?? 0.1));
    T.stage++;
    T.t = T.ph.hold.every ?? 28;
    say(s, 'wave', { n: T.stage, of: A.waves.length });
    return null;
  }
  if (clear) {
    T.state = 'boss';
    T.foes = [];
    march(s, T, A.boss, 0, arena, lordScale(s, T.ph, A.boss, A.k), { aggroR: 7 });
  }
  return null;
}
