// Pohod: faza `trek` (napad umesto odbrane). Tim ide kroz poglavlja; svako poglavlje je jedna arena sa stupnjevima
// (kapija koju treba srusiti i straza ispred nje), pa boss. Izmedju poglavlja je predah na glavnom bojistu (kupovina).
// Uz junake se sama stvara vojska (`army`), koja ih prati i jaca sa brojem ubistava tima. Opsti mehanizam: sve
// brojke, imena i price su podaci faze.
//   phase: { kind: 'trek', first, pause, growth, gate: jedinica, army?: { every, cap, tiers: [{ kills, name, unit }] },
//            chapters: [{ id, arena, name, story, power, stages: [[[jedinica, broj], ...]], boss, win, reward: { gold, xp } }] }
//            foe?: { hp, dmg, speed } mnozioci obicne vojske, gateHp?: mnozilac kapije koju rusimo,
//            nature?: { id, name, cue, every, dmg, lines?, effects } opasnost predela, trait?: { name, text }
//   arena: stages: [{ gate?: { x, z }, spots: [{ x, z }] }]; dok kapija stoji, nasi ne prolaze severno od nje
import { tickHigh } from './hold-zgrade.js';
import { emit } from './units.js';
import { spawnEnemy, spawnSummon } from './spawn.js';
import { giveGold, giveXp } from './heroes.js';
import { enterHold, tickHold } from './trek-hold.js';
import { bossScale, waveScale, teleport, returnMain } from './director.js';
import { runEffects } from './effects.js';
import { behindGate, holdOut } from './trek-gate.js';

const say = (s, kind, o) => emit(s, { e: 'trek', kind, ...o });

export function initTrek(s, ph) {
  s.dir.trek = {
    ph,
    idx: 0,
    stage: 0,
    state: 'camp',
    t: ph.first ?? 20,
    foes: [],
    gate: null,
    armyT: 0,
    tier: 0,
    tries: 0,
    act: 0,
    guard: null,
    natureT: ph.nature?.every ?? 0,
  };
}

export const trekChapter = s => s.dir.trek?.ph.chapters[s.dir.trek.idx] ?? null;

// Vojska junaka: broj ubistava tima bira nivo, nov vojnik na svakih `every` s dok ih junak ima manje od `cap`
function tickArmy(s, T, dt) {
  const A = T.ph.army;
  if (!A) return;
  while (T.tier < A.tiers.length - 1 && s.kills >= A.tiers[T.tier + 1].kills) {
    T.tier++;
    say(s, 'army', { name: A.tiers[T.tier].name });
  }
  if (T.state === 'camp' || (T.armyT -= dt) > 0) return;
  T.armyT = A.every;
  const tier = A.tiers[T.tier],
    at = s.areaEntry;
  for (const h of s.heroes) {
    if (h.dead || s.summons.filter(m => m.army && m.owner === h && !m.dead).length >= A.cap) continue;
    const a = s.rng.next() * Math.PI * 2;
    const ctx = { caster: h, level: h.level, power: 1, mult: 1, side: h.side ?? 0, area: s.area, tags: [] };
    spawnSummon(s, ctx, tier.unit, at.x + Math.cos(a), at.z + Math.sin(a)).army = true;
  }
}

// Jacina obicne vojske: rast po talasu puta tezina i osobina tvrdjave (ph.foe)
export function foeScale(s, ph) {
  const w = waveScale(s),
    f = ph.foe;
  return f ? { ...w, hp: w.hp * f.hp, dmg: w.dmg * f.dmg, speed: f.speed } : w;
}

