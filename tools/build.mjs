// Pakuje igru u dist/: ljuska (index.html + svet.js), bitka (game.html + siege.js) i kontroler (phone.html + phone.js).
//   npm run build
import esbuild from 'esbuild';
import fs from 'node:fs';
const P = 'public/',
  D = 'dist/';
fs.rmSync(D, { recursive: true, force: true });
fs.mkdirSync(D + 'img', { recursive: true });
for (const [i, o] of [['svet/ljuska.js', 'svet.js'], ['siege/main.js', 'siege.js'], ['phone/phone.js', 'phone.js']])
  await esbuild.build({ entryPoints: [P + i], bundle: true, format: 'esm', outfile: D + o, target: 'es2022', charset: 'utf8', logLevel: 'warning' });
const css = l => l.map(f => fs.readFileSync(P + f, 'utf8')).join('\n').replaceAll('/lobby/img/', 'img/');
const names = ['engine/ui/name-tags.css', 'engine/ui/td-panel.css'];
const back = `
.map-back{position:fixed;left:calc(50% + 32px);bottom:4px;z-index:60;font-size:11px;padding:2px 8px;min-height:0;opacity:.8}
/* na dodir: gore izmedju zivota i dugmadi, da ne prekriju izbor junaka i magije */
@media(pointer:coarse){.map-back,.pad-menu{bottom:auto;top:8px;min-height:36px;font-size:12px;padding:4px 10px;opacity:.9;transform:none}.map-back{left:calc(50% + 2px)}.pad-menu{left:auto;right:calc(50% + 2px)}}
`;
fs.writeFileSync(D + 'siege.css', css(['siege/siege.css', ...names]) + back + '.card.join,#room-bar,.roombar,#h-room,#set-mode,.set-row.diff{display:none!important}\n');
fs.writeFileSync(D + 'phone.css', css(['phone/phone.css', ...names]));
for (const f of ['naslovna-tel.webp', 'naslovna.webp']) fs.copyFileSync(P + 'lobby/img/' + f, D + 'img/' + f);
for (const f of ['index.html', 'relay.js']) fs.copyFileSync('src/' + f, D + f);
const eng = /<link rel="stylesheet" href="\/engine[^>]*>\s*/g;
fs.writeFileSync(
  D + 'game.html',
  fs.readFileSync(P + 'siege/index.html', 'utf8').replace(eng, '').replace(/<title>.*?<\/title>/, '<title>Bitka</title>\n<script src="relay.js"></script>').replace(/<script type="module" src="main.js"><\/script>/, '').replace('>Bunar Saga<', '>Tvrđave<'),
);
fs.writeFileSync(
  D + 'phone.html',
  fs.readFileSync(P + 'phone/index.html', 'utf8').replace(eng, '').replace('/phone/phone.css', 'phone.css').replace('<script type="module" src="/phone/phone.js">', '<script>window.PHONE = true;</script>\n<script src="relay.js">'),
);
