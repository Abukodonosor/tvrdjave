// Napredak izmedju bitaka: dukati i trajna pojacanja. CISTO, bez DOM-a i bez pamcenja (to radi ljuska.js).
export const MAX = 5;
export const POJACANJA = {
  vojska: { name: 'Vojska', text: n => `Vaši vojnici su ${n * 15}% jači${n > 1 ? `, a u četi ih je ${Math.floor(n / 2)} više` : ''}.` },
  zidine: { name: 'Zidine', text: n => `U odbrani kapije i izvor imaju ${n * 20}% više života.` },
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
export function reward({ diff, kind, won, threat }) {
  const full = 40 + diff * 25;
  if (kind === 'odbrana' && !threat) return won ? Math.round(full * 0.25) : 0;
  return Math.round(full * (won ? 1 : 0.25));
}
// Kupovina: novo stanje, ili null kad nema dukata ili je pojacanje na vrhu.
export function buy({ gold, up }, id) {
  const c = Object.hasOwn(POJACANJA, id) ? cost(up[id]) : Infinity;
  return gold >= c ? { gold: gold - c, up: { ...up, [id]: up[id] + 1 } } : null;
}