// Opasnost predela: povremeno gadja mesto na kom stoji nasumican junak, uvek uz upozorenje na tlu.
function tickNature(s, T, dt) {
  const N = T.ph.nature;
  if (!N || T.state === 'camp' || (T.natureT -= dt) > 0) return;
  T.natureT = N.every;
  const list = s.heroes.filter(h => !h.dead && h.area === s.area);
  if (!list.length) return;
  const h = list[Math.floor(s.rng.next() * list.length)];
  for (const deg of N.lines ?? [0]) {
    const a = h.face + (deg * Math.PI) / 180,
      dir = { x: Math.cos(a), z: Math.sin(a) },
      back = N.lines ? 0.5 * (N.effects[0].length ?? 0) : 0,
      at = { x: h.x - dir.x * back, z: h.z - dir.z * back };
    // nije jedinica na mapi; `boss` joj daje pravilo da prvi smrtonosni udarac junak prezivi
    const caster = { type: 'nature', kind: N.id, id: 0, side: 1, boss: true, immune: true, dmg: N.dmg, statuses: [], buffs: [], r: 0, ...at };
    const ctx = { caster, side: 1, level: 1, power: N.dmg, mult: 1, rmult: 1, tags: [], ability: N.id, origin: at, point: at, dir, target: null, area: s.area };
    runEffects(s, ctx, N.effects);
  }
  say(s, 'nature', { name: N.name, text: N.cue, x: h.x, z: h.z });
}

function spawnStage(s, T, ch, arena) {
  const st = arena.stages[T.stage],
    scale = foeScale(s, T.ph),
    opts = { area: arena.id, scale, aggroR: 11 };
  T.foes = [];
  T.gate = null;
  if (st.gate) {
    T.gate = spawnEnemy(s, T.ph.gate, st.gate.x, st.gate.z, { area: arena.id, scale: { ...waveScale(s), hp: waveScale(s).hp * (T.ph.gateHp ?? 1) } });
    T.gate.face = st.gate.face ?? Math.PI / 2; // licem napolje, odakle dolazi tim
    T.foes.push(T.gate);
  }
  const team = 1 + (s.heroes.length - 1) * (T.ph.perPlayer ?? 0.5);
  let k = 0;
  for (const [kind, n] of ch.stages[T.stage] ?? [])
    for (let i = 0; i < Math.round(n * team * (s.mods.count || 1)); i++, k++) {
      const c = st.spots[k % st.spots.length],
        a = k * 2.4,
        r = 0.6 + (k % 5) * 0.45;
      let x = c.x + Math.cos(a) * r,
        z = c.z + Math.sin(a) * r;
      if (!s.nav.walkable(x, z)) ((x = c.x), (z = c.z));
      T.foes.push(spawnEnemy(s, kind, x, z, opts));
    }
  // zapovednik straze: slabiji bos uz stupanj
  const g = ch.guards?.[T.stage];
  T.guard = null;
  if (g) {
    const c = st.spots[st.spots.length - 1];
    T.guard = spawnEnemy(s, g.boss, c.x, c.z, { area: arena.id, aggroR: 11, scale: lordScale(s, T.ph, g.boss, g.k) });
    T.foes.push(T.guard);
  }
}

// snaga bosa u ovoj fazi (ph.bossMult: { [id]: { hp, dmg } }); k < 1 je slabiji bos pre glavnog
export function lordScale(s, ph, id, k = 1) {
  const b = bossScale(s),
    one = ph.bossMult?.[id],
    m = one && { hp: one.hp * k, dmg: one.dmg * (0.7 + 0.3 * k) };
  return m ? { ...b, hp: (b.hp ?? 1) * m.hp, dmg: (b.dmg ?? 1) * m.dmg } : b;
}

function enter(s, T, ch) {
  const arena = s.map.arenas.find(a => a.id === ch.arena);
  s.dir.wave = Math.max(s.dir.wave, ch.power ?? 0);
  if (T.ph.hold) enterHold(s, T, arena);
  else teleport(s, arena);
  for (const h of s.heroes) if (h.dead) h.respawnT = Math.min(h.respawnT, 0.5);
  say(s, 'story', { n: T.idx + 1, of: T.ph.chapters.length, name: ch.name, text: ch.story });
  if (T.ph.trait) say(s, 'trait', T.ph.trait);
  T.armyT = 0;
  if (!T.ph.hold) step(s, T, ch, arena);
}

// sledeci stupanj, ili boss kad stupnjeva vise nema
function step(s, T, ch, arena) {
  if (T.stage < arena.stages.length) {
    T.state = 'fight';
    return spawnStage(s, T, ch, arena);
  }
  T.state = 'boss';
  T.gate = T.guard = null;
  T.foes = [
    spawnEnemy(s, ch.boss, arena.bossSpawn.x, arena.bossSpawn.z, { area: arena.id, aggroR: 40, scale: lordScale(s, T.ph, ch.boss) }),
  ];
}

