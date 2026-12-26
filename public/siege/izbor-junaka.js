// Izbor junaka na racunaru: tri predloga za pocetak, ostali na jedan klik, opis izabranog i jedno veliko dugme.
// Sve ostalo (gledanje, telefoni, zvuk, jezik) stoji iza „Podesavanja". Telefon ima svoj ekran (phone/pick-screen.js).
import { el, esc, setHtml, setText, setHidden, setClass } from './ui-dom.js';
import { createPortraits } from '../phone/portrait.js';
import { HUD_ICONS } from '../phone/hud-icons.js';
import { glyphEl } from '../phone/icons.js';
import { abilityGlyph } from '../phone/ability-icons.js';
import { abilityIcon, heroStats } from './pick-view.js';
import { heroClass } from './ui-format.js';
import { tx } from './lang.js';

// predlog za pocetnika: zasto bas on
export const PREDLOG = { marko: 'Izdržljiv, najlakši za početak', perun: 'Gađa munjama izdaleka', vesna: 'Leči sebe i saborce' };
const MAX_MATES = 4;

export function createIzbor({ root, content, onPick, onStart, onMates, onMore }) {
  const fort = globalThis.__CFG?.fort,
    hold = globalThis.__CFG?.kind !== 'napad',
    heroes = content.heroes.filter(h => !h.draft),
    portraits = createPortraits(),
    faces = new Map();
  const title = el('h1', '', fort ? `${hold ? 'Odbrana' : 'Napad'}: ${fort.name}` : 'Izaberi junaka'),
    aim = el('p', 'ij-aim', hold ? 'Podigni kule, čuvaj kapije i ne daj neprijatelju do izvora.' : 'Sruši kapije redom i pobedi gospodara zamka.'),
    row = el('div', 'ij-row'),
    all = el('button', 'btn ij-all'),
    grid = el('div', 'ij-grid'),
    info = el('div', 'ij-info'),
    minus = el('button', 'btn', '−'),
    count = el('b'),
    plus = el('button', 'btn', '+'),
    mates = el('div', 'ij-mates', [el('span', '', 'Saborci (vodi ih računar)'), minus, count, plus]),
    crew = el('p', 'ij-crew'),
    more = el('button', 'btn', 'Podešavanja'),
    full = el('button', 'btn', 'Više o junaku'), // trake, magije, saborci i podesavanja
    start = el('button', 'ij-start', [el('b', '', 'Počni bitku'), el('kbd', '', 'Enter')]),
    box = el('section', 'izbor card', [title, aim, row, el('div', 'ij-more', [all, full]), grid, info, crew, el('div', 'ij-foot', [mates, more]), start]);
  for (const b of [all, full, minus, plus, more, start]) b.type = 'button';
  grid.hidden = true;
  root.append(box);

  function card(h, small) {
    const img = el('img'),
      b = el('button', small ? 'ij-mini' : 'ij-card', [img, el('b', '', h.name), small ? null : el('small', '', PREDLOG[h.id] ?? tx(`role.${h.role}`))]);
    b.type = 'button';
    b.dataset.hero = h.id;
    b.title = h.desc;
    img.alt = '';
    (faces.get(h.id) ?? faces.set(h.id, []).get(h.id)).push(img);
    b.addEventListener('click', () => (onPick(h.id), b.blur()));
    return b;
  }
  const first = heroes.filter(h => PREDLOG[h.id]);
  row.append(...first.map(h => card(h)));
  const extra = el('div', 'ij-extra'); // izabran junak van predloga dobija cetvrtu karticu
  row.append(extra);
  grid.append(...heroes.map(h => card(h, true)));
  const label = () => setText(all, grid.hidden ? `Svih ${heroes.length} junaka` : 'Samo predlozi');
  all.addEventListener('click', () => ((grid.hidden = !grid.hidden), setClass(box, 'all', !grid.hidden), label(), all.blur(), paintFaces()));
  full.addEventListener('click', () => (setText(full, box.classList.toggle('full') ? 'Manje' : 'Više o junaku'), full.blur()));
  minus.addEventListener('click', () => (onMates(-1), minus.blur()));
  plus.addEventListener('click', () => (onMates(1), plus.blur()));
  more.addEventListener('click', () => (onMore(), more.blur()));
  start.addEventListener('click', () => (start.blur(), onStart()));
  label();

  // portreti se crtaju jedan po jedan, prvo oni koji se vide
  const asked = new Set();
  function paintFaces() {
    for (const h of heroes) {
      if (asked.has(h.id) || (grid.hidden && !PREDLOG[h.id] && h.id !== mine)) continue;
      asked.add(h.id);
      portraits
        .get(h.model ?? h.id)
        .then(url => url && faces.get(h.id)?.forEach(i => (i.src = url)))
        .catch(() => asked.delete(h.id));
    }
  }
  let mine = null;
  return {
    el: box,
    // list = igraci u sobi, me = racunar kao igrac (ili undefined kad gleda), bots = koliko saboraca
    update(list, me, bots) {
      setHidden(box, !me);
      if (!me) return;
      if (mine !== me.hero) {
        mine = me.hero;
        const h = content.hero(mine),
          st = heroStats(h);
        if (PREDLOG[mine]) extra.replaceChildren();
        else {
          const c = card(h);
          extra.replaceChildren(c);
          asked.delete(mine);
        }
        const bar = (name, v, max) => `<span>${name}<i><u style="width:${Math.round(100 * Math.min(1, v / max))}%"></u></i></span>`;
        setHtml(
          info,
          `<div class="ij-who"><b>${esc(h.name)}</b><small>${esc(tx(`role.${h.role}`))}, ${heroClass(h) === 'melee' ? 'udara iz blizine' : 'gađa izdaleka'}</small></div>` +
            `<p>${esc(h.desc)}</p><div class="ij-bars">${bar('Život', st.hp, 900)}${bar('Snaga', st.dps, 45)}${bar('Domet', st.range, 8)}${bar('Brzina', st.speed, 7)}</div><ul></ul>`,
        );
        info.querySelector('ul').append(
          ...h.abilities.slice(0, 4).map((a, i) => {
            const k = abilityIcon(a),
              li = el('li', '', [glyphEl(abilityGlyph(k.icon, k.el), 22), el('span', '', a.name), el('kbd', '', String(i + 1))]);
            li.title = a.desc;
            return li;
          }),
        );
        paintFaces();
      }
      for (const b of box.querySelectorAll('[data-hero]')) setClass(b, 'on', b.dataset.hero === mine);
      setText(count, bots);
      minus.disabled = bots <= 0;
      plus.disabled = bots >= MAX_MATES;
      const rest = list.filter(p => p !== me && !p.bot);
      setHidden(crew, !rest.length);
      setText(crew, `Sa tobom igraju: ${rest.map(p => `${p.name || content.hero(p.hero)?.name}${p.ready ? '' : ' (bira)'}`).join(', ')}`);
    },
    stop: () => portraits.dispose?.(),
    icons: HUD_ICONS,
  };
}
export { MAX_MATES };
