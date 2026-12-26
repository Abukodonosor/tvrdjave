// Pravi docs/TVRDJAVE.md: bosovi svake tvrdjave, i koliko je njen nacrt stvaran. node tools/nacrti/spisak.mjs
import fs from 'node:fs';
import { FORTS, FINAL, GOSPODARI } from '../../public/svet/tvrdjave.js';
import { NACRTI } from '../../public/nacrti/index.js';
import { NACRT, BEZ } from './podaci.mjs';

const root = new URL('../../', import.meta.url);
const real = FORTS.filter(f => NACRTI[f.id]),
  rest = FORTS.filter(f => !NACRTI[f.id]);
const cell = t => String(t).replaceAll('|', '/');
const out = `# Tvrđave: nacrti i gospodari

Pravi \`node tools/nacrti/spisak.mjs\`. Zidine, kule i reke su iz OpenStreetMap-a (© OpenStreetMap saradnici, licenca
ODbL 1.0); ono što tamo nema dopunjeno je iz navedenih izvora ili je zapisano kao pretpostavka.

Zajedničko za sve nacrte: kapija je u igri široka šest polja i uz nju se zid ispravlja, jer kroz nju prolazi vojska.
Zidovi su debeli jedno polje. Severno je uvek gore.

## Po stvarnom nacrtu (${real.length} od ${FORTS.length})

| Tvrđava | Izvor | Verno | Pretpostavka |
|---|---|---|---|
${real.map(f => `| **${f.name}**, ${f.place} ([plan](tlocrti/${f.id}.png)${fs.existsSync(new URL(`docs/tlocrti/${f.id}-igra.jpg`, root)) ? `, [u igri](tlocrti/${f.id}-igra.jpg)` : ''}) | ${cell(NACRT[f.id].note.izvor)} | ${cell(NACRT[f.id].note.verno)} | ${cell(NACRT[f.id].note.pretpostavka)} |`).join('\n')}

## Još ne liče na stvarne (${rest.length})

Imaju osnovu napravljenu po predelu, ne po nacrtu.

| Tvrđava | Zašto |
|---|---|
${rest.map(f => `| ${f.name}, ${f.place} | ${cell(BEZ[f.id] ?? 'još nije rađeno')} |`).join('\n')}
| ${FINAL.name} | iz bajke, nema stvarni nacrt |

## Gospodari i bosovi

Poslednji je gospodar tvrđave. Svaki se pojavljuje i u odbrani i u napadu.

| Tvrđava | Bosovi redom |
|---|---|
${[...FORTS, FINAL].map(f => `| ${f.name}, ${f.place} | ${f.lords.map((l, i) => (i === f.lords.length - 1 ? `**${GOSPODARI[l]}**` : GOSPODARI[l])).join(', ')} |`).join('\n')}
`;
fs.writeFileSync(new URL('docs/TVRDJAVE.md', root), out);
console.log(`${real.length} po nacrtu, ${rest.length} bez`);
