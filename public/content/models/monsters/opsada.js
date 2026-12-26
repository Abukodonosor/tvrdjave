// Modeli protivnika iz monsters/opsada.js: strelac i zastavnik na kosturu vojnika, pa ovan, lesnik i mora.
import { model } from '../../../engine/voxel/builder.js';
import { soldier } from './vojnici.js';
import { fam, cyc, addAnims, mottle } from './kit.js';

export const strelac = soldier(
  'strelac',
  'Strelac',
  { cloth: '#5b4a2c', metal: '#6d6a60', shield: '#5b4a2c', trim: '#a9843f' },
  { shield: false, bow: true },
);
export const zastavnik = soldier(
  'zastavnik',
  'Zastavnik',
  { cloth: '#8c1f2b', metal: '#a08a4a', shield: '#8c1f2b', trim: '#f0c84a' },
  { helmet: true, armor: true, shield: false, flag: true },
);
export const vojnikLuk = soldier(
  'vojnik-luk',
  'Strelac na zidinama',
  { cloth: '#2f5fa8', metal: '#a4adb8', shield: '#2f5fa8', trim: '#e6d38a' },
  { ally: true, helmet: true, shield: false, bow: true },
);

// gradi isti model u punoj i u hordnoj rezoluciji (k = koliko puta je krupniji voxel)
const scaled = (id, voxel, meta, palette, glow, draw) =>
  model(id, { voxel, meta: { group: 'monsters', ...meta }, palette, glow }, m => {
    const make = (mm, k) => {
      const part = (n, parent, size, pivot, at) => {
        const p = mm.part(n, {
          ...(parent ? { parent } : {}),
          size: size.map(v => Math.max(1, Math.ceil(v / k))),
          pivot: pivot.map(v => v / k),
          at: at.map(v => v / k),
        });
        return {
          p,
          box(x0, y0, z0, x1, y1, z1, c) {
            const f = v => Math.floor(v / k);
            p.box(f(x0), f(y0), f(z0), f(x1), f(y1), f(z1), c);
            return this;
          },
          ell(x, y, z, a, b, c, col) {
            p.ellipsoid(x / k, y / k, z / k, a / k, b / k, c / k, col);
            return this;
          },
        };
      };
      draw(part, k, mm);
    };
    make(m, 1);
    m.lod('horde', { voxel: voxel * 2 }, l => make(l, 2));
  });

export const ovan = scaled(
  'ovan',
  0.06,
  { name: 'Ovan' },
  { ...fam('wood', '#7a5230'), ...fam('roof', '#6b2b2b'), ...fam('iron', '#7f8791'), rope: '#cbb487' },
  [],
  (part, k, m) => {
    const hull = part('hips', null, [22, 24, 34], [11, 0, 17], [0, 0, 0]);
    for (const x of [1, 18]) {
      hull.box(x, 6, 2, x + 2, 8, 31, 'wood');
      for (const z of [3, 28]) hull.box(x, 6, z, x + 2, 19, z + 2, 'woodD');
      for (const z of [6, 27]) hull.ell(x + 1, 4, z, 1.6, 4, 4, 'woodD').box(x, 3, z - 1, x + 2, 5, z + 1, 'iron');
    }
    // krov od stitova: nagnut na obe strane
    for (let i = 0; i < 11; i += k) hull.box(i, 17 + Math.floor(i * 0.5), 1, i, 19 + Math.floor(i * 0.5), 32, i % 4 < 2 ? 'roof' : 'roofD').box(21 - i, 17 + Math.floor(i * 0.5), 1, 21 - i, 19 + Math.floor(i * 0.5), 32, i % 4 < 2 ? 'roof' : 'roofD');
    const log = part('log', 'hips', [8, 8, 40], [4, 7, 20], [11, 15, 18]);
    log.box(1, 1, 0, 6, 6, 34, 'wood').box(0, 0, 33, 7, 7, 39, 'iron').box(2, 2, 39, 5, 5, 39, 'ironL');
    for (const z of [8, 25]) log.box(0, 0, z, 7, 7, z + 1, 'rope');
    addAnims(
      m,
      {
        idle: { dur: 2, keys: { log: cyc({ z: 0 }, { z: 1 }) } },
        walk: { dur: 0.8, keys: { hips: cyc({ y: 0, rz: -1 }, { y: 0.8, rz: 1 }), log: cyc({ z: -1 }, { z: 1.5 }) } },
        attack: { dur: 0.9, loop: false, hit: 0.55, keys: { log: [[0, { z: 0 }], [0.4, { z: -10 }], [0.55, { z: 9 }], [1, { z: 0 }]] } },
      },
      1 / k,
    );
  },
);

