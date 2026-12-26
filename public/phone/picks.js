// Panel izbora na telefonu: mali spisak gore desno (preko torbe), palice i magije ostaju slobodne. Otvara ga samo dugme
// sa zvezdom. Sta se bira i kako odlucuje engine/ui/izbori.js (isto kao na racunaru).
import { h } from './dom.js';
import { tr } from './i18n.js';
import { glyphEl } from './icons.js';
import { abilityGlyph } from './ability-icons.js';
import { createDouble } from '../engine/ui/double.js';
import { createPicks } from '../engine/ui/izbori.js';

export function createPickList({ send, buzz, close }) {
  let tree = null,
    drawn = '';
  const taps = createDouble(),
    P = createPicks({ send: m => (send(m), buzz([15, 20, 15])) });
  const left = h('span', { class: 'pk-left' }),
    list = h('div', { class: 'pk-list' }),
    panel = h('div', { class: 'picks', hidden: '' }, h('div', { class: 'ph' }, h('h2', { 'data-t': 'tal.title' }), left, close), list);
  // obican klik, ne pritisak: spisak se skroluje prstom, a skrol ne sme nista da izabere
  const btn = (cls, attrs, f, ...kids) => {
    const b = h('button', { class: cls, ...attrs }, ...kids);
    b.addEventListener('click', () => (f(), render()));
    return b;
  };

  function row(r) {
    const on = P.sel === r.key,
      n = r.node,
      icon = n?.type === 'unlock' && n.icon ? glyphEl(abilityGlyph(n.icon, n.el), 20) : null;
    return h(
      'div',
      { class: `pk-row ${r.state}${on ? ' on' : ''}` },
      btn(
        'pk-btn',
        { 'aria-expanded': String(on) },
        () => {
          const twice = taps.tap(r.key);
          if (!twice || !P.take(r.key)) P.select(r.key);
        },
        icon,
        h('b', { text: r.name }),
        h('i', { text: r.need ? tr('tal.lvl', { n: r.need }) : r.tag }),
        h('small', { text: r.desc }),
      ),
      on && r.msg ? btn('pk-take', { text: tr('tal.take') }, () => P.take()) : null,
    );
  }
  function render() {
    panel.hidden = !P.open;
    if (!P.open) return;
    const m = P.list();
    left.textContent = m.left === null ? '' : tr('pick.left', { s: m.left });
    // pogled stize 10x/s: redovi se prave ponovo samo kad se nesto promeni (prst je mozda bas na njima)
    const key = JSON.stringify([m.groups, P.sel, P.all, tr('tal.title')]);
    if (key === drawn) return;
    drawn = key;
    list.replaceChildren(
      ...(m.count ? [] : [h('p', { class: 'pk-none', text: tr('pick.none') })]),
      ...m.groups.flatMap(g => [h('h4', { text: tr(`pick.${g.id}`, { n: g.n ?? '' }) }), ...g.rows.map(row)]),
      btn('pk-all', { text: tr(P.all ? 'pick.less' : 'pick.all') }, () => P.toggleAll()),
    );
  }
  return {
    panel,
    // tree stize jednom po partiji, ostalo u svakom pogledu
    setView(view, choice) {
      if (view.tree) ((tree = view.tree), (drawn = ''));
      P.set({ tree, tal: view.tal, choice, vote: view.vote });
    },
    toggle(v) {
      P.toggle(v);
      render();
    },
    render,
    key(code) {
      if (!P.open) return false;
      const k = ['Digit7', 'Digit8', 'Digit9'].indexOf(code),
        used = k >= 0 ? P.mark(k) : (code === 'Enter' || code === 'NumpadEnter') && P.take();
      if (used) render();
      return used;
    },
    get open() {
      return P.open;
    },
    get count() {
      return P.count;
    },
  };
}
