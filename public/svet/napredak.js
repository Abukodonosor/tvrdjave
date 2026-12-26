// Napredak izmedju bitaka: dukati i trajna pojacanja. CISTO, bez DOM-a i bez pamcenja (to radi ljuska.js).
export const MAX = 5;
export const POJACANJA = {
  vojska: { name: 'Vojska', text: n => `Vaši vojnici su ${n * 15}% jači${n > 1 ? `, a u četi ih je ${Math.floor(n / 2)} više` : ''}.` },
  zidine: { name: 'Zidine', text: n => `U odbrani kapije i izvor imaju ${n * 20}% više života.` },
  strelci: { name: 'Strelci na zidinama', text: n => `U odbrani na svakoj kapiji stoje dva strelca${n > 1 ? `, ${(n - 1) * 50}% jači nego na početku` : ''}.` },
  sprave: { name: 'Opsadne sprave', text: n => `U napadu neprijateljske kapije imaju ${n * 10}% manje života.` },
  junak: { name: 'Junak', text: n => `Junak kreće ${n} ${n === 1 ? 'nivo' : 'nivoa'} jači i sa ${n * 150} zlata više.` },
};
// Tezina po izboru igraca: pomera osnovnu tezinu tvrdjave (hp i dmg mnoze vojsku i bosove), a nagrada je prati.
export const TEZINE = [
  { name: 'Lako', hp: 0.75, dmg: 0.65, gold: 0.7 },
  { name: 'Srednje', hp: 1, dmg: 1, gold: 1 },
  { name: 'Teško', hp: 1.5, dmg: 1.6, gold: 1.7 },
];
export const cleanLevel = v => ([1, 2, 3].includes(Number(v)) ? Number(v) : 2);
export const cost = lvl => [60, 120, 210, 330, 480][lvl] ?? Infinity;

export function cleanUp(o) {
  const out = {};
  for (const k in POJACANJA) out[k] = Math.min(MAX, Math.max(0, Math.floor(Number(o?.[k])) || 0));
  return out;
}
export const cleanGold = v => Math.min(1e6, Math.max(0, Math.floor(Number(v)) || 0));

// Nagrada za bitku. Vezba (nasa mirna tvrdjava, pravila.js) ne moze da se farmira; poraz ipak nesto donese.
// round: koliko je pohoda vec zavrseno; gold: relikvija Novog Brda
// level: tezina koju igrac bira pred bitku (TEZINE)
export function reward({ diff, won, stake = 'osvajanje', round = 0, gold = 1, level = 2 }) {
  const full = (40 + diff * 25) * (1 + 0.5 * round) * gold * TEZINE[cleanLevel(level) - 1].gold;
  if (stake === 'proba') return 0;
  if (stake === 'vezba') return won ? Math.round(full * 0.25) : 0;
  return Math.round(full * (won ? 1 : 0.25));
}
// Kupovina: novo stanje, ili null kad nema dukata ili je pojacanje na vrhu.
export function buy({ gold, up }, id) {
  const c = Object.hasOwn(POJACANJA, id) ? cost(up[id]) : Infinity;
  return gold >= c ? { gold: gold - c, up: { ...up, [id]: up[id] + 1 } } : null;
}

// Medalje za pobedu (na ekranu ◆, da se ne mesaju sa zvezdicama tezine): 1 = pobeda, 2 = bez pada (tim nije vracen u
// logor), 3 = jos i na vreme. Na lakoj tezini najvise dve.
export const STAR_GOLD = 15;
const PAR = { odbrana: [5, 5.5, 8, 12, 16], napad: [4.5, 5, 7, 9, 11] };
export const parOf = (kind, diff) => PAR[kind === 'odbrana' ? 'odbrana' : 'napad'][Math.min(5, Math.max(1, diff)) - 1];
export const medals = n => '◆'.repeat(n) + '◇'.repeat(3 - n);
export function starsOf({ won, tries, min, kind, diff, level = 2 }) {
  if (!won) return 0;
  if (tries > 0) return 1;
  return level > 1 && min <= parOf(kind, diff) ? 3 : 2;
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
