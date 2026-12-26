// OpenStreetMap geometrija jedne tvrdjave u metrima: { lines: [{ id, tags, closed, pts: [[x, y]] }], points }. x = istok,
// y = jug (kao na ekranu), nula je sredina. Izvor podataka: OpenStreetMap saradnici, licenca ODbL.
import fs from 'node:fs';

export function loadOsm(file, lat0, lon0) {
  const kx = 111320 * Math.cos((lat0 * Math.PI) / 180),
    ky = 110574,
    to = p => [(p.lon - lon0) * kx, (lat0 - p.lat) * ky];
  const lines = [],
    points = [];
  const line = (id, tags, geom) => {
    const pts = (geom ?? []).filter(Boolean).map(to);
    if (pts.length > 1) lines.push({ id, tags, pts, closed: Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]) < 0.5 });
  };
  for (const e of JSON.parse(fs.readFileSync(file, 'utf8')).elements) {
    const tags = e.tags ?? {};
    if (e.type === 'node') points.push({ id: e.id, tags, at: to(e) });
    else if (e.type === 'way') line(e.id, tags, e.geometry);
    else for (const m of e.members ?? []) if (m.type === 'way') line(m.ref, { ...tags, role: m.role }, m.geometry);
  }
  return { lines, points };
}
const has = (t, k, re) => re.test(t[k] ?? '');
export const isWall = t => has(t, 'barrier', /^(city_wall|wall)$/) || has(t, 'wall', /castle_wall/) || has(t, 'historic', /citywalls|castle_wall/) || has(t, 'castle_type', /wall/);
export const isTower = t => has(t, 'man_made', /tower/) || has(t, 'historic', /tower|city_gate/) || has(t, 'building', /tower/) || 'tower:type' in t;
export const isWater = t => has(t, 'natural', /^water$/) || has(t, 'waterway', /river|canal|moat|stream|riverbank/);
export const isCastle = t => has(t, 'historic', /castle|fort|archaeological_site|ruins/);

// pregled: SVG plana u razmeri `k` px/m, okvir r metara oko nule; `label` pise id uz svaku liniju
export function planSvg({ lines, points }, r, { k = 1.6, label = false, extra = '' } = {}) {
  const P = v => ((v + r) * k).toFixed(1),
    w = 2 * r * k;
  const draw = (l, st) => `<path d="M${l.pts.map(p => `${P(p[0])} ${P(p[1])}`).join('L')}${l.closed ? 'Z' : ''}" ${st}/>`;
  const out = [];
  for (const l of lines) if (isWater(l.tags)) out.push(draw(l, `fill="${l.closed || l.tags.role ? '#9fcbe4' : 'none'}" stroke="#5aa0c8" stroke-width="3" fill-rule="evenodd"`));
  for (const l of lines) if (isCastle(l.tags) && !isWall(l.tags)) out.push(draw(l, 'fill="#e9dfc2" fill-opacity=".6" stroke="#b09a5a"'));
  for (const l of lines) if (l.tags.building) out.push(draw(l, 'fill="#c9c4bb" stroke="#8a857c"'));
  for (const l of lines) if (isWall(l.tags)) out.push(draw(l, `fill="${l.closed ? '#b5533c66' : 'none'}" stroke="#8c2f1c" stroke-width="2.5"`));
  for (const l of lines) if (isTower(l.tags)) out.push(draw(l, 'fill="#5c2e8a88" stroke="#3b1a60" stroke-width="2"'));
  for (const p of points) if (/gate|entrance|sally/.test(p.tags.barrier ?? '') || /gate/.test(p.tags.historic ?? '')) out.push(`<circle cx="${P(p.at[0])}" cy="${P(p.at[1])}" r="6" fill="#e8a800"/>`);
  if (label) for (const l of lines) if (isWall(l.tags) || isTower(l.tags) || (l.tags.building && l.tags.name)) out.push(`<text x="${P(l.pts.reduce((a, p) => a + p[0], 0) / l.pts.length)}" y="${P(l.pts.reduce((a, p) => a + p[1], 0) / l.pts.length)}" font-size="11">${String(l.id).slice(-4)}</text>`);
  const st = r > 250 ? 100 : r > 100 ? 50 : 20;
  for (let m = -Math.floor(r / st) * st; m <= r; m += st) out.push(`<text x="${P(m)}" y="10" font-size="9" fill="#666">${m}</text><text x="0" y="${P(m)}" font-size="9" fill="#666">${m}</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${w}" viewBox="0 0 ${w} ${w}"><rect width="100%" height="100%" fill="#f3efe4"/>${out.join('')}${extra}</svg>`;
}
