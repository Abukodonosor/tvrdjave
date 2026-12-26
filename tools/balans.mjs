// Balans: bot igra bitke, po procesima. Ispis: tezina, vrsta, junak -> pobede, trajanje, padovi tima, zivot bunara.
// --up: svako pojacanje iz riznice na tom nivou („tezina": nivo = tezina - 1, kao u obicnom toku igre).
// --stoji: junak se ne pomera i nista ne kupuje; takva odbrana mora da padne.
//   node tools/balans.mjs [--owned 3] [--up 0..5 | tezina] [--stoji] [--foe hp,dmg,boss] [--relikvije] [--pohod 1] [--tezina 1|2|3] [--heroes marko,perun] [--forts a,b | --all] [--seeds 1,2]
import { fork } from 'node:child_process';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { FORTS as SVE, FINAL } from '../public/svet/tvrdjave.js';
import { planOf } from '../public/nacrti/index.js';
import { makeMap } from '../public/svet/bojiste.js';
import { OBLASTI } from '../public/svet/oblasti.js';
import { POJACANJA } from '../public/svet/napredak.js';
import { makeBattle } from '../public/content/modes/bitka.js';
import index from '../public/content/index.js';
import { createRegistry } from '../public/engine/content/registry.js';
import { createNav } from '../public/engine/world/nav.js';
import { createSiege } from '../public/engine/sim/siege.js';
import { playMatch } from '../public/engine/sim/bot.js';

const FORTS = [...SVE, FINAL];
async function run({ id, kind, hero, seed, owned, up, idle, foe, relics, round, level }) {
  const fort = { ...FORTS.find(f => f.id === id), ...(await planOf(id)) },
    map = makeMap(fort, kind),
    content = createRegistry({ ...index, maps: [map], modes: [makeBattle({ fort, kind, owned, foe, relics, round, level, up: Object.fromEntries(Object.keys(POJACANJA).map(k => [k, up === 'tezina' ? fort.diff - 1 : +up])) })] });
  const s = createSiege({ content, nav: createNav(map), map, mode: 'bitka', players: [{ id: 'p', heroId: hero, color: '#f00' }], seed });
  let deaths = 0;
  const onKill = s.hooks.onKill;
  s.hooks.onKill = (st, u, by) => ((deaths += u.type === 'hero' ? 1 : 0), onKill(st, u, by));
  const r = playMatch(s, { maxMin: 25, idle }),
    h = s.heroes[0];
  return { diff: fort.diff, id, kind, hero, over: r.over, min: r.t / 60, well: s.well.hp / s.well.maxHp, deaths, tries: s.dir.trek.tries, level: h.level, kule: s.td?.towers.length ?? 0, nivoi: s.td?.towers.reduce((a, t) => a + t.level, 0) ?? 0 };
}

if (process.argv[2] === '--radnik') {
  process.on('message', async job => process.send(await run(job)));
} else {
  const arg = (k, d) => {
    const i = process.argv.indexOf(`--${k}`);
    return i < 0 ? d : process.argv[i + 1];
  };
  const heroes = arg('heroes', 'marko,perun,vesna').split(','),
    seeds = arg('seeds', '5').split(',').map(Number),
    owned = +arg('owned', 3),
    up = arg('up', '0'),
    idle = process.argv.includes('--stoji'),
    [hp, dmg, boss] = arg('foe', '').split(',').map(Number),
    relics = process.argv.includes('--relikvije') ? Object.keys(OBLASTI) : [],
    round = +arg('pohod', 0),
    level = +arg('tezina', 2),
    foe = boss ? { hp, dmg, boss } : undefined;
  // bez --all: po dve tvrdjave za svaku tezinu
  const pick = process.argv.includes('--all') ? FORTS : arg('forts', '') ? FORTS.filter(f => arg('forts').split(',').includes(f.id)) : [1, 2, 3, 4, 5].flatMap(d => FORTS.filter(f => f.diff === d).slice(0, 2));
  const jobs = pick.flatMap(f => ['odbrana', 'napad'].flatMap(kind => heroes.flatMap(hero => seeds.map(seed => ({ id: f.id, kind, hero, seed, owned, up, idle, foe, relics, round, level })))));
  const rows = [],
    self = fileURLToPath(import.meta.url),
    n = Math.min(jobs.length, Math.max(1, os.cpus().length - 4));
  await Promise.all(
    Array.from({ length: n }, () =>
      new Promise((ok, bad) => {
        const w = fork(self, ['--radnik']);
        const next = () => (jobs.length ? w.send(jobs.shift()) : (w.disconnect(), ok()));
        w.on('message', r => (rows.push(r), next()));
        w.on('error', bad);
        w.on('exit', c => c && bad(new Error(`radnik je pao: ${c}`)));
        next();
      }),
    ),
  );
  const avg = (l, k) => (l.reduce((a, r) => a + r[k], 0) / l.length).toFixed(1);
  for (const kind of ['odbrana', 'napad'])
    for (let d = 1; d <= 5; d++) {
      const l = rows.filter(r => r.kind === kind && r.diff === d);
      if (l.length) console.log(`${kind} ${d}: pobede ${l.filter(r => r.over === 'won').length}/${l.length}, ${avg(l, 'min')} min, smrti ${avg(l, 'deaths')}, padovi ${avg(l, 'tries')}, bunar ${avg(l, 'well')}, nivo ${avg(l, 'level')}${kind === 'odbrana' ? `, kula ${avg(l, 'kule')} (nivoa ${avg(l, 'nivoi')})` : ''}`);
    }
  if (process.argv.includes('-v')) for (const r of rows) console.log(JSON.stringify(r));
}
