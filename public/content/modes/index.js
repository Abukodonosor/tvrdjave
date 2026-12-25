// Jedini mod: bitka za izabranu tvrdjavu (odbrana ili napad).
import { makeBattle } from './bitka.js';
import { FORTS } from '../../svet/tvrdjave.js';

const cfg = globalThis.__CFG ?? { fort: FORTS[0], kind: 'odbrana', owned: 1 };
export default [makeBattle(cfg)];
