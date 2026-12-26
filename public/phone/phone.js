// Telefon za hero siege: ulaz u sobu (QR link ili kod) i veza sa domacinom. Sav prikaz je u ui.js.
// Domacin salje { k: 'view', ... } (vidi docs/KONTROLE.md); sve sto telefon salje domacin proverava parsePhoneMsg-om.
import { joinRoom } from '../net/rooms.js';
import { createPhoneUI } from './ui.js';
import { blockZoom } from './no-zoom.js';
import { loadNick } from '../net/nick.js';
import { parseRoomCode } from '../logic/net.js';

blockZoom();

// racunar (mis kao glavni pokazivac) igra tastaturom i misem; ?desk=1 / ?desk=0 rucno bira
const forced = '0';
const desk = forced ? forced === '1' : matchMedia('(hover: hover) and (pointer: fine)').matches;
// domacin na telefonu otvara ovaj ekran u svom prozoru (siege/main.js): njegov PIN se ne pita
const ownPin = () => {
  try {
    return window.parent !== window ? (window.parent.__siege?.roomPin ?? null) : null;
  } catch {
    return null; // tudja stranica oko nas: PIN se pita kao i inace
  }
};

// telefon koji je skenirao QR (veza preko servera), inace kontroler u stranici domacina
const mreza = window.__MREZA === true,
  fromUrl = mreza ? parseRoomCode(location.href) : 'SOLO';
let conn = null;
const ui = createPhoneUI(document.getElementById('app'), {
  desk,
  viewMode: 'B',
  send: m => conn?.send(m),
  // drugi kod ili kontroler bez podataka bitke: ispocetka, preko tel.js
  onJoin: room => (mreza && (!window.__CFG || room !== fromUrl) ? location.assign(`?room=${room}`) : connect(room)),
  onPin: pin => (conn?.pin(pin), ui.showWait('wait.connecting')),
});

// posle (ponovnog) ulaska: javi se, posalji prikaz (A/B) i trenutno stanje palica, domacin odgovara view-om
const hello = () => {
  conn?.send({ k: 'hello', name: loadNick() });
  ui.resendMode();
  ui.resendPick();
  ui.resendInput();
};

function connect(room) {
  conn?.leave();
  ui.showWait('wait.connecting');
  conn = joinRoom(room, {
    onHello: hello,
    onResync: hello,
    // snimak sveta (prikaz B) ide u 3D; sve ostalo je pogled
    onData: d => {
      // nova bitka: druga tvrdjava trazi druge modele, pa se kontroler ucitava ponovo (mesto u sobi ostaje)
      if (d?.k === 'cfg') return void (d.cfg?.bid !== window.__CFG?.bid && location.reload());
      return d?.k === 'snap' ? ui.setSnap(d, JSON.stringify(d).length) : ui.setView(d);
    },
    onPin: wrong => {
      const own = ownPin();
      if (own && !wrong) return conn.pin(own);
      ui.setCode(room);
      ui.showPin(wrong);
    },
    onWait: () => ui.showWait('wait.reconnecting'),
    onLost: () => ui.showWait('wait.lost'),
    onError: reason => {
      conn = null;
      ui.setCode(room);
      ui.showJoin(String(reason ?? '').slice(0, 80));
    },
  });
}

window.__ui = ui; // za proveru (tools/phone-b-check.cjs)

const outer = () => {
  try {
    return top.document;
  } catch {
    return document; // igra je ugradjena u tudju stranicu
  }
};
// domacin je pokriven ovim ekranom i nikad ne vidi dodir, a zvuk sme da krene samo iz dodira
addEventListener('pointerup', () => parent !== window && parent.__siege?.unlock());

// prvi dodir: ceo ekran i (gde moze) landscape, jer se u igri drzi sa dva palca
addEventListener(
  'pointerdown',
  () =>
    !desk &&
    // cela igra ide na ceo ekran, ne samo kontroler: inace nestanu „Mapa" i ekran sa rezultatom
    outer()
      .documentElement.requestFullscreen?.()
      .then(() => screen.orientation?.lock?.('landscape'))
      .catch(() => {}),
  { once: true },
);

// link ili QR kod bez nadimka: prvo se pita za nadimak, kod je vec upisan
if (fromUrl && loadNick() && !window.__SOBA) connect(fromUrl);
else (ui.setCode(fromUrl ?? ''), ui.showJoin(window.__SOBA));
