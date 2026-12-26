// Veza domacin <-> kontroler unutar jedne stranice, umesto servera: domacin je ova stranica, kontroler je iframe.
(() => {
  const inFrame = window.PHONE === true;
  const later = f => setTimeout(f, 0);
  let host = null, phone = null, pad = null;
  class LocalSocket {
    constructor() { this.readyState = 0; if (inFrame) phone = this; else host = this; later(() => this.open()); }
    deliver(o) { later(() => this.onmessage?.({ data: JSON.stringify(o) })); }
    open() {
      this.readyState = 1; this.onopen?.({});
      if (inFrame) parent.postMessage({ bs: 'enter' }, '*');
      else this.deliver({ t: 'room', code: 'SOLO', token: 'x' });
    }
    send(raw) {
      const m = JSON.parse(raw);
      if (inFrame) { if (m.t !== 'pin') parent.postMessage({ bs: 'msg', data: m }, '*'); }
      else if (m.t === 'to') pad?.postMessage({ bs: 'to', o: { t: 'data', data: m.data } }, '*');
    }
    close() { this.readyState = 3; later(() => this.onclose?.({})); }
  }
  addEventListener('message', e => {
    const m = e.data;
    if (!m || !m.bs) return;
    if (inFrame) { if (e.source === parent && m.bs === 'to') phone?.deliver(m.o); return; }
    if (!host || !document.querySelector('.pad-frame') || e.source !== document.querySelector('.pad-frame').contentWindow) return;
    if (m.bs === 'enter') { pad = e.source; pad.postMessage({ bs: 'to', o: { t: 'hello', pid: 0, room: 'SOLO', token: 'y' } }, '*'); host.deliver({ t: 'join', pid: 0 }); }
    if (m.bs === 'msg') host.deliver({ t: 'from', pid: 0, data: m.data });
  });
  // paketi koje ova strana sigurno trazi (tools/build.mjs): svi krecu odmah, i dok se ceka nacrt tvrdjave
  const PAKETI = /*PAKETI*/ {};
  for (const f of PAKETI[inFrame ? 'telefon' : 'igra'] ?? []) {
    const l = document.createElement('link');
    l.rel = 'modulepreload';
    l.href = f;
    document.head.append(l);
  }
  // podaci bitke: ljuska -> game.html -> phone.html; igra se ucitava tek kad stignu
  addEventListener('message', e => {
    if (e.data?.tv === 'ask' && !inFrame && window.__CFG) e.source.postMessage({ tv: 'cfg', cfg: window.__CFG }, '*');
    if (e.data?.tv !== 'cfg' || e.source !== parent || window.__CFG) return;
    window.__CFG = e.data.cfg;
    const m = document.createElement('script');
    m.type = 'module';
    m.src = inFrame ? 'phone.js' : 'siege.js';
    document.head.append(m);
  });
  addEventListener('DOMContentLoaded', () => {
    parent.postMessage({ tv: 'ask' }, '*');
    if (inFrame) return;
    const b = document.createElement('button');
    b.className = 'btn map-back';
    b.textContent = '✕ Mapa';
    b.onclick = () => {
      const g = window.__siege,
        started = g?.mode === 'game' && !g.state?.over;
      if (b.dataset.on || !started) return parent.postMessage({ tv: 'back', started }, '*');
      b.dataset.on = 1;
      b.textContent = window.__CFG?.practice ? 'Prekini probu?' : 'Povlačenje je poraz. Sigurno?';
      setTimeout(() => (delete b.dataset.on, (b.textContent = '✕ Mapa')), 2500);
    };
    document.body.append(b);
    // dodir: cim je junak spreman, bitka krece (nema koga da se ceka)
    setInterval(() => {
      const g = window.__siege, p = g?.players && [...g.players.values()];
      if (g?.mode === 'lobby' && window.__touch && p.length && p.every(q => q.ready)) g.start();
    }, 400);
  });
  LocalSocket.OPEN = 1;
  window.WebSocket = LocalSocket;
  try {
    if (!localStorage.getItem('tda.lang')) localStorage.setItem('tda.lang', 'sr');
    if (!localStorage.getItem('tda.nick')) localStorage.setItem('tda.nick', 'Junak');
    if (!inFrame) {
      const touch = (window.__touch = matchMedia('(pointer: coarse)').matches);
      sessionStorage.setItem('tda.create', JSON.stringify({ name: '', public: false, pin: null, locked: false, max: 8, mode: 'bitka', level: 1, pad: touch }));
    }
  } catch {
    // bez pamcenja: vaze podrazumevana podesavanja
  }
})();
