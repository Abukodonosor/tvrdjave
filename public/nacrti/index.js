// Stvarni nacrti tvrdjava, svaki u svom paketu: ucitava se samo onaj koji se igra. Tvrdjava bez nacrta dobija osnovu iz
// svet/bojiste.js. Oblik nacrta: { grid, gates, core, slots } (kao osnova iz editora), izvori: docs/TVRDJAVE.md.
export const NACRTI = {
  'bac': () => import('./bac.js'),
  'beograd': () => import('./beograd.js'),
  'golubac': () => import('./golubac.js'),
  'krusevac': () => import('./krusevac.js'),
  'maglic': () => import('./maglic.js'),
  'petrovaradin': () => import('./petrovaradin.js'),
  'ram': () => import('./ram.js'),
  'smederevo': () => import('./smederevo.js'),
};
export const planOf = id => (Object.hasOwn(NACRTI, id) ? NACRTI[id]().then(m => m.default) : Promise.resolve(null));
