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
  const enter = async () => {
    await t.ev(`document.getElementById('go').scrollIntoView()`);
    if (mobile) await tap(`document.getElementById('go')`);
    else await t.ev(`document.getElementById('go').click()`);
    await t.until(`${W}.__siege && !${W}.document.getElementById('loading')`, 60000);
    if (mobile) {
      await t.until(`${P}.querySelector('.pk-ready')?.getBoundingClientRect().width > 0`);
      await sleep(400);
      await shot('izbor');
      await tap(`${P}.querySelector('.pk-ready')`);
    } else await key('Enter', 13);
    await t.until(`${W}.__siege.mode === 'game'`);
    assert.equal(await t.ev(`document.querySelectorAll('#battle').length`), 1, 'jedna bitka');
  };
  if (mobile) {
    await t.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await t.send('Emulation.setEmulatedMedia', { features: [{ name: 'pointer', value: 'coarse' }] });
  }
  await t.go('http://tda.local/index.html');
  await t.until('!!window.__svet');
  await t.ev(`__svet.pick('jerinin-trstenik')`);
  await shot('mapa');
  await enter();
  const id = await t.ev(`[...${W}.__siege.players.keys()][0]`);
  await t.ev(`${W}.__siege.setAuto('${id}', true)`);
  await t.ev(`${W}.__siege.advance(55)`);
  await sleep(1200);
  await shot('borba');
  for (let i = 0; i < 80 && !(await t.ev(`${W}.__siege.state.over`)); i++) await t.ev(`${W}.__siege.advance(10)`);
  assert.equal(await t.ev(`${W}.__siege.state.over`), 'won', `${label}: bitka`);
  await t.until(`!${W}.document.getElementById('end').hidden`);
  await sleep(500);
  await shot('kraj');
  if (mobile) await tap(`${W}.document.getElementById('end-again')`);
  else await key('Enter', 13);
  await t.until(`!document.getElementById('battle')`);
  let S = await state();
  assert.ok(S.own.includes('jerinin-trstenik') && S.gold > 0, `${label}: osvojeno i nagradjeno`);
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
  await t.ev(`${W}.document.querySelector('.map-back').click()`);
  await t.ev(`${W}.document.querySelector('.map-back').click()`);
  await t.until(`!document.getElementById('battle')`);
  S = await state();
  assert.ok(!S.own.includes(target) && /odbijen/.test(S.log), `${label}: povlacenje`);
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
Promise.all([alone(false), alone(true)]).then(() => process.exit(0));
