// Prava bitka u pregledacu: bot igra, meri se vreme frejma usred borbe i slika se borba i bos (prvi, ili zadat na kraju).
//   TDA_GPU=1 node tools/bitke.cjs <folder> smederevo:odbrana sabac:odbrana:telefon novo-brdo:odbrana::mehmed-osvajac ...
const path = require('path'),
  { launch, sleep } = require('./cdp.cjs');
const root = path.join(__dirname, '..'),
  W = `document.getElementById('battle').contentWindow`,
  [out, ...list] = process.argv.slice(2);
async function run(job) {
  const [id, kind, tel, boss = ''] = job.split(':'),
    c = await launch(),
    t = await c.tab('about:blank', { files: path.join(root, 'dist'), width: tel ? 844 : 1280, height: tel ? 390 : 720, mobile: !!tel, label: job });
  if (tel) {
    await t.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await t.send('Emulation.setEmulatedMedia', { features: [{ name: 'pointer', value: 'coarse' }] });
  }
  const shot = n => t.shot(path.join(out, `${id}-${kind}${tel ? '-telefon' : ''}-${n}.png`));
  await t.go('http://tda.local/index.html');
  await t.until('!!window.__svet');
  await t.ev(`__svet.S.up = { vojska: 4, zidine: 4, strelci: 4, sprave: 4, junak: 4 }; __svet.play(__svet.fort('${id}'), '${kind}', true)`);
  await t.until(`${W}.__siege && !${W}.document.getElementById('loading')`, 60000);
  if (tel) {
    const P = `${W}.document.querySelector('.pad-frame').contentDocument`;
    await t.until(`${P}.querySelector('.pk-ready')?.getBoundingClientRect().width > 0`);
    await sleep(500);
    const b = JSON.parse(await t.ev(`JSON.stringify(${P}.querySelector('.pk-ready').getBoundingClientRect())`));
    await t.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }] });
    await t.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else await t.send('Input.dispatchKeyEvent', { type: 'keyDown', code: 'Enter', key: 'Enter', windowsVirtualKeyCode: 13 });
  await t.until(`${W}.__siege.mode === 'game'`);
  const pid = await t.ev(`[...${W}.__siege.players.keys()][0]`);
  await t.ev(`${W}.__siege.setAuto('${pid}', true)`);
  await t.ev(`${W}.__siege.advance(95)`);
  await sleep(2500);
  await shot('borba');
  const fps = JSON.parse(await t.ev(`new Promise(ok => { const w = ${W}, d = []; let p = 0; const f = q => { if (p) d.push(q - p); p = q; d.length < 150 ? w.requestAnimationFrame(f) : ok(JSON.stringify({ n: w.__siege.state.enemies.length + w.__siege.state.summons.length, avg: d.reduce((a, b) => a + b) / d.length, p95: d.sort((a, b) => a - b)[Math.floor(d.length * 0.95)] })); }; w.requestAnimationFrame(f); })`));
  // do bosa, pa do kraja
  for (let i = 0; i < 300 && !(await t.ev(`${W}.__siege.state.over || ${W}.__siege.state.enemies.some(e => e.boss && !e.dead && (!'${boss}' || e.kind === '${boss}') && ${W}.__siege.state.heroes.some(h => !h.dead && Math.hypot(h.x - e.x, h.z - e.z) < 9))`)); i++) await t.ev(`${W}.__siege.advance(3)`);
  await sleep(1500);
  await shot(boss || 'bos');
  for (let i = 0; i < 150 && !(await t.ev(`${W}.__siege.state.over`)); i++) await t.ev(`${W}.__siege.advance(10)`);
  console.log(job, await t.ev(`${W}.__siege.state.over`), `jedinica ${fps.n}, frejm ${fps.avg.toFixed(1)} ms (p95 ${fps.p95.toFixed(1)})`, c.problems);
  await c.close();
}
(async () => {
  for (let i = 0; i < list.length; i += 2) await Promise.all(list.slice(i, i + 2).map(run));
  process.exit(0);
})();
