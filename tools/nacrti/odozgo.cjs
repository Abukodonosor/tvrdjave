// Slika tvrdjave u igri: odozgo i iz ugla igre. node tools/nacrti/odozgo.cjs <id ...>  -> docs/tlocrti/<id>-igra.jpg
const path = require('path'),
  fs = require('fs'),
  os = require('os'),
  { execFileSync } = require('child_process');
const { launch, sleep } = require('../cdp.cjs');
const root = path.join(__dirname, '../..'),
  W = `document.getElementById('battle').contentWindow`;
async function shot(id) {
  const c = await launch(),
    t = await c.tab('about:blank', { files: path.join(root, 'dist'), width: 1100, height: 1000, label: id });
  await t.go('http://tda.local/index.html');
  await t.until('!!window.__svet');
  await t.ev(`__svet.play(__svet.fort('${id}'), 'odbrana', true)`);
  await t.until(`${W}.__loadTimes`, 60000);
  await t.send('Input.dispatchKeyEvent', { type: 'keyDown', code: 'Enter', key: 'Enter', windowsVirtualKeyCode: 13 });
  await t.until(`${W}.__siege.mode === 'game'`);
  await t.ev(`{ const g = ${W}.__siege; g.setHostPlays(false); while (g.state.dir.trek.state === 'camp') g.advance(1); g.advance(2); }`);
  await t.ev(`{ const d = ${W}.document; for (const q of ['hud', 'host-panels']) d.getElementById(q).style.visibility = 'hidden'; d.querySelectorAll('.big-minimap,.map-back,.ntags,.snd-btns').forEach(e => (e.style.visibility = 'hidden')); }`);

  // prvo ono sto igrac zaista vidi, na dva mesta: kod spoljne kapije i kod izvora
  if (process.env.BITKA) {
    for (const [n, js] of [['kapija', `const q = g.state.dir.trek.posts[+(${JSON.stringify(process.env.KAPIJA ?? '0')})]; h.x = q.x - Math.cos(q.face) * 4; h.z = q.z - Math.sin(q.face) * 4`], ['jezgro', `const q = g.state.dir.trek.core; h.x = q.x; h.z = q.z + 4`]]) {
      await t.ev(`{ const g = ${W}.__siege, h = g.state.heroes[0]; ${js}; g.director.setMode('auto'); g.director.setBias?.(0.55); g.advance(1); }`);
      await sleep(3000);
      const b = path.join(os.tmpdir(), `bitka-${id}.png`);
      await t.shot(b);
      execFileSync('magick', [b, '-quality', '84', path.join(root, 'docs/tlocrti', `${id}-bitka-${n}.jpg`)]);
      fs.rmSync(b);
    }
  }
  await t.ev(`{ const r = ${W}.__siege.renderer3; r.setMood('zora'); r.setMood({ ...r.mood, clear: true }); r.setMood = () => {}; }`);
  await t.ev(`{ const D = ${W}.__siege.director; D.setMode('free'); D.cam.pitch = 1.5; }`);
  await sleep(500); // granice zuma nastaju tek u prvom frejmu slobodne kamere; bez njih zoomBy odleti
  // na sporom racunaru taj frejm kasni: tada sirina odleti, pa se pokusa ponovo
  for (let k = 0; k < 6; k++) {
    await t.ev(`${W}.__siege.director.zoomBy(9)`);
    await sleep(900);
    if ((await t.ev(`${W}.__siege.director.cam.viewW`)) < 400) break;
    await t.ev(`{ const D = ${W}.__siege.director; D.setMode('auto'); D.cam.started = false; }`);
    await sleep(700);
    await t.ev(`${W}.__siege.director.setMode('free')`);
    await sleep(900);
  }
  await sleep(2500);
  const f = path.join(os.tmpdir(), `odozgo-${id}.png`);
  await t.shot(f);
  execFileSync('magick', [f, '-quality', '82', path.join(root, 'docs/tlocrti', `${id}-igra.jpg`)]);
  fs.rmSync(f);
  const flat = +execFileSync('magick', [path.join(root, 'docs/tlocrti', `${id}-igra.jpg`), '-format', '%[fx:standard_deviation]', 'info:']).toString() < 0.04;
  if (flat) process.exitCode = 1;
  console.log(id, flat ? 'PRAZNA SLIKA' : 'ok', c.problems);
  await c.close();
}
// jedno kasno ucitavanje ne sme da zaustavi ceo niz: pokusaj jos jednom, pa prijavi
const twice = id => shot(id).catch(() => shot(id)).catch(e => ((process.exitCode = 1), console.log(id, 'NIJE USPELO', e.message)));
(async () => {
  const ids = process.argv.slice(2);
  // cetiri radnika uzimaju redom, da spora tvrdjava ne zadrzava ostale
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (ids.length) await twice(ids.shift());
  }));
  process.exit();
})();
