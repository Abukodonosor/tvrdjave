// Postolje za kulu u odbrani: niska kamena ploca 2x2 polja sa urezanim krugom. Kula ga prekrije kad se sagradi.
import { model } from '../../../engine/voxel/builder.js';
import { fam } from './kit.js';

export const postolje = model(
  'postolje',
  { voxel: 0.1, meta: { name: 'Mesto za kulu', group: 'props' }, palette: { ...fam('stone', '#9a9486'), gold: '#d9b45a' } },
  m => {
    const p = m.part('base', { size: [20, 2, 20], pivot: [10, 0, 10], at: [0, 0, 0] });
    p.box(1, 0, 1, 18, 0, 18, 'stoneD').box(2, 1, 2, 17, 1, 17, 'stone');
    for (let a = 0; a < 48; a++) {
      const x = Math.round(9.5 + Math.cos((a / 48) * Math.PI * 2) * 6),
        z = Math.round(9.5 + Math.sin((a / 48) * Math.PI * 2) * 6);
      p.set(x, 1, z, 'gold');
    }
    for (const [x, z] of [[2, 2], [17, 2], [2, 17], [17, 17]]) p.set(x, 1, z, 'stoneL');
  },
);
