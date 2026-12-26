// Da li se nacrt moze odigrati: ispravna mapa i put od ulaza do izvora kroz sve kapije.
import { makeMap } from './bojiste.js';
import { validateMap } from '../engine/world/validate.js';
import { createNav } from '../engine/world/nav.js';

export const layoutError = f => {
  const map = makeMap(f),
    err = validateMap(map);
  if (err.length) return 'Od ulaza do izvora mora da postoji put kroz sve kapije.';
  const nav = createNav(map),
    a = map.arenas[0],
    field = nav.flowTo(a.bossSpawn.x, a.bossSpawn.z);
  for (const p of [a.entry, ...a.stages.flatMap(s => (s.gate ? [s.gate] : []))])
    if (!Number.isFinite(nav.distTo(field, p.x, p.z))) return 'Od ulaza do izvora mora da postoji put kroz sve kapije.';
  return null;
};
