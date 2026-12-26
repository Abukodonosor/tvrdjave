// Strateski pogled (prototip): kosi pogled odozgo sa stalnim uglom, dnevno svetlo i donja komandna traka. Raspored je
// klasican za strategije: mala mapa | izabrana jedinica i njena statistika | magije i talenti | komande i torba u mrezi
// 3 x 3, saborci i resursi su jezicci iznad levog i desnog kraja trake. Pravila i komande su iste kao u obicnom prikazu.
import { el, esc, setHtml, setText, setStyle, setHidden, setClass } from './ui-dom.js';
import { statsOf, compact } from './ui-format.js';
import { HUD_ICONS } from '../phone/hud-icons.js';
import { glyphEl } from '../phone/icons.js';
import { abilityGlyph } from '../phone/ability-icons.js';
import { iconHtml } from '../engine/ui/icons.js';
import { createPortraits } from '../phone/portrait.js';
import { abilityIcon } from './pick-view.js';
import { MOODS } from '../render/common.js';

// dan bez izmaglice (kamera je daleko), malo zasiceniji da se jedinice odvoje od tla
const MOOD = { ...MOODS.day, clear: true, sun: [1.45, 1.36, 1.18], amb: [1.35, 1.38, 1.42], grade: { ...MOODS.day.grade, sat: 1.14, con: 0.08, expo: 1.25 } };
// mali vidni ugao = skoro paralelna projekcija; sirina kadra je stalna
export const KAMERA = { pitch: 0.94, fovy: 0.16, view: [36, 20] };

const ITEM_KEYS = ['Z', 'X', 'C', 'V', 'B', 'N'];
const CMDS = [
  { id: 'build', key: 'G', icon: 'tools', name: 'Gradnja' },
  { id: 'shop', key: 'E', icon: 'shop', name: 'Prodavnica' },
  { id: 'recall', key: 'R', icon: 'home', name: 'Povratak' },
];

