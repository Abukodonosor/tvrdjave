// Sve sto igrac trenutno moze da izabere, na jednom mestu: zelja bunara, poboljsanje na nivou, prva magija i talenti.
// CISTO. Racunar (siege/pick-panel.js) i telefon (phone/picks.js) crtaju isti spisak u malom panelu sa strane. Panel
// otvara samo igrac: ponude cekaju, a igra ide dalje.
//   v: { tree, tal: { p, got, can, need, first, left }, choice: { level, options }, vote: { opts, left, mine } }
//   -> { count, left, groups: [{ id, n?, rows: [{ key, name, desc, state, tag, msg }] }] }
// msg = poruka domacinu kad se red uzme (null = jos ne moze); left = sekunde do isteka najkrace ponude, ili null.
import { branches, firstPicks } from './talents.js';

const same = (rows, id, x = {}) => (rows.length ? [{ id, rows, ...x }] : []);

export function picksOf({ tree = null, tal = null, choice = null, vote = null } = {}, { all = false, slot = -1 } = {}) {
  const groups = [],
    open = vote && (vote.mine === null || vote.mine === undefined);
  if (open)
    groups.push(
      ...same(
        vote.opts.map((o, i) => ({ key: `v${i}`, name: o.name, desc: o.desc, state: 'can', tag: '', msg: { k: 'vote', option: i } })),
        'vote',
      ),
    );
  if (choice)
    groups.push(
      ...same(
        choice.options.map(o => ({ key: `c${choice.level}:${o.id}`, name: o.name, desc: o.desc, state: 'can', tag: '', msg: { k: 'choose', option: o.id } })),
        'choice',
        { n: choice.level },
      ),
    );
  let points = 0,
    mine = null; // samo jedna magija: prvo sto moze odmah, pa ostale stepenice
  if (tree && tal) {
    const row = ({ i, n, got = 0, need = 1, state = 'can' }) => ({
      key: `t${n.id}`,
      name: n.name,
      desc: n.desc,
      state,
      node: n,
      tag: n.max > 1 ? `${got}/${n.max}` : '',
      need: state === 'locked' && need > 1 ? need : 0,
      msg: tal.can.includes(i) ? { k: 'talent', node: n.id } : null,
    });
    const nodes = branches(tree, tal).flat();
    if (tal.can.length) points = tal.p;
    if (slot >= 0) mine = same(nodes.filter(x => x.n.slot === slot).map(row).sort((a, b) => !a.msg - !b.msg), 'slot', { n: tree.find(n => n.slot === slot && n.type === 'unlock')?.name ?? '' });
    if (tal.first) groups.push(...same(firstPicks(tree, tal).map(row), 'first'));
    else groups.push(...same(nodes.filter(x => x.state === 'can').map(row), 'tal', { n: tal.p }));
    if (all) groups.push(...same(nodes.filter(x => x.state !== 'can').map(row), 'rest'));
  }
  const times = [open ? vote.left : null, tal?.first && tal.can.length ? tal.left : null].filter(t => t > 0);
  return { count: points + (choice ? 1 : 0) + (open ? 1 : 0), left: times.length ? Math.ceil(Math.min(...times)) : null, groups: mine ?? groups };
}

// Magije (0-3) koje sada mogu da se otkljucaju ili pojacaju: znak + na njima
export const slotsOf = ({ tree, tal } = {}) => new Set(tree && tal ? tal.can.map(i => tree[i]?.slot).filter(k => k >= 0) : []);

// Ista kontrola za oba ekrana: prvi dodir reda pokaze ceo opis i dugme, dugme (ili dupli dodir) uzima. Posle
// poslednjeg izbora panel se sam zatvori, ali se nikad sam ne otvori.
export function createPicks({ send = () => {}, now = () => performance.now() } = {}) {
  let v = {},
    open = false,
    all = false,
    slot = -1, // -1 = svi izbori, inace samo ta magija
    sel = null,
    had = 0,
    sentKey = null,
    sentAt = -1e9;
  const list = () => picksOf(v, { all, slot });
  const find = key => list().groups.flatMap(g => g.rows).find(r => r.key === key);
  const api = {
    set(next) {
      v = next ?? {};
      const n = list().count;
      if (had > 0 && n === 0 && !all) api.toggle(false);
      had = n;
      if (sel && !find(sel)) sel = null;
    },
    toggle(x = !open) {
      open = x;
      if (!open) ((sel = null), (all = false), (slot = -1));
    },
    // dugme na dnu: iz jedne magije nazad na sve izbore, inace dostupno / svi talenti
    toggleAll() {
      if (slot >= 0) slot = -1;
      else all = !all;
    },
    // dodir na magiju uz karticu: otvori bas nju i oznaci sta moze da se uzme; drugi dodir zatvara
    focus(k) {
      if (open && slot === k) return api.toggle(false);
      open = true;
      slot = k;
      sel = list().groups[0]?.rows.find(r => r.msg)?.key ?? null;
    },
    select(key) {
      sel = sel === key ? null : key;
    },
    take(key = sel) {
      const r = key && find(key);
      if (!r?.msg || (sentKey === key && now() - sentAt < 500)) return false; // odgovor domacina jos nije stigao
      sentKey = key;
      sentAt = now();
      send(r.msg);
      return true;
    },
    // tastatura (samo kad je panel otvoren): i-ti red prve ponude
    mark(i) {
      const r = list().groups[0]?.rows[i];
      if (r) sel = r.key;
      return !!r;
    },
    list,
    get open() {
      return open;
    },
    get slot() {
      return slot;
    },
    get slots() {
      return slotsOf(v);
    },
    get all() {
      return all;
    },
    get sel() {
      return sel;
    },
    get count() {
      return list().count;
    },
  };
  return api;
}
