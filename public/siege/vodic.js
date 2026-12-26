// Vodic: sta igrac sada treba da radi i gde. `guideOf` je CIST (testira se bez prozora); createVodic samo crta karticu.
//   guideOf(s, h) -> { goal, tip, steps: [{ id, text, done }], target: { x, z, label } | null, prep, left }
// goal = jedna recenica cilja, uvek tu; steps = koraci pripreme (dok bitka ne pocne); tip = na sta je igrac zaboravio (izbor, zlato); target = kuda pokazuje strelica.
import { el, esc, setHtml, setHidden, setText } from './ui-dom.js';
import { slotFree } from '../engine/sim/td-hold.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const nearest = (list, p) => list.reduce((b, q) => (!b || dist(q, p) < dist(b, p) ? q : b), null);
const REC = ['Prva', 'Druga', 'Treća', 'Četvrta', 'Peta'];

export function guideOf(s, h) {
  const T = s.dir?.trek;
  if (!T || !h || s.over) return null;
  const hold = !!T.ph.hold,
    left = Math.max(0, T.t ?? 0),
    steps = [],
    add = (id, done, text, tel, target = null) => steps.push({ id, done: !!done, text, tel, target }),
    boss = s.enemies.find(e => e.boss && !e.dead && e.area === s.area),
    pick = h.tal?.points > 0 && ![0, 1, 2, 3].some(i => h.tal.open[i]);
  const picks = (h.choices?.length ?? 0) + (h.tal?.points ?? 0),
    slots = hold && s.td ? s.td.slots.some(q => slotFree(s.td, q)) : false,
    tip = h.dead ? '' : picks > 0 ? `Čeka te izbor: pojačaj magiju ili junaka (T)` : h.gold >= 450 ? `Imaš ${Math.floor(h.gold)} zlata: ${slots ? 'podigni kulu (G) ili kupi opremu (E)' : 'kupi opremu (E)'}` : '';
  const done = (goal, target, prep = false) => ({ hold, tip: prep ? '' : tip, goal, target: target ?? steps.find(q => !q.done && q.target)?.target ?? null, steps, prep, left });

  if (hold && T.state !== 'camp') {
    const gates = T.posts ?? [],
      at = gates.findIndex(g => !g.dead),
      gate = gates[at],
      prep = T.state === 'hold' && T.act === 0 && T.stage === 0;
    if (prep) {
      // prva kula ide uz kapiju na koju neprijatelj prvo stize
      const D = s.td,
        free = (D?.slots ?? []).filter(q => slotFree(D, q)),
        slot = nearest(free.filter(q => q.gate === at), h) ?? nearest(free, h);
      if (D && slot) add('kula', D.towers.length > 0, 'Podigni kulu na svetlom krugu: G, izaberi kulu, pa klik na krug', 'Podigni kulu na svetlom krugu: čekić gore desno', { x: slot.x, z: slot.z, label: 'mesto za kulu' });
      if (h.tal) add('magija', !pick, 'Izaberi prvu magiju na svojoj kartici dole levo (T)', 'Izaberi prvu magiju: zvezda na tvojoj kartici');
      if (gate) add('kapija', dist(h, gate) < 9, 'Stani iza prve kapije', 'Stani iza prve kapije', { x: gate.x - Math.cos(gate.face) * 4, z: gate.z - Math.sin(gate.face) * 4, label: 'prva kapija' });
      return done('Odbrani zamak: ne daj neprijatelju do izvora', null, true);
    }
    if (boss) return done(`Pobedi bosa: ${boss.def.name}`, { x: boss.x, z: boss.z, label: 'bos' });
    // brani se kapija koju bas ruse, inace prva koja stoji
    const hit = gates.filter(g => !g.dead && s.t - (g.hurtT ?? -99) < 4).sort((a, b) => b.hurtT - a.hurtT)[0] ?? gate;
    if (hit) return done(`Čuvaj kapiju. ${REC[gates.indexOf(hit)] ?? ''} je na udaru`, { x: hit.x - Math.cos(hit.face) * 3, z: hit.z - Math.sin(hit.face) * 3, label: `${gates.indexOf(hit) + 1}. kapija` });
    return done('Sve kapije su pale: brani izvor!', T.core && { x: T.core.x, z: T.core.z, label: 'izvor' });
  }
  if (T.state === 'camp') {
    if (h.tal) add('magija', !pick, 'Izaberi prvu magiju na svojoj kartici dole levo (T)', 'Izaberi prvu magiju: zvezda na tvojoj kartici');
    add('oprema', h.inv?.some(Boolean) || Object.keys(h.books ?? {}).length > 0, 'Kupi opremu: priđi kućici i pritisni E', 'Kupi opremu: priđi kućici, pa dugme prodavnice gore', s.shops?.length ? { ...pos(nearest(s.shops, h)), label: 'prodavnica' } : null);
    return done(T.tries ? 'Skupi snagu: uskoro ponovo krećeš' : 'Spremi se za napad na zamak', null, true);
  }
  if (boss && (T.state === 'boss' || dist(boss, h) < 14)) return done(`Pobedi bosa: ${boss.def.name}`, { x: boss.x, z: boss.z, label: 'bos' });
  if (T.gate && !T.gate.dead) return done(`Sruši ${T.stage + 1}. kapiju: drži desni klik da udaraš`, { x: T.gate.x, z: T.gate.z, label: `${T.stage + 1}. kapija` });
  const foe = nearest((T.foes ?? []).filter(e => !e.dead), h);
  return done('Pobedi stražu da bi krenuo dalje', foe && { x: foe.x, z: foe.z, label: 'straža' });
}
const pos = q => ({ x: q.x, z: q.z });