// pick = tabla izbora (pick-panel.js): focus(i), toggle(), slots, slot, open, count
export function createStrateski({ r, content, hostId, send, onPanel, pick }) {
  document.body.classList.add('strat');
  r.setMood(MOOD);
  const mini = el('div', 'st-mini'),
    face = el('img', 'st-face'),
    name = el('b', 'st-name'),
    sub = el('small', 'st-sub'),
    hpI = el('i'),
    hpT = el('span'),
    hp = el('div', 'st-hp', [hpI, hpT]),
    xpI = el('i'),
    xp = el('div', 'st-xp', [xpI]),
    stats = el('div', 'st-stats'),
    team = el('div', 'st-team'),
    magic = el('div', 'st-magic'),
    grid = el('div', 'st-grid'),
    res = el('div', 'st-res');
  face.alt = '';
  const unit = el('div', 'st-unit', [name, sub, hp, xp]),
    info = el('div', 'st-info', [el('div', 'st-portrait', [face]), unit, stats]),
    bar = el('div', 'st-bar', [team, res, mini, info, magic, grid]);
  document.getElementById('hud').append(bar);
  const portraits = createPortraits();
  let shown = null;
  async function portrait(model) {
    if (model === shown) return;
    shown = model;
    const url = await portraits.get(model).catch(() => null);
    if (shown === model) ((face.src = url ?? ''), setHidden(face, !url));
  }

  // dugme ne zadrzava tastaturu, inace bi ga razmak i Enter ponovo pritiskali
  const btn = (box, key, title, act, cls = '') => {
    const b = el('button', `st-cmd ${cls}`);
    b.type = 'button';
    b.title = title;
    b.innerHTML = `<span class="ic"></span><kbd>${key}</kbd><em></em><i class="sweep"></i>`;
    b.addEventListener('click', () => (b.blur(), act()));
    box.append(b);
    return { b, ic: b.firstChild, n: b.querySelector('em'), sweep: b.querySelector('.sweep') };
  };
  // magije: levi klik baca, a zeleni + u uglu otvara njeno pojacanje; zvezda = svi talenti
  const cast = [0, 1, 2, 3].map(i => {
    const x = btn(magic, i + 1, '', () => send({ k: 'cast', slot: i }), 'big'),
      up = el('button', 'st-up', '+'),
      label = el('small', 'st-label');
    up.type = 'button';
    up.title = 'Pojačaj ovu magiju';
    up.addEventListener('click', e => (e.stopPropagation(), up.blur(), pick.focus(i)));
    const cell = el('div', 'st-abil');
    x.b.replaceWith(cell);
    cell.append(x.b, up, label);
    return { ...x, up, label };
  });
  const star = (() => {
      const x = btn(magic, 'T', 'Talenti i poboljšanja (T)', () => pick.toggle(), 'big star'),
        cell = el('div', 'st-abil');
      x.b.replaceWith(cell);
      cell.append(x.b, el('small', 'st-label', 'Talenti'));
      x.ic.append(glyphEl(HUD_ICONS.star, 34));
      return x;
    })(),
    cmds = CMDS.map(c => {
      const x = btn(grid, c.key, `${c.name} (${c.key})`, () => (c.id === 'recall' ? send({ k: 'recall' }) : onPanel(c.id)));
      x.ic.append(glyphEl(HUD_ICONS[c.icon], 26));
      return { ...c, ...x };
    }),
    items = ITEM_KEYS.map((k, i) => btn(grid, k, '', () => send({ k: 'item', slot: i, act: 'use' })));
  let heroFor = null;

  // sta je izabrano: zakljucana meta, kliknuta kula, inace svoj junak
  function selected(s, h) {
    const e = h.target && s.byId.get(h.target);
    if (e && !e.dead) {
      const d = content.unit(e.kind);
      return { model: e.model, name: d?.name ?? e.kind, sub: d?.title || d?.desc || '', hp: e.hp, maxHp: e.maxHp, foe: true, stats: [['Napad', Math.round(e.dmg)], ['Oklop', Math.round(e.armor)], ['Brzina', Math.round(e.speed * 10) / 10], ['Domet', e.range]] };
    }
    const t = h.tdSel && s.td?.byId.get(h.tdSel);
    if (t) return { model: t.model, name: t.def.name, sub: `Kula, nivo ${t.level}`, hp: t.hp, maxHp: t.maxHp, stats: [['Napad', Math.round(t.dmg)], ['Domet', t.range], ['Nivo', t.level]] };
    const f = Object.fromEntries(statsOf(h).full);
    return {
      model: h.model,
      name: h.name,
      sub: `Nivo ${h.level}`,
      hp: h.dead ? 0 : h.hp,
      maxHp: h.maxHp,
      hero: true,
      stats: [['Napad', f.Napad], ['Udaraca/s', f['Udaraca u sekundi']], ['Domet', f.Domet], ['Magija', f['Snaga magija']], ['Oklop', statsOf(h).short[1][1]], ['Obnova', f['Obnova života']], ['Brzina', f['Brzina kretanja']], ['Ubistva', f.Ubistva]],
    };
  }

  return {
    mini,
    // v = viewFor racunara, xpNeed = iskustvo do sledeceg nivoa
    update(s, v, { xpNeed = 0 } = {}) {
      const h = s.players[hostId];
      setHidden(bar, !h || !v);
      if (!h || !v) return;
      // panel izbora izlazi tacno iznad magija, na svakoj sirini ekrana
      setStyle(document.body, '--pick-x', `${magic.offsetLeft}px`);
      const u = selected(s, h);
      portrait(u.model);
      setText(name, u.name);
      setText(sub, h.dead && u.hero ? `Ustaje za ${Math.ceil(v.hero.respawn)} s` : u.sub);
      setClass(bar, 'foe', !!u.foe);
      setStyle(hpI, 'width', `${Math.max(0, Math.min(100, (100 * u.hp) / u.maxHp))}%`);
      setText(hpT, `${Math.ceil(Math.max(0, u.hp))} / ${Math.ceil(u.maxHp)}`);
      setHidden(xp, !u.hero);
      setStyle(xpI, 'width', `${xpNeed > 0 ? Math.min(100, (100 * h.xp) / xpNeed) : 100}%`);
      setHtml(stats, u.stats.map(([k, x]) => `<span>${esc(k)}</span><b>${esc(x)}</b>`).join(''));
      setHtml(
        res,
        [
          ['zlato', 'Zlato', compact(h.gold)],
          ...(v.td ? [['kule', 'Kule', `${v.td.towers}/${v.td.cap}`]] : []),
          ['poeni', 'Izbori', pick.count],
          ['ubistva', 'Ubistva', compact(h.kills)],
        ]
          .map(([k, t, x]) => `<span class="${k}">${t} <b>${esc(x)}</b></span>`)
          .join(''),
      );
      const mates = s.heroes.filter(q => q !== h);
      setHidden(team, !mates.length);
      setHtml(team, mates.slice(0, 7).map(q => `<div class="${q.dead ? 'down' : ''}" style="--pc:${esc(q.color)}"><b>${q.level}</b><span>${esc(q.name)}</span><i><u style="width:${q.dead ? 0 : Math.round((100 * q.hp) / q.maxHp)}%"></u></i></div>`).join(''));
      if (heroFor !== h.heroId) {
        heroFor = h.heroId;
        cast.forEach((x, i) => {
          const a = h.def.abilities[i],
            k = abilityIcon(a);
          x.ic.replaceChildren(glyphEl(abilityGlyph(k.icon, k.el), 38));
          x.b.title = `${a.name}: ${a.desc}`;
          setText(x.label, a.name);
        });
      }
      const ups = pick.slots;
      v.hero.abilities.slice(0, 4).forEach((a, i) => {
        const x = cast[i];
        setClass(x.b, 'locked', a.locked);
        setClass(x.b, 'ready', a.ready);
        setClass(x.b, 'sel', pick.slot === i);
        setHidden(x.up, !ups.has(i));
        setText(x.n, a.cd > 0 ? Math.ceil(a.cd) : '');
        setStyle(x.sweep, '--cd', a.cd > 0 && a.cdMax > 0 ? Math.min(1, a.cd / a.cdMax).toFixed(3) : '0');
      });
      setText(star.n, pick.count || '');
      setClass(star.b, 'ready', pick.count > 0);
      setClass(star.b, 'sel', pick.open && pick.slot < 0);
      items.forEach((x, i) => {
        const it = v.inventory[i],
          d = it && content.item(it.id);
        setHtml(x.ic, d ? iconHtml(content.icon(d.icon ?? it.id) ?? content.icon(it.id), 28) : '');
        x.b.title = d ? `${d.name}: ${d.desc ?? ''}` : 'Prazno mesto u torbi';
        setClass(x.b, 'empty', !it);
        x.b.disabled = !it?.usable;
        setText(x.n, it?.cd > 0 ? Math.ceil(it.cd) : it?.n > 1 ? it.n : '');
      });
      for (const c of cmds) {
        if (c.id === 'build') c.b.disabled = !v.td;
        if (c.id === 'recall') c.b.disabled = !v.recall?.can;
      }
    },
  };
}
