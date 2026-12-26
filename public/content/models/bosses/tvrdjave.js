// Modeli gospodara pet tvrdjava: zajednicki ljudski kostur (~58 voxela), a svaki ima svoje kape, bradu, oruzje i boje.
import { model } from '../../../engine/voxel/builder.js';
import { tones, ragBottom } from './kit.js';

const K = (...v) => v; // citljiviji kljucevi: K([t, poza], ...)
const swing = (a, b) => K([0, a], [0.5, b]);

export function human(id, name, colors, o, draw) {
  return model(
    id,
    {
      voxel: 0.062,
      meta: { name, group: 'bosses' },
      palette: {
        ...tones({
          skin: '#cf9468',
          cloth: '#7a2f34',
          under: '#d9c9a6',
          trim: '#d9a83e',
          cloak: '#3a2d3c',
          boot: '#4a3022',
          steel: '#aab4c0',
          hair: '#2a1d18',
          wood: '#6b4a2b',
          ...colors,
        }),
        eye: o.eye ?? '#1b1420',
        white: '#ffffff',
        glow: o.glowColor ?? '#ffd76a',
      },
      glow: ['glow', ...(o.eyesGlow ? ['eye'] : [])],
    },
    m => {
      const hips = m.part('hips', { size: [18, 6, 12], pivot: [9, 0, 6], at: [0, 17, 0] });
      hips.box(1, 0, 1, 16, 5, 10, 'cloth').box(1, 4, 1, 16, 5, 10, 'trim').box(7, 3, 11, 10, 5, 11, 'trimL');
      for (const side of [-1, 1]) {
        const leg = m.part(side < 0 ? 'legL' : 'legR', {
          parent: 'hips',
          size: [8, 18, 11],
          pivot: [4, 17.5, 5],
          at: [9 + side * 4.3, 0.5, 6],
        });
        leg.box(1, 5, 2, 6, 17, 8, 'cloth').box(1, 5, 2, 6, 6, 8, 'clothD');
        leg.box(0, 0, 1, 7, 6, 9, 'boot').box(1, 0, 10, 6, 2, 10, 'bootL').box(0, 6, 1, 7, 6, 9, 'trim');
      }
      const torso = m.part('torso', { parent: 'hips', size: [24, 20, 16], pivot: [12, 0, 7], at: [9, 5, 6] });
      torso
        .ellipsoid(12, 9, 7.5, o.slim ? 7.6 : 10.5, 10.5, o.slim ? 5.4 : 6.6, 'cloth')
        .box(o.slim ? 5 : 3, 12, 3, o.slim ? 18 : 20, 17, 11, 'cloth')
        .box(o.slim ? 7 : 4, 0, 2, o.slim ? 16 : 19, 4, 12, 'cloth');
      torso
        .paint(9, 0, 11, 14, 18, 15, 'under')
        .paint(8, 0, 10, 8, 18, 15, 'trim')
        .paint(15, 0, 10, 15, 18, 15, 'trim');
      torso
        .box(o.slim ? 5 : 3, 17, 3, o.slim ? 18 : 20, 18, 11, 'trim')
        .paint(0, 0, 0, 3, 16, 15, 'clothD', 'cloth')
        .paint(20, 0, 0, 23, 16, 15, 'clothD', 'cloth');
      if (o.robe) {
        // suknja do zemlje, visi sa kukova
        const robe = m.part('robe', { parent: 'hips', size: [22, 20, 17], pivot: [11, 19, 8], at: [9, 3, 6] });
        for (let y = 0; y < 20; y++)
          robe.ellipsoid(10.5, y, 8, 11 - y * (o.slim ? 0.3 : 0.18), 1.3, 8.6 - y * (o.slim ? 0.2 : 0.14), y < 2 ? 'trim' : 'cloth');
        for (let x = 2; x < 21; x += 4) robe.paint(x, 2, 0, x, 18, 16, 'clothD', 'cloth');
        robe.paint(8, 2, 12, 13, 18, 16, 'under', 'cloth');
      }
      const cloak = m.part('cloak', { parent: 'torso', size: [22, 32, 2], pivot: [11, 31, 1], at: [12, 18, 1] });
      cloak
        .box(0, 0, 0, 21, 31, 1, 'cloak')
        .box(0, 0, 0, 1, 31, 1, 'cloakK')
        .box(20, 0, 0, 21, 31, 1, 'cloakK')
        .box(2, 29, 0, 19, 31, 1, 'trim');
      for (let x = 4; x < 20; x += 4) cloak.box(x, 0, 0, x, 28, 0, 'cloakD');
      ragBottom(cloak, o.rag ?? 3, id.length);
      const face = (n, at) => {
        const h = m.part(n, { parent: 'torso', size: [16, 20, 16], pivot: [8, 0, 7], at });
        h.ellipsoid(7.5, 7, 7, 6.6, 7, 6.4, 'skin').box(2, 1, 2, 13, 4, 11, 'skin');
        h.box(3, 7, 13, 5, 8, 13, 'white')
          .box(10, 7, 13, 12, 8, 13, 'white')
          .box(4, 7, 14, 5, 8, 14, 'eye')
          .box(10, 7, 14, 11, 8, 14, 'eye');
        h.box(3, 9, 13, 6, 10, 14, 'hair').box(9, 9, 13, 12, 10, 14, 'hair').box(7, 4, 13, 8, 7, 15, 'skinL');
        if (o.slim) h.box(6, 2, 13, 9, 2, 14, 'trimD').box(3, 9, 14, 6, 9, 14, 'hairK').box(9, 9, 14, 12, 9, 14, 'hairK');
        h.box(5, 2, 13, 10, 2, 13, 'skinK').ellipsoid(7.5, 9.5, 4, 7, 6, 4.6, 'hair');
        return h;
      };
      const head = face('head', [12, 18, 8]);
      const arms = {};
      for (const side of [-1, 1]) {
        const R = side > 0,
          a = m.part(R ? 'armR' : 'armL', {
            parent: 'torso',
            size: [10, 22, 10],
            pivot: [5, 20, 5],
            at: [12 + side * (o.slim ? 9.5 : 13), 16, 7],
          });
        if (o.slim) a.ellipsoid(4.5, 17, 4.5, 3.4, 3, 3.4, 'cloth').box(3, 7, 3, 6, 16, 6, 'cloth').ellipsoid(4.5, 8, 4.5, 4, 3, 4, 'cloth').box(2, 6, 2, 7, 6, 7, 'trim');
        else
          a.ellipsoid(4.5, 17, 4.5, 4.8, 4, 4.8, o.plate ? 'steel' : 'cloth')
            .box(1, 7, 1, 8, 16, 8, 'cloth')
            .box(1, 7, 1, 8, 8, 8, 'trim');
        a.box(2, 0, 2, 7, 6, 7, 'skin')
          .box(2, 0, 2, 7, 0, 7, 'skinD')
          .paint(R ? 8 : 0, 0, 0, R ? 9 : 1, 19, 9, 'clothD', 'cloth');
        arms[R ? 'R' : 'L'] = a;
      }
      draw({ m, hips, torso, head, cloak, arms, face });
      const heads = o.heads ?? ['head'];
      const each = f => Object.fromEntries(heads.map((n, i) => [n, f(i)]));
      const W0 = o.hold ?? { rx: 55 };
      m.anim('idle', {
        dur: 2.2,
        keys: {
          hips: swing({ y: 0 }, { y: -0.7 }),
          torso: swing({ rx: 0 }, { rx: 3 }),
          ...each(i => swing({ ry: -7 + i * 4 }, { ry: 7 - i * 3 })),
          armL: swing({ rx: -6, rz: -9 }, { rx: 2, rz: -12 }),
          armR: swing({ rx: -18, rz: 9 }, { rx: -24, rz: 11 }),
          weapon: swing(W0, W0),
          cloak: swing({ rx: 4 }, { rx: 9 }),
        },
      });
      m.anim('walk', {
        dur: 0.9,
        keys: {
          hips: K([0, { y: 0 }], [0.25, { y: 1.3 }], [0.5, { y: 0 }], [0.75, { y: 1.3 }]),
          legL: swing({ rx: 26 }, { rx: -26 }),
          legR: swing({ rx: -26 }, { rx: 26 }),
          torso: swing({ rx: 5, ry: 6 }, { rx: 5, ry: -6 }),
          armL: swing({ rx: -26, rz: -9 }, { rx: 24, rz: -9 }),
          armR: swing({ rx: -8, rz: 9 }, { rx: -32, rz: 9 }),
          weapon: swing(W0, W0),
          cloak: swing({ rx: 14 }, { rx: 22 }),
        },
      });
      m.anim('attack', {
        dur: 0.85,
        loop: false,
        hit: 0.55,
        keys: {
          torso: K([0, { rx: 0 }], [0.35, { rx: -12, ry: 26 }], [0.55, { rx: 20, ry: -20 }], [1, { rx: 0 }]),
          armR: K(
            [0, { rx: -18, rz: 9 }],
            [0.35, { rx: -150, rz: 40 }],
            [0.55, { rx: -45, rz: -8 }],
            [1, { rx: -18, rz: 9 }],
          ),
          armL: K([0, { rz: -9 }], [0.35, { rx: -45, rz: -30 }], [0.55, { rx: 25, rz: -15 }], [1, { rz: -9 }]),
          weapon: K([0, W0], [0.35, { rx: 60 }], [0.55, { rx: 40 }], [1, W0]),
          cloak: K([0, { rx: 6 }], [0.55, { rx: 34 }], [1, { rx: 6 }]),
        },
      });
      m.anim('cast', {
        dur: 1.2,
        loop: false,
        hit: 0.6,
        keys: {
          hips: K([0, { y: 0 }], [0.6, { y: 1.5 }], [1, { y: 0 }]),
          torso: K([0, { rx: 0 }], [0.6, { rx: -14 }], [0.85, { rx: -12 }], [1, { rx: 0 }]),
          ...each(() => K([0, { rx: 0 }], [0.6, { rx: -18 }], [1, { rx: 0 }])),
          armL: K([0, { rz: -9 }], [0.6, { rx: -150, rz: -35 }], [0.85, { rx: -150, rz: -35 }], [1, { rz: -9 }]),
          armR: K(
            [0, { rx: -18, rz: 9 }],
            [0.6, { rx: -150, rz: 35 }],
            [0.85, { rx: -150, rz: 35 }],
            [1, { rx: -18, rz: 9 }],
          ),
          weapon: K([0, W0], [0.6, { rx: 100 }], [0.85, { rx: 100 }], [1, W0]),
          cloak: K([0, { rx: 4 }], [0.6, { rx: 28 }], [1, { rx: 4 }]),
        },
      });
    },
  );
}

