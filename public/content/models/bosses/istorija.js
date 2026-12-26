// Modeli bosova iz istorije i pesama. Ljudi dele kostur iz tvrdjave.js, ali svako ima svoju siluetu; Bukavac je zver
// sa sest nogu, bez zajednickog kostura.
import { model } from '../../../engine/voxel/builder.js';
import { tones } from './kit.js';
import { human, weapon, saber, mace, turban, beard } from './tvrdjave.js';

const atila = () => human('atila', 'Atila', { cloth: '#6b4a2a', cloak: '#8a6a44', skin: '#c08a5c', under: '#4a3423', hair: '#1a1210', trim: '#c9a04a', steel: '#8f98a2' }, { plate: true, rag: 9 }, ({ m, head, torso }) => {
  // krznena kapa sa rogovima, dugi brkovi i luk na ledjima
  head.ellipsoid(7.5, 13, 7, 8.4, 4.8, 8.2, 'cloak').box(0, 10, 0, 15, 11, 14, 'cloakD');
  for (const [x, d] of [[0, -1], [14, 1]]) for (let i = 0; i < 5; i++) head.box(Math.min(14, Math.max(0, x + (d > 0 ? 0 : 0))), 13 + i, 6, Math.min(15, x + 1), 14 + i, 7, i > 2 ? 'under' : 'white');
  head.box(3, 3, 13, 5, 4, 14, 'hair').box(10, 3, 13, 12, 4, 14, 'hair').box(3, 0, 13, 4, 3, 14, 'hair').box(11, 0, 13, 12, 3, 14, 'hair');
  torso.ellipsoid(12, 17, 7, 11, 2.6, 6.6, 'cloak');
  const bow = m.part('bow', { parent: 'torso', size: [3, 34, 8], pivot: [1, 17, 4], at: [18, 10, 0] });
  for (let y = 0; y < 34; y++) bow.box(1, y, Math.round(6 - Math.sin((y / 33) * Math.PI) * 6), 2, y, Math.round(7 - Math.sin((y / 33) * Math.PI) * 6), 'wood');
  bow.box(1, 1, 7, 1, 32, 7, 'white');
  saber(m);
});
const dukljan = () => human('car-dukljan', 'Car Dukljan', { cloth: '#4f6a63', cloak: '#26343a', skin: '#8fae9f', under: '#7d2a4a', hair: '#c8d6c8', trim: '#8f8a5a', steel: '#5a5550', wood: '#4a4642' }, { eye: '#7fffd0', eyesGlow: true, robe: true, rag: 13, glowColor: '#7fffd0', hold: { rx: 65 } }, ({ m, head, torso, arms }) => {
  // lovorov venac, brada do pojasa i okovi na rukama
  head.box(1, 11, 1, 14, 12, 13, 'trim');
  for (let x = 1; x < 15; x += 2) head.box(x, 12, 12, x, 14, 13, 'trimL');
  beard(head, true);
  head.box(5, 0, 12, 10, 2, 15, 'hair');
  for (const a of [arms.L, arms.R]) a.box(1, 5, 1, 8, 8, 8, 'steel').box(1, 6, 1, 8, 7, 8, 'steelL');
  torso.box(3, 8, 12, 20, 9, 15, 'steel').box(10, 4, 14, 13, 13, 15, 'steelL');
  const w = weapon(m, [8, 8, 40], [4, 4, 2]);
  for (let i = 0; i < 9; i++) (i % 2 ? w.box(2, 3, i * 4, 5, 4, i * 4 + 4, 'steel') : w.box(3, 2, i * 4, 4, 5, i * 4 + 4, 'steelL'));
  w.ellipsoid(3.5, 3.5, 36, 3.5, 3.5, 3.5, 'steelD');
});
const arapin = () => human('crni-arapin', 'Crni Arapin', { cloth: '#e8dcc0', cloak: '#7a1f2c', skin: '#3a261e', under: '#c79a3a', hair: '#120c0a', trim: '#e8c04a', steel: '#d0d6dc' }, { rag: 4, glowColor: '#ffd76a' }, ({ m, head, torso, hips }) => {
  turban(head, true);
  head.ellipsoid(7.5, 15, 7, 8.6, 5, 8.2, 'cloth').box(6, 14, 14, 9, 17, 15, 'glow');
  for (const x of [0, 15]) head.box(x, 3, 7, x, 5, 8, 'trimL');
  beard(head, false);
  torso.box(5, 1, 13, 18, 3, 14, 'trim').ellipsoid(12, 11, 12, 6, 5, 3, 'skin');
  hips.box(0, 0, 0, 17, 3, 11, 'trim');
  // siroka sablja
  const w = weapon(m, [6, 16, 34], [3, 3, 3]);
  w.box(2, 2, 0, 3, 4, 6, 'wood').box(0, 1, 7, 5, 6, 7, 'trim');
  for (let z = 8; z < 34; z++) w.box(2, 2, z, 3, 5 + Math.round(Math.sin(((z - 8) / 26) * Math.PI) * 7), z, z % 6 ? 'steel' : 'steelL');
});
const djerzelez = () => human('djerzelez-alija', 'Đerzelez Alija', { cloth: '#2b4c8a', cloak: '#d8d2c2', under: '#f0e6cc', trim: '#e0a83e', skin: '#d29a70', hair: '#5a3218' }, { plate: true, rag: 5 }, ({ m, head, torso }) => {
  turban(head, true);
  for (const x of [2, 12]) head.box(x, 17, 6, x + 1, 19, 12, 'white'); // orlovo krilo
  head.box(2, 4, 13, 13, 5, 14, 'hair').box(1, 4, 12, 2, 7, 13, 'hair').box(13, 4, 12, 14, 7, 13, 'hair');
  torso.paint(4, 4, 10, 19, 15, 15, 'trim', 'cloth').box(10, 7, 14, 13, 14, 15, 'steel');
  const sh = m.part('shield', { parent: 'armL', size: [4, 22, 20], pivot: [3, 11, 10], at: [1, 6, 6] });
  sh.ellipsoid(1.5, 10.5, 9.5, 1.6, 10.5, 9.5, 'cloth').ellipsoid(1, 10.5, 9.5, 1.2, 7, 6.4, 'trim').ellipsoid(0.6, 10.5, 9.5, 1, 3, 3, 'steelL');
  mace(m);
});
const mehmed = () => human('mehmed-osvajac', 'Mehmed Osvajač', { cloth: '#a8242c', cloak: '#e8dcc0', under: '#fbf5e6', trim: '#f0c050', skin: '#dcae88', hair: '#6a3a1c' }, { robe: true, rag: 2, hold: { rx: 35 }, glowColor: '#ffb84a' }, ({ m, head, torso }) => {
  // veliki beli turban, kukasti nos i krzneni ogrtac
  head.ellipsoid(7.5, 15, 7, 8.8, 5.4, 8.6, 'under').box(5, 18, 4, 10, 19, 9, 'cloth').box(6, 14, 14, 9, 18, 15, 'trimL');
  for (let x = 0; x < 16; x += 3) head.paint(x, 10, 0, x + 1, 19, 15, 'underD', 'under');
  head.box(7, 4, 14, 8, 8, 15, 'skin');
  beard(head, true);
  torso.ellipsoid(12, 17.6, 7, 11.4, 2.2, 7.4, 'under').box(9, 4, 14, 14, 5, 15, 'trimL');
  const w = weapon(m, [10, 10, 30], [5, 5, 12]); // sestoperac
  w.box(4, 4, 0, 5, 5, 26, 'trim');
  for (const [x, y, X, Y] of [[0, 4, 9, 5], [4, 0, 5, 9], [2, 2, 7, 7]]) w.box(x, y, 21, X, Y, 28, 'trimL');
});
const kulin = () => human('kulin-kapetan', 'Kulin-kapetan', { cloth: '#3a6a4a', cloak: '#c8b48a', under: '#e8e0cc', trim: '#c9ccd4', skin: '#c89068', hair: '#241812', steel: '#b4bcc6' }, { plate: true, rag: 6 }, ({ m, head, torso }) => {
  head.box(2, 11, 2, 13, 18, 12, 'cloth').box(1, 10, 1, 14, 12, 13, 'under').box(7, 18, 6, 8, 19, 7, 'trimL');
  head.box(2, 4, 13, 13, 5, 14, 'hair');
  // toke na prsima i barjak na ledjima
  for (let y = 5; y < 15; y += 3) torso.box(5, y, 13, 9, y + 1, 15, 'trimL').box(14, y, 13, 18, y + 1, 15, 'trimL');
  const f = m.part('banner', { parent: 'torso', size: [20, 44, 3], pivot: [2, 0, 1], at: [20, 8, 1] });
  f.box(1, 0, 1, 2, 43, 2, 'wood').box(3, 26, 1, 19, 41, 1, 'cloth').box(6, 30, 1, 13, 37, 1, 'trimL').box(9, 32, 1, 15, 37, 1, 'cloth');
  saber(m);
});
const bogdan = () => human('ljutica-bogdan', 'Ljutica Bogdan', { cloth: '#4a6a2c', cloak: '#5a1f3a', under: '#d8c89a', trim: '#9a5fb0', skin: '#c98a62', hair: '#a8401c', steel: '#8a8f96' }, { rag: 7 }, ({ m, head, torso }) => {
  // rida brada, venac od loze i grozdje
  head.ellipsoid(7.5, 9.5, 5, 7.8, 7, 6.4, 'hair').box(1, 11, 1, 14, 12, 13, 'cloth');
  for (let x = 1; x < 15; x += 3) head.box(x, 12, 11, x + 1, 14, 13, x % 2 ? 'trim' : 'trimL');
  beard(head, true, 'hair');
  head.box(3, 0, 11, 12, 2, 15, 'hair').box(3, 4, 13, 12, 5, 15, 'hair');
  for (let y = 0; y < 18; y += 2) torso.box(4 + y, y, 13, 6 + y > 22 ? 22 : 6 + y, y + 1, 14, y % 4 ? 'cloth' : 'trim');
  const w = weapon(m, [14, 14, 34], [7, 7, 3]); // cokot kao buzdovan
  w.box(6, 6, 0, 7, 7, 22, 'wood').ellipsoid(6.5, 6.5, 26, 6, 6, 7, 'wood');
  for (const [x, y] of [[1, 6], [12, 6], [6, 1], [6, 12]]) w.box(x, y, 24, Math.min(13, x + 1), Math.min(13, y + 1), 29, 'trimL');
});
const evgenije = () => human('evgenije-savojski', 'Evgenije Savojski', { cloth: '#d8d4c8', cloak: '#6a1c24', under: '#b42a30', trim: '#e0b84a', skin: '#ecc8a8', hair: '#d8cdbc', boot: '#1c1816' }, { slim: true, rag: 1, hold: { rx: 80 } }, ({ m, head, torso }) => {
  // trorogi sesir, bela perika i musketa
  head.ellipsoid(7.5, 5, 4.4, 8, 8.6, 5, 'hair').box(0, 1, 3, 2, 9, 9, 'hair').box(13, 1, 3, 15, 9, 9, 'hair');
  head.box(1, 12, 1, 14, 13, 14, 'bootD').box(3, 14, 3, 12, 17, 11, 'boot').box(0, 13, 0, 15, 15, 1, 'boot').box(0, 13, 1, 1, 15, 10, 'boot').box(14, 13, 1, 15, 15, 10, 'boot').box(1, 14, 0, 14, 15, 0, 'trimL');
  torso.box(7, 1, 12, 16, 2, 14, 'trim').box(4, 4, 12, 6, 16, 13, 'under').box(17, 4, 12, 19, 16, 13, 'under');
  const w = weapon(m, [6, 8, 44], [3, 3, 10]);
  w.box(2, 1, 0, 3, 5, 9, 'wood').box(2, 3, 10, 3, 4, 34, 'wood').box(2, 5, 10, 3, 5, 38, 'steel').box(2, 4, 38, 3, 4, 43, 'steelL');
});

