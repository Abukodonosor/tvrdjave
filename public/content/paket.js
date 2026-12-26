// Sta bitki treba, i nista vise: podaci odmah, a modeli u paketima po tvrdjavi (protivnici iz talasa, ono sto prizivaju,
// kule samo u odbrani). Isti registar koriste veliki ekran i telefon. onPart(gotovo, ukupno) vodi traku ucitavanja.
import { createRegistry } from '../engine/content/registry.js';
import osnova from './osnova.js';
import { PROTIVNICI, vojska, kule, predmeti, junaci } from './models/paketi.js';

export const content = createRegistry(osnova);

// sve jedinice koje mod moze da stvori: talasi, bosovi, pa redom sve sto one prizivaju
export function unitsOf(mode, reg = content) {
  const out = new Set(),
    scan = v => {
      if (Array.isArray(v)) {
        if (typeof v[0] === 'string' && typeof v[1] === 'number') add(v[0]);
        for (const x of v) scan(x);
      } else if (v && typeof v === 'object')
        for (const [k, x] of Object.entries(v)) (['monster', 'unit', 'boss', 'alive', 'gate'].includes(k) && typeof x === 'string' ? add(x) : scan(x));
    },
    add = id => {
      const d = reg.unit(id);
      if (!d || out.has(id)) return;
      out.add(id);
      scan([d.abilities, d.phases, d.minions]);
    };
  for (const ph of mode.phases) scan([ph.chapters, ph.gate]);
  return [...out];
}

// slaba mreza prekine jedno preuzimanje: probaj jos dva puta, inace bi protivnik ili junak ostao bez modela
export const again = (job, tries = 2, wait = 700) => job().catch(e => (tries > 0 ? new Promise(ok => setTimeout(ok, wait)).then(() => again(job, tries - 1, wait)) : Promise.reject(e)));

let pack = null;
export function loadPack(onPart = () => {}) {
  if (pack) return pack;
  const mode = content.modes[0],
    models = new Set(unitsOf(mode).map(id => content.unit(id).model)),
    jobs = [...new Set([...models].map(id => PROTIVNICI[id]).filter(Boolean)), vojska, predmeti, ...(mode.td ? [kule] : [])];
  let done = 0;
  const add = list => (content.add('models', list), onPart(++done, jobs.length));
  onPart(0, jobs.length);
  pack = Promise.all(jobs.map(j => again(j).then(add)));
  // junaci se vide na izboru cim stignu; bitka ih ne ceka
  content.heroPack = pack.then(() => again(junaci)).then(list => content.add('models', list));
  // okvir kontrolera ume da nestane usred preuzimanja (bitka je krenula): to nije greska; ko ceka heroPack dobija je i dalje
  content.heroPack.catch(() => {});
  return pack;
}
