// Slozeno utvrdjenje za svaku tvrdjavu: visine, setnice sa stepenistem, zgrade, donzon, i sve je dostizno.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FORTS, FINAL } from '../public/svet/tvrdjave.js';
import { planOf } from '../public/nacrti/index.js';
import { makeMap } from '../public/svet/bojiste.js';
import { makeBattle } from '../public/content/modes/bitka.js';
import index from '../public/content/index.js';
import { createRegistry } from '../public/engine/content/registry.js';
import { createNav } from '../public/engine/world/nav.js';
import { validateMap } from '../public/engine/world/validate.js';
import { createSiege, siegeTick } from '../public/engine/sim/siege.js';

const full = async id => ({ ...[...FORTS, FINAL].find(f => f.id === id), ...(await planOf(id)) });
test('svaka tvrdjava: vise kapija, visine, setnica, zgrade i donzon, a sve se dohvata', async () => {
  const bad = [];
  for (const { id } of [...FORTS, FINAL]) {
    const map = makeMap(await full(id), 'odbrana'),
      a = map.arenas[0],
      nav = createNav(map),
      f = nav.flowTo(a.bossSpawn.x, a.bossSpawn.z),
      far = p => !Number.isFinite(nav.distTo(f, p.x, p.z)),
      gates = a.stages.filter(s => s.gate),
      lv = gates.map(g => nav.height(g.front.x, g.front.z));
    const e = [...validateMap(map)];
    if (gates.length < 2) e.push(`kapija ${gates.length}`);
    if (new Set([...lv, nav.height(a.bossSpawn.x, a.bossSpawn.z)]).size < 2) e.push('ravno');
    if (a.walls.length < 20) e.push(`setnica ${a.walls.length}`);
    if (a.walls.some(far)) e.push('na setnicu se ne moze');
    if (far(a.entry)) e.push('nema puta');
    const work = a.houses.filter(h => !h.decor);
    if (new Set(work.map(h => h.kind)).size < 4) e.push(`zgrada ${work.map(h => h.kind)}`);
    if (!a.keep) e.push('nema donzona');
    if (a.slots.length < 9) e.push(`mesta ${a.slots.length}`);
    if (gates.some((_, i) => !a.slots.some(q => q.gate === i))) e.push('prsten bez mesta za kulu');
    if (e.length) bad.push(`${id}: ${e.join('; ')}`);
  }
  assert.deepEqual(bad, []);
});

async function battle(id, kind) {
  const fort = await full(id),
    map = makeMap(fort, kind),
    content = createRegistry({ ...index, maps: [map], modes: [makeBattle({ fort, kind, owned: 5 })] }),
    s = createSiege({ content, nav: createNav(map), map, mode: 'bitka', players: [{ id: 'p', heroId: 'strelac' in content ? 'strelac' : 'marko', color: '#f00' }], seed: 3 });
  for (let i = 0; i < 4000 && s.dir.trek.state === 'camp'; i++) siegeTick(s, 1 / 20);
  return s;
}
test('visina daje domet i stetu, a silazak je odmah ukida', async () => {
  const s = await battle('krusevac', 'odbrana'),
    h = s.heroes[0],
    p = s.areaDef.walls[Math.floor(s.areaDef.walls.length / 2)],
    c = s.areaDef.bossSpawn;
  Object.assign(h, { x: p.x, z: p.z });
  siegeTick(s, 1 / 20);
  assert.ok(h.high > 0 && h.buffs.some(b => b.src === 'visina'));
  Object.assign(h, { x: c.x, z: c.z + 4 });
  for (let i = 0; i < 20; i++) siegeTick(s, 1 / 20);
  assert.ok(!h.high && !h.buffs.some(b => b.src === 'visina'));
});
test('zgrade rade dok stoje: crkva leci, kovacnica popravlja kapiju, kasarna salje vojnike', async () => {
  const s = await battle('krusevac', 'odbrana'),
    T = s.dir.trek,
    h = s.heroes[0],
    of = k => T.houses.find(q => q.kind === k),
    run = n => {
      for (let i = 0; i < n * 20; i++) siegeTick(s, 1 / 20);
    };
  const church = of('crkva');
  Object.assign(h, { x: church.x + church.r + 1.5, z: church.z, hp: h.maxHp * 0.3, regen: 0 });
  T.posts[0].hp = T.posts[0].maxHp * 0.5;
  run(5);
  assert.ok(h.hp > h.maxHp * 0.42, 'crkva');
  assert.ok(T.posts[0].hp > T.posts[0].maxHp * 0.515, 'kovacnica');
  assert.ok(of('kasarna').men.length > 0, 'kasarna');
  // srusena ne pomaze
  church.unit.dead = true;
  h.hp = h.maxHp * 0.3;
  run(3);
  assert.ok(h.hp < h.maxHp * 0.31, 'srusena crkva ne leci');
});
