// Svaka tvrdjava: ispravna mapa i mod; po jedna odbrana i napad do kraja; nacrtana osnova ostaje takva kakva je.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FORTS, FINAL, START, GOSPODARI } from '../public/svet/tvrdjave.js';
import { makeMap, baseLayout } from '../public/svet/bojiste.js';
import { makeBattle, poolUnits } from '../public/content/modes/bitka.js';
import index from '../public/content/index.js';
import { createRegistry } from '../public/engine/content/registry.js';
import { validate } from '../public/engine/content/schema.js';
import { validateMap } from '../public/engine/world/validate.js';
import { createNav } from '../public/engine/world/nav.js';
import { createSiege, siegeTick, takeEvents, STEP } from '../public/engine/sim/siege.js';
import { POJACANJA, MAX, buy, cost, cleanUp, cleanGold, reward, starsOf, cleanStars, rankOf } from '../public/svet/napredak.js';
import { stake, settle } from '../public/svet/pravila.js';
import { OBLASTI, relicsOf, relicEffect } from '../public/svet/oblasti.js';
import { spawnEnemy } from '../public/engine/sim/spawn.js';
import { OSOBINE, OPASNOSTI, traitOf, hazardOf } from '../public/svet/osobine.js';
import { createPicks } from '../public/engine/ui/izbori.js';
import { playMatch } from '../public/engine/sim/bot.js';

