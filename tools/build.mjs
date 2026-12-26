// Pakuje igru u dist/: ljuska (index.html + svet.js), bitka (game.html + siege.js) i kontroler (phone.html + phone.js).
//   npm run build
import esbuild from 'esbuild';
import fs from 'node:fs';
const P = 'public/',
  D = 'dist/';
fs.rmSync(D, { recursive: true, force: true });
fs.mkdirSync(D + 'img', { recursive: true });
// zajednicki deo (three, modeli, engine) ide u svoj fajl, pa ga domacin i kontroler na telefonu ucitaju samo jednom
const built = await esbuild.build({
  entryPoints: { svet: P + 'svet/ljuska.js', siege: P + 'siege/start.js', phone: P + 'phone/phone.js', tel: P + 'phone/tel.js' },
  bundle: true,
  splitting: true,
  minify: true,
  format: 'esm',
  outdir: D,
  chunkNames: 'deo-[hash]',
  target: 'es2022',
  charset: 'utf8',
  logLevel: 'warning',
  metafile: true,
});
// delovi koje ulaz sigurno trazi (staticki uvozi), da ih pregledac povuce odjednom, a ne lancem jedan po jedan
const out = built.metafile.outputs;
const deps = f => {
  const seen = new Set();
  const go = k => {
    for (const i of out[k].imports) if (i.kind === 'import-statement' && !seen.has(i.path)) (seen.add(i.path), go(i.path));
  };
  go(f);
  return [...seen];
};
const chunkOf = src => Object.keys(out).find(k => out[k].entryPoint === P + src);
const need = (...src) => [...new Set(src.map(chunkOf).filter(Boolean).flatMap(k => [k, ...deps(k)]))].map(f => f.slice(D.length));
const css = l => l.map(f => fs.readFileSync(P + f, 'utf8')).join('\n').replaceAll('/lobby/img/', 'img/');
const LOOK = 'engine/ui/izgled.css'; // zajednicke boje i ukrasi, uvek prvi
const names = ['engine/ui/name-tags.css', 'engine/ui/td-panel.css'];
const back = `
.map-back{position:fixed;left:.5rem;top:.5rem;z-index:60;font-size:.7rem;padding:.2rem .5rem;min-height:0}
/* na dodir: gore izmedju zivota i dugmadi, da ne prekriju izbor junaka i magije */
@media(pointer:coarse){.map-back,.pad-menu{bottom:auto;top:8px;min-height:36px;font-size:12px;padding:4px 10px;opacity:.9;transform:none}.map-back{left:calc(50% + 2px)}.pad-menu{left:auto;right:calc(50% + 2px)}/* u bitki soba ne treba */body:has(#hud:not([hidden])) .pad-menu{display:none}body:has(#hud:not([hidden])) .map-back{left:50%;translate:-50% 0}}
`;
fs.writeFileSync(D + 'siege.css', css([LOOK, 'siege/siege.css', 'siege/strateski.css', ...names]) + back + '.card.join,#room-bar,.roombar,#h-room,#set-mode,.set-row.diff{display:none!important}\n');
fs.writeFileSync(D + 'phone.css', css([LOOK, 'phone/phone.css', ...names]));
for (const f of ['naslovna-tel.webp', 'naslovna.webp']) fs.copyFileSync(P + 'lobby/img/' + f, D + 'img/' + f);
// mapa: svi njeni delovi u prvom krugu zahteva
fs.writeFileSync(D + 'index.html', fs.readFileSync('src/index.html', 'utf8').replace('/*IZGLED*/', () => css([LOOK])).replace('<!--PAKETI-->', need('svet/ljuska.js').map(f => `<link rel="modulepreload" href="${f}">`).join('')));
fs.writeFileSync(
  D + 'relay.js',
  fs.readFileSync('src/relay.js', 'utf8').replace('/*PAKETI*/ {}', JSON.stringify({ igra: need('siege/start.js', 'siege/main.js'), telefon: need('phone/phone.js', 'phone/game3d.js') })),
);
const eng = /<link rel="stylesheet" href="\/engine[^>]*>\s*/g;
fs.writeFileSync(
  D + 'game.html',
  fs.readFileSync(P + 'siege/index.html', 'utf8').replace(eng, '').replace(/<title>.*?<\/title>/, '<title>Bitka</title>\n<script src="relay.js"></script>').replace(/<script type="module" src="main.js"><\/script>/, '').replace('>Bunar Saga<', '>Tvrđave<'),
);
fs.writeFileSync(
  D + 'phone.html',
  fs.readFileSync(P + 'phone/index.html', 'utf8').replace(eng, '').replace('/phone/phone.css', 'phone.css').replace(/<title>.*?<\/title>/, '<title>Tvrđave, kontroler</title>').replace('<script type="module" src="/phone/phone.js">', '<script>window.PHONE = true;</script>\n<script src="relay.js">'),
);
