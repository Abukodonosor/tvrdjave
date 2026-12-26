// Vojnici pohoda: strazar i avet zidara (neprijatelji), pa tri nivoa nase vojske. Isti kostur, razlicite boje i oprema.
import { model } from '../../../engine/voxel/builder.js';
import { fam, cyc, addAnims } from './kit.js';

const ANIMS = {
  idle: {
    dur: 1.6,
    keys: {
      torso: cyc({ rx: 0 }, { rx: 4 }),
      head: cyc({ ry: -6 }, { ry: 6 }),
      armL: cyc({ rx: -30 }, { rx: -34 }),
      armR: cyc({ rx: -20 }, { rx: -26 }),
    },
  },
  walk: {
    dur: 0.6,
    keys: {
      hips: cyc({ y: 0 }, { y: 1 }, { y: 0 }, { y: 1 }),
      legL: cyc({ rx: 30 }, { rx: -30 }),
      legR: cyc({ rx: -30 }, { rx: 30 }),
      torso: cyc({ rx: 7, ry: 5 }, { rx: 7, ry: -5 }),
      armL: cyc({ rx: -36 }, { rx: -26 }),
      armR: cyc({ rx: -10 }, { rx: -36 }),
    },
  },
  attack: {
    dur: 0.6,
    loop: false,
    hit: 0.5,
    keys: {
      torso: [
        [0, { rx: 0 }],
        [0.3, { rx: -8, ry: 20 }],
        [0.5, { rx: 18, ry: -16 }],
        [1, { rx: 0 }],
      ],
      armR: [
        [0, { rx: -20 }],
        [0.3, { rx: -140 }],
        [0.5, { rx: -50 }],
        [1, { rx: -20 }],
      ],
      armL: [
        [0, { rx: -30 }],
        [0.5, { rx: -10 }],
        [1, { rx: -30 }],
      ],
    },
  },
};

