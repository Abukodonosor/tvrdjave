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
import { POJACANJA, MAX, buy, cost, cleanUp, cleanGold, reward } from '../public/svet/napredak.js';
import { OSOBINE, OPASNOSTI, traitOf, hazardOf } from '../public/svet/osobine.js';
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
  for (let i = 0; i < 30 * 600 && !inside; i++) {
    siegeTick(s, STEP);
    takeEvents(s);
    // izvor i junak ne padaju: gleda se samo kretanje bosa
    if (T.core) T.core.immune = s.heroes[0].immune = true;
    inside = T.state === 'boss' && T.foes[0].z < gate - 10;
  }
  assert.ok(inside, `bos: ${T.state} z=${T.foes[0]?.z}, kapija z=${gate}`);
});

const idleWins = (id, kind, seed) => {
  const { map, content } = setup(FORTS.find(f => f.id === id), kind);
  const s = createSiege({ content, nav: createNav(map), map, mode: 'bitka', players: [{ id: 'p', heroId: 'marko', color: '#f00' }], seed });
  return playMatch(s, { idle: true, maxMin: 15 }).over === 'won';
};
test('tezina: ko samo stoji ne odbrani tvrdjavu', () => {
  for (const id of ['stalac', 'golubac', 'smederevo']) assert.equal(idleWins(id, 'odbrana', 5), false, id);
});
test('osobine: svaka se koristi, a svaki predeo ima svoju opasnost', () => {
  assert.equal(new Set(FORTS.map(traitOf)).size, Object.keys(OSOBINE).length);
  assert.equal(new Set(FORTS.map(f => hazardOf(f).id)).size, Object.keys(OPASNOSTI).length);
  assert.equal(traitOf({ ...FORTS[0], trait: 'horda' }), 'horda');
  assert.equal(traitOf({ ...FORTS[0], trait: 'toString' }), traitOf(FORTS[0]));
});
test('opasnost predela pogodi junaka koji stoji i javi se natpisom', () => {
  for (const land of Object.keys(OPASNOSTI)) {
    const { map, content } = setup({ ...FORTS.find(f => f.id === 'stalac'), land }, 'napad');
    const s = createSiege({ content, nav: createNav(map), map, mode: 'bitka', players: [{ id: 'p', heroId: 'marko', color: '#f00' }], seed: 5 });
    let told = false,
      hurt = false;
    for (let i = 0; i < 30 * 70; i++) {
      siegeTick(s, STEP);
      for (const e of s.enemies) e.dead ||= (e.x = -99) > 0; // neprijatelji daleko: steta moze doci samo od predela
      if (takeEvents(s).some(e => e.e === 'trek' && e.kind === 'nature')) told = true;
      if (s.heroes[0].hp < s.heroes[0].maxHp) hurt = true;
    }
    assert.ok(told && hurt, `${land}: natpis ${told}, steta ${hurt}`);
  }
});
test('riznica: cena, vrh, vezba se ne isplati i pokvaren zapis', () => {
  let st = { gold: 1e5, up: cleanUp(null) };
  assert.equal(buy({ gold: cost(0) - 1, up: st.up }, 'vojska'), null);
  assert.equal(buy(st, '__proto__'), null);
  for (let i = 0; i < MAX; i++) st = buy(st, 'vojska');
  assert.equal(st.up.vojska, MAX);
  assert.equal(buy(st, 'vojska'), null);
  assert.deepEqual(cleanUp({ vojska: 99, zidine: -3, junak: 'x' }), { vojska: MAX, zidine: 0, strelci: 0, sprave: 0, junak: 0 });
  assert.equal(cleanGold(NaN), 0);
  const r = o => reward({ diff: 3, kind: 'odbrana', won: true, threat: true, ...o });
  assert.ok(r({ threat: false }) < r({ won: false }) + 1 && r({ won: false }) < r({}));
  assert.ok(Object.values(POJACANJA).every(p => p.text(1) && p.text(MAX)));
});
test('pojacanja menjaju bitku', () => {
  const ph = (up, kind) => makeBattle({ fort: FORTS[1], kind, up }).phases[0],
    all = { vojska: 5, zidine: 5, sprave: 5, junak: 5 };
  assert.ok(ph(all, 'odbrana').hold.gate.hp > ph({}, 'odbrana').hold.gate.hp);
  assert.ok(ph(all, 'napad').gateHp < ph({}, 'napad').gateHp);
  assert.ok(ph(all, 'napad').army.tiers[0].unit.hp.base > ph({}, 'napad').army.tiers[0].unit.hp.base);
  assert.equal(ph(all, 'napad').startLevel, ph({}, 'napad').startLevel + 5);
});
