// Telefon koji je skenirao QR: udje u sobu, od velikog ekrana dobije podatke bitke (tvrdjava, vrsta), pa tek onda ucita
// kontroler (phone.js), jer sadrzaj igre zavisi od tvrdjave. Kontroler se vraca u istu sobu na isto mesto.
import { joinRoom } from '../net/rooms.js';
import { parseRoomCode } from '../logic/net.js';

const room = parseRoomCode(location.href),
  app = document.getElementById('app');
const say = text => {
  const p = document.createElement('p');
  p.className = 'tel-wait';
  p.textContent = text;
  app.replaceChildren(p);
};
const start = () => (app.replaceChildren(), import('./phone.js'));

if (!room) start(); // bez koda: ekran za upis koda
else {
  say('Povezujem se sa velikim ekranom…');
  const conn = joinRoom(room, {
    onHello: () => say('Čekam da na velikom ekranu počne bitka…'),
    onData: d => {
      if (d?.k !== 'cfg' || !d.cfg?.fort) return;
      window.__CFG = d.cfg;
      conn.detach();
      start();
    },
    onWait: () => say('Čekam sledeću bitku na velikom ekranu…'),
    onLost: () => say('Veza je prekinuta. Povezujem se ponovo…'),
    onError: reason => ((window.__SOBA = String(reason ?? '').slice(0, 80)), start()),
  });
}
