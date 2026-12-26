// Ljuska igre: mapa sveta (osvajanje i odbrana), editor mape i editor tvrdjave na mrezi. Bitka se otvara u iframe-u
// (game.html) koji trazi podatke porukom. Napredak i izmene se cuvaju u ovom browseru.
import { FORTS, FINAL, START, GOSPODARI, VOJSKE, lordsOf } from './tvrdjave.js';
import { AW, AH, ENTRY, PREDELI, baseLayout, layoutOf, makeMap } from './bojiste.js';
import { OSOBINE, traitOf, hazardOf } from './osobine.js';
import { POJACANJA, MAX, cost, cleanUp, cleanGold, reward, buy, starsOf, cleanStars, rankOf, parOf, STAR_GOLD, TEZINE, cleanLevel, medals } from './napredak.js';
import { OBLASTI, regionOf, regionState, relicsOf, relicEffect } from './oblasti.js';
import { poolUnits } from '../content/modes/bitka.js';
import BOSOVI from '../content/bosses/index.js';
import CUDA from '../content/monsters/index.js';
import { validateMap } from '../engine/world/validate.js';
import { createNav } from '../engine/world/nav.js';

const $ = id => document.getElementById(id),
  KEY = 'tvrdjave.v1';
const clone = o => JSON.parse(JSON.stringify(o));
const VERSION = 2; // 2: nove tvrdjave, zvezde i pohodi
const fresh = () => ({ v: VERSION, forts: clone(FORTS), own: [...START], threat: null, log: '', gold: 0, up: cleanUp(null), stars: {}, round: 0, level: 2 });

const ALL = [...FORTS, FINAL];

function clean(d) {
  if (!d || !Array.isArray(d.forts)) return null;
  const forts = d.forts
    .filter(f => f && typeof f.id === 'string' && /^[a-z0-9-]{1,40}$/.test(f.id) && isFinite(f.lat) && isFinite(f.lon))
    .slice(0, 200)
    .map(f => ({
      ...f,
      name: String(f.name || 'Tvrđava').slice(0, 24),
      place: String(f.place || '').slice(0, 40),
      story: String(f.story || ALL.find(o => o.id === f.id)?.story || '').slice(0, 150),
      predanje: !!ALL.find(o => o.id === f.id && o.predanje && (!f.story || o.story === f.story)),
      diff: Math.min(5, Math.max(1, Math.round(f.diff) || 1)),
      land: PREDELI[f.land] ? f.land : 'brdo',
      // starije sacuvane mape nemaju `lords`: uzmi ih iz spiska
      lords: lordsOf(f.lords ? f : (ALL.find(o => o.id === f.id) ?? f)),
      pool: VOJSKE[f.pool] ? f.pool : 'vojska',
      lat: Math.min(46.15, Math.max(41.9, +f.lat)),
      lon: Math.min(22.95, Math.max(18.9, +f.lon)),
    }));
  if (!forts.length) return null;
  // starija sacuvana igra: dodaj tvrdjave koje tada nisu postojale (posle toga se obrisane u editoru ne vracaju)
  if (!(d.v >= VERSION)) for (const f of FORTS) if (!forts.some(o => o.id === f.id)) forts.push(clone(f));
  const ids = new Set(forts.map(f => f.id));
  const own = (Array.isArray(d.own) ? d.own : []).filter(i => ids.has(i));
  return { v: VERSION, level: cleanLevel(d.level), stars: cleanStars(d.stars, ids), round: Math.min(20, Math.max(0, Math.floor(Number(d.round)) || 0)), forts, own: own.length ? own : [forts[0].id], threat: own.includes(d.threat) ? d.threat : null, log: String(d.log || ''), gold: cleanGold(d.gold), up: cleanUp(d.up) };
}
let S;
try {
  S = clean(JSON.parse(localStorage.getItem(KEY)));
} catch {
  S = null;
}
S ??= fresh();
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch {
    // bez pamcenja: igra radi, ali se napredak ne cuva
  }
};
const fort = id => S.forts.find(f => f.id === id);
const mine = id => S.own.includes(id);

