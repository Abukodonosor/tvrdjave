// Sve sto igrac dobija u bitki vazi za SVAKU tvrdjavu i obe vrste bitke, po pravom nacrtu, a ne samo tamo gde je prvo
// radjeno: cilj i strelica, kule, visine, zgrade, statistika, magije i talenti. Prikaz i crtac ne smeju da znaju za
// pojedinacnu tvrdjavu.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { FORTS, FINAL } from '../public/svet/tvrdjave.js';
import { planOf } from '../public/nacrti/index.js';
import { makeMap } from '../public/svet/bojiste.js';
import { makeBattle } from '../public/content/modes/bitka.js';
import index from '../public/content/index.js';
import { createRegistry } from '../public/engine/content/registry.js';
import { createNav } from '../public/engine/world/nav.js';
import { createSiege, siegeTick, siegeCommand, viewFor, STEP } from '../public/engine/sim/siege.js';
import { guideOf, phoneGoal } from '../public/siege/vodic.js';
import { statsOf } from '../public/siege/ui-format.js';

const ALL = [...FORTS, FINAL];
async function start(f, kind) {
  const fort = { ...f, ...(await planOf(f.id)) },
    map = makeMap(fort, kind),
    content = createRegistry({ ...index, maps: [map], modes: [makeBattle({ fort, kind, owned: 5 })] }),
    s = createSiege({ content, nav: createNav(map), map, mode: 'bitka', players: [{ id: 'p0', heroId: 'marko', color: '#f00' }], seed: 3 });
  siegeTick(s, STEP);
  siegeTick(s, STEP);
  return s;
}
// svaka tvrdjava za sebe: sve greske odjednom, sa imenom
const each = async (kind, check) => {
  const bad = [];
  for (const f of ALL) {
    const s = await start(f, kind);
    check(s, s.heroes[0], (ok, what) => ok || bad.push(`${f.id}: ${what}`));
  }
  assert.deepEqual(bad, []);
};
const onMap = (s, p) => p && Number.isFinite(p.x) && Number.isFinite(p.z) && p.x >= 0 && p.z >= 0 && p.x <= s.w && p.z <= s.h;
const card = (s, h, ok) => {
  const st = statsOf(h),
    v = viewFor(s, 'p0');
  ok(st.short.length === 4 && [...st.short, ...st.full].every(([k, x]) => k && !/NaN|undefined/.test(String(x))), 'statistika');
  ok(v?.hero?.abilities.length === 4 && v.hero.abilities.every(a => a.name && a.desc), 'magije');
  ok(h.tal?.points > 0, 'talenti');
};

test('odbrana, sve tvrdjave: cilj, strelica na slobodno mesto, kula na njemu, pa svaka kapija i izvor', () =>
  each('odbrana', (s, h, ok) => {
    const T = s.dir.trek,
      g = guideOf(s, h);
    card(s, h, ok);
    ok(g?.prep && g.goal && g.steps.length === 3 && phoneGoal(g), 'koraci pripreme');
    ok(g?.target?.label === 'mesto za kulu', 'strelica ne vodi na mesto za kulu');
    const q = s.td.slots.find(p => Math.hypot(p.x - g.target.x, p.z - g.target.z) < 0.2);
    ok(q, 'cilj nije mesto za kulu');
    if (!q) return;
    Object.assign(h, { x: q.x, z: q.z + 2, gold: 5000 });
    ok(siegeCommand(s, 'p0', { kind: 'build', type: s.mode.td.towers[0].id, cx: q.cx, cz: q.cz }).ok, 'kula se ne gradi');
    ok(guideOf(s, h).steps.find(p => p.id === 'kula').done, 'korak sa kulom nije stikliran');
    T.act = 1; // priprema je prosla
    for (const [i, p] of T.posts.entries()) {
      const c = guideOf(s, h);
      ok(c.target?.label === `${i + 1}. kapija` && onMap(s, c.target) && !/undefined/.test(c.goal), `cilj na ${i + 1}. kapiji: ${c.goal}`);
      p.dead = true;
    }
    ok(guideOf(s, h).target?.label === 'izvor', 'na kraju izvor');
  }));
test('odbrana, sve tvrdjave: sa bedema se gadja dalje i jace, a zgrade su tu', () =>
  each('odbrana', (s, h, ok) => {
    const w = s.areaDef.walls,
      p = w[w.length >> 1];
    Object.assign(h, { x: p.x, z: p.z });
    siegeTick(s, STEP);
    ok(h.high > 0 && h.buffs.some(b => b.src === 'visina'), 'visina ne daje prednost');
    const have = new Set(s.dir.trek.houses.map(q => q.kind));
    for (const k of ['crkva', 'kovacnica', 'kasarna']) ok(have.has(k), `nema: ${k}`);
  }));
test('napad, sve tvrdjave: oprema u logoru, pa strelica na prvu kapiju', () =>
  each('napad', (s, h, ok) => {
    card(s, h, ok);
    const g = guideOf(s, h);
    ok(g?.prep && g.steps.some(q => q.id === 'oprema') && phoneGoal(g), 'priprema');
    s.dir.trek.t = 0;
    for (let i = 0; i < 1 / STEP; i++) siegeTick(s, STEP);
    const c = guideOf(s, h);
    ok(c?.target?.label === '1. kapija' && onMap(s, c.target), `cilj: ${c?.goal}`);
  }));
test('prikaz, crtac i pravila ne pominju nijednu tvrdjavu po imenu', () => {
  // „ram" je i ovan na kapiji, a „borac" i klasa junaka
  const ids = new Set(ALL.map(f => f.id).filter(id => id !== 'ram' && id !== 'borac')),
    bad = [];
  // podaci smeju da znaju za tvrdjavu (nacrti, price, oblasti, spisak); kod koji ih koristi ne sme
  const own = f => /svet\/(tvrdjave|price|oblasti)\.js$/.test(f);
  for (const dir of ['siege', 'phone', 'render', 'engine', 'svet', 'content/modes'])
    for (const f of readdirSync(new URL(`../public/${dir}/`, import.meta.url), { recursive: true }).filter(q => q.endsWith('.js'))) {
      const path = `${dir}/${f}`;
      if (own(path) || /content\/modes\/(pohod|odbrana)\.js$/.test(path)) continue;
      for (const [, q] of readFileSync(new URL(`../public/${path}`, import.meta.url), 'utf8').matchAll(/['"`]([a-z-]+)['"`]/g)) if (ids.has(q)) bad.push(`${path}: ${q}`);
    }
  assert.deepEqual(bad, []);
});