export const lesnik = scaled(
  'lesnik',
  0.07,
  { name: 'Lesnik' },
  { ...fam('bark', '#5d432c'), ...fam('leaf', '#3f7a34'), moss: '#7da447', eye: '#ffd35a' },
  ['eye'],
  (part, k, m) => {
    const hips = part('hips', null, [14, 5, 12], [7, 0, 6], [0, 9, 0]);
    hips.box(1, 0, 1, 12, 4, 10, 'bark');
    for (const s of [-1, 1]) {
      const leg = part(s < 0 ? 'legL' : 'legR', 'hips', [7, 10, 10], [3, 9, 5], [7 + s * 4, 0, 6]);
      leg.box(1, 2, 2, 5, 9, 7, 'barkD').box(0, 0, 1, 6, 2, 9, 'bark');
    }
    const torso = part('torso', 'hips', [18, 20, 14], [9, 0, 7], [7, 4, 6]);
    torso.ell(8.5, 9, 6.5, 7.5, 10, 6, 'bark').box(3, 14, 2, 14, 19, 11, 'bark').box(4, 3, 12, 6, 12, 12, 'moss');
    // lice je u deblu
    torso.box(5, 13, 11, 7, 15, 13, 'barkD').box(10, 13, 11, 12, 15, 13, 'barkD').box(5, 14, 12, 6, 14, 13, 'eye').box(11, 14, 12, 12, 14, 13, 'eye').box(6, 9, 12, 11, 10, 12, 'barkD');
    const crown = part('head', 'torso', [24, 18, 20], [12, 0, 10], [9, 17, 6]);
    // krosnja od vise grozdova, ne jedna lopta
    crown.ell(11.5, 7, 9.5, 7, 6, 6.5, 'leaf').ell(5, 5, 11, 4.5, 4, 4.5, 'leafD').ell(18.5, 6, 10, 4.5, 4.5, 4.5, 'leaf').ell(8, 12, 7, 4.5, 4.5, 4.5, 'leafL').ell(15.5, 13, 9, 4, 4, 4, 'leaf').ell(12, 4, 4, 5, 4, 3.5, 'leafD');
    if (k === 1) (mottle(crown.p, 'leaf', 'leafD', 'leafL', 0.2), mottle(torso.p, 'bark', 'barkD', 'barkL', 0.15));
    for (const s of [-1, 1]) {
      const arm = part(s < 0 ? 'armL' : 'armR', 'torso', [8, 22, 9], [4, 20, 4], [9 + s * 10, 16, 7]);
      arm.box(2, 5, 2, 5, 21, 6, 'bark').box(0, 0, 1, 1, 6, 3, 'barkD').box(3, 0, 5, 4, 6, 7, 'barkD').box(6, 1, 1, 7, 6, 3, 'barkD').box(1, 15, 1, 6, 18, 7, 'leaf');
    }
    addAnims(
      m,
      {
        idle: { dur: 2.6, keys: { torso: cyc({ rx: 0 }, { rx: 3 }), head: cyc({ rz: -3 }, { rz: 3 }), armL: cyc({ rz: -8 }, { rz: -13 }), armR: cyc({ rz: 8 }, { rz: 13 }) } },
        walk: { dur: 1.1, keys: { hips: cyc({ y: 0, rz: -3 }, { y: 1, rz: 0 }, { y: 0, rz: 3 }, { y: 1, rz: 0 }), legL: cyc({ rx: 24 }, { rx: -24 }), legR: cyc({ rx: -24 }, { rx: 24 }), armL: cyc({ rx: -20, rz: -8 }, { rx: 20, rz: -8 }), armR: cyc({ rx: 20, rz: 8 }, { rx: -20, rz: 8 }) } },
        attack: { dur: 0.9, loop: false, hit: 0.55, keys: { torso: [[0, { rx: 0 }], [0.35, { rx: -12 }], [0.55, { rx: 20 }], [1, { rx: 0 }]], armL: [[0, { rx: 0 }], [0.35, { rx: -160 }], [0.55, { rx: -50 }], [1, { rx: 0 }]], armR: [[0, { rx: 0 }], [0.35, { rx: -160 }], [0.55, { rx: -50 }], [1, { rx: 0 }]] } },
        cast: { dur: 1.2, loop: false, hit: 0.6, keys: { hips: [[0, { y: 0 }], [0.6, { y: -2 }], [1, { y: 0 }]], armL: [[0, { rx: 0 }], [0.6, { rx: -70, rz: 20 }], [1, { rx: 0 }]], armR: [[0, { rx: 0 }], [0.6, { rx: -70, rz: -20 }], [1, { rx: 0 }]] } },
      },
      1 / k,
    );
  },
);