// Vraca true kad je poslednje poglavlje gotovo.
export function tickTrek(s, dt) {
  const T = s.dir.trek,
    ch = trekChapter(s);
  // teza tvrdjava: junak krece sa visim nivoom
  for (const h of s.heroes)
    if (!h.boot) {
      h.boot = true;
      while (h.level < (T.ph.startLevel ?? 1)) giveXp(s, h, 100);
    }
  tickHigh(s);
  tickArmy(s, T, dt);
  if (T.state === 'camp') {
    if ((T.t -= dt) <= 0) enter(s, T, ch);
    return false;
  }
  tickNature(s, T, dt);
  const arena = s.areaDef;
  // pratilac prizvan iza zidina ne sme da ostane nedostupan (oklop bosa bi trajao zauvek)
  if (s.tick % 30 === 0) {
    const lead = T.guard && !T.guard.dead ? T.guard : null,
      // u odbrani je bossSpawn nas izvor: tamo se zalutali ne smeju vratiti, nego uz svog bosa ili na ulaz
      b = lead ?? (T.ph.hold ? (T.foes.find(e => !e.dead && e.boss) ?? s.map.arenas.find(a => a.id === ch.arena).entry) : arena.bossSpawn),
      f = s.nav.flowTo(b.x, b.z);
    // pomocnici gospodara traze tim, ne cekaju da ih neko nadje
    // (u odbrani idu na izvor, pa im domet ostaje mali)
    if (!T.ph.hold && (T.state === 'boss' || (lead && lead.hp < lead.maxHp))) for (const e of s.enemies) if (!e.dead && e.area === s.area) e.aggroR = Math.max(e.aggroR, 40);
    for (const e of s.enemies)
      if (!e.dead && !e.fly && e.area === s.area && e !== T.gate && !Number.isFinite(s.nav.distTo(f, e.x, e.z)))
        ((e.x = b.x), (e.z = b.z + 1));
  }
  if (T.ph.hold) {
    const full = s.map.arenas.find(a => a.id === ch.arena), // areaDef ima ulaz pomeren kod izvora
      r = tickHold(s, T, ch, full, dt, say);
    if (r === 'won') return finish(s, T, ch);
    if (r === 'lost') {
      T.stage = Math.max(0, T.stage - 1); // ponavlja se talas koji je probio
      fall(s, T, T.ph.hold);
    }
    return false;
  }
  // ziva kapija: niko od nasih ne prolazi (ni skokom ni blinkom)
  if (T.gate && !T.gate.dead) {
    const behind = behindGate(s, arena, arena.stages[T.stage].gate);
    for (const u of [...s.heroes, ...s.summons]) if (!u.dead && u.area === s.area) holdOut(u, behind);
  }
  if (T.foes.every(e => e.dead)) {
    if (T.state === 'boss') return finish(s, T, ch);
    T.stage++;
    const g = arena.stages[T.stage - 1].gate;
    if (g) say(s, 'gate', { x: g.x, z: g.z });
    step(s, T, ch, arena);
  } else if (s.heroes.every(h => h.dead)) {
    // tim je pao: pohod nastavlja od istog stupnja
    const w = s.mode.arenaWipe || {};
    fall(s, T, { loss: w.wellDamage, retry: w.retry });
  }
  return false;
}

// poglavlje gotovo: nagrada, pa logor (ili kraj pohoda: true)
function finish(s, T, ch) {
  for (const h of s.heroes) (giveGold(s, h, ch.reward?.gold ?? 0), giveXp(s, h, ch.reward?.xp ?? 0));
  say(s, 'done', { name: ch.name, text: ch.win });
  if (++T.idx >= T.ph.chapters.length) return true;
  camp(s, T, T.ph.pause ?? 25);
  T.stage = T.act = 0;
  T.tries = 0;
  return false;
}

// poraz u tvrdjavi: bunar placa cenu, tim se vraca u logor
function fall(s, T, { loss = 0.25, retry = 15 }) {
  s.well.hp = Math.max(0, s.well.hp - s.well.maxHp * loss);
  T.tries++;
  camp(s, T, retry);
  say(s, T.ph.hold ? 'lost' : 'wipe', {});
}

function camp(s, T, t) {
  returnMain(s);
  T.state = 'camp';
  T.t = t;
  T.foes = [];
  T.gate = null;
}