const KEY = 'tv.vodic'; // '0' = tasteri su sakriveni (cilj i strelica ostaju)
export function createVodic({ root, onGo = () => {}, store = globalThis.localStorage }) {
  const goal = el('b', 'vd-goal'),
    tip = el('p', 'vd-tip'),
    steps = el('ol', 'vd-steps'),
    keys = el('p', 'vd-keys'),
    go = el('button', 'btn vd-go'),
    hide = el('button', 'x', '✕'),
    box = el('div', 'vodic panel-box', [el('div', 'vd-head', [goal, hide]), tip, steps, keys, go]);
  go.type = hide.type = 'button';
  hide.title = 'Sakrij uputstvo';
  const KEYS = [['WASD', 'kretanje'], ['desni klik', 'udaraj'], ['1 2 3 4', 'magije'], ['T', 'pojačaj'], ['G', 'kule'], ['E', 'prodavnica']];
  let full = true;
  try {
    full = store?.getItem(KEY) !== '0';
  } catch {
    // bez pamcenja: uputstvo se prikazuje
  }
  hide.addEventListener('click', e => {
    e.stopPropagation();
    full = false;
    try {
      store?.setItem(KEY, '0');
    } catch {
      // nije obavezno
    }
  });
  go.addEventListener('click', e => (e.stopPropagation(), go.blur(), onGo()));
  box.hidden = true;
  root.append(box);
  return {
    update(g) {
      setHidden(box, !g);
      if (!g) return;
      setText(goal, g.goal);
      setText(tip, g.tip);
      setHidden(tip, !g.tip);
      const show = g.prep && full,
        strat = document.body.classList.contains('strat'); // tamo desni klik vodi junaka
      setHidden(steps, !g.prep || !g.steps.length);
      setHidden(keys, !show);
      setHtml(keys, KEYS.filter(([k]) => g.hold || k !== 'G').map(([k, t]) => `<span><kbd>${k}</kbd> ${strat && k === 'desni klik' ? 'idi ili napadni' : t}</span>`).join(''));
      setHidden(hide, !show);
      const now = g.steps.find(q => !q.done);
      setHtml(steps, g.steps.map(q => `<li class="${q.done ? 'done' : ''}${q === now ? ' now' : ''}">${esc(q.text)}</li>`).join(''));
      setHidden(go, !g.prep);
      if (g.prep) setText(go, `Kreni odmah (Enter) · počinje za ${Math.ceil(g.left)} s`);
    },
  };
}

// Isto za telefon: jedan red bez tastera. U pripremi je to sledeci korak, inace cilj.
export function phoneGoal(g) {
  if (!g) return null;
  const next = g.prep && g.steps.find(q => !q.done);
  return next ? `${next.tel} (${Math.ceil(g.left)} s)` : g.goal.replace('drži desni klik', 'drži desni palac');
}