export const mora = scaled(
  'mora',
  0.055,
  { name: 'Mora' },
  { ...fam('veil', '#4b3a63'), ...fam('skin', '#b7a9c9'), ...fam('hair', '#1c1626'), eye: '#ff5ad0' },
  ['eye'],
  (part, k, m) => {
    const body = part('hips', null, [18, 24, 14], [9, 12, 7], [0, 16, 0]);
    for (let y = 0; y < 24; y += k) {
      const w = 2.5 + Math.min(6, (24 - Math.abs(y - 15)) * 0.32);
      body.ell(8.5, y, 6.5, w, k, w * 0.75, y < 6 ? 'veilD' : 'veil');
    }
    const head = part('head', 'hips', [14, 16, 14], [7, 2, 7], [9, 23, 7]);
    head.ell(6.5, 7, 6.5, 5.6, 6.2, 5.6, 'skin').ell(6.5, 8.5, 4.5, 6.4, 7, 5, 'hair').box(1, 0, 1, 12, 5, 4, 'hair');
    head.box(3, 6, 11, 5, 7, 12, 'eye').box(8, 6, 11, 10, 7, 12, 'eye').box(5, 2, 11, 8, 3, 12, 'hairD');
    for (const s of [-1, 1]) {
      const arm = part(s < 0 ? 'armL' : 'armR', 'hips', [5, 6, 18], [2, 4, 1], [9 + s * 7, 18, 8]);
      arm.box(1, 2, 0, 3, 4, 11, 'veil').box(1, 2, 12, 3, 3, 14, 'skin').box(0, 1, 15, 0, 2, 17, 'skinL').box(2, 1, 15, 2, 2, 17, 'skinL').box(4, 1, 15, 4, 2, 17, 'skinL');
    }
    addAnims(
      m,
      {
        idle: { dur: 1.8, keys: { hips: cyc({ y: 0, rx: 6 }, { y: 2.5, rx: 10 }), head: cyc({ ry: -10 }, { ry: 10 }), armL: cyc({ rx: 10 }, { rx: 22 }), armR: cyc({ rx: 22 }, { rx: 10 }) } },
        walk: { dur: 0.9, keys: { hips: cyc({ y: 0, rx: 24 }, { y: 2, rx: 30 }), armL: cyc({ rx: -6 }, { rx: 8 }), armR: cyc({ rx: 8 }, { rx: -6 }) } },
        attack: { dur: 0.6, loop: false, hit: 0.5, keys: { hips: [[0, { rx: 10 }], [0.5, { rx: 40, z: 5 }], [1, { rx: 10 }]], armL: [[0, { rx: 0 }], [0.3, { rx: -70 }], [0.5, { rx: 35 }], [1, { rx: 0 }]], armR: [[0, { rx: 0 }], [0.3, { rx: -70 }], [0.5, { rx: 35 }], [1, { rx: 0 }]] } },
      },
      1 / k,
    );
  },
);
