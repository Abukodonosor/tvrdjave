// Prolaz kroz celu igru u headless Chrome-u, pravim tasterima i dodirom: mapa > napad > osvajanje > riznica >
// druga bitka > povlacenje je poraz. Bitku igra bot (Auto), a vreme se premotava. Pada na svaku gresku stranice.
//   node tools/prolaz.cjs [folder za slike]        TDA_GPU=1: brze, na pravom GPU-u
const path = require('path');
const assert = require('assert/strict');
const { launch, sleep } = require('./cdp.cjs');
const out = process.argv[2],
  files = path.join(__dirname, '..', 'dist');
const W = `document.getElementById('battle').contentWindow`,
  P = `${W}.document.querySelector('.pad-frame').contentDocument`;

async function run(c, mobile) {
  const label = mobile ? 'telefon' : 'tastatura';
  const t = await c.tab('about:blank', { files, label, mobile, width: mobile ? 844 : 1280, height: mobile ? 390 : 720 });
  const shot = n => out && t.shot(path.join(out, `${label}-${n}.png`));
  const key = async (code, vk) => {
    for (const type of ['keyDown', 'keyUp']) await t.send('Input.dispatchKeyEvent', { type, code, key: code, windowsVirtualKeyCode: vk });
  };
  const tap = async el => {
    const b = JSON.parse(await t.ev(`JSON.stringify(${el}.getBoundingClientRect())`)),
      p = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    await t.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] });
    await t.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  const state = async () => JSON.parse(await t.ev('JSON.stringify(__svet.S)'));
  // otvori izabranu bitku i pokreni je onako kako to radi igrac
  const enter = async (kind = 'napad') => {
    const start = `document.getElementById('go')`,
      way = `document.querySelector('[data-kind="${kind}"]')`;
    if (mobile) {
      await t.ev(`${way}.scrollIntoView({ block: 'center' })`);
      await tap(way);
      await tap(start);
    } else {
      await t.ev(`${way}.click()`);
      await t.ev(`${start}.click()`);
    }
    await t.until(`${W}.__siege && !${W}.document.getElementById('loading')`, 60000);
    if (mobile) {
      await t.until(`${P}.querySelector('.pk-ready')?.getBoundingClientRect().width > 0`);
      await sleep(400);
      await shot('izbor');
      await tap(`${P}.querySelector('.pk-ready')`);
    } else {
      // novi igrac: vidi dugme i klikne ga
      await t.until(`${W}.document.querySelector('.ij-start')?.getBoundingClientRect().height > 0`);
      await t.ev(`${W}.document.querySelector('.ij-start').click()`);
    }
    await t.until(`${W}.__siege.mode === 'game'`);
    assert.equal(await t.ev(`document.querySelectorAll('#battle').length`), 1, 'jedna bitka');
  };
  // odigraj izabranu bitku do pobede i vrati se na mapu
  const win = async (pics, kind) => {
    await enter(kind);
    const id = await t.ev(`[...${W}.__siege.players.keys()][0]`);
    await t.ev(`${W}.__siege.setAuto('${id}', true)`);
    await t.ev(`${W}.__siege.advance(55)`);
    await sleep(1200);
    if (pics) await shot('borba');
    for (let i = 0; i < 80 && !(await t.ev(`${W}.__siege.state.over`)); i++) await t.ev(`${W}.__siege.advance(10)`);
    assert.equal(await t.ev(`${W}.__siege.state.over`), 'won', `${label}: bitka`);
    await t.until(`!${W}.document.getElementById('end').hidden`);
    await sleep(500);
    if (pics) await shot('kraj');
    if (mobile) await tap(`${W}.document.getElementById('end-again')`);
    else await key('Enter', 13);
    await t.until(`!document.getElementById('battle')`);
  };
  if (mobile) {
    await t.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await t.send('Emulation.setEmulatedMedia', { features: [{ name: 'pointer', value: 'coarse' }] });
  }
  await t.go('http://tda.local/index.html');
  await t.until('!!window.__svet');
  await t.ev(`__svet.pick('jerinin-trstenik')`);
  await shot('mapa');
  await win(true);
  let S = await state();
  assert.ok(S.own.includes('jerinin-trstenik') && S.gold > 0 && S.stars['jerinin-trstenik'] >= 1, `${label}: osvojeno i nagradjeno`);
  await shot('posle');
  await t.ev(`document.querySelector('[data-tab=riznica]').click()`);
  await t.ev(`document.querySelector('[data-up=vojska]').click()`);
  await shot('riznica');
  assert.equal((await state()).up.vojska, 1, `${label}: kupljeno`);
  // stanje prezivi osvezavanje, a sledeca bitka dobija pojacanje; povlacenje iz nje je poraz
  await t.go('http://tda.local/index.html');
  await t.until('!!window.__svet');
  const target = 'koznik';
  await t.ev(`__svet.S.threat = null; __svet.pick('${target}')`);
  await enter();
  assert.equal(await t.ev(`${W}.__CFG.up.vojska`), 1, `${label}: pojacanje je u bitki`);
  // drzanje desnog tastera (telefon: desnog palca) napada bez prekida, i kad mis predje preko panela
  await t.ev(`(() => { const h = ${W}.__siege.state.heroes[0]; let v = h.atkT; ${W}.__hits = 0; Object.defineProperty(h, 'atkT', { get: () => v, set: x => { if (x > v) ${W}.__hits++; v = x; } }); })()`);
  const mouse = (type, x, y, buttons) => t.send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'right', buttons, clickCount: 1 });
  const hits = () => t.ev(`${W}.__hits`);
  const finger = (type, pts) => t.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  await sleep(500);
  if (mobile) await finger('touchStart', [{ x: 560, y: 230 }]);
  else await mouse('mousePressed', 900, 300, 2);
  await sleep(1800);
  const first = await hits();
  if (mobile) await finger('touchMove', [{ x: 530, y: 260 }]);
  else for (const [x, y] of [[640, 40], [80, 660], [40, 160], [1000, 680]]) await mouse('mouseMoved', x, y, 2), await sleep(350);
  await sleep(1800);
  const second = await hits();
  if (mobile) await finger('touchEnd', []);
  else await mouse('mouseReleased', 1000, 680, 0);
  await sleep(500);
  const stop = await hits();
  await sleep(1500);
  assert.ok(first >= 1 && second > first, `${label}: drzanje napada (${first}, ${second})`);
  assert.equal(await hits(), stop, `${label}: pusteno, stoji`);
  await t.ev(`${W}.document.querySelector('.map-back').click()`);
  await t.ev(`${W}.document.querySelector('.map-back').click()`);
  await t.until(`!document.getElementById('battle')`);
  S = await state();
  assert.ok(!S.own.includes(target) && /odbijen/.test(S.log), `${label}: povlacenje`);
  // stara sacuvana igra dobija nove tvrdjave; poslednja osvojena otvara Celicnu tvrdjavu, a posle nje krece nov pohod
  await t.ev(`localStorage.setItem('tvrdjave.v1', JSON.stringify({ forts: __svet.S.forts.slice(0, 40), own: ['krusevac'], gold: 7 }))`);
  await t.go('http://tda.local/index.html?stara');
  await t.until('!!window.__svet && __svet.S.gold === 7');
  const all = (await state()).forts.map(f => f.id);
  assert.ok(all.length > 65 && !all.includes('celicna-tvrdjava'), `${label}: stara igra`);
  await t.ev(`__svet.S.own = __svet.S.forts.map(f => f.id).filter(i => i !== 'jerinin-trstenik'); __svet.pick('jerinin-trstenik')`);
  await win(false, 'odbrana'); // i odbrana tudje tvrdjave je osvaja (svet/pravila.js)
  S = await state();
  assert.ok(S.forts.some(f => f.id === 'celicna-tvrdjava') && !S.own.includes('celicna-tvrdjava'), `${label}: finale`);
  await shot('finale');
  await t.ev(`__svet.S.own.push('celicna-tvrdjava'); __svet.pick('celicna-tvrdjava')`);
  await t.ev(`document.getElementById('again').click()`);
  await t.ev(`document.getElementById('again').click()`);
  S = await state();
  assert.ok(S.round === 1 && S.own.length === 2, `${label}: nov pohod`);
  t.close();
  console.log(`${label}: prolaz je ceo`);
}
// svaki prolaz ima svoj Chrome: tab u pozadini ne crta, pa bi ucitavanje stajalo
async function alone(mobile) {
  const c = await launch();
  await run(c, mobile);
  assert.deepEqual(c.problems, []);
  await c.close();
}
// uvek jedan po jedan: vise Chrome-ova odjednom preoptereti racunar
alone(false)
  .then(() => alone(true))
  .then(() => process.exit(0));
