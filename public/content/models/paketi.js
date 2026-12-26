// Modeli u paketima: svaki import() je zaseban fajl u dist/, pa bitka ucita samo protivnike koje tvrdjava ima.
// Nov model bosa ili cudovista dobija red ovde (test/paketi.test.js pada ako ga nema).
const list = m => Object.values(m).flat().filter(x => x?.parts);
const man = id => () => import('./bosses/tvrdjave.js').then(m => [m.LJUDI[id]()]);
const stari = id => () => import('./bosses/istorija.js').then(m => [m.LJUDI[id]()]);
const boss = f => () => f().then(list);
const vojnici = () => import('./monsters/vojnici.js').then(list),
  opsada = () => import('./monsters/opsada.js').then(list);

export const PROTIVNICI = {
  atila: stari('atila'),
  'car-dukljan': stari('car-dukljan'),
  'crni-arapin': stari('crni-arapin'),
  'djerzelez-alija': stari('djerzelez-alija'),
  'mehmed-osvajac': stari('mehmed-osvajac'),
  'kulin-kapetan': stari('kulin-kapetan'),
  'ljutica-bogdan': stari('ljutica-bogdan'),
  'evgenije-savojski': stari('evgenije-savojski'),
  bukavac: stari('bukavac'),
  balacko: man('balacko'),
  vidosava: man('vidosava'),
  brodarica: man('brodarica'),
  cuma: man('cuma'),
  'veliki-todor': man('veliki-todor'),
  'janjicarski-aga': man('janjicarski-aga'),
  'sava-savanovic': man('sava-savanovic'),
  vestica: man('vestica'),
  protomajstor: man('protomajstor'),
  'carski-vojskovodja': man('carski-vojskovodja'),
  'golubacki-pasa': man('golubacki-pasa'),
  porca: man('porca'),
  'car-trojan': man('car-trojan'),
  prijezda: man('prijezda'),
  jerina: man('jerina'),
  musa: boss(() => import('./bosses/musa.js')),
  humbaba: boss(() => import('./bosses/humbaba.js')),
  babaroga: boss(() => import('./bosses/babaroga.js')),
  morana: boss(() => import('./bosses/morana.js')),
  zmaj: boss(() => import('./bosses/zmaj.js')),
  bascelik: boss(() => import('./bosses/bascelik.js')),
  ptica: boss(() => import('./bosses/ptica.js')),
  'ala-oluja': boss(() => import('./bosses/ala-oluja.js')),
  strazar: vojnici,
  'avet-zidara': vojnici,
  strelac: opsada,
  zastavnik: opsada,
  ovan: opsada,
  lesnik: opsada,
  mora: opsada,
  drekavac: boss(() => import('./monsters/drekavac.js')),
  bauk: boss(() => import('./monsters/bauk.js')),
  vukodlak: boss(() => import('./monsters/vukodlak.js')),
  vampir: boss(() => import('./monsters/vampir.js')),
  psoglav: boss(() => import('./monsters/psoglav.js')),
  todorac: boss(() => import('./monsters/todorac.js')),
  ala: boss(() => import('./monsters/ala.js')),
  rusalka: boss(() => import('./monsters/rusalka.js')),
  div: boss(() => import('./monsters/div.js')),
};
export const vojska = () => Promise.all([vojnici(), opsada()]).then(l => l.flat());
export const kule = () => import('./props/kule-paket.js').then(m => m.default);
export const predmeti = () => import('./props/bojiste-paket.js').then(m => m.default);
export const junaci = () => import('./heroes/paket.js').then(m => m.default);
