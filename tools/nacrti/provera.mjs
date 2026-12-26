// Da li je stvarni nacrt igriv: ispravna mapa, ceo put, svaka kapija jedini prolaz, dovoljno mesta za kule.
import { makeMap, okGrid } from '../../public/svet/bojiste.js';
import { validateMap } from '../../public/engine/world/validate.js';
import { createNav } from '../../public/engine/world/nav.js';
import { behindGate } from '../../public/engine/sim/trek-gate.js';

export function check(fort, layout) {
  if (!okGrid(layout.grid)) return { bad: [`osnova ${layout.grid[0].length}x${layout.grid.length} je van granica`], slots: 0, len: 0 };
  const map = makeMap({ ...fort, ...layout }, 'odbrana'),
    nav = createNav(map),
    a = map.arenas[0],
    bad = [...validateMap(map)],
    s = { nav };
  const f = nav.flowTo(a.bossSpawn.x, a.bossSpawn.z);
  if (!Number.isFinite(nav.distTo(f, a.entry.x, a.entry.z))) bad.push('nema puta od ulaza do izvora');
  const doors = a.stages.filter(q => q.gate);
  doors.forEach((q, i) => {
    const b = behindGate(s, a, q.gate);
    if (b(a.entry.x, a.entry.z)) bad.push(`kapija ${i + 1} moze da se zaobidje`);
    const next = doors[i + 1];
    if (next && !b(next.front.x, next.front.z)) bad.push(`kapija ${i + 2} nije iza kapije ${i + 1}`);
  });
  if (a.slots.length < 6) bad.push(`samo ${a.slots.length} mesta za kule`);
  return { bad, slots: a.slots.length, len: Math.round(nav.distTo(f, a.entry.x, a.entry.z)), map };
}
