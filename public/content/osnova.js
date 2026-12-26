// Podaci igre bez modela: ovo ucitava pregledac. Testovi i alati koriste index.js, koji ima i sve modele.
// Svaka vrsta ima svoj indeks, pa se novi sadrzaj dodaje u jedan mali fajl (vidi docs/KAKO-DODATI.md).
import heroes from './heroes/index.js';
import monsters from './monsters/index.js';
import bosses from './bosses/index.js';
import items from './items/index.js';
import maps from './maps/index.js';
import modes from './modes/index.js';
import levels from './levels/index.js';
import talents from './talents/index.js';
import shops from './shops/index.js';
import upgrades from './upgrades/index.js';
import icons from './icons/index.js';

export default {
  heroes,
  monsters,
  bosses,
  items,
  maps,
  modes,
  levels,
  talents,
  shops,
  upgrades,
  icons,
  models: [], // stizu u paketima (paket.js)
};
