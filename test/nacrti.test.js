// Stvarni nacrti: igrivi u obe bitke, a kapija zatvara oblast na koju god stranu gledala.
import test from 'node:test';
import assert from 'node:assert/strict';
import { NACRTI, planOf } from '../public/nacrti/index.js';
import { NACRT } from '../tools/nacrti/podaci.mjs';
import { check } from '../tools/nacrti/provera.mjs';
import { FORTS } from '../public/svet/tvrdjave.js';
import { makeMap } from '../public/svet/bojiste.js';
import { makeBattle } from '../public/content/modes/bitka.js';
import index from '../public/content/index.js';
import { createRegistry } from '../public/engine/content/registry.js';
import { createNav } from '../public/engine/world/nav.js';
import { createSiege } from '../public/engine/sim/siege.js';
import { playMatch } from '../public/engine/sim/bot.js';

const ids = Object.keys(NACRTI);
test('svaki nacrt ima izvor, pripada tvrdjavi i igriv je', async () => {
  for (const id of ids) {
    const fort = FORTS.find(f => f.id === id),
      n = NACRT[id]?.note;
    assert.ok(fort && n?.izvor && n.verno && n.pretpostavka, id);
    assert.deepEqual(check(fort, await planOf(id)).bad, [], id);
  }
});
test('nacrt koji nema: osnova ostaje', async () => {
  assert.equal(await planOf('nema'), null);
  assert.equal(await planOf('toString'), null);
});
// svaki nacrt se odigra do kraja, naizmenicno odbrana i napad (oba za Smederevo)
for (const [i, id] of ids.entries())
  for (const kind of id === 'smederevo' ? ['odbrana', 'napad'] : [i % 2 ? 'odbrana' : 'napad'])
    test(`${id}: bot odigra ${kind} do kraja`, async () => {
      const fort = { ...FORTS.find(f => f.id === id), ...(await planOf(id)) },
        map = makeMap(fort, kind),
        up = { vojska: 5, zidine: 5, strelci: 5, sprave: 5, junak: 5 },
        content = createRegistry({ ...index, maps: [map], modes: [makeBattle({ fort, kind, up, owned: 30, level: 1 })] });
      const players = ['marko', 'vesna'].map((heroId, k) => ({ id: `p${k}`, heroId, color: '#f00' }));
      const s = createSiege({ content, nav: createNav(map), map, mode: 'bitka', players, seed: 5 });
      assert.equal(playMatch(s, { maxMin: 25 }).over, 'won');
    });
