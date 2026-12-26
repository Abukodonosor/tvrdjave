// Napredak izmedju bitaka: dukati i trajna pojacanja. CISTO, bez DOM-a i bez pamcenja (to radi ljuska.js).
export const MAX = 5;
export const POJACANJA = {
  vojska: { name: 'Vojska', text: n => `Vaši vojnici su ${n * 15}% jači${n > 1 ? `, a u četi ih je ${Math.floor(n / 2)} više` : ''}.` },
  zidine: { name: 'Zidine', text: n => `U odbrani kapije i izvor imaju ${n * 20}% više života.` },
  strelci: { name: 'Strelci na zidinama', text: n => `U odbrani na svakoj kapiji stoje dva strelca${n > 1 ? `, ${(n - 1) * 50}% jači nego na početku` : ''}.` },
  sprave: { name: 'Opsadne sprave', text: n => `U napadu neprijateljske kapije imaju ${n * 10}% manje života.` },
  junak: { name: 'Junak', text: n => `Junak kreće ${n} ${n === 1 ? 'nivo' : 'nivoa'} jači i sa ${n * 150} zlata više.` },
};
export const cost = lvl => [60, 120, 210, 330, 480][lvl] ?? Infinity;

export function cleanUp(o) {
  const out = {};
  for (const k in POJACANJA) out[k] = Math.min(MAX, Math.max(0, Math.floor(Number(o?.[k])) || 0));
  return out;
}
export const cleanGold = v => Math.min(1e6, Math.max(0, Math.floor(Number(v)) || 0));

// Nagrada za bitku. Odbrana tvrdjave kojoj niko ne preti je vezba, pa ne moze da se farmira; poraz ipak nesto donese.
// round: koliko je pohoda vec zavrseno; gold: relikvija Novog Brda
export function reward({ diff, kind, won, threat, round = 0, gold = 1 }) {
  const full = (40 + diff * 25) * (1 + 0.5 * round) * gold;
  if (kind === 'odbrana' && !threat) return won ? Math.round(full * 0.25) : 0;
  return Math.round(full * (won ? 1 : 0.25));
}
// Kupovina: novo stanje, ili null kad nema dukata ili je pojacanje na vrhu.
export function buy({ gold, up }, id) {
  const c = Object.hasOwn(POJACANJA, id) ? cost(up[id]) : Infinity;
  return gold >= c ? { gold: gold - c, up: { ...up, [id]: up[id] + 1 } } : null;
}

// Zvezde za pobedu: 1 = pobeda, 2 = bez pada (tim nije vracen u logor), 3 = jos i na vreme.
export const STAR_GOLD = 15;
const PAR = { odbrana: [5, 5.5, 8, 10, 13], napad: [4.5, 5, 7, 9, 11] };
export const parOf = (kind, diff) => PAR[kind === 'odbrana' ? 'odbrana' : 'napad'][Math.min(5, Math.max(1, diff)) - 1];
export function starsOf({ won, tries, min, kind, diff }) {
  if (!won) return 0;
  if (tries > 0) return 1;
  return min <= parOf(kind, diff) ? 3 : 2;
}
export function cleanStars(o, ids) {
  const out = {};
  for (const id of ids) {
    const v = Math.floor(Number(o?.[id])) || 0;
    if (v > 0) out[id] = Math.min(3, v);
  }
  return out;
}
// Zvanje po zbiru zvezda (najvise 3 po tvrdjavi)
const ZVANJA = [[0, 'Seljak'], [8, 'Hajduk'], [25, 'Vitez'], [55, 'Vojvoda'], [95, 'Veliki župan'], [140, 'Despot'], [185, 'Car']];
export function rankOf(stars) {
  const n = Object.values(stars).reduce((a, b) => a + b, 0),
    i = ZVANJA.findLastIndex(z => n >= z[0]);
  return { n, name: ZVANJA[i][1], next: ZVANJA[i + 1] ? { at: ZVANJA[i + 1][0], name: ZVANJA[i + 1][1] } : null };
}
