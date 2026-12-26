// Koliko se ucitava i koliko traje: mapa, pa ulazak u bitku. Pravi HTTP server (gzip) i ogranicena mreza u Chrome-u.
//   node tools/merenje.cjs [tvrdjava]       TDA_GPU=1: pravi GPU
const http = require('http'),
  fs = require('fs'),
  path = require('path'),
  zlib = require('zlib');
const { launch, sleep } = require('./cdp.cjs');
const root = process.env.DIST ?? path.join(__dirname, '..', 'dist'),
  fort = process.argv[2] ?? 'smederevo';
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp' };
const cache = new Map();
const server = http.createServer((q, r) => {
  const f = path.join(root, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/\/$/, '/index.html'));
  if (!f.startsWith(root) || !fs.existsSync(f)) return (r.writeHead(404), r.end());
  const zip = /\.(html|js|css)$/.test(f);
  if (!cache.has(f)) cache.set(f, zip ? zlib.gzipSync(fs.readFileSync(f)) : fs.readFileSync(f));
  r.writeHead(200, { 'content-type': TYPE[path.extname(f)] ?? 'application/octet-stream', ...(zip ? { 'content-encoding': 'gzip' } : {}) });
  r.end(cache.get(f));
});
// [ime, kbit/s, kasnjenje ms]
const NETS = [['brza (50 Mbit)', 50000, 10], ['spora (1,6 Mbit)', 1600, 150]];
async function measure(port, [name, kbit, latency], mobile) {
  const c = await launch(),
    t = await c.tab('about:blank', { width: mobile ? 844 : 1280, height: mobile ? 390 : 720, mobile, label: name });
  await t.send('Network.enable');
  await t.send('Network.emulateNetworkConditions', { offline: false, latency, downloadThroughput: (kbit * 1000) / 8, uploadThroughput: (kbit * 1000) / 8 });
  if (mobile) {
    await t.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await t.send('Emulation.setEmulatedMedia', { features: [{ name: 'pointer', value: 'coarse' }] });
  }
  const W = `document.getElementById('battle').contentWindow`;
  const bytes = async w => JSON.parse(await t.ev(`JSON.stringify(${w}.performance.getEntriesByType('resource').filter(e => e.name.includes('127.0.0.1')).map(e => [e.name, e.transferSize]))`));
  const sum = l => Math.round(l.reduce((a, [, n]) => a + n, 0) / 1024);
  let t0 = Date.now();
  await t.go(`http://127.0.0.1:${port}/index.html`);
  await t.until('!!window.__svet', 60000);
  const map = Date.now() - t0,
    mapB = await bytes('window');
  await sleep(300);
  t0 = Date.now();
  await t.ev(`__svet.play(__svet.fort('${fort}'), 'odbrana', true)`);
  await t.until(`${W}.__siege && ${W}.__loadTimes`, 90000);
  const battle = Date.now() - t0,
    all = await bytes(W);
  if (mobile) {
    await t.until(`${W}.document.querySelector('.pad-frame')?.contentDocument?.querySelector('.pk-ready')?.getBoundingClientRect().width > 0`, 90000);
  }
  const ready = Date.now() - t0;
  console.log(`${mobile ? 'telefon' : 'racunar'}, ${name}: mapa ${(map / 1000).toFixed(1)} s, ${sum(mapB)} KB (${mapB.length} zahteva); bitka ${((mobile ? ready : battle) / 1000).toFixed(1)} s, ${sum(all)} KB (${all.length} zahteva)`);
  await c.close();
}
server.listen(0, '127.0.0.1', async () => {
  const port = server.address().port;
  // jedno po jedno: dva Chrome-a odjednom kvare vreme
  for (const n of NETS) for (const mobile of [false, true]) await measure(port, n, mobile);
  process.exit(0);
});
