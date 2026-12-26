// Oblasti: medjuciljevi na putu do cele mape. Dok su sve tvrdjave oblasti nase, vazi njena relikvija; kad jedna padne,
// relikvija miruje dok se ne vrati. `effect` cita bitka.js (team = stat svih junaka), a `gold` napredak.js. CISTO.
export const OBLASTI = {
  pomoravlje: {
    name: 'Pomoravlje',
    forts: ['krusevac', 'stalac', 'jerinin-trstenik', 'koznik', 'petrus', 'ravanica', 'manasija', 'bolvan', 'soko-banja'],
    relic: { name: 'Lazarev barjak', text: 'U vašoj četi su dva vojnika više.', effect: { cap: 2 } },
  },
  podunavlje: {
    name: 'Podunavlje',
    forts: ['golubac', 'ram', 'smederevo', 'kulic', 'kovin', 'fetislam', 'dijana', 'viminacijum'],
    relic: { name: 'Golubanin prsten', text: 'Izvor i kapije se između talasa popravljaju dvostruko brže.', effect: { repair: 2 } },
  },
  posavina: {
    name: 'Beograd i Posavina',
    forts: ['beograd', 'zemun', 'zrnov', 'pancevo', 'kupinik', 'sabac'],
    relic: { name: 'Mač Zmaja Ognjenog Vuka', text: 'Junaci udaraju 10% jače.', effect: { team: { dmg: 0.1 } } },
  },
  vojvodina: {
    name: 'Bačka, Banat i Srem',
    forts: ['bac', 'petrovaradin', 'vrdnik', 'vrsac', 'sirmijum', 'becej'],
    relic: { name: 'Todorova potkovica', text: 'Junaci trče 10% brže.', effect: { team: { speed: 0.1 } } },
  },
  zapad: {
    name: 'Podrinje i Valjevo',
    forts: ['trojanov-grad', 'vidin-grad', 'soko-ljubovija', 'jerinin-brangovic', 'kula-nenadovica', 'aniste'],
    relic: { name: 'Trojanova zora', text: 'Bosovi imaju 12% manje života.', effect: { boss: 0.88 } },
  },
  raska: {
    name: 'Raška i Zlatibor',
    forts: ['maglic', 'brvenik', 'stari-ras', 'jelec', 'novi-pazar', 'uzice', 'milesevac', 'kovin-prijepolje', 'borac', 'ostrvica', 'kablar'],
    relic: { name: 'Studenički krst', text: 'Junaci imaju 12% više života.', effect: { team: { hp: 0.12 } } },
  },
  jug: {
    name: 'Nišava i jug',
    forts: ['nis', 'prokuplje', 'kurvingrad', 'pirot', 'atanas', 'bela-palanka', 'markovo-kale', 'zelen-grad', 'gamzigrad', 'caricin-grad', 'leskovac-hisar', 'svrljig', 'gurgusovac'],
    relic: { name: 'Momčilova sablja', text: 'Junaci udaraju 12% brže.', effect: { team: { atkSpeed: 0.12 } } },
  },
  kosovo: {
    name: 'Kosovo i Metohija',
    forts: ['novo-brdo', 'prilepac', 'prizrenac', 'prizren', 'zvecan', 'vojinovica-kula', 'duboc', 'zatric', 'ariljaca', 'dardana', 'gradiste'],
    relic: { name: 'Srebro Novog Brda', text: 'Svaka bitka donosi 25% više dukata.', effect: { gold: 1.25 } },
  },
};

const OF = new Map(Object.entries(OBLASTI).flatMap(([id, o]) => o.forts.map(f => [f, id])));
export const regionOf = fortId => OF.get(fortId) ?? null;
// koliko je tvrdjava oblasti nase; obrisane u editoru se ne broje
export function regionState(id, forts, own) {
  const list = OBLASTI[id].forts.filter(f => forts.some(o => o.id === f)),
    have = list.filter(f => own.includes(f)).length;
  return { have, of: list.length, done: list.length > 0 && have === list.length };
}
export const relicsOf = (forts, own) => Object.keys(OBLASTI).filter(id => regionState(id, forts, own).done);
// zbir efekata svih relikvija koje vaze
export function relicEffect(ids) {
  const out = { cap: 0, repair: 1, boss: 1, gold: 1, team: {} };
  for (const id of Array.isArray(ids) ? ids : []) {
    const e = Object.hasOwn(OBLASTI, id) ? OBLASTI[id].relic.effect : null;
    if (!e) continue;
    out.cap += e.cap ?? 0;
    for (const k of ['repair', 'boss', 'gold']) out[k] *= e[k] ?? 1;
    for (const k in e.team ?? {}) out.team[k] = (out.team[k] ?? 0) + e.team[k];
  }
  return out;
}