// oruzje: kriva sablja, topuz, zezlo (secivo napred, +z)
export const weapon = (m, size, pivot) => m.part('weapon', { parent: 'armR', size, pivot, at: [5, 3, 5] });
export function saber(m, col = 'steel') {
  const w = weapon(m, [6, 14, 36], [3, 3, 3]);
  w.box(2, 2, 0, 3, 4, 6, 'wood').box(0, 1, 7, 5, 5, 7, 'trim');
  for (let z = 8; z < 36; z++) {
    const lift = Math.round(((z - 8) / 28) ** 2 * 7);
    w.box(2, 2 + lift, z, 3, 5 + lift - (z > 33 ? 2 : 0), z, col).box(2, 2 + lift, z, 3, 2 + lift, z, `${col}L`);
  }
}
export function mace(m) {
  const w = weapon(m, [12, 12, 34], [6, 6, 3]);
  w.box(5, 5, 0, 6, 6, 24, 'wood').box(4, 4, 6, 7, 7, 7, 'trim').ellipsoid(5.5, 5.5, 27, 5, 5, 5.5, 'steel');
  for (const [x, y] of [
    [0, 5],
    [11, 5],
    [5, 0],
    [5, 11],
  ])
    w.box(x, y, 26, Math.min(11, x + 1), Math.min(11, y + 1), 28, 'steelL');
}
export function turban(head, plume) {
  head
    .ellipsoid(7.5, 14, 7, 7.8, 4.2, 7.6, 'under')
    .box(5, 17, 4, 10, 19, 9, 'cloth')
    .box(6, 13, 14, 9, 16, 14, 'trim');
  for (let x = 1; x < 15; x += 3) head.paint(x, 11, 0, x, 17, 15, 'underD', 'under');
  if (plume) head.box(7, 16, 13, 8, 19, 13, 'trimL');
}
export const beard = (head, len, c = 'hair') => {
  head.ellipsoid(7.5, 1.5, 9.5, 6, 3.4, 4.6, c).box(4, 4, 13, 11, 4, 14, c);
  if (len) head.box(5, 0, 12, 10, 1, 14, `${c}D`);
};

