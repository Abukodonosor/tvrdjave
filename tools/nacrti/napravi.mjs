// Pravi nacrte: public/nacrti/<id>.js, uporednu sliku docs/tlocrti/<id>.png (levo stvarni plan, desno bojiste) i proverava
// da je bojiste ispravno: svaka kapija mora biti jedini prolaz, a put od ulaza do izvora ceo.
//   node tools/nacrti/napravi.mjs [id ...]
import fs from 'node:fs';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync, spawn } from 'node:child_process';
import { NACRT } from './podaci.mjs';
import { loadOsm, planSvg, isWall } from './osm.mjs';
import { raster, gridSvg } from './raster.mjs';
import { check } from './provera.mjs';
import { FORTS } from '../../public/svet/tvrdjave.js';

const root = new URL('../../', import.meta.url).pathname;
const ids = process.argv.slice(2).filter(a => a !== '--deo'),
  todo = ids.length ? ids : Object.keys(NACRT),
  part = process.argv.includes('--deo');
// vise tvrdjava: podela na procese (spisak se osvezava jednom, na kraju)
if (!part && todo.length > 4) {
  const n = Math.min(8, Math.max(2, os.cpus().length - 4));
  await Promise.all(
    Array.from({ length: n }, (_, k) => new Promise((ok, bad) => spawn(process.execPath, [fileURLToPath(import.meta.url), '--deo', ...todo.filter((_, i) => i % n === k)], { stdio: 'inherit' }).on('exit', c => (c ? bad(new Error(`deo ${k} je pao`)) : ok())))),
  );
}
for (const id of !part && todo.length > 4 ? [] : todo) {
  const cfg = NACRT[id],
    fort = FORTS.find(f => f.id === id),
    osm = cfg.osm === false ? { lines: [], points: [] } : loadOsm(`${root}tools/nacrti/osm/${id}.json`, ...cfg.at);
  const r = raster(cfg, osm),
    c = check(fort, r.layout);
  console.log(`${c.bad.length ? 'LOSE' : 'ok  '} ${id}: ${r.size.join('x')}, kula ${r.towers} (izostavljeno ${r.dropped}), mesta ${c.slots}, put ${c.len}${c.bad.length ? ` -> ${c.bad.slice(0, 4).join('; ')}` : ''}`);
  fs.writeFileSync(`${root}public/nacrti/${id}.js`, `// Pravi tools/nacrti/napravi.mjs iz stvarnog plana (izvor: docs/TVRDJAVE.md). Ne menja se rukom.\nexport default ${JSON.stringify(r.layout).replaceAll('","', '",\n"')};\n`);
  if (osm.lines.length) {
    const used = osm.lines.filter(l => (!cfg.only || cfg.only.includes(l.id)) && !cfg.skip?.includes(l.id) && (isWall(l.tags) || cfg.asWall?.includes(l.id))).flatMap(l => l.pts.flat());
    const R = Math.ceil(Math.max(40, ...used.map(Math.abs)) * 1.15);
    fs.writeFileSync(`${os.tmpdir()}/plan-a-${id}.svg`, planSvg(osm, R, { k: 620 / (2 * R) }));
    fs.writeFileSync(`${os.tmpdir()}/plan-b-${id}.svg`, gridSvg(r.layout, Math.max(6, Math.round(620 / r.size[1]))));
    execFileSync('magick', [`${os.tmpdir()}/plan-a-${id}.svg`, `${os.tmpdir()}/plan-b-${id}.svg`, '-background', 'white', '-gravity', 'center', '+append', '-colors', '64', `${root}docs/tlocrti/${id}.png`]);
  }
}
if (part) process.exit(0);
const made = fs.readdirSync(`${root}public/nacrti`).filter(f => f !== 'index.js' && f.endsWith('.js')).map(f => f.slice(0, -3)).sort();
const idx = `${root}public/nacrti/index.js`;
fs.writeFileSync(idx, fs.readFileSync(idx, 'utf8').replace(/export const NACRTI = \{[^}]*\};/, `export const NACRTI = {\n${made.map(id => `  '${id}': () => import('./${id}.js'),\n`).join('')}};`));
