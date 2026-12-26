// Ulaz u bitku: kod igre i paket tvrdjave krecu istovremeno, uz traku ucitavanja.
import { loadPack } from '../content/paket.js';

const say = (text, k) => {
  const p = document.getElementById('loading-text'),
    bar = document.getElementById('loading-bar');
  if (p) p.textContent = text;
  if (bar) bar.style.width = `${Math.round(100 * k)}%`;
};
const failed = e => {
  console.error(e);
  say('Učitavanje nije uspelo. Proverite vezu i pokušajte ponovo sa mape.', 0);
};
loadPack((n, of) => say(`Učitavam tvrđavu (${n} od ${of})`, 0.2 + (0.5 * n) / of)).catch(failed);
import('./main.js').catch(failed);
