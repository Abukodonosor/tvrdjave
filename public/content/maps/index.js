// Jedina mapa: bojiste za izabranu tvrdjavu. window.__CFG daje ljuska igre (tools/build.mjs, src/game.html).
import { makeMap } from '../../svet/bojiste.js';
import { FORTS } from '../../svet/tvrdjave.js';

export default [makeMap(globalThis.__CFG?.fort ?? FORTS[0], globalThis.__CFG?.kind)];
