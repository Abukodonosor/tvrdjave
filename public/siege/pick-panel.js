// Panel izbora na racunaru (taster T, zvezda ili magija na mojoj kartici): uzak, tik uz karticu dole levo, nikad sam od sebe.
// Dok je otvoren: 7 8 9 oznace red, Enter uzima. Sta se bira i kako odlucuje engine/ui/izbori.js.
import { tx } from './lang.js';
import { el, esc, setHtml, setHidden, setText } from './ui-dom.js';
import { createDouble } from '../engine/ui/double.js';
import { createPicks } from '../engine/ui/izbori.js';

const KEYS = ['Digit7', 'Digit8', 'Digit9'];

export function createPickPanel({ root, send = () => {} }) {
  const title = el('b'),
    left = el('span', 'pk-left'),
    list = el('div', 'pk-list'),
    close = el('button', 'x', '✕'),
    box = el('div', 'hp-pick panel-box', [el('div', 'ph', [title, left, close]), list]);
  close.type = 'button';
  box.hidden = true;
  root.append(box);
  const P = createPicks({ send }),
    dbl = createDouble();

  box.addEventListener('click', e => {
    e.stopPropagation();
    const b = e.target.closest('button');
    if (!b) return;
    if (b === close) P.toggle(false);
    else if (b.dataset.pk === 'take') P.take();
    else if (b.dataset.pk === 'all') P.toggleAll();
    else if (b.dataset.key) {
      const twice = dbl.tap(b.dataset.key);
      if (!twice || !P.take(b.dataset.key)) P.select(b.dataset.key);
    }
    draw();
  });

  function draw() {
    setHidden(box, !P.open);
    if (!P.open) return;
    const m = P.list();
    setText(title, tx('tal.title'));
    setText(left, m.left === null ? '' : tx('pick.left', { s: m.left }));
    let k = 0;
    setHtml(
      list,
      ((m.groups.length && m.count) || P.slot >= 0 ? '' : `<p class="pk-none">${esc(tx('pick.none'))}</p>`) +
        m.groups
          .map((g, gi) => {
            const rows = g.rows
              .map(r => {
                const on = P.sel === r.key,
                  key = gi === 0 && r.msg && k < KEYS.length ? `<kbd>${7 + k++}</kbd>` : '';
                return (
                  `<div class="pk-row ${r.state}${on ? ' on' : ''}"><button type="button" data-key="${esc(r.key)}" aria-expanded="${on}">${key}<b>${esc(r.name)}</b>` +
                  `<i>${esc(r.need ? tx('tal.lvl', { n: r.need }) : r.tag)}</i><small>${esc(r.desc)}</small></button>` +
                  `${on && r.msg ? `<button type="button" class="pk-take" data-pk="take">${esc(tx('tal.take'))}</button>` : ''}</div>`
                );
              })
              .join('');
            return `<h4>${esc(tx(`pick.${g.id}`, { n: g.n ?? '' }))}</h4>${rows}`;
          })
          .join('') +
        `<button type="button" class="pk-all" data-pk="all">${esc(tx(P.slot >= 0 ? 'pick.back' : P.all ? 'pick.less' : 'pick.all'))}</button>`,
    );
  }

  return {
    // t = treeView(h), h = viewFor(...) racunara ili null, vote = voteView(...) ili null
    update(t, h, vote) {
      const T = h?.talents;
      P.set(
        h && {
          tree: t,
          tal: T ? { ...T, p: T.points } : null,
          choice: h.choice,
          vote: vote && { opts: vote.options, left: vote.t, mine: vote.mine },
        },
      );
      draw();
    },
    toggle(v) {
      P.toggle(v);
      draw();
    },
    focus(slot) {
      P.focus(slot);
      draw();
    },
    get slots() {
      return P.slots;
    },
    get slot() {
      return P.open ? P.slot : -1;
    },
    get open() {
      return P.open;
    },
    get count() {
      return P.count;
    },
    key(code) {
      if (!P.open) return false;
      const k = KEYS.indexOf(code),
        enter = code === 'Enter' || code === 'NumpadEnter',
        used = k >= 0 ? P.mark(k) : enter && P.take();
      if (used) draw();
      return used;
    },
  };
}