export const bukavac = () => model('bukavac', {
  voxel: 0.07,
  meta: { name: 'Bukavac', group: 'bosses' },
  palette: { ...tones({ skin: '#4f6b3a', belly: '#a8a86a', horn: '#c8b48a', mud: '#3a3226', mouth: '#7a2230' }), eye: '#ffe03a', white: '#f4eed8' },
  glow: ['eye'],
}, m => {
  const body = m.part('body', { size: [30, 22, 40], pivot: [15, 8, 20], at: [0, 14, 0] });
  body.ellipsoid(15, 10, 19, 13, 9.5, 18, 'skin').paint(0, 0, 0, 29, 5, 39, 'belly', 'skin');
  for (let z = 4; z < 34; z += 5) body.ellipsoid(15, 18.5, z, 2.6, 2.6, 2.2, 'skinL').ellipsoid(6, 15, z + 2, 2, 2, 2, 'mud').ellipsoid(24, 15, z + 2, 2, 2, 2, 'mud');
  const head = m.part('head', { parent: 'body', size: [28, 26, 22], pivot: [14, 8, 2], at: [15, 11, 35] });
  head.ellipsoid(13.5, 9, 9, 12.5, 8, 10, 'skin').box(3, 6, 12, 24, 7, 20, 'mouth');
  const jaw = m.part('jaw', { parent: 'head', size: [24, 7, 18], pivot: [12, 6, 1], at: [14, 5, 4] });
  jaw.ellipsoid(11.5, 3.5, 8, 11, 3.4, 9, 'belly').box(3, 6, 3, 20, 6, 15, 'mouthD');
  for (let x = 3; x < 21; x += 4) (jaw.box(x, 6, 15, x + 1, 6, 15, 'white'), head.box(x + 2, 4, 18, x + 3, 5, 18, 'white'));
  for (const x of [5, 20]) head.ellipsoid(x + 1.5, 16, 11, 3, 3, 3, 'skinL').box(x, 15, 13, x + 3, 17, 14, 'eye').box(x + 1, 15, 14, x + 2, 17, 14, 'mud');
  // kvrgavi rogovi
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) head.ellipsoid(14 + s * (5 + i * 0.9), 15 + i * 1.3, 5 - i * 0.3, 2.2 - i * 0.18, 1.6, 2.2 - i * 0.18, i % 2 ? 'horn' : 'hornD');
  const legs = [];
  for (const [i, z] of [6, 19, 32].entries())
    for (const s of [-1, 1]) {
      const n = `leg${i}${s < 0 ? 'L' : 'R'}`,
        l = m.part(n, { parent: 'body', size: [10, 20, 10], pivot: [5, 18, 5], at: [15 + s * 12, 6, z] });
      l.ellipsoid(4.5, 15, 4.5, 4.4, 5, 4.4, 'skin').box(3, 4, 3, 6, 13, 6, 'skinD').box(1, 0, 2, 8, 2, 9, 'skin').box(1, 0, 9, 2, 1, 9, 'horn').box(7, 0, 9, 8, 1, 9, 'horn');
      legs.push([n, (i + (s > 0 ? 1 : 0)) % 2, s]);
    }
  const K = (a, b) => [[0, a], [0.5, b]],
    all = f => Object.fromEntries(legs.map(([n, p, s]) => [n, f(p, s)]));
  m.anim('idle', { dur: 2.4, keys: { body: K({ y: 0 }, { y: -0.8 }), jaw: K({ rx: 4 }, { rx: 10 }), head: K({ ry: -5 }, { ry: 5 }), ...all((_, s) => K({ rz: s * 8 }, { rz: s * 10 })) } });
  m.anim('walk', { dur: 0.7, keys: { body: [[0, { y: 0 }], [0.25, { y: 1.5 }], [0.5, { y: 0 }], [0.75, { y: 1.5 }]], ...all((p, s) => (p ? K({ rx: 28, rz: s * 8 }, { rx: -28, rz: s * 8 }) : K({ rx: -28, rz: s * 8 }, { rx: 28, rz: s * 8 }))) } });
  m.anim('attack', { dur: 0.7, loop: false, hit: 0.5, keys: { head: [[0, { rx: 0 }], [0.35, { rx: -25 }], [0.55, { rx: 22, z: 3 }], [1, { rx: 0 }]], jaw: [[0, { rx: 4 }], [0.35, { rx: 45 }], [0.55, { rx: 2 }], [1, { rx: 4 }]] } });
  m.anim('cast', { dur: 1.2, loop: false, hit: 0.6, keys: { body: [[0, { rx: 0 }], [0.5, { rx: -14, y: 2 }], [1, { rx: 0 }]], jaw: [[0, { rx: 4 }], [0.4, { rx: 55 }], [0.85, { rx: 50 }], [1, { rx: 4 }]] } });
});

export const LJUDI = { atila, 'car-dukljan': dukljan, 'crni-arapin': arapin, 'djerzelez-alija': djerzelez, 'mehmed-osvajac': mehmed, 'kulin-kapetan': kulin, 'ljutica-bogdan': bogdan, 'evgenije-savojski': evgenije, bukavac };
