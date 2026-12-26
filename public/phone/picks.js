// Panel izbora na telefonu: mali spisak tik ispod moje kartice (gore levo), palice i magije ostaju slobodne. Otvara ga samo
// zvezda na kartici; cetiri magije u zaglavlju vode pravo na svoje pojacanje. Sta se bira i kako odlucuje engine/ui/izbori.js (isto kao na racunaru).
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
  const slots = h('div', { class: 'pk-slots' }),
    left = h('span', { class: 'pk-left' }),
    list = h('div', { class: 'pk-list' }),
    panel = h('div', { class: 'picks', hidden: '' }, h('div', { class: 'ph' }, slots, left, close), list);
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
  let stat = [],
    showStat = false;
  // magije junaka u zaglavlju: + = moze da se otkljuca ili pojaca
  function chips() {
    const up = P.slots;
    const st = h('button', { class: `pk-slot-b pk-stat${showStat ? ' on' : ''}`, 'aria-label': 'Statistika', text: '≡' });
    st.addEventListener('click', () => ((showStat = !showStat), render()));
    return [...(tree ?? [])
      .filter(n => n.type === 'unlock' && n.slot >= 0)
      .sort((a, b) => a.slot - b.slot)
      .map(n =>
        btn(
          `pk-slot-b${P.slot === n.slot ? ' on' : ''}${up.has(n.slot) ? ' up' : ''}`,
          { 'aria-label': n.name },
          () => ((showStat = false), P.focus(P.slot === n.slot ? -1 : n.slot)),
          n.icon ? glyphEl(abilityGlyph(n.icon, n.el), 22) : h('b', { text: String(n.slot + 1) }),
        ),
      ), st];
  }
  function render() {
    panel.hidden = !P.open;
    if (!P.open) return;
    const m = P.list();
    left.textContent = m.left === null ? '' : tr('pick.left', { s: m.left });
    // pogled stize 10x/s: redovi se prave ponovo samo kad se nesto promeni (prst je mozda bas na njima)
    const key = JSON.stringify([showStat && stat, m.groups, P.sel, P.all, P.slot, [...P.slots], tr('tal.title')]);
    if (key === drawn) return;
    drawn = key;
    slots.replaceChildren(...chips());
    if (showStat) return void list.replaceChildren(h('div', { class: 'pk-table' }, ...stat.flatMap(([k, v]) => [h('span', { text: k }), h('b', { text: v })])));
    list.replaceChildren(
      ...(m.count || P.slot >= 0 ? [] : [h('p', { class: 'pk-none', text: tr('tal.none') })]),
      ...m.groups.flatMap(g => [h('h4', { text: tr(`pick.${g.id}`, { n: g.n ?? '' }) }), ...g.rows.map(row)]),
      btn('pk-all', { text: tr(P.slot >= 0 ? 'pick.back' : P.all ? 'pick.less' : 'pick.all') }, () => P.toggleAll()),
    );
  }
  return {
    panel,
    // tree stize jednom po partiji, ostalo u svakom pogledu
    setView(view, choice, st = []) {
      stat = st;
      if (view.tree) ((tree = view.tree), (drawn = ''));
      P.set({ tree, tal: view.tal, choice, vote: view.vote });
    },
    // dodir na traku zivota: panel odmah na statistici
    stats() {
      showStat = true;
    },
    toggle(v) {
      if (!v) showStat = false;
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
