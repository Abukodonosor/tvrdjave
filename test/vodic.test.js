// Vodic za novog igraca: cilj i strelica prate bitku, a odbrana pocinje iza prve kapije, ne u praznom logoru.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FORTS } from '../public/svet/tvrdjave.js';
import { planOf } from '../public/nacrti/index.js';
import { makeMap } from '../public/svet/bojiste.js';
import { makeBattle } from '../public/content/modes/bitka.js';
import index from '../public/content/index.js';
import { createRegistry } from '../public/engine/content/registry.js';
import { createNav } from '../public/engine/world/nav.js';
import { createSiege, siegeTick, siegeCommand, STEP } from '../public/engine/sim/siege.js';
import { guideOf, phoneGoal } from '../public/siege/vodic.js';
import { statsOf } from '../public/siege/ui-format.js';

async function start(id, kind, n = 1) {
  const fort = { ...FORTS.find(f => f.id === id), ...(await planOf(id)) },
    map = makeMap(fort, kind),
    content = createRegistry({ ...index, maps: [map], modes: [makeBattle({ fort, kind, owned: 5 })] }),
    s = createSiege({ content, nav: createNav(map), map, mode: 'bitka', players: Array.from({ length: n }, (_, i) => ({ id: `p${i}`, heroId: ['marko', 'perun', 'vesna', 'gilgames', 'veles'][i], color: '#f00' })), seed: 3 });
  siegeTick(s, STEP);
  siegeTick(s, STEP);
  return s;
}
const run = (s, sec) => {
  for (let i = 0; i < sec / STEP; i++) siegeTick(s, STEP);
};

test('odbrana: ceo tim je odmah iza prve kapije, na svakoj tvrdjavi', async () => {
  const bad = [];
  for (const { id } of FORTS) {
    const s = await start(id, 'odbrana', 5),
      T = s.dir.trek,
      gate = T.posts?.[0];
    if (T.state !== 'hold') bad.push(`${id}: ${T.state}`);
    else if (s.heroes.some(h => Math.hypot(h.x - gate.x, h.z - gate.z) > 13 || !s.nav.walkable(h.x, h.z))) bad.push(`${id}: ${s.heroes.map(h => Math.round(Math.hypot(h.x - gate.x, h.z - gate.z)))}`);
  }
  assert.deepEqual(bad, []);
});
test('vodic u odbrani: kula, magija, pa kapija koju ruse, i na kraju izvor', async () => {
  const s = await start('krusevac', 'odbrana'),
    h = s.heroes[0],
    T = s.dir.trek;
  let g = guideOf(s, h);
  assert.ok(g.prep && g.left > 25);
  assert.equal(g.target.label, 'mesto za kulu');
  assert.match(phoneGoal(g), /čekić/);
  const q = s.td.slots.find(p => Math.abs(p.x - g.target.x) < 0.1 && Math.abs(p.z - g.target.z) < 0.1);
  Object.assign(h, { x: q.x + 2, z: q.z, gold: 900 });
  assert.ok(siegeCommand(s, 'p0', { kind: 'build', type: s.mode.td.towers[0].id, cx: q.cx, cz: q.cz }).ok, 'mesto na koje pokazuje strelica prima kulu');
  g = guideOf(s, h);
  assert.ok(g.steps.find(p => p.id === 'kula').done && !g.steps.find(p => p.id === 'magija').done);
  run(s, 40); // prvi talas je krenuo
  g = guideOf(s, h);
  assert.ok(!g.prep && g.target);
  Object.assign(h, { gold: 800, choices: [] });
  h.tal.points = 0;
  assert.match(guideOf(s, h).tip, /800 zlata/);
  h.tal.points = 1;
  assert.match(guideOf(s, h).tip, /izbor/);
  T.posts[1].hurtT = s.t;
  assert.equal(guideOf(s, h).target.label, '2. kapija');
  for (const p of T.posts) p.dead = true;
  s.enemies.forEach(e => (e.boss = false));
  assert.equal(guideOf(s, h).target.label, 'izvor');
});
test('vodic u napadu: oprema u logoru, pa prva kapija', async () => {
  const s = await start('krusevac', 'napad'),
    h = s.heroes[0];
  assert.ok(guideOf(s, h).prep && guideOf(s, h).steps.some(q => q.id === 'oprema'));
  s.dir.trek.t = 0;
  run(s, 1);
  assert.equal(guideOf(s, h).target.label, '1. kapija');
  assert.ok(!/klik|\([A-Z]\)/.test(phoneGoal(guideOf(s, h))), 'telefon nema tastere ni misa');
});
test('statistika junaka: pojacanja su uracunata, a nema praznih vrednosti', async () => {
  const s = await start('krusevac', 'odbrana'),
    h = s.heroes[0],
    before = statsOf(h).short[0][1];
  h.buffs.push({ stat: 'dmg', v: 1, t: 5 });
  assert.ok(statsOf(h).short[0][1] >= before * 1.9);
  for (const [k, v] of [...statsOf(h).short, ...statsOf(h).full]) assert.ok(k && !/NaN|undefined/.test(String(v)), k);
});
