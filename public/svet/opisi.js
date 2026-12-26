// Saveti za bosove i opis vojske na tabli tvrdjave. Zaseban paket: mapa se vidi pre njega.
import { poolUnits } from '../content/modes/bitka.js';
import BOSOVI from '../content/bosses/index.js';
import CUDA from '../content/monsters/index.js';

const UNIT = new Map(CUDA.map(m => [m.id, m]));
// savet o bosu bez imena na pocetku (ime vec stoji iznad)
export const tip = id => {
  const h = BOSOVI.find(b => b.id === id)?.hint ?? '',
    t = h.replace(/^[^:.]{2,20}: /, '');
  return t.charAt(0).toUpperCase() + t.slice(1);
};
export const units = (f, kind) => poolUnits(f, kind).map(id => UNIT.get(id));
