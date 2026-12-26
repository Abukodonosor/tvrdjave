// Telefoni kao kontroleri: QR kod, kod sobe i spisak ko je usao. Postoji samo kad igru sluzi server.cjs (sobe preko
// WebSocket-a); na cistom statickom serveru se nikad ne pojavi.
import { el, esc, setHtml, setText, setHidden, setClass } from './ui-dom.js';

export function createSoba({ root, heroName, onHost, onStart }) {
  const qr = el('img', 'sb-qr'),
    title = el('h2', '', 'Igraj telefonom'),
    help = el('p', 'sb-help'),
    code = el('p', 'sb-code'),
    list = el('div', 'sb-list'),
    host = el('button', 'btn'),
    start = el('button', 'ij-start sb-start', [el('b', '', 'Počni bitku')]),
    box = el('section', 'soba card', [title, qr, code, help, list, start, host]);
  qr.alt = 'QR kod za ulazak telefonom';
  host.type = start.type = 'button';
  host.addEventListener('click', () => (host.blur(), onHost()));
  start.addEventListener('click', () => (start.blur(), onStart()));
  box.hidden = true;
  root.append(box);
  return {
    el: box,
    link(url, room) {
      qr.src = `/qr?u=${encodeURIComponent(url)}`;
      setHtml(code, `${esc(new URL(url).host)}/phone.html <b>${esc(room)}</b>`);
      setHidden(box, false);
    },
    // phones = igraci sa telefona, plays = da li igra i tastatura
    update(phones, plays) {
      const ready = phones.filter(p => p.ready).length;
      setClass(box, 'glavna', !plays);
      setHidden(list, !phones.length);
      setHidden(start, plays || !phones.length);
      setHidden(host, !phones.length);
      setText(host, plays ? 'Ovaj ekran samo prikazuje' : 'Igram i ja, na tastaturi');
      setText(help, !phones.length ? 'Skeniraj kod: telefon je kontroler, a bitka je ovde.' : ready === phones.length ? 'Svi su spremni, počinje…' : `Spremno ${ready} od ${phones.length}. Još igrača? Skenirajte kod.`);
      setHtml(list, phones.map(p => `<div class="${p.ready ? 'ok' : ''}" style="--pc:${esc(p.color)}"><b>${esc(p.name || 'Igrač')}</b><span>${esc(heroName(p.hero))}</span><i>${p.ready ? '✓' : '…'}</i></div>`).join(''));
    },
  };
}
