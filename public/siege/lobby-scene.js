// 3D pozadina izbora junaka: trg oko Bunara, a na postoljima stoje samo izabrani junaci (racunar i telefoni), pa se
// odmah vidi ko igra. Biranje ide kroz izbor-junaka.js (racunar) i phone/pick-screen.js (telefon).
import { hex } from '../render/common.js';
import { createCamera, frameCamera } from '../engine/render/camera.js';
import { esc, setHtml, setStyle } from './ui-dom.js';
import { displayNames } from './ui-format.js';

const PLAZA_R = 10,
  PODIUM_H = 0.3;
const STONE = [0.86, 0.82, 0.72],
  STONE_DARK = [0.55, 0.52, 0.5],
  GOLD = [1, 0.8, 0.3];

export function createLobbyScene({ r, vox, content, nav, map }) {
  const center = { x: map.well.x, z: map.well.z },
    cam = createCamera({ pitch: 0.42, fovy: 0.55 }),
    groundY = (x, z) => nav?.height?.(x, z) ?? 0,
    layer = typeof document !== 'undefined' ? document.getElementById('lobby-tags') : null;
  function project(x, y, z) {
    const v = cam.vp,
      w = v[3] * x + v[7] * y + v[11] * z + v[15];
    return w <= 0 ? null : [(((v[0] * x + v[4] * y + v[8] * z + v[12]) / w + 1) / 2) * innerWidth, ((1 - (v[1] * x + v[5] * y + v[9] * z + v[13]) / w) / 2) * innerHeight];
  }
  return {
    cam,
    draw(t, players, aspect) {
      const list = [...players.values()].filter(p => !p.bot),
        n = Math.max(1, list.length),
        gap = 2.3,
        z = center.z + 5.2,
        gy = groundY(center.x, center.z),
        viewW = Math.max(9.5 * aspect, n * gap * 2.6);
      // tabla za izbor je levo: junak stoji u sredini slobodnog, desnog dela
      frameCamera(cam, center.x - viewW * 0.23 + Math.sin(t * 0.12) * 0.12, z - 0.6, viewW, aspect);
      r.shape('cyl', center.x, gy - 0.08, center.z, PLAZA_R * 2 + 1.5, 0.12, PLAZA_R * 2 + 1.5, 0, STONE_DARK);
      r.shape('cyl', center.x, gy - 0.04, center.z, PLAZA_R * 2, 0.12, PLAZA_R * 2, 0, STONE);
      const tags = [];
      list.forEach((p, i) => {
        const h = content.hero(p.hero),
          md = content.model(h.model ?? h.id),
          x = center.x + (i - (n - 1) / 2) * gap,
          y = groundY(x, z);
        r.shape('hex', x, y, z, 1.9, PODIUM_H, 1.9, 0, GOLD);
        if (md) vox.add(md, x, y + PODIUM_H, z, Math.sin(t * 0.5) * 0.25, 'idle', t, {});
        r.ring(x, z, 1.15, hex(p.color), 0.95, y + PODIUM_H + 0.03);
        // natpisi samo kad ih ima vise: jedan igrac vec vidi ime na tabli
        const at = n > 1 && project(x, y - 0.1, z + 1.1);
        if (at) tags.push([`<b style="--pc:${esc(p.color)}">${esc(displayNames(p.name, h.name).main)}</b>`, at]);
      });
      if (layer) {
        while (layer.children.length < tags.length) layer.append(Object.assign(document.createElement('div'), { className: 'gtag' }));
        while (layer.children.length > tags.length) layer.lastChild.remove();
        tags.forEach(([html, at], i) => (setHtml(layer.children[i], html), setStyle(layer.children[i], 'transform', `translate(${Math.round(at[0])}px, ${Math.round(at[1])}px) translate(-50%, 0)`)));
      }
      return cam;
    },
  };
}
