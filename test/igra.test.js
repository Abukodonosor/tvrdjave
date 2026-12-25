// Svaka tvrdjava: ispravna mapa i mod; po jedna odbrana i napad do kraja; nacrtana osnova ostaje takva kakva je.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FORTS, START, GOSPODARI } from '../public/svet/tvrdjave.js';
import { makeMap, baseLayout } from '../public/svet/bojiste.js';
import { makeBattle } from '../public/content/modes/bitka.js';
import index from '../public/content/index.js';
import { createRegistry } from '../public/engine/content/registry.js';
import { validate } from '../public/engine/content/schema.js';
import { validateMap } from '../public/engine/world/validate.js';
import { createNav } from '../public/engine/world/nav.js';
import { createSiege, siegeTick, takeEvents, STEP } from '../public/engine/sim/siege.js';
import { playMatch } from '../public/engine/sim/bot.js';

const setup = (fort, kind) => {
  const map = makeMap(fort),
    content = createRegistry({ ...index, maps: [map], modes: [makeBattle({ fort, kind, owned: 3 })] });
  return { map, content };
};
test('sve tvrdjave: jedinstven id, poznat gospodar, ispravna mapa i mod', () => {
  assert.equal(new Set(FORTS.map(f => f.id)).size, FORTS.length);
  for (const id of START) assert.ok(FORTS.some(f => f.id === id));
  for (const f of FORTS)
    for (const kind of ['odbrana', 'napad']) {
      const { map, content } = setup(f, kind);
      assert.ok(f.lords.length >= 2 && f.lords.every(l => GOSPODARI[l]), f.id);
      assert.ok(f.story.length > 20 && f.story.length <= 150, `${f.id}: prica ${f.story.length}`);
      if (kind === 'odbrana') assert.equal(makeBattle({ fort: f, kind }).phases[0].chapters[0].acts.length, f.lords.length);
      assert.deepEqual(validateMap(map), [], f.id);
      assert.deepEqual(validate(content), [], f.id);
    }
});
for (const kind of ['odbrana', 'napad'])
  test(`${kind}: bot zavrsi bitku pobedom`, () => {
    const { map, content } = setup(FORTS.find(f => f.id === 'golubac'), kind);
    const s = createSiege({ content, nav: createNav(map), map, mode: 'bitka', players: [{ id: 'p', heroId: 'marko', color: '#f00' }], seed: 5 });
    assert.equal(playMatch(s, { maxMin: 25 }).over, 'won');
  });
test('nacrtana mreza ide na bojiste', () => {
  const L = baseLayout(FORTS[0]);
  L.grid[15] = L.grid[15].slice(0, 20) + '~~~~' + L.grid[15].slice(24);
  assert.match(makeMap({ ...FORTS[0], ...L }).terrain.ground[45 + 15], /~~~~/);
});
// Regresija: bos sa metom iza zida isao je pravo u bedem i zauvek stajao kod prve kapije.
test('odbrana: bos nadje put oko zida i stigne u tvrdjavu', () => {
  const { map, content } = setup(FORTS.find(f => f.id === 'golubac'), 'odbrana');
  const s = createSiege({ content, nav: createNav(map), map, mode: 'bitka', players: [{ id: 'p', heroId: 'marko', color: '#f00' }], seed: 5 });
  const T = s.dir.trek,
    gate = Math.max(...map.arenas[0].stages.filter(q => q.gate).map(q => q.gate.z));
  let inside = false;
  for (let i = 0; i < 30 * 240 && !inside; i++) {
    siegeTick(s, STEP);
    takeEvents(s);
    inside = T.state === 'boss' && T.foes[0].z < gate - 10;
  }
  assert.ok(inside, `bos: ${T.state} z=${T.foes[0]?.z}, kapija z=${gate}`);
});