const pasa = () => human(
  'golubacki-pasa',
  'Golubački paša',
  { cloth: '#1f6a72', cloak: '#7b1f2a', under: '#efe4c8' },
  {},
  ({ m, head, hips }) => {
    turban(head, true);
    beard(head, true);
    hips.ellipsoid(8.5, 3, 7, 9, 3.4, 5, 'clothD'); // stomak
    saber(m);
  },
);
const porcaM = () => human(
  'porca',
  'Porča od Avale',
  { cloth: '#8a3b1f', cloak: '#5c4a35', under: '#c9b48c', skin: '#b9794e' },
  { rag: 7, plate: true },
  ({ m, head, torso }) => {
    head
      .ellipsoid(7.5, 13.5, 7, 7.2, 4.5, 7, 'steel')
      .box(1, 11, 2, 14, 11, 12, 'trim')
      .box(7, 17, 6, 8, 19, 7, 'trimL');
    beard(head, true);
    head.box(1, 4, 13, 14, 5, 14, 'hair');
    torso.paint(4, 6, 10, 19, 14, 15, 'steelD', 'cloth').ellipsoid(12, 17.5, 4, 9, 2, 3.5, 'hair');
    mace(m);
  },
);
const trojanM = () => human(
  'car-trojan',
  'Car Trojan',
  { cloth: '#3b2a5c', cloak: '#1c1730', skin: '#8f8aa0', under: '#6f5f9a', hair: '#1a1626', trim: '#b9a24a' },
  { eye: '#ff4a3a', eyesGlow: true, robe: true, rag: 6, heads: ['head', 'headL', 'headR'] },
  ({ m, head, face }) => {
    const all = [head, face('headL', [2, 15, 7]), face('headR', [22, 15, 7])];
    for (const h of all) {
      beard(h, true);
      h.box(2, 12, 3, 13, 13, 11, 'trim'); // kruna
      for (const x of [2, 5, 7, 10, 13]) h.box(x, 14, 11, x, 16, 11, 'trimL');
      h.box(0, 9, 5, 1, 13, 7, 'skin')
        .box(14, 9, 5, 15, 13, 7, 'skin')
        .box(0, 14, 6, 0, 16, 6, 'skinD')
        .box(15, 14, 6, 15, 16, 6, 'skinD'); // kozje usi
    }
    const w = weapon(m, [8, 8, 34], [4, 4, 12]);
    w.box(3, 3, 0, 4, 4, 28, 'wood').ellipsoid(3.5, 3.5, 30, 3.4, 3.4, 3.4, 'glow').box(2, 2, 26, 5, 5, 26, 'trim');
  },
);
const prijezdaM = () => human(
  'prijezda',
  'Vojvoda Prijezda',
  {
    cloth: '#4a6f93',
    cloak: '#a9bfd6',
    skin: '#b9d2e2',
    under: '#dfeaf4',
    hair: '#e4eef6',
    steel: '#bfd4e6',
    trim: '#e9d9a0',
  },
  { eye: '#7fe8ff', eyesGlow: true, plate: true, rag: 10 },
  ({ m, head, torso }) => {
    head
      .ellipsoid(7.5, 12, 7, 7.4, 5.6, 7.2, 'steel')
      .box(7, 16, 6, 8, 19, 7, 'trimL')
      .box(0, 10, 2, 15, 11, 12, 'trim');
    head.box(7, 5, 14, 8, 11, 15, 'steelD');
    beard(head, true);
    torso.paint(3, 3, 9, 20, 16, 15, 'steel', 'cloth').box(10, 8, 14, 13, 13, 15, 'trim');
    saber(m, 'under');
  },
);
const jerinaM = () => human(
  'jerina',
  'Prokleta Jerina',
  { cloth: '#6a1530', cloak: '#241019', skin: '#dfc6b4', under: '#c79a3a', hair: '#1a0f14', trim: '#e2b84a' },
  { eye: '#ff5a3a', eyesGlow: true, robe: true, slim: true, rag: 5, glowColor: '#ff7a3a', hold: { rx: 40 } },
  ({ m, head }) => {
    head.ellipsoid(7.5, 5, 3, 7, 8, 3.6, 'hair'); // duga kosa
    head.box(2, 12, 2, 13, 13, 12, 'trim').box(3, 14, 3, 12, 14, 11, 'cloth');
    for (const x of [2, 5, 7, 10, 13]) head.box(x, 14, 12, x, x === 7 ? 19 : 17, 12, 'trimL').set(x, 15, 13, 'glow');
    head.box(6, 2, 13, 9, 2, 14, 'cloth').box(0, 3, 6, 0, 7, 8, 'trim').box(15, 3, 6, 15, 7, 8, 'trim');
    const w = weapon(m, [8, 8, 30], [4, 4, 10]);
    w.box(3, 3, 0, 4, 4, 24, 'trim')
      .ellipsoid(3.5, 3.5, 26, 3, 3, 3, 'glow')
      .box(1, 3, 22, 6, 4, 22, 'trimL')
      .box(3, 1, 22, 4, 6, 22, 'trimL');
  },
);

