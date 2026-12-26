// Registar: svaki fajl iz ovog foldera se uvozi ovde i dodaje u niz (vidi docs/ENGINE.md).
import musa from './musa.js';
import humbaba from './humbaba.js';
import babaroga from './babaroga.js';
import morana from './morana.js';
import zmaj from './zmaj.js';
import bascelik from './bascelik.js';
import ptica from './ptica.js';
import alaOluja from './ala-oluja.js';

import { LJUDI } from './tvrdjave.js';
import { LJUDI as STARI } from './istorija.js';

export default [...[...Object.values(LJUDI), ...Object.values(STARI)].map(make => make()), musa, humbaba, babaroga, morana, zmaj, bascelik, ptica, alaOluja];
