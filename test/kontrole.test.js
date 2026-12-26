// Drzanje desnog tastera (racunar) i desnog palca (telefon): napad traje dok se drzi, bez obzira na mis, panele i meni.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createDesktop, bindDesktop } from '../public/engine/input/desktop.js';
import { createSticks } from '../public/engine/input/sticks.js';
import { FORTS } from '../public/svet/tvrdjave.js';
import { makeMap } from '../public/svet/bojiste.js';
import { makeBattle } from '../public/content/modes/bitka.js';
import index from '../public/content/index.js';
import { createRegistry } from '../public/engine/content/registry.js';
import { createNav } from '../public/engine/world/nav.js';
import { createSiege, siegeInput, siegeTick, takeEvents, STEP } from '../public/engine/sim/siege.js';

const ev = (type, o = {}) => Object.assign(new Event(type, { cancelable: true, bubbles: true }), o);
function rig(hero = { x: 100, y: 100 }) {
  const win = new EventTarget(),
    el = new EventTarget(),
    sent = [];
  el.getBoundingClientRect = () => ({ left: 0, top: 0 });
  let t = 0;
  globalThis.window = win;
  const core = createDesktop({ send: m => sent.push(m), heroScreen: () => hero, minInterval: 0 });
  const off = bindDesktop(el, core, () => (t += 100));
  // u pregledacu dogadjaj sa platna stize i do prozora; `target` kaze odakle je krenuo
  const fire = (type, target, o) => {
    const e = ev(type, o);
    Object.defineProperty(e, 'target', { value: target });
    win.dispatchEvent(e);
    return e;
  };
  return { win, el, sent, core, off, fire, hero, last: () => sent.filter(m => m.k === 'in').at(-1) };
}
const panel = { tagName: 'DIV' };

test('desni taster: drzanje traje preko panela i van platna, a gasi ga samo pustanje', () => {
  const r = rig();
  r.fire('mousedown', r.el, { button: 2, buttons: 2, clientX: 200, clientY: 100 });
  assert.ok(r.last().ax > 0.9);
  r.el.dispatchEvent(ev('mouseleave')); // presao na panel
  assert.ok(r.core.holding);
  r.fire('mousemove', panel, { buttons: 2, clientX: 100, clientY: 200 });
  assert.ok(r.last().ay > 0.9, 'smer prati mis i preko panela');
  r.fire('mousemove', panel, { buttons: 2, clientX: 101, clientY: 101 });
  assert.ok(r.last().ay > 0.9, 'mis na junaku: ostaje poslednji smer');
  r.fire('mouseup', panel, { button: 2, buttons: 0 });
  assert.equal(r.last().ax, undefined);
  r.off();
});
test('desni taster: pocinje i na panelu, bez kontekstnog menija; pusten van prozora ne ostaje zaglavljen', () => {
  const r = rig();
  r.fire('mousedown', panel, { button: 2, buttons: 2, clientX: 0, clientY: 100 });
  assert.ok(r.last().ax < -0.9);
  assert.ok(r.fire('contextmenu', panel).defaultPrevented);
  assert.ok(!r.fire('contextmenu', { tagName: 'INPUT' }).defaultPrevented);
  r.fire('mousemove', r.el, { buttons: 0, clientX: 0, clientY: 100 });
  assert.equal(r.core.holding, false);
  r.fire('mousedown', r.el, { button: 2, buttons: 2, clientX: 0, clientY: 100 });
  r.win.dispatchEvent(ev('blur'));
  assert.equal(r.core.holding, false);
  r.off();
});
test('desni taster: smer se osvezava dok mis miruje, a junak se pomera', async () => {
  const r = rig();
  r.fire('mousedown', r.el, { button: 2, buttons: 2, clientX: 200, clientY: 100 });
  Object.assign(r.hero, { x: 200, y: 300 });
  await new Promise(ok => setTimeout(ok, 160));
  assert.ok(r.last().ay < -0.9);
  r.off();
});
test('telefon: drzanje desnog palca bez pomeranja puca u poslednjem smeru', () => {
  const s = createSticks({ width: 800 });
  s.down(1, 600, 200);
  assert.equal(s.output().ax, undefined, 'kratak dodir nije napad');
  assert.ok(s.hold(1, [0, 1]));
  assert.equal(s.output().ay, 1, 'jos nije nisanio: smer u kom gleda');
  s.move(1, 650, 200);
  assert.ok(s.output().ax > 0.9);
  s.up(1);
  s.down(2, 600, 200);
  s.hold(2, [0, 1]);
  assert.ok(s.output().ax > 0.9);
  assert.equal(s.hold(9), false);
});
// ceo lanac u simulaciji: nisan stoji, junak napada bez prestanka i kad nema mete; ostali junaci ne smetaju
for (const [hero, team] of [['marko', 1], ['perun', 1], ['marko', 4], ['perun', 4]])
  test(`${hero} (${team}): napada bez prekida dok se drzi, staje kad se pusti`, () => {
    const fort = FORTS.find(f => f.id === 'stalac'),
      map = makeMap(fort),
      content = createRegistry({ ...index, maps: [map], modes: [makeBattle({ fort, kind: 'odbrana' })] });
    const players = Array.from({ length: team }, (_, i) => ({ id: `p${i}`, heroId: i ? 'vesna' : hero, color: '#f00' }));
    const s = createSiege({ content, nav: createNav(map), map, mode: 'bitka', players, seed: 5 }),
      h = s.players.p0;
    const strikes = secs => {
      let n = 0;
      for (let i = 0; i < 30 * secs; i++) {
        const was = h.atkT;
        siegeTick(s, STEP);
        takeEvents(s);
        if (h.atkT > was) n++;
      }
      return n;
    };
    siegeInput(s, 'p0', { mx: 0, my: 0, ax: 0, ay: 1 });
    const n = strikes(6);
    assert.ok(n >= Math.floor(6 / h.atkCd) - 1, `${n} udaraca za 6 s, hladjenje ${h.atkCd}`);
    assert.ok(Math.abs(h.face - Math.PI / 2) < 0.01);
    siegeInput(s, 'p0', { mx: 0, my: 0 });
    assert.equal(strikes(2), 0);
  });