const vojskovodjaM = () => human(
  'carski-vojskovodja',
  'Carski vojskovođa',
  { cloth: '#8c1f2b', cloak: '#1f5b3a', under: '#f1ead6', trim: '#e0b34a' },
  { plate: true },
  ({ m, head, torso }) => {
    turban(head, true);
    beard(head, false);
    torso.paint(4, 4, 10, 19, 15, 15, 'steel', 'cloth').box(10, 8, 14, 13, 12, 15, 'trim');
    saber(m);
  },
);

const agaM = () => human(
  'janjicarski-aga',
  'Janjičarski aga',
  { cloth: '#2f6b3f', cloak: '#b5402f', under: '#f3ead2', trim: '#d9a83e' },
  {},
  ({ m, head, torso }) => {
    // visoka bela kapa sa peskom niz ledja
    head.box(2, 11, 2, 13, 19, 12, 'under').box(3, 6, 0, 12, 18, 1, 'underD').box(2, 11, 13, 13, 12, 13, 'trim').box(7, 13, 13, 8, 18, 13, 'trimL');
    head.box(3, 4, 13, 12, 5, 14, 'hair');
    torso.box(4, 2, 12, 19, 3, 13, 'trim');
    saber(m);
  },
);
const savaM = () => human(
  'sava-savanovic',
  'Sava Savanović',
  { cloth: '#4a4136', cloak: '#17131a', skin: '#c9cfc4', under: '#e9e3d3', hair: '#d9d9d4', trim: '#7a1d24' },
  { eye: '#ff3a2e', eyesGlow: true, rag: 12, hold: { rx: 30 } },
  ({ m, head }) => {
    head.box(1, 12, 1, 14, 17, 12, 'cloakD').box(1, 12, 1, 14, 12, 13, 'cloak'); // subara
    head.box(3, 4, 13, 12, 5, 14, 'hair').box(5, 1, 14, 5, 2, 14, 'white').box(10, 1, 14, 10, 2, 14, 'white');
    const w = weapon(m, [4, 4, 30], [2, 2, 10]);
    w.box(1, 1, 0, 2, 2, 28, 'wood').box(0, 0, 27, 3, 3, 29, 'trim');
  },
);
const vesticaM = () => human(
  'vestica',
  'Veštica',
  { cloth: '#3d2f4f', cloak: '#20301f', skin: '#a9b887', under: '#6f7f4a', hair: '#cfd0c0', trim: '#8c5fb0' },
  { eye: '#e8ff5a', eyesGlow: true, robe: true, slim: true, rag: 9, glowColor: '#a8ff5a', hold: { rx: 60 } },
  ({ m, head }) => {
    head.ellipsoid(7.5, 6, 3, 7.4, 8, 3.6, 'hair').box(1, 10, 1, 14, 13, 12, 'trim').box(2, 13, 2, 13, 14, 11, 'trimD'); // marama
    head.box(7, 3, 14, 8, 6, 15, 'skinL').box(6, 0, 12, 9, 1, 14, 'skinD');
    const w = weapon(m, [8, 8, 36], [4, 4, 14]);
    w.box(3, 3, 6, 4, 4, 35, 'wood').ellipsoid(3.5, 3.5, 4, 3.4, 3.4, 4, 'under').box(2, 2, 8, 5, 5, 8, 'glow');
  },
);
const majstorM = () => human(
  'protomajstor',
  'Avet protomajstora',
  { cloth: '#6d8f94', cloak: '#8fb4b8', skin: '#bfe6e8', under: '#d8f0f0', hair: '#eefafa', trim: '#c9b98a', steel: '#9aa7a8' },
  { eye: '#ffffff', eyesGlow: true, rag: 14 },
  ({ m, head, torso }) => {
    head.box(1, 11, 1, 14, 13, 12, 'cloth').box(1, 11, 13, 14, 11, 14, 'trim');
    beard(head, true);
    torso.box(5, 0, 12, 18, 11, 13, 'trimD').box(7, 3, 14, 10, 5, 14, 'trimK'); // kozna kecelja
    const w = weapon(m, [14, 10, 32], [7, 5, 3]);
    w.box(6, 4, 0, 7, 5, 26, 'wood').box(1, 1, 22, 12, 8, 30, 'steel').box(1, 1, 30, 12, 8, 30, 'steelL');
  },
);

