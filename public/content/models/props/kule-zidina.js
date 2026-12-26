// Kule stvarnih nacrta: cetvrtasta (Smederevo, Golubac), obla (topovske kule) i donzon. Niske su, da ne zaklone borbu.
import { model } from '../../../engine/voxel/builder.js';
import { fam, stoneBox, noise } from './kit.js';

const PAL = { ...fam('stone', '#8f8778', 0.76, 1.14), ...fam('brick', '#9c5a44', 0.78, 1.15), dark: '#2a2622', ...fam('wood', '#5a4330') };
const meta = name => ({ name, group: 'props' });
// zupci po obodu kvadrata od a do b na visini y
const teeth = (p, a, b, y, c) => {
  for (let i = a; i <= b; i += 6) for (const [x, z] of [[i, a], [i, b - 2], [a, i], [b - 2, i]]) p.box(x, y, z, Math.min(b, x + 2), y + 3, Math.min(b, z + 2), c);
};
export const kulaCetvrtasta = model('kula-cetvrtasta', { voxel: 1 / 12, meta: meta('Četvrtasta kula'), palette: PAL }, m => {
  const b = m.part('tower', { size: [30, 38, 30], pivot: [15, 0, 15], at: [0, 0, 0] });
  stoneBox(b, 1, 0, 1, 28, 2, 28, 'stone', 5, 3);
  stoneBox(b, 2, 3, 2, 27, 30, 27, 'stone', 5, 3);
  // pojas od opeke, kao na smederevskim kulama
  for (const y of [14, 22]) b.box(2, y, 2, 27, y, 27, 'brick');
  b.box(3, 31, 3, 26, 31, 26, 'woodD').box(1, 30, 1, 28, 31, 3, 'stoneL').box(1, 30, 26, 28, 31, 28, 'stoneL').box(1, 30, 3, 3, 31, 26, 'stoneL').box(26, 30, 3, 28, 31, 26, 'stoneL');
  teeth(b, 1, 28, 32, 'stone');
  for (const [x, z, a, d] of [[14, 27, 1, 0], [14, 2, 1, 0], [27, 14, 0, 1], [2, 14, 0, 1]]) b.box(x, 17, z, x + a, 21, z + d, 'dark');
});
export const kulaObla = model('kula-obla', { voxel: 1 / 12, meta: meta('Obla kula'), palette: PAL }, m => {
  const b = m.part('tower', { size: [36, 28, 36], pivot: [18, 0, 18], at: [0, 0, 0] });
  for (let y = 0; y < 22; y++)
    for (let z = 0; z < 36; z++)
      for (let x = 0; x < 36; x++) {
        const d = Math.hypot(x + 0.5 - 18, z + 0.5 - 18),
          r = y < 4 ? 16.6 : 15.4;
        if (d > r || (y > 18 && d < 12)) continue;
        const blk = Math.floor(Math.atan2(z - 18, x - 18) * 6 + (Math.floor(y / 3) % 2) * 0.5);
        b.set(x, y, z, y % 3 === 2 ? 'stoneD' : noise(blk, Math.floor(y / 3), 4) < 0.3 ? 'stoneL' : 'stone');
      }
  for (let a = 0; a < 12; a++) {
    const x = Math.floor(18 + Math.cos((a / 12) * Math.PI * 2) * 13.6),
      z = Math.floor(18 + Math.sin((a / 12) * Math.PI * 2) * 13.6);
    if (a % 2 === 0) b.box(x - 2, 22, z - 2, x + 1, 25, z + 1, 'stone');
    else b.box(x - 1, 8, z - 1, x, 11, z, 'dark');
  }
});
export const donzon = model('donzon', { voxel: 1 / 12, meta: meta('Donžon'), palette: PAL }, m => {
  const b = m.part('tower', { size: [36, 52, 36], pivot: [18, 0, 18], at: [0, 0, 0] });
  stoneBox(b, 1, 0, 1, 34, 3, 34, 'stone', 6, 3);
  stoneBox(b, 3, 4, 3, 32, 42, 32, 'stone', 6, 3);
  for (const y of [15, 27, 38]) b.box(3, y, 3, 32, y, 32, 'brick');
  b.box(2, 42, 2, 33, 43, 33, 'stoneL').box(5, 44, 5, 30, 44, 30, 'woodD');
  teeth(b, 2, 33, 44, 'stoneL');
  for (const y of [20, 32]) for (const [x, z, a, d] of [[10, 32, 1, 0], [24, 32, 1, 0], [10, 3, 1, 0], [24, 3, 1, 0], [32, 17, 0, 1], [3, 17, 0, 1]]) b.box(x, y, z, x + a, y + 4, z + d, 'dark');
});
