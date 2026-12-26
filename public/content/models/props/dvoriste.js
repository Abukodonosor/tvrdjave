// Zgrade u dvoristu tvrdjave: moravska crkva (po uzoru na Lazaricu), knezev dvor, bunar sa krovom i barjak na kuli.
// Voxel 1/10, lice (vrata) ka +z.
import { model } from '../../../engine/voxel/builder.js';
import { fam, stoneBox, roofX } from './kit.js';
import { house } from './kuce.js';

const V = 1 / 10,
  meta = name => ({ name, group: 'props' });
const P = {
  ...fam('lime', '#d8cdb4', 0.84, 1.08),
  ...fam('brick', '#a8503a', 0.78, 1.15),
  ...fam('stone', '#8f8778', 0.76, 1.14),
  ...fam('roof', '#7a4a3a', 0.74, 1.2),
  ...fam('wood', '#5a4330', 0.74, 1.2),
  ...fam('red', '#b03028', 0.76, 1.2),
  gold: '#e0b84a',
  dark: '#241a14',
  light: '#ffd98a',
  water: '#4aa0c8',
};
const disc = (p, cx, cz, r, y0, y1, c) => {
  for (let y = y0; y <= y1; y++) for (let z = Math.floor(cz - r); z <= cz + r; z++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if (Math.hypot(x + 0.5 - cx, z + 0.5 - cz) <= r) p.set(x, y, z, typeof c === 'function' ? c(y) : c);
};
const dome = (p, cx, cz, r, y0) => {
  for (let y = 0; y <= r; y++) disc(p, cx, cz, Math.sqrt(r * r - y * y) + 0.3, y0 + y, y0 + y, y % 2 ? 'roofD' : 'roof');
  p.box(Math.floor(cx), y0 + Math.ceil(r), Math.floor(cz), Math.floor(cx), y0 + Math.ceil(r) + 5, Math.floor(cz), 'gold').box(Math.floor(cx) - 1, y0 + Math.ceil(r) + 3, Math.floor(cz), Math.floor(cx) + 1, y0 + Math.ceil(r) + 3, Math.floor(cz), 'gold');
};
// redovi kamena i opeke, kao na moravskim crkvama
const band = y => (y % 4 === 3 ? 'brick' : y % 4 === 1 ? 'limeL' : 'lime');
export const crkva = model('crkva-morava', { voxel: V, meta: meta('Moravska crkva'), palette: P, glow: ['light'] }, m => {
  const b = m.part('church', { size: [40, 62, 60], pivot: [20, 0, 30], at: [0, 0, 0] });
  stoneBox(b, 6, 0, 3, 33, 1, 53, 'stone', 4, 2);
  for (let y = 2; y <= 19; y++) b.box(8, y, 4, 31, y, 52, band(y));
  // tri polukruzne apside (trikonhos): istocna i dve bocne
  disc(b, 20, 6, 6.5, 0, 16, band);
  for (const x of [8, 32]) (disc(b, x, 24, 7, 0, 16, band), disc(b, x, 24, 7.4, 17, 17, 'roof'), disc(b, x, 24, 5, 18, 19, 'roofD'));
  disc(b, 20, 6, 7, 17, 18, 'roof');
  roofX(b, 7, 32, 3, 53, 20, 'roof', 4);
  // glavna kupola nad sredinom i kula nad pripratom
  for (let y = 22; y <= 28; y++) b.box(12, y, 16, 27, y, 31, band(y));
  disc(b, 20, 24, 7, 29, 40, y => (y % 4 === 3 ? 'brick' : 'lime'));
  for (let a = 0; a < 8; a++) b.box(Math.round(19.5 + Math.cos((a * Math.PI) / 4) * 6.6), 32, Math.round(23.5 + Math.sin((a * Math.PI) / 4) * 6.6), Math.round(19.5 + Math.cos((a * Math.PI) / 4) * 6.6), 38, Math.round(23.5 + Math.sin((a * Math.PI) / 4) * 6.6), 'dark');
  dome(b, 20, 24, 7.6, 41);
  for (let y = 20; y <= 36; y++) b.box(14, y, 41, 25, y, 51, band(y));
  for (const x of [16, 22]) b.box(x, 29, 52, x + 1, 34, 52, 'dark').box(x, 29, 40, x + 1, 34, 40, 'dark');
  for (let i = 0; i < 6; i++) b.box(13 + i, 37 + i, 40 + i, 26 - i, 37 + i, 52 - i, i % 2 ? 'roofD' : 'roof');
  b.box(19, 43, 45, 20, 48, 46, 'gold').box(17, 46, 45, 22, 46, 46, 'gold');
  // portal i rozeta
  b.box(15, 2, 53, 24, 12, 53, 'limeL').box(17, 2, 54, 22, 9, 54, 'woodD').box(16, 10, 54, 23, 10, 54, 'brick');
  for (let y = 13; y <= 18; y++) for (let x = 16; x <= 23; x++) if (Math.hypot(x - 19.5, y - 15.5) < 3) b.set(x, y, 53, Math.hypot(x - 19.5, y - 15.5) < 1.4 ? 'light' : 'brick');
  for (const x of [7, 32]) for (const z of [12, 36, 44]) b.box(x, 7, z, x, 13, z + 1, 'light');
});
export const dvor = house('dvor', 'Kneževski dvor', 70, 50, 20, 'roof', '#8a3e2c', (b, { x0, x1, z1 }) => {
  // drugi sprat, trem sa stubovima i stit sa krstom
  b.box(x0, 12, z1 + 1, x1, 12, z1 + 1, 'beam');
  for (let x = x0 + 4; x < x1 - 3; x += 9) b.box(x, 14, z1 + 1, x + 3, 18, z1 + 1, 'beam').box(x + 1, 15, z1 + 1, x + 2, 17, z1 + 1, 'light');
  b.box(28, 10, z1 + 1, 42, 10, z1 + 4, 'beamD');
  for (const x of [28, 42]) b.box(x, 0, z1 + 4, x, 9, z1 + 4, 'beam');
});
export const bunar = model('bunar-grada', { voxel: V, meta: meta('Bunar u dvorištu'), palette: P }, m => {
  const b = m.part('well', { size: [20, 26, 20], pivot: [10, 0, 10], at: [0, 0, 0] });
  for (let y = 0; y < 7; y++) for (let z = 0; z < 20; z++) for (let x = 0; x < 20; x++) {
    const d = Math.hypot(x + 0.5 - 10, z + 0.5 - 10);
    if (d < 9 && (d > 6.4 || y < 1)) b.set(x, y, z, y === 6 ? 'stoneL' : (x + y + z) % 4 ? 'stone' : 'stoneD');
    else if (d <= 6.4 && y === 4) b.set(x, y, z, 'water');
  }
  for (const x of [2, 17]) b.box(x, 6, 9, x, 18, 10, 'wood');
  b.box(2, 15, 9, 17, 15, 10, 'woodD').box(9, 7, 9, 9, 15, 9, 'woodD').box(8, 7, 8, 11, 9, 11, 'wood');
  roofX(b, 0, 19, 3, 16, 19, 'roof', 1);
});
export const barjakKule = model('barjak-kule', { voxel: V, meta: meta('Barjak na kuli'), palette: P }, m => {
  const b = m.part('pole', { size: [4, 34, 4], pivot: [2, 0, 2], at: [0, 0, 0] });
  b.box(1, 0, 1, 2, 32, 2, 'wood').box(1, 33, 1, 2, 33, 2, 'gold').box(0, 0, 0, 3, 1, 3, 'stoneD');
  const f = m.part('flag', { parent: 'pole', size: [14, 10, 2], pivot: [0, 5, 1], at: [3, 27, 2] });
  f.box(0, 0, 0, 12, 9, 0, 'red').box(5, 1, 0, 6, 8, 0, 'gold').box(2, 4, 0, 9, 5, 0, 'gold');
  m.anim('idle', { dur: 2.4, keys: { flag: [[0, { ry: -10 }], [0.5, { ry: 14 }]] } });
});