const balackoM = () => human(
  'balacko',
  'Balačko vojvoda',
  { cloth: '#5a2320', cloak: '#1d1a22', skin: '#b98a6a', under: '#8d8f98', hair: '#141116', trim: '#b8793a', steel: '#5f6773' },
  { eye: '#ffb03a', eyesGlow: true, plate: true, rag: 8, heads: ['head', 'headL', 'headR'], glowColor: '#7fdcff' },
  ({ m, head, torso, face }) => {
    const L = face('headL', [1, 15, 7]),
      R = face('headR', [23, 15, 7]);
    for (const h of [head, L, R]) {
      h.ellipsoid(7.5, 13, 7, 7.3, 4.6, 7.2, 'steel').box(1, 11, 2, 14, 11, 12, 'trim');
      beard(h, true);
      for (const x of [2, 12]) h.box(x, 15, 6, x + 1, 19, 7, 'trimL'); // rogovi na slemu
    }
    L.box(5, 2, 14, 10, 3, 15, 'trimL'); // usta iz kojih bije plamen
    R.box(5, 2, 14, 10, 3, 15, 'glow'); // usta iz kojih duva led
    torso.paint(4, 4, 10, 19, 15, 15, 'steelD', 'cloth').box(10, 7, 14, 13, 13, 15, 'trim');
    mace(m);
  },
);
const todorM = () => human(
  'veliki-todor',
  'Veliki Todor',
  { cloth: '#2c3340', cloak: '#0f1218', skin: '#5b4636', under: '#a5aebb', hair: '#0d0c10', trim: '#7fa0c0', boot: '#1c1a1a' },
  { eye: '#8fe6ff', eyesGlow: true, rag: 14, hold: { rx: 35 } },
  ({ m, head }) => {
    // konjska glava: duga njuska, usi i griva
    head.box(4, 1, 12, 11, 7, 15, 'skin').box(4, 1, 15, 11, 5, 15, 'skinD').box(5, 3, 15, 6, 4, 15, 'hairK').box(9, 3, 15, 10, 4, 15, 'hairK');
    for (const x of [3, 10]) head.box(x, 14, 6, x + 2, 19, 8, 'skin').box(x + 1, 14, 8, x + 1, 18, 8, 'skinD');
    head.box(6, 4, 0, 9, 18, 4, 'hair').box(6, 15, 4, 9, 18, 11, 'hair');
    const w = weapon(m, [4, 4, 36], [2, 2, 8]);
    w.box(1, 1, 0, 2, 2, 30, 'wood').box(0, 0, 29, 3, 3, 35, 'steel').box(1, 1, 35, 2, 2, 35, 'steelL');
  },
);

