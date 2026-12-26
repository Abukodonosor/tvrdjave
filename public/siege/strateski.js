// Strateski pogled (prototip): kosi pogled odozgo sa stalnim uglom i visinom, dnevno svetlo i donja komandna traka sa
// malom mapom, izabranom jedinicom i mrezom komandi. Pravila i komande su iste kao u obicnom prikazu; menja se samo
// slika i raspored. Zaseban paket: ucitava se samo kad ga igrac izabere pred bitku.
import { el, esc, setHtml, setText, setStyle, setHidden } from './ui-dom.js';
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
  { id: 'talents', key: 'T', icon: 'star', name: 'Talenti' },
  { id: 'recall', key: 'R', icon: 'home', name: 'Povratak' },
];

export function createStrateski({ r, content, hostId, send, onPanel }) {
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
    grid = el('div', 'st-grid');
  face.alt = '';
  const info = el('div', 'st-info', [el('div', 'st-portrait', [face]), el('div', 'st-unit', [name, sub, hp, xp, stats]), team]),
    bar = el('div', 'st-bar', [mini, info, grid]);
  document.getElementById('hud').append(bar);
  const portraits = createPortraits();
  let shown = null;
  async function portrait(model) {
    if (model === shown) return;
    shown = model;
    const url = await portraits.get(model).catch(() => null);
    if (shown === model) ((face.src = url ?? ''), setHidden(face, !url));
  }

  const btn = (key, title, inner = '') => {
    const b = el('button', 'st-cmd');
    b.type = 'button';
    b.title = title;
    b.innerHTML = `<span class="ic">${inner}</span><kbd>${key}</kbd><em></em><i class="sweep"></i>`;
    grid.append(b);
    return { b, ic: b.firstChild, n: b.querySelector('em'), sweep: b.querySelector('.sweep') };
  };
  const cast = [0, 1, 2, 3].map(i => btn(i + 1, '')),
    cmds = CMDS.map(c => {
      const x = btn(c.key, `${c.name} (${c.key})`);
      x.ic.append(glyphEl(HUD_ICONS[c.icon], 26));
      return { ...c, ...x };
    }),
    items = ITEM_KEYS.map(k => btn(k, ''));
  cast.forEach((x, i) => x.b.addEventListener('click', () => send({ k: 'cast', slot: i })));
  items.forEach((x, i) => x.b.addEventListener('click', () => send({ k: 'item', slot: i, act: 'use' })));
  for (const c of cmds) c.b.addEventListener('click', () => (c.id === 'recall' ? send({ k: 'recall' }) : onPanel(c.id)));
  let heroFor = null;

  // sta je izabrano: zakljucana meta, kliknuta kula, inace svoj junak
  function selected(s, h) {
    const e = h.target && s.byId.get(h.target);
    if (e && !e.dead) {
      const d = content.unit(e.kind);
      return { model: e.model, name: d?.name ?? e.kind, sub: d?.title || d?.desc || '', hp: e.hp, maxHp: e.maxHp, foe: true, stats: [['Šteta', Math.round(e.dmg)], ['Oklop', Math.round(e.armor)]] };
    }
    const t = h.tdSel && s.td?.byId.get(h.tdSel);
    if (t) return { model: t.model, name: t.def.name, sub: `Kula, nivo ${t.level}`, hp: t.hp, maxHp: t.maxHp, stats: [['Šteta', Math.round(t.dmg)], ['Domet', t.range]] };
    return { model: h.model, name: h.name, sub: `Nivo ${h.level}`, hp: h.dead ? 0 : h.hp, maxHp: h.maxHp, hero: true, stats: [['Šteta', Math.round(h.dmg)], ['Oklop', Math.round(h.armor)], ['Zlato', Math.floor(h.gold)]] };
  }

  return {
    mini,
    // v = viewFor racunara, picks = koliko izbora ceka
    update(s, v, { picks = 0, xpNeed = 0 } = {}) {
      const h = s.players[hostId];
      setHidden(bar, !h || !v);
      if (!h || !v) return;
      const u = selected(s, h);
      portrait(u.model);
      setText(name, u.name);
      setText(sub, u.sub);
      bar.classList.toggle('foe', !!u.foe);
      setStyle(hpI, 'width', `${Math.max(0, Math.min(100, (100 * u.hp) / u.maxHp))}%`);
      setText(hpT, `${Math.ceil(Math.max(0, u.hp))} / ${Math.ceil(u.maxHp)}`);
      setHidden(xp, !u.hero);
      setStyle(xpI, 'width', `${xpNeed > 0 ? Math.min(100, (100 * h.xp) / xpNeed) : 100}%`);
      setHtml(stats, u.stats.map(([k, x]) => `<span>${esc(k)} <b>${esc(x)}</b></span>`).join(''));
      setHtml(
        team,
        s.heroes.length > 1
          ? s.heroes.filter(q => q !== h).map(q => `<div class="${q.dead ? 'down' : ''}" style="--pc:${esc(q.color)}"><b>${q.level}</b><span>${esc(q.name)}</span><i><u style="width:${q.dead ? 0 : Math.round((100 * q.hp) / q.maxHp)}%"></u></i></div>`).join('')
          : '',
      );
      if (heroFor !== h.heroId) {
        heroFor = h.heroId;
        cast.forEach((x, i) => {
          const a = h.def.abilities[i],
            k = abilityIcon(a);
          x.ic.replaceChildren(glyphEl(abilityGlyph(k.icon, k.el), 30));
          x.b.title = `${a.name}: ${a.desc}`;
        });
      }
      v.hero.abilities.slice(0, 4).forEach((a, i) => {
        const x = cast[i];
        x.b.classList.toggle('locked', a.locked);
        x.b.classList.toggle('ready', a.ready);
        setText(x.n, a.cd > 0 ? Math.ceil(a.cd) : '');
        setStyle(x.sweep, '--cd', a.cd > 0 && a.cdMax > 0 ? Math.min(1, a.cd / a.cdMax).toFixed(3) : '0');
      });
      items.forEach((x, i) => {
        const it = v.inventory[i],
          d = it && content.item(it.id);
        setHtml(x.ic, d ? iconHtml(content.icon(d.icon ?? it.id) ?? content.icon(it.id), 28) : '');
        x.b.title = d ? `${d.name}: ${d.desc ?? ''}` : 'Prazno mesto u torbi';
        x.b.classList.toggle('empty', !it);
        x.b.disabled = !it?.usable;
        setText(x.n, it?.cd > 0 ? Math.ceil(it.cd) : it?.n > 1 ? it.n : '');
      });
      for (const c of cmds) {
        if (c.id === 'talents') setText(c.n, picks || '');
        if (c.id === 'build') ((c.b.disabled = !v.td), setText(c.n, v.td ? `${v.td.towers}/${v.td.cap}` : ''));
        if (c.id === 'recall') c.b.disabled = !v.recall?.can;
      }
    },
  };
}
