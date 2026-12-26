// Kule TD moda i postolje: samo za odbranu.
import * as tdKule from './td-kule.js';
import { tdKule2 } from './td-kule-2.js';
import { postolje } from './postolje.js';

export default [...Object.values(tdKule).filter(md => md?.parts), ...tdKule2, postolje];