const vidosavaM = () => human(
  'vidosava',
  'Nevera Vidosava',
  { cloth: '#8a5a1f', cloak: '#3a1016', skin: '#e6c4a8', under: '#e9d7a8', hair: '#5a2412', trim: '#ffb84a' },
  { eye: '#ff7a2a', eyesGlow: true, robe: true, slim: true, rag: 6, glowColor: '#ff8a2a', hold: { rx: 45 } },
  ({ m, head }) => {
    head.ellipsoid(7.5, 5, 3, 7.2, 9, 3.6, 'hair').box(1, 0, 2, 3, 9, 6, 'hair').box(12, 0, 2, 14, 9, 6, 'hair'); // pletenice
    head.box(2, 12, 2, 13, 13, 12, 'trim').box(6, 13, 12, 9, 16, 13, 'trimL');
    const w = weapon(m, [8, 10, 28], [4, 4, 6]); // buktinja kojom je spalila krila
    w.box(3, 3, 0, 4, 4, 20, 'wood').ellipsoid(3.5, 4, 23, 3.4, 3.4, 4, 'glow').box(2, 2, 19, 5, 5, 19, 'trim');
  },
);
const brodaricaM = () => human(
  'brodarica',
  'Vila brodarica',
  { cloth: '#2f8fa8', cloak: '#bfeef2', skin: '#d8eef0', under: '#e8fbff', hair: '#e9d98a', trim: '#7fe3d8', wood: '#8a7a5a' },
  { eye: '#2ad8ff', eyesGlow: true, robe: true, slim: true, rag: 12, glowColor: '#7ff0ff', hold: { rx: 50 } },
  ({ m, head }) => {
    head.ellipsoid(7.5, 4, 3, 8, 10, 3.8, 'hair').box(2, 12, 3, 13, 12, 13, 'trim');
    for (const x of [3, 7, 11]) head.box(x, 13, 12, x + 1, x === 7 ? 17 : 15, 12, 'trimL');
    const w = weapon(m, [10, 4, 38], [5, 2, 12]); // veslo
    w.box(4, 1, 0, 5, 2, 28, 'wood').box(1, 1, 28, 8, 2, 37, 'wood').box(1, 1, 37, 8, 2, 37, 'trim');
  },
);
const cumaM = () => human(
  'cuma',
  'Čuma',
  { cloth: '#d9d6c8', cloak: '#eceade', skin: '#8fa07a', under: '#bdbba8', hair: '#f2f0e6', trim: '#6f7f4a' },
  { eye: '#b8ff4a', eyesGlow: true, robe: true, slim: true, rag: 16, glowColor: '#b8ff4a', hold: { rx: 30 } },
  ({ m, head }) => {
    head.ellipsoid(7.5, 7, 4, 7.6, 9, 5.4, 'cloak').box(1, 11, 2, 14, 15, 12, 'cloak').box(2, 10, 12, 13, 11, 14, 'cloakD'); // bela marama
    head.box(7, 3, 14, 8, 6, 15, 'skinL').box(5, 1, 13, 10, 1, 14, 'hairK');
    const w = weapon(m, [8, 8, 34], [4, 4, 12]); // stap sa fenjerom
    w.box(3, 3, 0, 4, 4, 30, 'wood').box(1, 0, 27, 6, 5, 32, 'trimK').box(2, 1, 28, 5, 4, 31, 'glow');
  },
);

// id -> pravljenje modela: gradi se samo onaj koji se pojavljuje u bitki (models/paketi.js)
export const LJUDI = {
  vidosava: vidosavaM,
  brodarica: brodaricaM,
  cuma: cumaM,
  'golubacki-pasa': pasa,
  'porca': porcaM,
  'car-trojan': trojanM,
  'prijezda': prijezdaM,
  'jerina': jerinaM,
  'carski-vojskovodja': vojskovodjaM,
  'janjicarski-aga': agaM,
  'sava-savanovic': savaM,
  'vestica': vesticaM,
  'protomajstor': majstorM,
  'balacko': balackoM,
  'veliki-todor': todorM,
};
