// Pravi docs/TVRDJAVE.md: bosovi svake tvrdjave, i koliko je njen nacrt stvaran. node tools/nacrti/spisak.mjs
import fs from 'node:fs';
import { FORTS, FINAL, GOSPODARI } from '../../public/svet/tvrdjave.js';
import { NACRTI } from '../../public/nacrti/index.js';
import { NACRT, VRSTA, vrstaNacrta } from './podaci.mjs';

const root = new URL('../../', import.meta.url);
const real = FORTS.filter(f => NACRTI[f.id]);
const cell = t => String(t).replaceAll('|', '/');
const out = `# Tvrđave: nacrti i gospodari

Pravi \`node tools/nacrti/spisak.mjs\`. Zidine, kule i reke su iz OpenStreetMap-a (© OpenStreetMap saradnici, licenca
ODbL 1.0); ono što tamo nema dopunjeno je iz navedenih izvora ili je zapisano kao pretpostavka.

Zajedničko za sve nacrte: kapija je u igri široka šest polja i uz nju se zid ispravlja, jer kroz nju prolazi vojska.
Zidovi su debeli jedno polje, a iza njih je šetnica. Severno je uvek gore. Visine, stepeništa i raspored zgrada čije
mesto nije poznato (crkva, kasarna, kovačnica, bunar) dodaje igra (\`svet/utvrda.js\`); ako tvrđava nema potvrđen
donžon, tu ulogu ima glavna kula uz izvor.

Oznaka: **po planu** = obris iz OpenStreetMap-a; **po opisu** = sastavljen po merama i opisu iz izvora, jer plana u
otvorenim podacima nema; **pretpostavka** = plan nije sačuvan ili nije nađen, stvarni su samo položaj i podaci iz
kolone „Verno".

## Nacrti (${Object.keys(VRSTA).map(v => `${VRSTA[v]} ${real.filter(f => vrstaNacrta(f.id) === v).length}`).join(', ')}; ukupno ${real.length} od ${FORTS.length})

| Tvrđava | Nacrt | Izvor | Verno | Pretpostavka |
|---|---|---|---|---|
${real.map(f => `| **${f.name}**, ${f.place} (${[fs.existsSync(new URL(`docs/tlocrti/${f.id}.png`, root)) && `[plan](tlocrti/${f.id}.png)`, fs.existsSync(new URL(`docs/tlocrti/${f.id}-igra.jpg`, root)) && `[u igri](tlocrti/${f.id}-igra.jpg)`].filter(Boolean).join(', ')}) | ${VRSTA[vrstaNacrta(f.id)]} | ${cell(NACRT[f.id].note.izvor)} | ${cell(NACRT[f.id].note.verno)} | ${cell(NACRT[f.id].note.pretpostavka)} |`).join('\n')}

${FINAL.name} je iz bajke, pa nema stvarni nacrt.

## Gospodari i bosovi

Poslednji je gospodar tvrđave. Svaki se pojavljuje i u odbrani i u napadu.

| Tvrđava | Bosovi redom |
|---|---|
${[...FORTS, FINAL].map(f => `| ${f.name}, ${f.place} | ${f.lords.map((l, i) => (i === f.lords.length - 1 ? `**${GOSPODARI[l]}**` : GOSPODARI[l])).join(', ')} |`).join('\n')}
`;
fs.writeFileSync(new URL('docs/TVRDJAVE.md', root), out);
console.log(`${real.length} nacrta`);
