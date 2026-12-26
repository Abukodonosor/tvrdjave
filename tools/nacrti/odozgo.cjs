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
  await t.ev(`${W}.__siege.renderer3.setMood('day')`); // na danu se vidi nacrt
  await t.ev(`{ const D = ${W}.__siege.director; D.setMode('free'); D.cam.pitch = 1.5; D.zoomBy(9); }`);
  await sleep(3500);
  const f = path.join(os.tmpdir(), `odozgo-${id}.png`);
  await t.shot(f);
  execFileSync('magick', [f, '-quality', '82', path.join(root, 'docs/tlocrti', `${id}-igra.jpg`)]);
  fs.rmSync(f);
  console.log(id, c.problems);
  await c.close();
}
(async () => {
  const ids = process.argv.slice(2);
  for (let i = 0; i < ids.length; i += 3) await Promise.all(ids.slice(i, i + 3).map(shot));
  process.exit(0);
})();