export function soldier(id, name, c, o = {}) {
  const palette = {
    ...fam('skin', c.skin ?? '#d09a70'),
    ...fam('cloth', c.cloth),
    ...fam('metal', c.metal),
    ...fam('shield', c.shield),
    wood: '#6b4a2b',
    boot: '#3e2a20',
    eye: c.eye ?? '#1b1420',
    trim: c.trim,
  };
  // k = 1 pun model, k = 2 horda (pola rezolucije)
  const build = (m, k) => {
    const q = v => Math.max(1, Math.round(v / k)),
      at = v => v.map(n => n / k);
    const part = (n, parent, size, pivot, pos) =>
      m.part(n, { ...(parent ? { parent } : {}), size: size.map(q), pivot: at(pivot), at: at(pos) });
    const box = (p, x0, y0, z0, x1, y1, z1, col) =>
      p.box(...[x0, y0, z0].map(v => Math.floor(v / k)), ...[x1, y1, z1].map(v => Math.floor(v / k)), col);
    const hips = part('hips', null, [10, 4, 8], [5, 0, 4], [0, 8, 0]);
    if (k === 1) hips.box(0, 0, 0, 9, 3, 7, 'cloth').box(0, 3, 0, 9, 3, 7, 'boot');
    for (const s of [-1, 1]) {
      const leg = part(s < 0 ? 'legL' : 'legR', 'hips', [4, 8, 6], [2, 8, 3], [5 + s * 2.5, 0, 4]);
      box(leg, 0, 3, 1, 3, 7, 4, 'clothD');
      box(leg, 0, 0, k === 1 ? 0 : 1, 3, 2, k === 1 ? 5 : 4, 'boot');
    }
    const torso = part('torso', 'hips', [14, 10, 10], [7, 0, 5], [5, 4, 4]);
    box(torso, 1, 0, 1, 12, 9, 8, o.armor ? 'metal' : 'cloth');
    if (k === 1) box(torso, 4, 0, 8, 9, 7, 9, o.armor ? 'metalL' : 'clothL');
    if (k === 1) torso.box(1, 8, 1, 12, 9, 8, 'trim').box(6, 2, 9, 7, 7, 9, 'trim');
    const head = part('head', 'torso', [10, 12, 10], [5, 0, 5], [7, 10, 5]);
    box(head, 1, 0, 1, 8, 7, 8, 'skin');
    if (k === 1) head.box(2, 4, 9, 3, 4, 9, 'eye').box(6, 4, 9, 7, 4, 9, 'eye');
    box(head, 0, 6, 0, 9, 9, 9, o.helmet ? 'metal' : 'clothD');
    if (o.helmet && k === 1) head.box(4, 10, 3, 5, 11, 6, 'trim').box(4, 2, 9, 5, 6, 9, 'metalD');
    // leva ruka nosi stit, desna oruzje (jedan deo po ruci, da horda ostane jeftina)
    const armL = part('armL', 'torso', [10, 14, 12], [6, 12, 3], [-1.5, 8, 4]);
    if (k === 1 || o.shield === false) box(armL, 4, 2, 1, 7, 13, 4, o.armor ? 'metalD' : 'clothL');
    if (o.shield !== false) {
      box(armL, 0, 0, 6, 9, 11, 7, 'shield');
      if (k === 1) armL.box(4, 0, 8, 5, 11, 8, 'trim').box(0, 5, 8, 9, 6, 8, 'trim');
    }
    const armR = part('armR', 'torso', [6, 14, 26], [3, 12, 5], [15, 8, 4]);
    box(armR, 1, 2, 3, 4, 13, 6, o.armor ? 'metalD' : 'clothL');
    if (o.stone) box(armR, 0, 0, 4, 5, 5, 11, 'metalD');
    else if (o.bow) {
      // luk stoji uspravno ispred sake: luk, vrhovi i tetiva
      box(armR, 2, 0, 9, 3, 13, 10, 'wood');
      box(armR, 2, 0, 6, 3, 1, 8, 'wood');
      box(armR, 2, 12, 6, 3, 13, 8, 'wood');
      if (k === 1) armR.box(2, 2, 6, 2, 11, 6, 'trim').box(2, 6, 6, 2, 6, 17, 'metalL');
    } else if (o.flag) {
      box(armR, 2, 2, 1, 3, 3, 25, 'wood');
      box(armR, 2, 4, 14, 3, 13, 24, 'cloth');
      if (k === 1) armR.box(2, 4, 14, 3, 4, 24, 'trim').box(2, 13, 14, 3, 13, 24, 'trim').box(2, 7, 18, 3, 10, 21, 'trim');
    } else {
      box(armR, 2, 2, 1, 3, 3, 20, 'wood');
      box(armR, 1, 1, 18, 4, 4, 25, 'metalL');
    }
    addAnims(m, ANIMS, 1 / k);
  };
  return model(
    id,
    {
      voxel: 0.052,
      meta: { name, group: 'monsters', ...(o.ally ? { summon: true } : {}) },
      palette,
      ...(o.glow ? { glow: ['eye'] } : {}),
    },
    m => {
      build(m, 1);
      m.lod('horde', { voxel: 0.13 }, l => build(l, 2.5));
    },
  );
}

export const strazar = soldier(
  'strazar',
  'Stražar',
  { cloth: '#7a2a2e', metal: '#7d8590', shield: '#8e3036', trim: '#c79a3e' },
  { helmet: true },
);
export const avet = soldier(
  'avet-zidara',
  'Avet zidara',
  { cloth: '#5f8f96', metal: '#8a8f94', shield: '#6fa8ae', trim: '#cfeef0', skin: '#a9dcdf', eye: '#eaffff' },
  { shield: false, stone: true, glow: true },
);
export const vojnik1 = soldier(
  'vojnik-1',
  'Seljak',
  { cloth: '#8b7a55', metal: '#9aa0a6', shield: '#7a5a38', trim: '#d8c79a' },
  { ally: true, shield: false },
);
export const vojnik2 = soldier(
  'vojnik-2',
  'Oklopnik',
  { cloth: '#2f5fa8', metal: '#a4adb8', shield: '#2f5fa8', trim: '#e6d38a' },
  { ally: true, helmet: true },
);
export const vojnik3 = soldier(
  'vojnik-3',
  'Vitez',
  { cloth: '#2c4f9c', metal: '#d3b45a', shield: '#e8e2d0', trim: '#b8323a' },
  { ally: true, helmet: true, armor: true },
);
