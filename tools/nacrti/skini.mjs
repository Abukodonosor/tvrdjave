// Iz sirovog Overpass odgovora zadrzava samo zidove, kule, kapije i vodu: node tools/nacrti/skini.mjs <ulaz.json> <id>
import fs from 'node:fs';
import { isWall, isTower, isWater, isCastle } from './osm.mjs';
const [, , src, id] = process.argv;
const d = JSON.parse(fs.readFileSync(src, 'utf8'));
const r = p => p && { lat: +p.lat.toFixed(6), lon: +p.lon.toFixed(6) };
const keep = d.elements.filter(e => e.tags && (isWall(e.tags) || isTower(e.tags) || isWater(e.tags) || (isCastle(e.tags) && e.type !== 'node') || /gate|entrance|sally/.test(e.tags.barrier ?? '') || /gate/.test(e.tags.historic ?? '')));
const T = ['barrier', 'historic', 'wall', 'castle_type', 'man_made', 'tower:type', 'building', 'natural', 'waterway', 'name'];
const tags = t => Object.fromEntries(T.filter(k => t[k]).map(k => [k, t[k]]));
fs.writeFileSync(
  new URL(`./osm/${id}.json`, import.meta.url),
  JSON.stringify({
    source: 'OpenStreetMap contributors, ODbL 1.0',
    elements: keep.map(e => (e.type === 'node' ? { type: e.type, id: e.id, lat: e.lat, lon: e.lon, tags: tags(e.tags) } : e.type === 'way' ? { type: e.type, id: e.id, tags: tags(e.tags), geometry: e.geometry?.map(r) } : { type: e.type, id: e.id, tags: tags(e.tags), members: e.members?.filter(m => m.type === 'way' && m.geometry).map(m => ({ type: 'way', ref: m.ref, role: m.role, geometry: m.geometry.map(r) })) })),
  }),
);