const setup = (fort, kind) => {
  const map = makeMap(fort, kind),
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
  const r = o => reward({ diff: 3, won: true, stake: 'spas', ...o });
  assert.ok(r({ stake: 'vezba' }) < r({ won: false }) + 1 && r({ stake: 'proba' }) === 0 && r({ won: false }) < r({}));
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

test('oblasti: svaka tvrdjava je u tacno jednoj, a relikvija vazi samo dok je oblast cela', () => {
  const all = Object.values(OBLASTI).flatMap(o => o.forts);
  assert.deepEqual([...all].sort(), FORTS.map(f => f.id).sort());
  const own = OBLASTI.posavina.forts;
  assert.deepEqual(relicsOf(FORTS, own), ['posavina']);
  assert.deepEqual(relicsOf(FORTS, own.slice(1)), []);
  assert.deepEqual(relicEffect(['nema', '__proto__', null]), relicEffect([]));
  const md = makeBattle({ fort: FORTS[1], kind: 'napad', relics: ['posavina', 'zapad'] });
  assert.equal(md.team.dmg, 0.1);
});
test('zvezde: pobeda, bez pada, na vreme; nagrada raste sa pohodom', () => {
  const st = o => starsOf({ won: true, tries: 0, min: 1, kind: 'napad', diff: 3, ...o });
  assert.deepEqual([st({ won: false }), st({ tries: 1 }), st({ min: 99 }), st({})], [0, 1, 2, 3]);
  assert.deepEqual(cleanStars({ a: 9, b: -1, c: 2 }, new Set(['a', 'b'])), { a: 3 });
  assert.ok(rankOf({}).name && rankOf(Object.fromEntries(FORTS.map(f => [f.id, 3]))).next === null);
  const r = round => reward({ diff: 3, kind: 'napad', won: true, round });
  assert.ok(r(1) > r(0));
  assert.ok(makeBattle({ fort: FORTS[1], kind: 'napad', round: 1 }).phases[0].foe.hp > makeBattle({ fort: FORTS[1], kind: 'napad' }).phases[0].foe.hp);
});
test('svaki protivnik i bos se negde pojavljuje i ima model i opis', () => {
  const units = new Set(FORTS.flatMap(f => poolUnits(f, 'odbrana'))),
    lords = new Set([...FORTS, FINAL].flatMap(f => f.lords));
  for (const id of ['strelac', 'zastavnik', 'ovan', 'lesnik', 'mora']) assert.ok(units.has(id), id);
  for (const id of ['balacko', 'veliki-todor', 'morana', 'bascelik', 'atila', 'car-dukljan', 'crni-arapin', 'djerzelez-alija', 'mehmed-osvajac', 'kulin-kapetan', 'bukavac', 'ljutica-bogdan', 'evgenije-savojski']) assert.ok(lords.has(id), id);
  for (const id of [...units, ...lords]) {
    const d = index.monsters.find(m => m.id === id) ?? index.bosses.find(m => m.id === id);
    assert.ok(d?.desc && index.models.some(m => m.id === d.model), id);
  }
  assert.ok(!poolUnits(FORTS[1], 'napad').includes('ovan'));
});
test('Celicna tvrdjava: ispravna mapa i mod u obe vrste bitke', () => {
  for (const kind of ['odbrana', 'napad']) {
    const { map, content } = setup(FINAL, kind);
    assert.deepEqual([validateMap(map), validate(content)], [[], []]);
  }
});
test('ovan ne gleda junaka nego kapiju, a strelci stoje iza nje; srusena kapija se podize', () => {
  const fort = FORTS.find(f => f.id === 'golubac'),
    map = makeMap(fort),
    content = createRegistry({ ...index, maps: [map], modes: [makeBattle({ fort, kind: 'odbrana', up: { strelci: 2 } })] });
  const s = createSiege({ content, nav: createNav(map), map, mode: 'bitka', players: [{ id: 'p', heroId: 'marko', color: '#f00' }], seed: 5 }),
    T = s.dir.trek;
  while (T.state === 'camp') (siegeTick(s, STEP), takeEvents(s));
  assert.equal(T.archers.length, 2 * T.posts.length);
  const g = T.posts[0],
    ovan = spawnEnemy(s, 'ovan', g.x, g.z + 4, { area: s.area, aggroR: 5.5 }),
    h = s.heroes[0];
  ovan.hp = ovan.maxHp = 1e6; // da ga junak i strelci ne obore pre prvog udarca
  Object.assign(h, { x: g.x + 1, z: g.z + 5, immune: true });
  for (let i = 0; i < 30 * 8; i++) (siegeTick(s, STEP), takeEvents(s));
  assert.ok(g.hp < g.maxHp && s.byId.get(ovan.aggro)?.post, 'ovan rusi kapiju');
  // kraj prvog napada: bos pao, kapija srusena
  g.dead = true;
  T.state = 'boss';
  T.foes = [];
  siegeTick(s, STEP);
  assert.ok(T.act === 1 && !T.posts[0].dead && T.posts[0].hp < T.posts[0].maxHp);
});
test('izbori: jedan spisak za sve ponude, bez samootvaranja, zatvara se posle poslednjeg', () => {
  const sent = [],
    P = createPicks({ send: m => sent.push(m), now: () => sent.length * 1000 });
  const vote = { opts: [{ id: 'a', name: 'A', desc: '' }], left: 12, mine: null },
    choice = { level: 4, options: [{ id: 'x', name: 'X', desc: '' }] };
  P.set({ vote, choice });
  assert.equal(P.open, false, 'ponuda ne otvara panel');
  assert.equal(P.count, 2);
  assert.deepEqual(P.list().groups.map(g => g.id), ['vote', 'choice']);
  P.toggle();
  assert.ok(P.mark(0) && P.take());
  assert.deepEqual(sent[0], { k: 'vote', option: 0 });
  P.set({ vote: { ...vote, mine: 0 }, choice });
  assert.ok(P.open && P.take(`c4:x`));
  P.set({});
  assert.equal(P.open, false);
});
test('ponude ne uzimaju same usred borbe', () => {
  const md = makeBattle({ fort: FORTS[1], kind: 'napad' });
  assert.ok(md.upgrades.auto >= 300 && md.talents.first >= md.phases[0].first && md.wishes.vote >= 30);
});
test('gospodar tvrdjave se najavljuje na pocetku i pojavljuje u obe bitke (Smederevo: Jerina)', () => {
  const f = FORTS.find(q => q.id === 'smederevo');
  assert.equal(f.lords.at(-1), 'jerina');
  for (const kind of ['odbrana', 'napad']) {
    const { map, content } = setup(f, kind);
    const s = createSiege({ content, nav: createNav(map), map, mode: 'bitka', players: [{ id: 'p', heroId: 'marko', color: '#f00' }], seed: 5 });
    let told = false,
      met = false;
    const kill = s.hooks.onKill;
    for (let i = 0; i < 30 * 400 && !met; i++) {
      siegeTick(s, STEP);
      if (s.dir.trek.core) s.dir.trek.core.immune = true;
      s.heroes[0].immune = true;
      for (const e of s.enemies) if (!e.dead && e.kind !== 'jerina') Object.assign(e, { dead: true, hp: 0, deadT: 0 });
      for (const ev of takeEvents(s)) if (ev.e === 'trek' && ev.kind === 'trait') told = /Jerina/.test(ev.lord);
      met = s.enemies.some(e => e.kind === 'jerina' && !e.dead);
    }
    assert.ok(kill && told && met, `${kind}: najava ${told}, pojava ${met}`);
  }
});

test('odbrana ili napad po izboru: sta je na kocki zavisi od toga cija je tvrdjava', () => {
  assert.deepEqual([stake({ near: true }), stake({}), stake({ own: true }), stake({ own: true, threat: true })], ['osvajanje', 'proba', 'vezba', 'spas']);
  const S = { own: ['a', 'b'], threat: 'b' };
  assert.deepEqual(settle(S, 'c', 'osvajanje', true).own, ['a', 'b', 'c']);
  assert.deepEqual(settle(S, 'c', 'osvajanje', false), { own: ['a', 'b'], threat: 'b', change: null });
  assert.deepEqual(settle(S, 'b', 'spas', false), { own: ['a'], threat: null, change: 'pala' });
  assert.deepEqual(settle(S, 'b', 'spas', true), { own: ['a', 'b'], threat: null, change: 'spasena' });
  for (const won of [true, false]) assert.deepEqual(settle(S, 'a', 'vezba', won), { own: ['a', 'b'], threat: 'b', change: null });
  assert.deepEqual(settle({ own: ['b'], threat: 'b' }, 'b', 'spas', false).own, ['b'], 'poslednja ne pada');
});
test('novi bosovi: svako ima bar tri razlicite vrste poteza i nijedan par nema iste', () => {
  const kinds = new Map();
  const walk = (list, out) => list.forEach(e => (out.push(`${e.type}${e.shape ?? ''}`), e.effects && walk(e.effects, out)));
  for (const b of index.bosses.filter(o => ['atila', 'car-dukljan', 'crni-arapin', 'djerzelez-alija', 'mehmed-osvajac', 'kulin-kapetan', 'bukavac', 'ljutica-bogdan', 'evgenije-savojski'].includes(o.id))) {
    const out = [];
    for (const a of b.abilities) walk(a.effects, out);
    const key = [...new Set(out)].sort().join();
    assert.ok(new Set(out).size >= 3 && !kinds.has(key), b.id);
    kinds.set(key, b.id);
  }
  assert.equal(kinds.size, 9);
});

test('izbor uz karticu: magija otvara samo svoje pojacanje, drugi dodir zatvara, dugme vraca na sve', () => {
  const n = (id, type, slot) => ({ id, branch: slot < 0 ? 4 : slot, type, slot, max: 1, name: id, desc: '' }),
    tree = [n('u0', 'unlock', 0), n('r0', 'rank', 0), n('u1', 'unlock', 1), n('hp', 'stats', -1)],
    sent = [],
    P = createPicks({ send: m => sent.push(m) });
  P.set({ tree, tal: { p: 2, got: [1, 0, 0, 0], can: [1, 3], need: [1, 1, 9, 1], first: false, left: 0 } });
  assert.deepEqual([...P.slots], [0], 'plus samo na magiji koja moze da se pojaca');
  P.focus(0);
  assert.ok(P.open && P.sel === 'tr0');
  assert.deepEqual(P.list().groups.map(g => [g.id, g.rows.map(r => r.name)]), [['slot', ['r0', 'u0']]]);
  assert.ok(P.take() && sent[0].node === 'r0');
  P.focus(1); // jos zakljucana: vidi se sta ceka, ali nema sta da se uzme
  assert.ok(P.open && P.sel === null && !P.take());
  P.toggleAll();
  assert.equal(P.list().groups[0].id, 'tal');
  P.focus(1);
  P.focus(1);
  assert.equal(P.open, false);
});