// --- mapa: ravna projekcija, granice i reke su uproscene
const KX = 72,
  KY = 100,
  X = lon => (lon - 18.7) * KX,
  Y = lat => (46.3 - lat) * KY,
  LON = x => x / KX + 18.7,
  LAT = y => 46.3 - y / KY;
const BORDER = [[18.83, 45.91], [19.1, 46.02], [19.42, 46.05], [19.67, 46.18], [20.26, 46.12], [20.72, 45.77], [20.8, 45.48], [21.1, 45.3], [21.48, 45.19], [21.37, 45.01], [21.56, 44.89], [21.36, 44.85], [21.4, 44.78], [21.62, 44.67], [22, 44.6], [22.19, 44.49], [22.47, 44.71], [22.76, 44.57], [22.5, 44.42], [22.68, 44.22], [22.62, 44.05], [22.37, 43.83], [22.54, 43.47], [22.75, 43.38], [23, 43.19], [22.74, 42.89], [22.44, 42.82], [22.55, 42.5], [22.36, 42.32], [21.92, 42.31], [21.57, 42.25], [21.36, 42.22], [21.1, 42.19], [20.76, 42.04], [20.59, 41.88], [20.52, 42.22], [20.07, 42.56], [20.35, 42.83], [20.35, 42.9], [19.96, 43.11], [19.63, 43.21], [19.22, 43.53], [19.49, 43.64], [19.24, 44.01], [19.55, 44.1], [19.12, 44.42], [19.37, 44.86], [19.01, 44.86], [19.12, 45.15], [19.4, 45.2], [19.05, 45.33], [18.92, 45.57]];
const LINE = [[20.35, 42.86], [20.5, 42.88], [20.64, 43.2], [20.81, 43.27], [20.96, 43.13], [21.14, 43.07], [21.27, 42.91], [21.44, 42.86], [21.63, 42.68], [21.78, 42.68], [21.66, 42.44], [21.54, 42.32], [21.58, 42.25]];
const RIVERS = [
  [5, [[18.9, 45.6], [19.05, 45.33], [19.4, 45.2], [19.85, 45.25], [20.2, 45.15], [20.45, 44.83], [20.95, 44.69], [21.36, 44.84], [21.62, 44.67], [22, 44.6], [22.19, 44.49], [22.47, 44.71], [22.7, 44.58], [22.5, 44.42], [22.68, 44.2]]],
  [4, [[19.01, 44.86], [19.4, 44.9], [19.7, 44.77], [20.05, 44.68], [20.45, 44.83]]],
  [4, [[21.03, 44.71], [21.13, 44.3], [21.38, 43.95], [21.4, 43.66], [21.85, 43.35], [21.95, 42.95], [21.85, 42.5]]],
  [3, [[21.4, 43.66], [20.7, 43.73], [20.3, 43.9]]],
  [3, [[20.7, 43.73], [20.55, 43.4], [20.7, 43.15], [20.87, 42.9]]],
  [3, [[20.26, 46.12], [20.1, 45.7], [20.28, 45.17]]],
  [3, [[19.37, 44.86], [19.12, 44.42], [19.5, 44.08]]],
];
const path = p => 'M' + p.map(([a, b]) => `${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join('L');

// putevi: najkrace drvo koje spaja sve, plus dva najbliza suseda
let edges = [];
function link() {
  const d = (a, b) => Math.hypot(X(a.lon) - X(b.lon), Y(a.lat) - Y(b.lat)),
    set = new Set(),
    add = (a, b) => set.add([a.id, b.id].sort().join('|')),
    F = S.forts;
  const inTree = [F[0]],
    rest = F.slice(1);
  while (rest.length) {
    let best = null;
    for (const a of inTree) rest.forEach((b, i) => (!best || d(a, b) < best.d) && (best = { a, b, i, d: d(a, b) }));
    add(best.a, best.b);
    inTree.push(best.b);
    rest.splice(best.i, 1);
  }
  for (const a of F) [...F].filter(b => b !== a).sort((p, q) => d(a, p) - d(a, q)).slice(0, 2).forEach(b => add(a, b));
  edges = [...set].map(e => e.split('|'));
}
const reachable = id => edges.some(([a, b]) => (a === id && mine(b)) || (b === id && mine(a)));

let sel = S.own[0],
  tab = 'igra',
  zoom = 1,
  drag = null;
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const UNIT = new Map(CUDA.map(m => [m.id, m]));
// savet o bosu bez imena na pocetku (ime vec stoji iznad)
const tip = id => {
  const h = BOSOVI.find(b => b.id === id)?.hint ?? '',
    t = h.replace(/^[^:.]{2,20}: /, '');
  return t.charAt(0).toUpperCase() + t.slice(1);
};
const relics = () => relicsOf(S.forts, S.own);
const prize = (f, kind, won) => reward({ diff: f.diff, kind, won, threat: S.threat === f.id, round: S.round, level: S.level, gold: relicEffect(relics()).gold });
function regionLine(f) {
  const id = regionOf(f.id);
  if (!id) return f.id === FINAL.id ? '<p class="region">Poslednja tvrđava. Posle nje počinje novi, teži pohod.</p>' : '';
  const r = regionState(id, S.forts, S.own),
    o = OBLASTI[id];
  return `<p class="region"><b>${o.name}</b> ${r.have} od ${r.of}. ${r.done ? 'Relikvija je vaša' : 'Cela oblast donosi relikviju'}: ${o.relic.name}. ${o.relic.text}</p>`;
}
// zvezdice su tezina koju igrac bira; pamti se za sve tvrdjave
const levelPick = () =>
  `<div class="level" role="radiogroup" aria-label="Težina bitke">${TEZINE.map(
    (t, k) => `<button role="radio" aria-checked="${S.level === k + 1}" data-level="${k + 1}"><span>${'★'.repeat(k + 1)}</span>${t.name}</button>`,
  ).join('')}</div>`;
function starLine(f, kind) {
  const n = S.stars[f.id] ?? 0,
    t = parOf(kind, f.diff);
  return `<p class="medals"><span aria-label="${n} od 3 medalje">${medals(n)}</span> <span class="meta">Medalje: pobeda, bez pada, do ${Math.floor(t)}:${t % 1 ? '30' : '00'}${S.level < 2 ? ' (treća traži bar srednju težinu)' : ''}</span></p>`;
}
function drawTreasury() {
  $('sheet').innerHTML =
    `<h2>Riznica</h2><p>Dukate donose osvajanje i odbrana ugroženih tvrđava. Pojačanja su trajna i važe u svakoj bitki.</p>` +
    `<p class="gold">${S.gold} dukata</p><ul class="ups">` +
    Object.entries(POJACANJA)
      .map(([id, p]) => {
        const n = S.up[id],
          top = n >= MAX;
        return (
          `<li><div><b>${p.name}</b> <span class="pips" aria-label="nivo ${n} od ${MAX}">${'●'.repeat(n)}${'○'.repeat(MAX - n)}</span><p class="meta">${p.text(top ? n : n + 1)}</p>` +
          `</div><button data-up="${id}"${top || S.gold < cost(n) ? ' disabled' : ''}>${top ? 'Najviši' : `Kupi ${cost(n)}`}</button></li>`
        );
      })
      .join('') +
    `</ul><h2>Relikvije</h2><p>Relikvija važi dok je cela oblast vaša.</p><ul class="ups">` +
    Object.entries(OBLASTI)
      .map(([id, o]) => {
        const r = regionState(id, S.forts, S.own);
        return r.of ? `<li class="${r.done ? 'got' : ''}"><div><b>${o.relic.name}</b> <span class="meta">${o.name}, ${r.have} od ${r.of}</span><p>${o.relic.text}</p></div><b>${r.done ? 'Vaša' : ''}</b></li>` : '';
      })
      .join('') +
    `</ul><h2>Zvanje: ${rankOf(S.stars).name}</h2><p>${rankOf(S.stars).next ? `Još ${rankOf(S.stars).next.at - rankOf(S.stars).n} medalja do zvanja ${rankOf(S.stars).next.name}.` : 'Više zvanje ne postoji.'} Svaka nova medalja donosi ${STAR_GOLD} dukata.</p>`;
  $('sheet').querySelectorAll('[data-up]').forEach(b => {
    b.onclick = () => {
      const id = b.dataset.up,
        r = buy(S, id);
      if (!r) return;
      Object.assign(S, r);
      save();
      drawSheet();
      const again = $('sheet').querySelector(`[data-up="${id}"]`);
      (again.disabled ? $('sheet').querySelector('[data-up]:enabled') : again)?.focus();
    };
  });
}
const tower = 'M-7 7V-6h3v3h2.5v-3h3v3H4v-3h3V7z';

function drawMap() {
  const ed = tab === 'editor';
  let grid = '';
  if (ed) for (let i = 1; i < 12; i++) grid += `<path d="M${i * 28} 0V450M0 ${i * 38}H320"/>`;
  $('map').innerHTML =
    `<path class="land" d="${path(BORDER)}Z"/>` +
    RIVERS.map(([w, p]) => `<path class="river" style="stroke-width:${w}" d="${path(p)}"/>`).join('') +
    `<path class="line" d="${path(LINE)}"/><g class="grid">${grid}</g>` +
    edges
      .map(([a, b]) => [fort(a), fort(b)])
      .map(([a, b]) => `<path class="road${mine(a.id) && mine(b.id) ? ' on' : ''}" d="${path([[a.lon, a.lat], [b.lon, b.lat]])}"/>`)
      .join('') +
    S.forts
      .map(f => {
        const c = mine(f.id) ? 'own' : reachable(f.id) ? 'near' : 'far',
          big = f.id === sel;
        return `<g class="fort ${c}${big ? ' sel' : ''}${S.threat === f.id ? ' threat' : ''}" transform="translate(${X(f.lon).toFixed(1)} ${Y(f.lat).toFixed(1)}) scale(${big ? 1.25 : 0.72})"><circle r="11"/><path d="${tower}"/></g>`;
      })
      .join('') +
    (() => {
      const f = fort(sel);
      if (!f) return '';
      const right = X(f.lon) > 190;
      return `<text class="tag" x="${X(f.lon) + (right ? -17 : 17)}" y="${Y(f.lat) + 4}" text-anchor="${right ? 'end' : 'start'}">${esc(f.name)}</text>`;
    })();
  const box = $('mapbox'); // uvecanje 1 = cela mapa staje u okvir
  $('map').style.width = `${Math.round(zoom * Math.min(box.clientWidth, (box.clientHeight * 320) / 450))}px`;
}

function drawSheet() {
  const f = fort(sel),
    own = mine(f.id),
    can = own || reachable(f.id),
    kind = own ? 'odbrana' : 'napad';
  const rank = rankOf(S.stars);
  $('count').textContent = `${rank.name} · ${S.own.length} od ${S.forts.length} tvrđava · ${rank.n} ◆ · ${S.gold} dukata${S.round ? ` · ${S.round + 1}. pohod` : ''}`;
  $('tabs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tab === tab)));
  if (tab === 'riznica') return drawTreasury();
  if (tab === 'igra') {
    const state = S.threat === f.id ? 'Pod napadom! Odbranite je pre sledeće bitke.' : own ? 'Vaša tvrđava' : can ? 'Neprijateljska, na dohvat vojske' : 'Neprijateljska, još je daleko';
    $('sheet').innerHTML =
      (S.log ? `<p class="log">${esc(S.log)}</p>` : '') +
      `<h2>${esc(f.name)}</h2><p class="meta">${esc(f.place)} · ${state}</p>` +
      `<p>${esc(f.story || 'Dodajte priču u editoru.')}</p>` +
      levelPick() +
      `<div class="row"><button class="big ${own ? 'def' : 'att'}" id="go">${can ? (own ? 'Brani' : 'Napadni') : 'Probaj bitku'}</button>` +
      (S.threat && S.threat !== f.id ? `<button id="to-threat">Idi na ugroženu</button>` : '') +
      (S.own.length === S.forts.length && S.own.includes(FINAL.id) ? `<button id="again">Kreni u ${S.round + 2}. pohod</button>` : '') +
      `</div>${starLine(f, kind)}<p class="meta">${can ? `Pobeda donosi ${prize(f, kind, true)} dukata.${own && S.threat !== f.id ? ' Ovoj tvrđavi niko ne preti, pa je nagrada mala.' : ''}` : 'Probna bitka ne menja mapu i ne donosi dukate.'}</p>` +
      regionLine(f) +
      `<p class="meta">${f.predanje ? 'Po narodnom predanju' : 'Priča izmišljena za igru'}</p>` +
      `<dl><div><dt>Snaga tvrđave</dt><dd>${f.diff} od 5</dd></div><div><dt>Napada</dt><dd>${lordsOf(f).length}</dd></div><div><dt>Vojska</dt><dd>${VOJSKE[f.pool]}</dd></div></dl>` +
      `<h3>Šta vas čeka</h3><p><b>${OSOBINE[traitOf(f)].name}.</b> ${OSOBINE[traitOf(f)][kind]}</p>` +
      `<p><b>${hazardOf(f).name}.</b> ${hazardOf(f).text}</p>` +
      `<h3>Bosovi</h3><ol>${lordsOf(f).map(l => `<li>${esc(GOSPODARI[l])}<p>${esc(tip(l))}</p></li>`).join('')}</ol>` +
      `<details><summary>Ko je u vojsci</summary>${poolUnits(f, kind).map(u => `<p><b>${esc(UNIT.get(u).name)}.</b> ${esc(UNIT.get(u).desc)}</p>`).join('')}</details>`;
    $('go').onclick = () => play(f, kind, !can);
    $('sheet')
      .querySelectorAll('[data-level]')
      .forEach(b => {
        b.onclick = () => {
          S.level = +b.dataset.level;
          save();
          drawSheet();
          $('sheet').querySelector(`[data-level="${S.level}"]`).focus();
        };
      });
    if ($('again'))
      twice($('again'), 'Mapa se vraća na početak. Kreni?', () => {
        // nov pohod: tvrdjave se vracaju neprijatelju, a riznica, pojacanja i zvezde ostaju
        Object.assign(S, { forts: S.forts.filter(o => o.id !== FINAL.id), threat: null, round: S.round + 1, log: 'Počinje novi pohod. Neprijatelj je jači, ali su i nagrade veće.' });
        S.own = START.filter(i => S.forts.some(o => o.id === i));
        if (!S.own.length) S.own = [S.forts[0].id];
        save();
        link();
        pick(S.own[0]);
      });
    if ($('to-threat')) $('to-threat').onclick = () => pick(S.threat);
    return;
  }
  const opt = (o, v) => Object.entries(o).map(([k, n]) => `<option value="${k}"${k === v ? ' selected' : ''}>${esc(n.name ?? n)}</option>`).join('');
  $('sheet').innerHTML =
    `<p class="meta">Prevucite tvrđavu po mapi da je pomerite.</p>` +
    `<label>Ime<input id="e-name" maxlength="24" value="${esc(f.name)}"></label>` +
    `<label>Mesto<input id="e-place" maxlength="40" value="${esc(f.place)}"></label>` +
    `<label>Priča<textarea id="e-story" maxlength="150" rows="3">${esc(f.story)}</textarea></label>` +
    `<div class="two"><label>Čija je<select id="e-own">${opt({ da: 'Naša', ne: 'Neprijateljska' }, own ? 'da' : 'ne')}</select></label>` +
    `<label>Težina<select id="e-diff">${[1, 2, 3, 4, 5].map(n => `<option${n === f.diff ? ' selected' : ''}>${n}</option>`).join('')}</select></label>` +
    `<label>Predeo<select id="e-land">${opt(PREDELI, f.land)}</select></label>` +
    [0, 1, 2].map(i => `<label>${['Prvi bos', 'Drugi bos', 'Treći bos'][i]}<select id="e-lord${i}">${opt(i ? { '': 'Nema', ...GOSPODARI } : GOSPODARI, lordsOf(f)[i] ?? '')}</select></label>`).join('') +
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
  for (const i of [0, 1, 2]) $(`e-lord${i}`).onchange = () => ((f.lords = [0, 1, 2].map(j => $(`e-lord${j}`).value).filter(Boolean)), save(), drawSheet());
  $('e-own').onchange = e => {
    if (e.target.value === 'da') S.own.push(f.id);
    else if (S.own.length > 1) S.own = S.own.filter(i => i !== f.id);
    else return ((e.target.value = 'da'), say('Bar jedna tvrđava mora biti naša.'));
    if (S.threat && !mine(S.threat)) S.threat = null;
    save();
    draw();
  };
  $('e-grid').onclick = () => openGrid(f);
  $('e-new').onclick = () => {
    const id = `nova-${Date.now().toString(36)}`;
    S.forts.push({ id, name: 'Nova tvrđava', place: '', lat: f.lat - 0.12, lon: Math.min(22.9, f.lon + 0.12), land: 'brdo', diff: 2, lords: ['janjicarski-aga', 'golubacki-pasa'], pool: 'vojska', story: '' });
    save();
    link();
    pick(id);
  };
  twice($('e-del'), 'Sigurno obriši?', () => {
    if (S.forts.length < 3 || (own && S.own.length < 2)) return say('Ova tvrđava mora da ostane.');
    S.forts = S.forts.filter(o => o !== f);
    S.own = S.own.filter(i => i !== f.id);
    if (S.threat === f.id) S.threat = null;
    save();
    link();
    pick(S.own[0]);
  });
  twice($('e-reset'), 'Briše sve. Sigurno?', () => {
    S = fresh();
    save();
    link();
    pick(S.own[0]);
  });
  $('e-copy').onclick = () => {
    const text = JSON.stringify(S);
    const show = () => ($('e-extra').innerHTML = `<label>Tekst mape<textarea rows="4" readonly>${esc(text)}</textarea></label>`);
    navigator.clipboard?.writeText(text).then(() => say('Mapa je kopirana.'), show) ?? show();
  };
  $('e-paste').onclick = () => {
    $('e-extra').innerHTML = `<label>Nalepite tekst mape<textarea id="e-in" rows="4"></textarea></label><button id="e-load">Učitaj</button>`;
    $('e-load').onclick = () => {
      let d;
      try {
        d = clean(JSON.parse($('e-in').value));
      } catch {
        d = null;
      }
      if (!d) return say('Ovaj tekst nije ispravna mapa.');
      S = d;
      save();
      link();
      pick(S.own[0]);
    };
  };
}
// dugme sa potvrdom na drugi dodir
function twice(b, ask, f) {
  const t = b.textContent;
  b.onclick = () => {
    if (b.dataset.armed) return f();
    b.dataset.armed = 1;
    b.textContent = ask;
    setTimeout(() => (delete b.dataset.armed, (b.textContent = t)), 3000);
  };
}
let sayT = 0;
function say(t) {
  $('toast').textContent = t;
  $('toast').hidden = false;
  clearTimeout(sayT);
  sayT = setTimeout(() => ($('toast').hidden = true), 3200);
}
const draw = () => (drawMap(), drawSheet());
function pick(id) {
  sel = id;
  draw();
  $('sheet').scrollTop = 0;
}

// dodir bira najblizu tvrdjavu, pa mali znakovi ne smetaju; u editoru se izabrana prevlaci
const at = e => {
  const r = $('map').getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * 320, y: ((e.clientY - r.top) / r.height) * 450 };
};
const near = p => {
  let b = null;
  for (const f of S.forts) {
    const d = Math.hypot(X(f.lon) - p.x, Y(f.lat) - p.y);
    if (d < (b?.d ?? 24)) b = { f, d };
  }
  return b?.f;
};
$('map').addEventListener('pointerdown', e => {
  if (tab !== 'editor') return;
  const f = near(at(e));
  if (!f) return;
  if (f.id !== sel) pick(f.id);
  drag = f;
  $('map').setPointerCapture(e.pointerId);
});
$('map').addEventListener('pointermove', e => {
  if (!drag) return;
  const p = at(e);
  drag.lon = Math.min(22.95, Math.max(18.9, LON(p.x)));
  drag.lat = Math.min(46.15, Math.max(41.9, LAT(p.y)));
  drawMap();
});
const drop = () => {
  if (!drag) return;
  drag = null;
  save();
  link();
  drawMap();
};
$('map').addEventListener('pointerup', drop);
$('map').addEventListener('pointercancel', drop);
$('map').addEventListener('click', e => {
  if (tab === 'editor') return;
  const f = near(at(e));
  if (f) pick(f.id);
});
$('zoom').onclick = () => {
  zoom = zoom >= 3 ? 1 : zoom + 1;
  $('zoom').textContent = zoom >= 3 ? 'Umanji' : 'Uvećaj';
  drawMap();
  const f = fort(sel),
    b = $('mapbox');
  b.scrollTo((X(f.lon) / 320) * $('map').clientWidth - b.clientWidth / 2, (Y(f.lat) / 450) * $('map').clientHeight - b.clientHeight / 2);
};
$('tabs').onclick = e => {
  if (!e.target.dataset.tab) return;
  tab = e.target.dataset.tab;
  document.body.dataset.tab = tab;
  draw();
  $('sheet').scrollTop = 0;
};

// --- bitka
let battle = null;
const layoutError = f => {
  const map = makeMap(f),
    err = validateMap(map);
  if (err.length) return 'Od ulaza do izvora mora da postoji put kroz sve kapije.';
  const nav = createNav(map),
    a = map.arenas[0],
    field = nav.flowTo(a.bossSpawn.x, a.bossSpawn.z);
  for (const p of [a.entry, ...a.stages.flatMap(s => (s.gate ? [s.gate] : []))])
    if (!Number.isFinite(nav.distTo(field, p.x, p.z))) return 'Od ulaza do izvora mora da postoji put kroz sve kapije.';
  return null;
};
function play(f, kind, practice, back) {
  if (battle) return;
  const bad = layoutError(f);
  if (bad) return say(bad);
  battle = { id: f.id, kind, practice, back, cfg: { fort: clone(f), kind, practice: !!practice, owned: S.own.length, up: S.up, relics: relics(), round: S.round, level: S.level } };
  const fr = document.createElement('iframe');
  fr.id = 'battle';
  fr.allow = 'fullscreen; autoplay';
  fr.src = 'game.html';
  // tastatura mora odmah u bitku: inace Enter ponovo pritisne dugme na mapi
  fr.onload = () => fr.contentWindow.focus();
  document.body.append(fr);
}
function closeBattle() {
  $('battle')?.remove();
  battle = null;
  draw();
  $('go')?.focus({ preventScroll: true });
  // ishod bitke je na vrhu table: na uskom ekranu i do nje treba doskrolovati
  $('sheet').scrollTop = 0;
  $('sheet').querySelector('.log')?.scrollIntoView({ block: 'nearest' });
}
addEventListener('message', e => {
  if (!battle || e.source !== $('battle')?.contentWindow || !e.data?.tv) return;
  if (e.data.tv === 'ask') e.source.postMessage({ tv: 'cfg', cfg: battle.cfg }, '*');
  if (e.data.tv === 'back') {
    // povlacenje iz zapocete bitke je poraz (inace se svaki gubitak izbegne izlaskom)
    if (e.data.started === true && !battle.done && !battle.practice) result(fort(battle.id), battle.kind, { won: false });
    closeBattle();
  }
  if (e.data.tv === 'over' && !battle.done) {
    battle.done = true;
    if (!battle.practice) result(fort(battle.id), battle.kind, { won: e.data.won === true, tries: Number(e.data.tries) || 0, min: Number(e.data.min) || 0 });
  }
});
// posle bitke: osvajanje ili gubitak; ugrozena tvrdjava koju nismo branili pada
function result(f, kind, { won, tries = 0, min = 0 }) {
  const log = [],
    had = relics(),
    got = starsOf({ won, tries, min, kind, diff: f.diff, level: S.level }),
    fresher = Math.max(0, got - (S.stars[f.id] ?? 0)),
    gain = prize(f, kind, won) + fresher * STAR_GOLD;
  if (fresher) S.stars[f.id] = got;
  if (kind === 'odbrana') {
    if (won) log.push(`Tvrđava ${f.name} je odbranjena.`);
    else if (S.own.length > 1) ((S.own = S.own.filter(i => i !== f.id)), log.push(`Tvrđava ${f.name} je pala.`));
    else log.push(`Tvrđava ${f.name} je opustošena, ali je i dalje vaša.`);
    if (S.threat === f.id) S.threat = null;
  } else if (won) (S.own.push(f.id), log.push(`Tvrđava ${f.name} je osvojena!`));
  else log.push(`Napad na tvrđavu ${f.name} je odbijen.`);
  if (S.threat && S.own.length > 1) {
    log.push(`Tvrđava ${fort(S.threat).name} je ostala bez odbrane i pala.`);
    S.own = S.own.filter(i => i !== S.threat);
    S.threat = null;
  } else if (kind === 'napad' && won && S.own.length > 2) {
    const edge = S.own.filter(i => i !== f.id && edges.some(([a, b]) => (a === i && !mine(b)) || (b === i && !mine(a))));
    if (edge.length && Math.random() < 0.6) {
      S.threat = edge[Math.floor(Math.random() * edge.length)];
      log.push(`Neprijatelj kreće na tvrđavu ${fort(S.threat).name}!`);
    }
  }
  S.gold = cleanGold(S.gold + gain);
  if (gain) log.push(`Dobili ste ${gain} dukata.`);
  if (got) log.push(`Medalje: ${medals(got)}.`);
  const have = relics();
  for (const id of have) if (!had.includes(id)) log.push(`Cela oblast ${OBLASTI[id].name} je vaša! Relikvija: ${OBLASTI[id].relic.name}.`);
  for (const id of had) if (!have.includes(id)) log.push(`Izgubili ste oblast ${OBLASTI[id].name}, pa relikvija ${OBLASTI[id].relic.name} miruje.`);
  if (S.own.length === S.forts.length) {
    if (S.own.includes(FINAL.id)) log.push(`Baš Čelik je pao i sve tvrđave su vaše. Pobedili ste! Čeka vas ${S.round + 2}. pohod.`);
    else {
      S.forts.push(clone(FINAL));
      link();
      sel = FINAL.id;
      log.push('Sve tvrđave su vaše, ali se na Rtnju otvorila gvozdena kapija. Čeka vas Čelična tvrđava!');
    }
  }
  S.log = log.join(' ');
  save();
}

// --- editor tvrdjave: mreza 46x62
const TOOLS = [
  ['Z', 'Zid', '#d8d2c4'], ['=', 'Kamen', '#8d8a86'], ['c', 'Kaldrma', '#75665a'], ['.', 'Trava', '#5f9e45'], [',', 'Zemlja', '#a17a4c'], ['~', 'Voda', '#2b8fb0'],
  ['b', 'Most', '#c58a45'], ['T', 'Drvo', '#1e5b34'], ['#', 'Stena', '#4a4b55'], ['X', 'Prepreka', '#d9763a'], ['gate', 'Kapija', '#ffd23f'], ['core', 'Izvor', '#7fe3ff'],
];
const COLOR = Object.fromEntries(TOOLS.map(t => [t[0], t[2]]));
COLOR.k = '#ffd23f';
let G = null;
function openGrid(f) {
  const L = layoutOf(f);
  G = { f, grid: [...L.grid], gates: clone(L.gates), core: { ...L.core }, tool: 'Z', brush: 1, mirror: false, undo: [], seed: 1 };
  $('grid-title').textContent = f.name;
  $('tools').innerHTML = TOOLS.map(([k, n, c]) => `<button data-t="${k}"><i style="background:${c}"></i>${n}</button>`).join('');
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
      if (x < 2 || z < 2 || x >= AW - 2 || z >= AH - 2) ((g.fillStyle = 'rgba(0,0,0,.55)'), g.fillRect(x * u, z * u, u, u));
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
  $('tools').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === G.tool)));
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
  if (G.tool === 'core') return (G.core = { x: Math.min(AW - 6, Math.max(6, x)), z: Math.min(AH - 16, Math.max(6, z)) });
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
  for (let i = 1; i <= n; i++) paint(Math.round(last[0] + ((x - last[0]) * i) / n), Math.round(last[1] + ((z - last[1]) * i) / n));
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

link();
draw();
addEventListener('resize', drawMap);
window.__svet = { get S() { return S; }, pick, play, closeBattle, fort };
