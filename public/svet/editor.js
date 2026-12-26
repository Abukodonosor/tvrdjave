// Editor mape i editor tvrdjave na mrezi 46x62. Ucitava se tek kad igrac otvori karticu Editor (ljuska.js).
import { GOSPODARI, VOJSKE, lordsOf } from './tvrdjave.js';
import { AW, AH, ENTRY, PREDELI, baseLayout, layoutOf } from './bojiste.js';
import { OSOBINE, traitOf } from './osobine.js';
import { planOf } from '../nacrti/index.js';
import { layoutError } from './provera.js';

export function createEditor(C) {
  const { $, esc, clone, mine, save, link, draw, drawMap, drawSheet, pick, say, twice, play, clean, fresh } = C;
  function sheet(f, own) {
    const opt = (o, v) =>
      Object.entries(o)
        .map(([k, n]) => `<option value="${k}"${k === v ? ' selected' : ''}>${esc(n.name ?? n)}</option>`)
        .join('');
    $('sheet').innerHTML =
      `<p class="meta">Prevucite tvrđavu po mapi da je pomerite.</p>` +
      `<label>Ime<input id="e-name" maxlength="24" value="${esc(f.name)}"></label>` +
      `<label>Mesto<input id="e-place" maxlength="40" value="${esc(f.place)}"></label>` +
      `<label>Priča<textarea id="e-story" maxlength="150" rows="3">${esc(f.story)}</textarea></label>` +
      `<div class="two"><label>Čija je<select id="e-own">${opt({ da: 'Naša', ne: 'Neprijateljska' }, own ? 'da' : 'ne')}</select></label>` +
      `<label>Težina<select id="e-diff">${[1, 2, 3, 4, 5].map(n => `<option${n === f.diff ? ' selected' : ''}>${n}</option>`).join('')}</select></label>` +
      `<label>Predeo<select id="e-land">${opt(PREDELI, f.land)}</select></label>` +
      [0, 1, 2]
        .map(
          i =>
            `<label>${['Prvi bos', 'Drugi bos', 'Treći bos'][i]}<select id="e-lord${i}">${opt(i ? { '': 'Nema', ...GOSPODARI } : GOSPODARI, lordsOf(f)[i] ?? '')}</select></label>`,
        )
        .join('') +
      `<label>Vojska<select id="e-pool">${opt(VOJSKE, f.pool)}</select></label>` +
      `<label>Osobina<select id="e-trait">${opt(OSOBINE, traitOf(f))}</select></label></div>` +
      `<div class="row"><button class="big def" id="e-grid">Crtaj na mreži</button><button id="e-new">Nova tvrđava</button><button id="e-del">Obriši</button></div>` +
      `<div class="row"><button id="e-copy">Kopiraj mapu</button><button id="e-paste">Učitaj mapu</button><button id="e-reset">Počni ispočetka</button></div>` +
      `<div id="e-extra"></div>`;
    for (const k of ['name', 'place', 'story', 'diff', 'land', 'pool', 'trait'])
      $(`e-${k}`).onchange = e => {
        f[k] = k === 'diff' ? +e.target.value : e.target.value;
        if (k === 'story') f.predanje = false;
        if (k === 'name' && !f.name.trim()) f.name = 'Tvrđava';
        save();
        drawMap();
      };
    for (const i of [0, 1, 2])
      $(`e-lord${i}`).onchange = () => (
        (f.lords = [0, 1, 2].map(j => $(`e-lord${j}`).value).filter(Boolean)),
        save(),
        drawSheet()
      );
    $('e-own').onchange = e => {
      if (e.target.value === 'da') C.S.own.push(f.id);
      else if (C.S.own.length > 1) C.S.own = C.S.own.filter(i => i !== f.id);
      else return ((e.target.value = 'da'), say('Bar jedna tvrđava mora biti naša.'));
      if (C.S.threat && !mine(C.S.threat)) C.S.threat = null;
      save();
      draw();
    };
    $('e-grid').onclick = () => openGrid(f);
    $('e-new').onclick = () => {
      const id = `nova-${Date.now().toString(36)}`;
      C.S.forts.push({
        id,
        name: 'Nova tvrđava',
        place: '',
        lat: f.lat - 0.12,
        lon: Math.min(22.9, f.lon + 0.12),
        land: 'brdo',
        diff: 2,
        lords: ['janjicarski-aga', 'golubacki-pasa'],
        pool: 'vojska',
        story: '',
      });
      save();
      link();
      pick(id);
    };
    twice($('e-del'), 'Sigurno obriši?', () => {
      if (C.S.forts.length < 3 || (own && C.S.own.length < 2)) return say('Ova tvrđava mora da ostane.');
      C.S.forts = C.S.forts.filter(o => o !== f);
      C.S.own = C.S.own.filter(i => i !== f.id);
      if (C.S.threat === f.id) C.S.threat = null;
      save();
      link();
      pick(C.S.own[0]);
    });
    twice($('e-reset'), 'Briše sve. Sigurno?', () => {
      C.use(fresh());
    });
    $('e-copy').onclick = () => {
      const text = JSON.stringify(C.S);
      const show = () =>
        ($('e-extra').innerHTML = `<label>Tekst mape<textarea rows="4" readonly>${esc(text)}</textarea></label>`);
      navigator.clipboard?.writeText(text).then(() => say('Mapa je kopirana.'), show) ?? show();
    };
    $('e-paste').onclick = () => {
      $('e-extra').innerHTML =
        `<label>Nalepite tekst mape<textarea id="e-in" rows="4"></textarea></label><button id="e-load">Učitaj</button>`;
      $('e-load').onclick = () => {
        let d;
        try {
          d = clean(JSON.parse($('e-in').value));
        } catch {
          d = null;
        }
        if (!d) return say('Ovaj tekst nije ispravna mapa.');
        C.use(d);
      };
    };
  }

  // --- editor tvrdjave: mreza 46x62
  const TOOLS = [
    ['Z', 'Zid', '#d8d2c4'],
    ['=', 'Kamen', '#8d8a86'],
    ['c', 'Kaldrma', '#75665a'],
    ['.', 'Trava', '#5f9e45'],
    [',', 'Zemlja', '#a17a4c'],
    ['~', 'Voda', '#2b8fb0'],
    ['b', 'Most', '#c58a45'],
    ['T', 'Drvo', '#1e5b34'],
    ['#', 'Stena', '#4a4b55'],
    ['X', 'Prepreka', '#d9763a'],
    ['gate', 'Kapija', '#ffd23f'],
    ['core', 'Izvor', '#7fe3ff'],
  ];
  const COLOR = Object.fromEntries(TOOLS.map(t => [t[0], t[2]]));
  COLOR.k = '#ffd23f';
  let G = null;
  async function openGrid(f) {
    const L = layoutOf({ ...f, ...(f.grid ? null : await planOf(f.id)) }); // stvarni nacrt je polaziste
    G = {
      f,
      grid: [...L.grid],
      gates: clone(L.gates),
      core: { ...L.core },
      tool: 'Z',
      brush: 1,
      mirror: false,
      undo: [],
      seed: 1,
    };
    $('grid-title').textContent = f.name;
    $('tools').innerHTML = TOOLS.map(
      ([k, n, c]) => `<button data-t="${k}"><i style="background:${c}"></i>${n}</button>`,
    ).join('');
    $('gridview').hidden = false;
    drawGrid();
  }
  const snap = () => {
    G.undo.push(JSON.stringify([G.grid, G.gates, G.core]));
    if (G.undo.length > 40) G.undo.shift();
  };
  function drawGrid() {
    const cv = $('cells'),
      u = 14,
      g = cv.getContext('2d');
    cv.width = AW * u;
    cv.height = AH * u;
    for (let z = 0; z < AH; z++)
      for (let x = 0; x < AW; x++) {
        g.fillStyle = COLOR[G.grid[z][x]] ?? '#111';
        g.fillRect(x * u, z * u, u, u);
        if (x < 2 || z < 2 || x >= AW - 2 || z >= AH - 2)
          ((g.fillStyle = 'rgba(0,0,0,.55)'), g.fillRect(x * u, z * u, u, u));
      }
    g.strokeStyle = 'rgba(0,0,0,.22)';
    g.beginPath();
    for (let x = 0; x <= AW; x++) (g.moveTo(x * u, 0), g.lineTo(x * u, AH * u));
    for (let z = 0; z <= AH; z++) (g.moveTo(0, z * u), g.lineTo(AW * u, z * u));
    g.stroke();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '700 20px sans-serif';
    const label = (t, x, z, bg) => {
      g.fillStyle = bg;
      g.beginPath();
      g.roundRect(x * u - 44, z * u - 14, 88, 28, 6);
      g.fill();
      g.fillStyle = '#10181c';
      g.fillText(t, x * u, z * u + 1);
    };
    for (const q of G.gates) {
      g.fillStyle = '#ffd23f';
      g.fillRect((q.x - 3) * u, (q.z - 1) * u, 6 * u, 2 * u);
      g.fillStyle = '#10181c';
      g.fillText('Kapija', q.x * u, q.z * u);
    }
    g.fillStyle = 'rgba(127,227,255,.55)';
    g.beginPath();
    g.arc(G.core.x * u, G.core.z * u, 3 * u, 0, 7);
    g.fill();
    label('Izvor', G.core.x, G.core.z, '#7fe3ff');
    label('Napad', ENTRY.x, ENTRY.z, '#ff8f80');
    $('tools')
      .querySelectorAll('button')
      .forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === G.tool)));
    $('g-brush').textContent = `Četka ${G.brush}×${G.brush}`;
    $('g-mirror').setAttribute('aria-pressed', String(G.mirror));
    $('g-undo').disabled = !G.undo.length;
  }
  const put = (x, z, c) => {
    if (x < 2 || z < 2 || x >= AW - 2 || z >= AH - 2) return;
    G.grid[z] = G.grid[z].slice(0, x) + c + G.grid[z].slice(x + 1);
  };
  function paint(x, z) {
    if (G.tool === 'gate' || G.tool === 'core') return;
    const r = (G.brush - 1) / 2;
    for (let dz = -r; dz <= r; dz++)
      for (let dx = -r; dx <= r; dx++) {
        put(x + dx, z + dz, G.tool);
        if (G.mirror) put(AW - 1 - x - dx, z + dz, G.tool);
      }
  }
  function place(x, z) {
    if (G.tool === 'core')
      return (G.core = { x: Math.min(AW - 6, Math.max(6, x)), z: Math.min(AH - 16, Math.max(6, z)) });
    const hit = G.gates.findIndex(q => Math.abs(q.x - x) <= 3 && Math.abs(q.z - z) <= 1);
    if (hit >= 0) {
      // dodir na kapiju je uklanja; na njeno mesto ide zid
      if (G.gates.length < 2) return say('Tvrđava mora imati bar jednu kapiju.');
      const q = G.gates.splice(hit, 1)[0];
      for (let a = q.x - 3; a < q.x + 3; a++) for (const b of [q.z - 1, q.z]) put(a, b, 'Z');
      return;
    }
    if (G.gates.length >= 4) return say('Najviše četiri kapije.');
    const q = { x: Math.min(AW - 7, Math.max(7, x)), z: Math.min(AH - 12, Math.max(8, z)) };
    if (G.gates.some(o => Math.abs(o.z - q.z) < 8)) return say('Kapije moraju biti bar osam polja jedna iza druge.');
    G.gates.push(q);
    for (let a = q.x - 3; a < q.x + 3; a++) for (const b of [q.z - 1, q.z]) put(a, b, 'k');
  }
  const cell = e => {
    const r = $('cells').getBoundingClientRect();
    return [Math.floor(((e.clientX - r.left) / r.width) * AW), Math.floor(((e.clientY - r.top) / r.height) * AH)];
  };
  let last = null;
  $('cells').addEventListener('pointerdown', e => {
    snap();
    last = cell(e);
    $('cells').setPointerCapture(e.pointerId);
    if (G.tool === 'gate' || G.tool === 'core') (place(...last), (last = null));
    else paint(...last);
    drawGrid();
  });
  $('cells').addEventListener('pointermove', e => {
    if (!last) return;
    const [x, z] = cell(e),
      n = Math.max(1, Math.abs(x - last[0]), Math.abs(z - last[1]));
    for (let i = 1; i <= n; i++)
      paint(Math.round(last[0] + ((x - last[0]) * i) / n), Math.round(last[1] + ((z - last[1]) * i) / n));
    last = [x, z];
    drawGrid();
  });
  for (const t of ['pointerup', 'pointercancel']) $('cells').addEventListener(t, () => (last = null));
  $('tools').onclick = e => {
    const b = e.target.closest('button');
    if (b) ((G.tool = b.dataset.t), drawGrid());
  };
  $('g-brush').onclick = () => ((G.brush = G.brush === 1 ? 3 : G.brush === 3 ? 5 : 1), drawGrid());
  $('g-mirror').onclick = () => ((G.mirror = !G.mirror), drawGrid());
  $('g-undo').onclick = () => {
    const u = G.undo.pop();
    if (u) [G.grid, G.gates, G.core] = JSON.parse(u);
    drawGrid();
  };
  $('g-base').onclick = () => {
    snap();
    const L = baseLayout(G.f, (G.seed++ * 7919 + G.f.id.length) & 0xffff);
    Object.assign(G, { grid: [...L.grid], gates: L.gates, core: L.core });
    drawGrid();
  };
  const drawn = () => ({ ...G.f, grid: G.grid, gates: G.gates, core: G.core });
  $('g-save').onclick = () => {
    const bad = layoutError(drawn());
    if (bad) return say(bad);
    Object.assign(G.f, { grid: G.grid, gates: G.gates, core: G.core });
    save();
    $('gridview').hidden = true;
    say('Tvrđava je sačuvana.');
  };
  $('g-close').onclick = () => ($('gridview').hidden = true);
  $('g-def').onclick = () => play(drawn(), 'odbrana', true);
  $('g-att').onclick = () => play(drawn(), 'napad', true);

  return { sheet };
}
