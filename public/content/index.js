// Sav sadrzaj igre na jednom mestu. Engine ga dobija kao podatak (createRegistry), nikad ga ne uvozi po imenu.
// Svaka vrsta ima svoj indeks, pa se novi sadrzaj dodaje u jedan mali fajl (vidi docs/KAKO-DODATI.md).
import heroModels from './models/heroes/index.js';
import monsterModels from './models/monsters/index.js';
import bossModels from './models/bosses/index.js';
import propModels from './models/props/index.js';
import osnova from './osnova.js';

export default { ...osnova, models: [...heroModels, ...monsterModels, ...bossModels, ...propModels] };
