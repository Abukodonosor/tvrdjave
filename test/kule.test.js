// Kule u odbrani: mesta prate zidine, gradnja ide samo na njih, a u napadu ih nema.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FORTS, FINAL } from '../public/svet/tvrdjave.js';
import { makeMap } from '../public/svet/bojiste.js';
import { makeBattle } from '../public/content/modes/bitka.js';
import index from '../public/content/index.js';
import { createRegistry } from '../public/engine/content/registry.js';
import { createNav } from '../public/engine/world/nav.js';
import { createSiege, siegeCommand, siegeTick, takeEvents, viewFor, STEP } from '../public/engine/sim/siege.js';
import { spawnEnemy } from '../public/engine/sim/spawn.js';
import { playMatch } from '../public/engine/sim/bot.js';
import { TEZINE, reward, starsOf } from '../public/svet/napredak.js';

const start = (id, kind, n = 1, o = {}) => {
  const fort = FORTS.find(f => f.id === id),
    map = makeMap(fort, kind),
    content = createRegistry({ ...index, maps: [map], modes: [makeBattle({ fort, kind, ...o })] });
  const players = Array.from({ length: n }, (_, i) => ({ id: `p${i}`, heroId: i % 2 ? 'vesna' : 'marko', color: '#f00' }));
  const s = createSiege({ content, nav: createNav(map), map, mode: 'bitka', players, seed: 5 });
  return s;
};
const tick = (s, secs) => {
  for (let i = 0; i < 30 * secs && !s.over; i++) (siegeTick(s, STEP), takeEvents(s));
};
const enter = s => {
  while (s.dir.trek.state === 'camp') tick(s, 0.1);
};

test('svaka tvrdjava ima dovoljno mesta za kule, na prohodnom tlu i bez preklapanja', () => {
  for (const f of [...FORTS, FINAL]) {
    const map = makeMap(f, 'odbrana'),
      nav = createNav(map),
      { slots, stages } = map.arenas[0];
    assert.ok(slots.length >= 6, `${f.id}: ${slots.length} mesta`);
    for (const [i, q] of slots.entries()) {
      for (const [x, z] of [[0, 0], [1, 0], [0, 1], [1, 1]]) assert.ok(nav.walkable(q.cx + x + 0.5, q.cz + z + 0.5), `${f.id}: mesto ${i}`);
      assert.ok(!slots.some((o, k) => k > i && Math.abs(o.cx - q.cx) < 2 && Math.abs(o.cz - q.cz) < 2), `${f.id}: preklapanje`);
      assert.ok(stages.every(s => !s.gate || Math.hypot(s.gate.x - q.cx - 1, s.gate.z - q.cz - 1) > 3), `${f.id}: prolaz je zatvoren`);
    }
  }
});
test('odbrana: klik blizu mesta gradi na njemu; van mesta, daleko i bez zlata ne gradi', () => {
  const s = start('stalac', 'odbrana', 2);
  assert.equal(siegeCommand(s, 'p0', { kind: 'build', type: 'strelara' }).ok, false, 'u logoru se ne gradi');
  enter(s);
  const h = s.players.p0,
    q = s.td.slots[0];
  Object.assign(h, { x: q.x + 1, z: q.z - 1, gold: 5000 });
  assert.ok(siegeCommand(s, 'p0', { kind: 'build', type: 'strelara', cx: q.cx + 1, cz: q.cz }).ok);
  assert.equal(siegeCommand(s, 'p0', { kind: 'build', type: 'strelara', cx: q.cx, cz: q.cz }).reason, 'occupied');
  const far = s.td.slots.at(-1);
  assert.equal(siegeCommand(s, 'p0', { kind: 'build', type: 'strelara', cx: far.cx, cz: far.cz }).reason, 'far');
  assert.equal(siegeCommand(s, 'p0', { kind: 'build', type: 'zid' }).ok, false, 'nema zidova za lavirint');
  const t = s.td.towers[0];
  for (let i = 0; i < 4; i++) assert.ok(siegeCommand(s, 'p0', { kind: 'upgrade', tower: t.id, branch: t.level === 2 ? 0 : undefined }).ok);
  assert.equal(t.level, 5);
  // drugi igrac vidi istu kulu, ali je ne prodaje
  Object.assign(s.players.p1, { x: q.x, z: q.z - 2 });
  assert.equal(viewFor(s, 'p1').td.towers, 1);
  assert.equal(siegeCommand(s, 'p1', { kind: 'sell', tower: t.id }).reason, 'owner');
  const gold = h.gold;
  assert.ok(siegeCommand(s, 'p0', { kind: 'sell', tower: t.id }).ok && h.gold > gold);
});
test('kula gadja, a posle izgubljenog pokusaja ostaje', () => {
  const s = start('stalac', 'odbrana');
  enter(s);
  const q = s.td.slots[0],
    h = s.players.p0;
  Object.assign(h, { x: q.x, z: q.z - 2, gold: 5000 });
  siegeCommand(s, 'p0', { kind: 'build', type: 'strelara', cx: q.cx, cz: q.cz });
  Object.assign(h, { x: s.dir.trek.core.x, z: s.dir.trek.core.z + 3 });
  const e = spawnEnemy(s, 'oklopni-div', q.x, q.z - 4, { area: s.area, aggroR: 0 });
  tick(s, 3);
  assert.ok(e.hp < e.maxHp);
  s.dir.trek.core.dead = true;
  tick(s, 0.2);
  assert.equal(s.dir.trek.state, 'camp');
  enter(s);
  assert.equal(s.td.towers.length, 1);
});
test('napad ostaje bez kula', () => {
  const s = start('stalac', 'napad');
  enter(s);
  assert.equal(s.td, undefined);
  assert.equal(viewFor(s, 'p0').td, null);
});
test('botovi u timu grade kule', () => {
  const s = start('stalac', 'odbrana', 4);
  assert.equal(playMatch(s, { maxMin: 15 }).over, 'won');
  assert.ok(s.td.towers.length >= 6);
});
test('tezina po izboru: tesko je teze i za bota, nagrada raste, treca medalja ne ide na lako', () => {
  const tries = level => ['stalac', 'golubac'].reduce((a, id) => {
    const s = start(id, 'odbrana', 1, { level });
    const r = playMatch(s, { maxMin: 20 });
    return a + s.dir.trek.tries + (r.over === 'won' ? 0 : 3);
  }, 0);
  assert.ok(tries(3) > tries(1) + 1);
  const g = level => reward({ diff: 3, kind: 'napad', won: true, level });
  assert.ok(g(1) < g(2) && g(2) < g(3));
  assert.equal(TEZINE.length, 3);
  assert.equal(starsOf({ won: true, tries: 0, min: 1, kind: 'napad', diff: 1, level: 1 }), 2);
});
