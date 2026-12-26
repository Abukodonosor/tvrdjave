// Paketi: svaka tvrdjava dobija modele svih svojih protivnika, a ne vuce tudje.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FORTS, FINAL } from '../public/svet/tvrdjave.js';
import { makeBattle } from '../public/content/modes/bitka.js';
import index from '../public/content/index.js';
import osnova from '../public/content/osnova.js';
import { unitsOf } from '../public/content/paket.js';
import { PROTIVNICI, vojska, kule, predmeti, junaci } from '../public/content/models/paketi.js';
import { createRegistry } from '../public/engine/content/registry.js';
import { makeMap } from '../public/svet/bojiste.js';

test('svaki protivnik svake tvrdjave ima svoj paket modela', async () => {
  const reg = createRegistry(osnova),
    props = new Set((await predmeti()).map(m => m.id)); // kapija i kotao su predmeti, uvek ucitani
  for (const f of [...FORTS, FINAL])
    for (const kind of ['odbrana', 'napad']) {
      const need = unitsOf(makeBattle({ fort: f, kind }), reg).filter(id => !props.has(reg.unit(id).model));
      for (const id of need) assert.ok(PROTIVNICI[reg.unit(id).model], `${f.id}: ${id}`);
      for (const l of f.lords) assert.ok(PROTIVNICI[reg.unit(l).model] && need.includes(l), `${f.id}: ${l}`);
      assert.ok(need.length < 25, `${f.id}: ${need.length} vrsta`);
    }
});
test('paketi zajedno imaju iste modele kao ceo sadrzaj, a predmeti bojista nisu u kulama', async () => {
  const got = new Set();
  for (const f of new Set(Object.values(PROTIVNICI))) for (const m of await f()) got.add(m.id);
  const props = await predmeti();
  for (const m of [...props, ...(await vojska()), ...(await kule()), ...(await junaci())]) got.add(m.id);
  assert.deepEqual(index.models.map(m => m.id).filter(id => !got.has(id)), []);
  const has = new Set([...props, ...(await kule())].map(m => m.id));
  for (const p of makeMap(FORTS[0], 'odbrana').props) assert.ok(has.has(p.model), p.model);
});

test('prekinuto preuzimanje paketa se ponavlja, a trajna greska se vidi', async () => {
  const { again } = await import('../public/content/paket.js');
  let n = 0;
  assert.equal(await again(async () => (++n < 3 ? Promise.reject(new Error('mreza')) : 'ok'), 2, 1), 'ok');
  await assert.rejects(again(() => Promise.reject(new Error('mreza')), 1, 1));
});
