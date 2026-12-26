// Everything in the 3D world, made from code: the parcel, what goes in it, the van, the city and the house.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CRATE, EARS } from '../lib/logo';

export const C = { orange: '#FF5B1A', ink: '#0F1A2E', white: '#FFF9F0', yellow: '#FFC629', kraft: '#D9A266' };
const PI = Math.PI;
export const rng = (s) => () => (s = s * 16807 % 2147483647) / 2147483647;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const texture = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const mat = (color, roughness = .62, more = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...more });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const rbox = (w, h, d, r = .06, s = 3) => new RoundedBoxGeometry(w, h, d, s, r);

export function studio(renderer) { const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(new RoomEnvironment(), .04).texture; p.dispose(); return t; }
export function drawMark(x, px, py, size, color) { x.save(); x.translate(px, py); x.scale(size / 100, size / 100); x.fillStyle = color; EARS.forEach((d) => x.fill(new Path2D(d))); x.fill(new Path2D(CRATE), 'evenodd'); x.restore(); }

/* ---------- parcel ---------- */
export const BOX = { W: 1.6, H: 1.12, D: 1.2 };
function kraft(print) {
  const [c, x] = canvas(768, 540), r = rng(11); x.fillStyle = '#DDA76A'; x.fillRect(0, 0, 768, 540);
  for (let i = 0; i < 4200; i++) { const l = 5 + r() * 26, a = r() * .5 - .25 + (r() > .9 ? 1.4 : 0), px = r() * 768, py = r() * 540; x.strokeStyle = r() > .5 ? `rgba(120,72,28,${.05 + r() * .12})` : `rgba(255,228,180,${.05 + r() * .13})`; x.lineWidth = .6 + r(); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
  for (let i = 0; i < 768; i += 9) { x.fillStyle = 'rgba(110,62,22,.045)'; x.fillRect(i, 0, 3, 540); }
  print?.(x); return texture(c);
}
const frontPrint = (x) => { drawMark(x, 284, 92, 200, C.ink); x.fillStyle = C.ink; x.font = '800 expanded 74px Archivo'; x.textAlign = 'center'; x.fillText('hopcrate', 384, 408); };
const sidePrint = (x) => {
  x.strokeStyle = x.fillStyle = C.ink; x.lineWidth = 15; x.lineJoin = 'round';
  [250, 440].forEach((px) => { x.beginPath(); x.moveTo(px + 39, 400); x.lineTo(px + 39, 210); x.moveTo(px, 252); x.lineTo(px + 39, 204); x.lineTo(px + 78, 252); x.stroke(); });
  x.fillRect(238, 420, 292, 14);
};
export function parcel() {
  const { W, H, D } = BOX, T = .04, g = new THREE.Group(), plain = kraft(), M = (map) => new THREE.MeshStandardMaterial({ map, roughness: .86, envMapIntensity: .7 }), kr = M(plain), edge = mat('#B9824A', .95);
  const side = (map) => [edge, edge, edge, edge, map, kr];
  const wall = (w, h, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, T), m);
  const put = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  put(wall(W, H, side(M(kraft(frontPrint)))), 0, H / 2, D / 2 - T / 2); put(wall(W, H, side(M(kraft(frontPrint)))), 0, H / 2, -D / 2 + T / 2, PI);
  put(wall(D - T * 2, H, side(M(kraft(sidePrint)))), W / 2 - T / 2, H / 2, 0, PI / 2); put(wall(D - T * 2, H, side(M(kraft(sidePrint)))), -W / 2 + T / 2, H / 2, 0, -PI / 2);
  const floor = wall(W - T, D - T, side(kr)); floor.rotation.x = -PI / 2; floor.position.y = T / 2; floor.receiveShadow = true; g.add(floor);
  // flaps turn about the top edge of each wall. angle 0 = straight up, 1 = shut
  const flap = (w, x, z, ry, lift) => { const h = new THREE.Group(), f = wall(w, D / 2, side(kr)); f.position.set(0, D / 4, -T / 2); f.castShadow = f.receiveShadow = true; h.position.set(x, H + lift, z); h.rotation.order = 'YXZ'; h.rotation.y = ry; h.add(f); g.add(h); return h; };
  const flaps = [flap(D - .06, W / 2, 0, PI / 2, 0), flap(D - .06, -W / 2, 0, -PI / 2, 0), flap(W, 0, D / 2, 0, .012), flap(W, 0, -D / 2, PI, .012)];
  // tape: along the top, then down both ends
  const [tc, tx] = canvas(1024, 96); tx.fillStyle = C.orange; tx.fillRect(0, 0, 1024, 96); tx.fillStyle = '#fff'; tx.font = '700 expanded 40px Archivo'; for (let i = 0; i < 4; i++) { tx.fillText('hopcrate', i * 256 + 52, 62); drawMark(tx, i * 256 + 2, 24, 46, '#fff'); }
  const tm = new THREE.MeshStandardMaterial({ map: texture(tc), roughness: .3 }), tape = new THREE.Group(), strip = new THREE.Mesh(new THREE.BoxGeometry(1, .012, .2), tm); tape.add(strip); strip.position.set(.5, 0, 0);
  const tapeTop = new THREE.Group(); tapeTop.add(tape); tapeTop.position.set(-W / 2 - .008, H + T + .012, 0); g.add(tapeTop);
  const end = (s) => { const e = new THREE.Mesh(new THREE.BoxGeometry(.012, 1, .2), mat(C.orange, .3)); e.position.set(s * (W / 2 + .008), H + T + .012, 0); g.add(e); return e; }, ends = [end(-1), end(1)];
  // address label
  const [lc, lx] = canvas(420, 290); lx.fillStyle = '#fff'; lx.fillRect(0, 0, 420, 290); lx.fillStyle = C.ink; lx.font = '800 expanded 38px Archivo'; lx.fillText('Elm Park', 26, 62); lx.font = '600 24px Figtree'; lx.fillText('24 Orchard Row', 26, 100); lx.font = '700 expanded 24px Archivo'; lx.fillText('HOP-7K2MQ', 26, 262); const r = rng(5); for (let i = 26; i < 390;) { const w = 3 + r() * 9; lx.fillRect(i, 128, w, 96); i += w + 3 + r() * 8; } drawMark(lx, 326, 22, 66, C.orange);
  const label = new THREE.Mesh(new THREE.BoxGeometry(.62, .01, .43), [0, 1, 2, 3, 4, 5].map((i) => i === 2 ? new THREE.MeshStandardMaterial({ map: texture(lc), roughness: .5 }) : mat('#fff'))); label.position.set(.36, H + T + .02, .34); label.rotation.y = .1; label.castShadow = true; g.add(label);
  g.userData.pose = (shut, tapeK, labelK) => { // shut: four numbers, -1..1. below 0 opens further out
    const lean = [.42, .42, 1.85, .3];
    flaps.forEach((f, i) => { const k = shut[i]; f.rotation.x = k < 0 ? lean[i] * -k : -PI / 2 * k; });
    const a = Math.min(1, tapeK * 1.5), b = Math.max(0, tapeK * 3 - 2), L = W + .016; tapeTop.visible = tapeK > 0; tape.scale.x = Math.max(.001, a * L);
    ends.forEach((e, i) => { const h = i ? b * .34 : Math.min(1, tapeK * 8) * .34; e.visible = h > .002; e.scale.y = h; e.position.y = H + T + .018 - h / 2; });
    label.visible = labelK > 0; label.scale.setScalar(Math.max(.001, labelK));
  };
  return g;
}

/* ---------- what goes inside ---------- */
export function things() {
  const all = [];
  { const g = new THREE.Group(), m = mat(C.yellow, .28), pts = [[0, 0], [.2, 0], [.235, .03], [.24, .42], [.215, .42], [.21, .06], [0, .05]].map((p) => new THREE.Vector2(...p)); m.side = THREE.DoubleSide; g.add(mesh(new THREE.LatheGeometry(pts, 40), m)); const h = mesh(new THREE.TorusGeometry(.12, .034, 14, 30), m, .27, .21, 0); g.add(h); g.add(mesh(new THREE.CylinderGeometry(.208, .208, .01, 32), mat('#5B3016', .25), 0, .35, 0)); all.push(g); } // mug
  { const g = new THREE.Group(); g.add(mesh(rbox(.52, .1, .7, .03), mat(C.orange, .5), 0, .05, 0), mesh(rbox(.47, .075, .66, .01, 1), mat('#FFF4E2', .9), .035, .05, 0), mesh(rbox(.5, .08, .66, .03), mat('#2F7D6B', .5), .01, .14, .01)); g.add(mesh(rbox(.05, .012, .5, .005, 1), mat(C.yellow), -.12, .186, 0)); all.push(g); } // two books
  { const g = new THREE.Group(), dark = mat('#26344F', .35), pad = mat('#FFF4E2', .7), band = mesh(new THREE.TorusGeometry(.27, .035, 14, 40, PI), dark, 0, .2, 0); g.add(band); [-1, 1].forEach((s) => { const a = mesh(new THREE.CylinderGeometry(.13, .13, .08, 30), dark, s * .27, .16, 0), b = mesh(new THREE.TorusGeometry(.09, .042, 12, 28), pad, s * .215, .16, 0); a.rotation.z = PI / 2; b.rotation.y = PI / 2; g.add(a, b); }); all.push(g); } // headphones
  { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(.18, .13, .24, 30), mat('#FFF9F0', .45), 0, .12, 0), mesh(new THREE.CylinderGeometry(.165, .165, .02, 30), mat('#4A2F1B', 1), 0, .24, 0)); const leaf = new THREE.SphereGeometry(1, 16, 12), lm = mat('#2F8F5B', .5); for (let i = 0; i < 9; i++) { const a = i * 2.4, t = .25 + (i % 3) * .26, l = mesh(leaf, lm); l.scale.set(.055, .19, .02); const p = new THREE.Group(); p.position.y = .25; p.rotation.set(0, a, 0); const q = new THREE.Group(); q.rotation.x = t; l.position.y = .18; q.add(l); p.add(q); g.add(p); } all.push(g); } // plant
  { const g = new THREE.Group(), w = mat('#F05A7E', .45), rib = mat('#fff', .35); g.add(mesh(rbox(.4, .3, .4, .025), w, 0, .15, 0), mesh(rbox(.43, .08, .43, .02), w, 0, .3, 0), mesh(rbox(.07, .352, .438, .006, 1), rib, 0, .17, 0), mesh(rbox(.438, .352, .07, .006, 1), rib, 0, .17, 0)); [-1, 1].forEach((s) => { const b = mesh(new THREE.TorusGeometry(.075, .022, 10, 24), rib, s * .075, .4, 0); b.scale.y = .7; b.rotation.z = s * .5; g.add(b); }); all.push(g); } // gift
  return all;
}

/* ---------- van ---------- */
export function van() {
  const g = new THREE.Group(), body = new THREE.Group(), paint = mat(C.orange, .32), dark = mat('#16233D', .18, { metalness: .2 }), trim = mat(C.ink, .55), white = mat(C.white, .4); g.add(body);
  const s = new THREE.Shape(), P = [[-2.3, .42], [-2.3, 2.42], [.72, 2.42], [1.55, 1.5], [2.28, 1.24], [2.34, .42]], R = [.12, .3, .34, .25, .24, .14];
  P.forEach((p, i) => { const a = P[(i + 5) % 6], b = P[(i + 1) % 6], cut = (q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) / l * R[i], p[1] + (q[1] - p[1]) / l * R[i]]; }, u = cut(a), v = cut(b); i ? s.lineTo(...u) : s.moveTo(...u); s.quadraticCurveTo(...p, ...v); }); s.closePath();
  const hull = new THREE.ExtrudeGeometry(s, { depth: 1.76, bevelEnabled: true, bevelSize: .09, bevelThickness: .09, bevelSegments: 5, curveSegments: 10 }); hull.translate(0, 0, -.88); body.add(mesh(hull, paint));
  // glass
  const win = new THREE.Shape([[.36, 1.5], [.36, 2.16], [.74, 2.16], [1.33, 1.5]].map((p) => new THREE.Vector2(...p))), wg = new THREE.ShapeGeometry(win);
  [1, -1].forEach((k) => { const w = mesh(wg, dark.clone(), 0, 0, k * .976); w.material.side = THREE.DoubleSide; w.castShadow = false; body.add(w); body.add(mesh(rbox(.12, .2, .1, .04), trim, 1.36, 1.52, k * 1.06), mesh(rbox(.26, .05, .04, .02), trim, .5, 1.3, k * .985)); });
  const ws = mesh(rbox(1.0, .02, 1.56, .008, 2), dark, 1.255, 1.985, 0); ws.rotation.z = -Math.atan2(.92, .83); body.add(ws);
  // decal
  const [c, x] = canvas(1024, 512); drawMark(x, 60, 92, 300, '#fff'); x.fillStyle = '#fff'; x.font = '800 expanded 104px Archivo'; x.fillText('hopcrate', 372, 268); x.font = '600 44px Figtree'; x.fillText('Here now. There today.', 378, 340);
  const dm = new THREE.MeshStandardMaterial({ map: texture(c), transparent: true, roughness: .4 }); [1, -1].forEach((k) => { const d = new THREE.Mesh(new THREE.PlaneGeometry(2.36, 1.18), dm); d.position.set(-.98, 1.5, k * .977); d.rotation.y = k > 0 ? 0 : PI; body.add(d); body.add(mesh(rbox(4.2, .16, .03, .012, 2), trim, 0, .62, k * .97)); });
  // bumper, lights
  body.add(mesh(rbox(.16, .22, 1.8, .06), trim, 2.38, .5, 0), mesh(rbox(.14, .18, 1.8, .06), trim, -2.42, .44, 0));
  const lamp = mat('#FFF6D8', .2, { emissive: '#FFE7A0', emissiveIntensity: .9 }), red = mat('#C81E1E', .3, { emissive: '#C81E1E', emissiveIntensity: .5 }); [1, -1].forEach((k) => body.add(mesh(rbox(.08, .2, .34, .04), lamp, 2.36, .92, k * .64), mesh(rbox(.05, .34, .12, .02), red, -2.4, .86, k * .88)));
  // open back: a dark inside with two doors in front
  const hole = mesh(new THREE.PlaneGeometry(1.56, 1.62), mat('#0A1120', 1), -2.396, 1.4, 0); hole.rotation.y = -PI / 2; hole.castShadow = false; body.add(hole);
  const doors = [1, -1].map((k) => { const h = new THREE.Group(); h.position.set(-2.42, 1.4, k * .8); const d = mesh(rbox(.06, 1.66, .79, .03), paint, 0, 0, -k * .4), w = mesh(rbox(.02, .5, .46, .01, 2), dark, -.03, .42, -k * .4), n = mesh(rbox(.03, .16, .05, .012, 2), trim, -.04, -.1, -k * .72); h.add(d, w, n); body.add(h); return h; });
  // ears on the roof
  const em = mat(C.kraft, .85), ears = [1, -1].map((k) => { const h = new THREE.Group(); h.position.set(.1, 2.5, k * .52); const e = mesh(rbox(.07, .66, .56, .03), em, 0, .3, 0); h.add(e); h.rotation.x = k * .38; body.add(h); return h; });
  const wheels = [[-1.42, 1], [-1.42, -1], [1.46, 1], [1.46, -1]].map(([wx, k]) => { const w = new THREE.Group(); w.position.set(wx, .42, k * .84); const t = mesh(new THREE.CylinderGeometry(.42, .42, .3, 34), mat('#141A26', .85)); t.rotation.x = PI / 2; const h = mesh(new THREE.CylinderGeometry(.22, .22, .32, 28), white); h.rotation.x = PI / 2; w.add(t, h); for (let i = 0; i < 5; i++) { const b = mesh(new THREE.CylinderGeometry(.032, .032, .34, 10), trim, Math.cos(i * 1.257) * .13, Math.sin(i * 1.257) * .13, 0); b.rotation.x = PI / 2; w.add(b); } g.add(w); return w; });
  g.userData = { body, doors, ears, wheels }; return g;
}

/* ---------- city ---------- */
// Every building pops up on its own. `delay` (0..1) is baked in per corner and the shader does the rest.
/** Lets the page breathe between two pieces of heavy work. */
export const rest = () => new Promise((go) => setTimeout(go));
/** Builds the city in slices of a few milliseconds, so scrolling never stops. Gives null when `stopped()` says so. */
export async function city(options, stopped = () => false) {
  const work = cityWork(options); let t = performance.now();
  for (;;) { const { done, value } = work.next(); if (done) return value; if (performance.now() - t > 8) { await rest(); if (stopped()) return null; t = performance.now(); } }
}
function* cityWork({ pitch, x0, x1, z0, z1, skip, low, order }) {
  const parts = [], r = rng(77), tone = ['#FFF3E0', '#FFFFFF', '#F6C9A0', '#F3E2C9', '#FFD978', '#E9EEF2', '#F4A77E', '#CFE0DC'], roofs = ['#E8694A', '#33425E', '#B5552F', '#2F7D6B'], col = new THREE.Color();
  const add = (geo, color, delay, x, y, z, ry = 0) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (ry) g.rotateY(ry); g.translate(x, y, z); g.deleteAttribute('uv');
    const n = g.attributes.position.count, cs = new Float32Array(n * 3), ds = new Float32Array(n).fill(delay); col.set(color); for (let i = 0; i < n; i++) col.toArray(cs, i * 3); g.setAttribute('color', new THREE.BufferAttribute(cs, 3)); g.setAttribute('delay', new THREE.BufferAttribute(ds, 1)); parts.push(g);
  };
  const windows = (w, h, d, x, z, delay, color, rows) => { for (const [len, off, ry] of [[w, d / 2, 0], [w, d / 2, PI], [d, w / 2, PI / 2], [d, w / 2, -PI / 2]]) { const n = Math.max(2, Math.floor(len / 1.05)); for (let a = 0; a < n; a++) for (let b = 0; b < rows; b++) { if (r() < .1) continue; const p = new THREE.PlaneGeometry(.46, .62); p.translate((a - (n - 1) / 2) * (len / n), 0, off + .012); p.rotateY(ry); add(p, r() < .16 ? '#FFC629' : color, delay, x, 1.0 + b * 1.35, z); } } };
  const tree = (x, z, delay, k = 1) => { add(new THREE.CylinderGeometry(.09 * k, .12 * k, .8 * k, 6), '#8A5A33', delay, x, .4 * k, z); add(new THREE.IcosahedronGeometry(.72 * k, 1), r() > .5 ? '#3E9B6A' : '#58B47C', delay, x, 1.35 * k, z); };
  for (let i = x0; i < x1; i++) for (let j = z0; j < z1; j++) {
    const cx = (i + .5) * pitch, cz = (j + .5) * pitch; if (skip(i, j) === 'empty') continue; const lawn = skip(i, j) === 'lawn', park = lawn || skip(i, j) === 'park', dl = order(cx, cz);
    add(rbox(pitch - 4.2, .16, pitch - 4.2, .07, 1), park ? '#9BD097' : '#F1E7D6', dl, cx, .08, cz); yield;
    if (lawn) continue; if (park) { for (let n = 0; n < 7; n++) { const a = r() * 6.3, q = 1.6 + r() * 2.6; tree(cx + Math.cos(a) * q, cz + Math.sin(a) * q, dl, .8 + r() * .5); } continue; }
    const one = r() < .16 && low(cx, cz) > 1, lots = one ? [[0, 0, 7.4]] : [[-2.45, -2.45, 3.9], [2.45, -2.45, 3.9], [-2.45, 2.45, 3.9], [2.45, 2.45, 3.9]];
    for (const [lx, lz, s] of lots) {
      yield;
      const x = cx + lx, z = cz + lz, d2 = dl + r() * .05, cap = low(x, z); if (!one && r() < .1) { tree(x - .8, z, d2); tree(x + .9, z + .6, d2, .8); continue; }
      const w = s - r() * .7, d = s - r() * .7, rows = Math.max(1, Math.min(cap, 1 + Math.floor(r() * (one ? 3 : 6)))), h = rows * 1.35 + .7, color = tone[Math.floor(r() * tone.length)];
      add(rbox(w, h, d, .12, 2), color, d2, x, h / 2, z); windows(w, h, d, x, z, d2, '#3B4C6B', rows);
      if (cap > 1 && !one && rows < 4 && r() < .62) { const ry = r() > .5 ? 0 : PI / 2, a = ry ? d : w, b = ry ? w : d, sh = new THREE.Shape([[-b / 2 - .2, 0], [b / 2 + .2, 0], [0, 1.35]].map((p) => new THREE.Vector2(...p))), e = new THREE.ExtrudeGeometry(sh, { depth: a + .3, bevelEnabled: false }); e.translate(0, 0, -(a + .3) / 2); e.rotateY(PI / 2); add(e, roofs[Math.floor(r() * roofs.length)], d2, x, h - .02, z, ry); }
      else { add(rbox(w - .5, .12, d - .5, .04, 1), '#D9CDBA', d2, x, h + .02, z); add(rbox(.9, .6, .8, .05, 1), '#B9C2CC', d2, x + .5, h + .3, z - .4); if (r() > .6) add(new THREE.CylinderGeometry(.34, .34, .8, 12), roofs[Math.floor(r() * 4)], d2, x - .8, h + .4, z + .6); }
    }
    for (const [tx, tz] of [[0, pitch / 2 - 2.55], [pitch / 2 - 2.55, 0]]) if (r() > .45) tree(cx + tx, cz + tz, dl + .03, .55);
  }
  yield; const geo = mergeGeometries(parts); yield; parts.forEach((p) => p.dispose()); const u = { grow: { value: 0 } };
  const patch = (m) => { m.onBeforeCompile = (s) => { s.uniforms.grow = u.grow; s.vertexShader = 'attribute float delay; uniform float grow;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    float gk = clamp((grow * 1.35 - delay) / .35, 0., 1.); float gp = 1. + 2.5 * pow(gk - 1., 3.) + 1.5 * pow(gk - 1., 2.); transformed.y *= gk <= 0. ? 0. : gp; if (gk <= 0.) transformed.y = -.5;`); }; return m; };
  const m = new THREE.Mesh(geo, patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78, envMapIntensity: .75 }))); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.customDepthMaterial = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })); m.userData.grow = u.grow; return m;
}
export function roads({ pitch, x0, x1, z0, z1 }) {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#93A4B5', roughness: 1, transparent: true, opacity: 0 }), d = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 }), flat = [], dash = [];
  const strip = (list, w, l, x, y, z) => { const p = new THREE.PlaneGeometry(w, l); p.rotateX(-PI / 2); p.translate(x, y, z); list.push(p); };
  // one flat sheet under the blocks, so crossings never flicker
  strip(flat, (x1 - x0) * pitch + 4.2, (z1 - z0) * pitch + 4.2, (x0 + x1) / 2 * pitch, .01, (z0 + z1) / 2 * pitch);
  for (let i = x0; i <= x1; i++) for (let z = z0 * pitch + 4; z < z1 * pitch - 3; z += 2.4) if (Math.abs(((z + 7) % pitch + pitch) % pitch - 7) > 3) strip(dash, .13, 1.1, i * pitch, .03, z);
  for (let j = z0; j <= z1; j++) for (let x = x0 * pitch + 4; x < x1 * pitch - 3; x += 2.4) if (Math.abs(((x + 7) % pitch + pitch) % pitch - 7) > 3) strip(dash, 1.1, .13, x, .03, j * pitch);
  const a = new THREE.Mesh(mergeGeometries(flat), m), b = new THREE.Mesh(mergeGeometries(dash), d); a.receiveShadow = true; a.renderOrder = -3; b.renderOrder = -2; g.add(a, b); g.userData.fade = (k) => { m.opacity = k; d.opacity = k * .9; g.visible = k > .002; }; return g;
}
/** A flat band along the route. setDrawRange reveals it from the start. */
export function ribbon(pts, w, color, y) {
  const n = pts.length, pos = new Float32Array(n * 6), idx = []; pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z), nx = -(b.z - a.z) / l * w / 2, nz = (b.x - a.x) / l * w / 2; pos.set([p.x + nx, y, p.z + nz, p.x - nx, y, p.z - nz], i * 6); if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })); m.frustumCulled = false; m.userData.show = (k) => g.setDrawRange(0, Math.round((n - 1) * k) * 6); return m;
}
export function pin(color) { const g = new THREE.Group(), m = mat(color, .35), c = mesh(new THREE.ConeGeometry(.62, 1.5, 32), m, 0, .75, 0); c.rotation.x = PI; g.add(c, mesh(new THREE.SphereGeometry(.8, 32, 24), m, 0, 1.75, 0), mesh(new THREE.SphereGeometry(.4, 24, 16), mat('#fff', .4), 0, 2.2, .22)); return g; }

/* ---------- the doorstep ---------- */
export function house() {
  const g = new THREE.Group(), wall = mat('#FFF6E8', .85), wood = mat(C.ink, .45), trim = mat('#fff', .5), roof = mat(C.orange, .7), stone = mat('#D8CFC2', .9), lit = mat('#FFE3A0', .5, { emissive: '#FFC95E', emissiveIntensity: .75 }), W = 7.2, H = 3.7, D = 4;
  g.add(mesh(rbox(W, H, D, .08), wall, 0, H / 2 + .3, -D / 2));
  const sh = new THREE.Shape([[-D / 2 - .4, 0], [D / 2 + .4, 0], [0, 2.1]].map((p) => new THREE.Vector2(...p))), rg = new THREE.ExtrudeGeometry(sh, { depth: W + .8, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 2 }); rg.translate(0, 0, -(W + .8) / 2); rg.rotateY(PI / 2); g.add(mesh(rg, roof, 0, H + .28, -D / 2)); g.add(mesh(rbox(.7, 1.8, .7, .05), mat('#B5552F', .9), 2.1, H + 1.9, -D / 2 - .5));
  for (let i = 0; i < 6; i++) { const b = mesh(rbox(W + .02, .03, .02, .008, 1), mat('#EADCC6', .9), 0, .8 + i * .55, .005); b.castShadow = false; g.add(b); }
  g.add(mesh(rbox(3, .3, 1.5, .05), stone, 0, .15, .75), mesh(rbox(2.4, .15, .5, .04), stone, 0, .075, 1.72));
  // door: a warm hallway behind, the door swings in on its left side
  const hall = mesh(new THREE.PlaneGeometry(1.36, 2.4), new THREE.MeshBasicMaterial({ color: '#FFD98A' }), 0, 1.52, .02); hall.castShadow = false; g.add(hall);
  [[-.78, 1.55, .14, 2.62], [.78, 1.55, .14, 2.62], [0, 2.82, 1.7, .16]].forEach(([x, y, w, h]) => g.add(mesh(rbox(w, h, .16, .03), trim, x, y, .06)));
  const door = new THREE.Group(); door.position.set(-.68, 1.52, .07); door.add(mesh(rbox(1.36, 2.4, .08, .03), wood, .68, 0, 0), mesh(rbox(.9, .7, .03, .02), lit, .68, .62, .04), mesh(new THREE.SphereGeometry(.06, 18, 14), mat(C.yellow, .25, { metalness: .5 }), 1.22, -.1, .1), mesh(rbox(.4, .06, .03, .012), mat(C.yellow, .3, { metalness: .5 }), .68, .02, .05)); g.add(door);
  [-2.35, 2.35].forEach((x) => { g.add(mesh(rbox(1.6, 1.5, .1, .03), trim, x, 2.2, .03)); [-1, 1].forEach((a) => [-1, 1].forEach((b) => g.add(mesh(rbox(.66, .6, .04, .015), lit, x + a * .36, 2.2 + b * .33, .075)))); g.add(mesh(rbox(1.7, .24, .34, .05), wood, x, 1.32, .2)); const r = rng(x > 0 ? 9 : 4); for (let i = 0; i < 9; i++) { g.add(mesh(new THREE.IcosahedronGeometry(.13 + r() * .06, 1), mat(['#3E9B6A', '#58B47C', C.orange, C.yellow, '#F05A7E'][i % 5], .8), x - .7 + i * .175, 1.5 + r() * .08, .22)); } });
  const [c, x] = canvas(512, 256); x.fillStyle = '#8A5A33'; x.fillRect(0, 0, 512, 256); x.strokeStyle = C.ink; x.lineWidth = 14; x.strokeRect(18, 18, 476, 220); x.fillStyle = C.ink; x.font = '800 expanded 76px Archivo'; x.textAlign = 'center'; x.fillText('hello', 256, 154);
  const rug = mesh(new THREE.PlaneGeometry(1.7, .8), new THREE.MeshStandardMaterial({ map: texture(c), roughness: 1 }), 0, .306, .62); rug.rotation.x = -PI / 2; rug.castShadow = false; g.add(rug);
  const [nc, nx] = canvas(256, 256); nx.fillStyle = C.ink; nx.beginPath(); nx.arc(128, 128, 126, 0, 7); nx.fill(); nx.fillStyle = '#fff'; nx.font = '800 expanded 104px Archivo'; nx.textAlign = 'center'; nx.fillText('24', 124, 166); const num = new THREE.Mesh(new THREE.PlaneGeometry(.42, .42), new THREE.MeshStandardMaterial({ map: texture(nc), transparent: true })); num.position.set(1.16, 2.3, .02); g.add(num);
  [-1.9, 1.9].forEach((px) => { g.add(mesh(new THREE.CylinderGeometry(.32, .24, .55, 28), mat(C.yellow, .5), px, .28, 1.0), mesh(new THREE.IcosahedronGeometry(.5, 2), mat('#3E9B6A', .85), px, .95, 1.0), mesh(new THREE.IcosahedronGeometry(.33, 2), mat('#58B47C', .85), px, 1.5, 1.0)); });
  g.userData.door = door; return g;
}
export function confetti(n = 70) {
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(.09, .15), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .5 }), n), r = rng(31), seeds = [...Array(n)].map(() => [r() * 6.28, .7 + r() * 1.5, 2.6 + r() * 2.6, r() * 6, r()]), o = new THREE.Object3D(), c = new THREE.Color(); m.frustumCulled = false;
  seeds.forEach((_, i) => m.setColorAt(i, c.set([C.orange, C.yellow, '#ffffff', '#F05A7E', '#2F7D6B'][i % 5])));
  m.userData.at = (k) => { m.visible = k > 0 && k < 1; seeds.forEach(([a, v, up, s, d], i) => { const t = k * 1.6; o.position.set(Math.cos(a) * v * t, up * t - 2.9 * t * t, Math.sin(a) * v * t * .7); o.rotation.set(s + t * 7, s * 2 + t * 5, 0); o.scale.setScalar(Math.min(1, (1 - k) * 4) * (.7 + d * .6)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; }; return m;
}

/* ---------- the rider ---------- */
export function rider() {
  const g = new THREE.Group(), lean = new THREE.Group(), body = new THREE.Group(); g.add(lean); lean.add(body);
  const paint = mat('#FFFDF8', .25), org = mat(C.orange, .35), ink = mat(C.ink, .6), rubber = mat('#141A26', .9), chrome = mat('#C9D2DC', .2, { metalness: .85 }), jacket = mat('#1B2A47', .72), hi = mat(C.yellow, .45), jean = mat('#3A4C70', .85), skin = mat('#C98A5E', .6), shoe = mat('#FFFDF8', .5), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const limb = (a, b, r, m) => { const d = b.clone().sub(a), o = mesh(new THREE.CapsuleGeometry(r, d.length(), 8, 18), m); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; };
  const solid = (pts, depth, m, bevel = .07) => { const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => V(x, y, 0)), true, 'catmullrom', .35), s = new THREE.Shape(c.getPoints(70).map((p) => new THREE.Vector2(p.x, p.y))), e = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5 }); e.translate(0, 0, -depth / 2); return mesh(e, m); };
  // scooter
  body.add(solid([[-1.42, .62], [-1.5, .98], [-1.2, 1.24], [-.42, 1.24], [-.22, .95], [-.3, .5], [-.9, .46]], .42, paint, .12), solid([[-.5, .4], [-.4, .54], [.72, .54], [.95, .66], [.98, .5], [.8, .38]], .46, paint, .06), solid([[.72, .5], [1.0, 1.0], [1.2, 1.72], [1.32, 1.74], [1.3, 1.3], [1.12, .6], [.92, .42]], .56, paint, .06));
  body.add(mesh(rbox(1.16, .15, .5, .07), ink, -.72, 1.36, 0), mesh(rbox(.96, .05, .5, .02), rubber, .2, .6, 0), mesh(rbox(.5, .2, .74, .05), org, -.92, .72, 0));
  const [bc, bx] = canvas(512, 160); bx.fillStyle = C.orange; bx.font = '800 expanded 84px Archivo'; bx.textAlign = 'center'; bx.fillText('hopcrate', 256, 104); const bm = new THREE.MeshStandardMaterial({ map: texture(bc), transparent: true, roughness: .4 });
  [1, -1].forEach((k) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(.9, .28), bm); p.position.set(-.86, 1.02, k * .336); p.rotation.y = k > 0 ? 0 : PI; body.add(p); });
  const wheel = (x) => { const w = new THREE.Group(), t = mesh(new THREE.TorusGeometry(.33, .13, 16, 40), rubber), h = mesh(new THREE.CylinderGeometry(.25, .25, .13, 30), chrome); h.rotation.x = PI / 2; w.add(t, h); for (let i = 0; i < 5; i++) { const s = mesh(rbox(.07, .24, .16, .02, 2), ink); s.position.set(Math.cos(i * 1.257) * .13, Math.sin(i * 1.257) * .13, 0); s.rotation.z = i * 1.257 + PI / 2; w.add(s); } w.position.set(x, .46, 0); lean.add(w); return w; }, wheels = [wheel(-1.12), wheel(1.42)];
  const fender = mesh(new THREE.TorusGeometry(.5, .1, 14, 28, PI * .8), paint, 1.42, .46, 0); fender.scale.z = 2; fender.rotation.z = .3; body.add(fender);
  body.add(limb(V(1.42, .5, 0), V(1.12, 1.9, 0), .05, chrome), limb(V(1.06, 2.02, -.52), V(1.06, 2.02, .52), .045, ink), solid([[1.0, 1.86], [1.0, 2.12], [1.28, 2.1], [1.34, 1.9], [1.2, 1.8]], .22, paint, .07));
  const lamp = mesh(new THREE.SphereGeometry(.14, 24, 18), mat('#FFF6D8', .2, { emissive: '#FFE7A0', emissiveIntensity: 1 }), 1.34, 1.98, 0); lamp.scale.x = .55; body.add(lamp, mesh(rbox(.05, .14, .3, .03), mat('#C81E1E', .3, { emissive: '#C81E1E', emissiveIntensity: .6 }), -1.61, .95, 0));
  [1, -1].forEach((k) => { body.add(limb(V(1.08, 2.04, k * .4), V(1.02, 2.34, k * .56), .018, chrome)); const m = mesh(new THREE.CylinderGeometry(.11, .11, .03, 24), ink, 1.02, 2.4, k * .58); m.rotation.z = PI / 2; body.add(m); });
  body.add(mesh(rbox(1.06, .06, .82, .025), chrome, -1.36, 1.5, 0), limb(V(-1.1, 1.46, .26), V(-.95, 1.2, .24), .03, chrome), limb(V(-1.1, 1.46, -.26), V(-.95, 1.2, -.24), .03, chrome), limb(V(-.5, .42, .34), V(-1.6, .58, .36), .075, chrome));
  // the man
  const man = new THREE.Group(); body.add(man); const hip = V(-.42, 1.56, 0), neck = V(-.12, 2.5, 0);
  [1, -1].forEach((k) => { const h = V(-.36, 1.55, k * .17), n = V(.38, 1.5, k * .3), f = V(.32, .78, k * .24); man.add(limb(h, n, .155, jean), limb(n, f, .12, jean), mesh(rbox(.42, .16, .2, .07), shoe, .42, .7, k * .24), mesh(rbox(.42, .05, .21, .02), org, .42, .63, k * .24)); });
  const torso = mesh(new THREE.CapsuleGeometry(.29, .62, 10, 26), jacket, -.28, 2.04, 0); torso.scale.z = 1.18; torso.rotation.z = -.28; man.add(torso); for (const y of [-.12, .12]) { const b = mesh(new THREE.CylinderGeometry(.299, .299, .075, 36, 1, true), hi); b.position.set(0, y, 0); b.scale.set(1.012, 1, 1.012); torso.add(b); }
  const [mc, mx] = canvas(256, 256); drawMark(mx, 18, 14, 220, '#fff'); const mk = new THREE.Mesh(new THREE.PlaneGeometry(.3, .3), new THREE.MeshStandardMaterial({ map: texture(mc), transparent: true })); mk.position.set(-.31, .36, 0); mk.rotation.y = -PI / 2; torso.add(mk);
  const arm = (k) => { const s = new THREE.Group(), e = new THREE.Group(); s.position.set(-.1, 2.32, k * .33); e.position.set(0, -.44, 0); s.add(limb(V(0, 0, 0), V(0, -.44, 0), .115, jacket), e); e.add(limb(V(0, 0, 0), V(0, -.42, 0), .095, jacket), mesh(new THREE.SphereGeometry(.12, 20, 16), ink, 0, -.52, 0)); const c = mesh(new THREE.CylinderGeometry(.103, .103, .07, 26), hi, 0, -.3, 0); e.add(c); man.add(s); return [s, e]; }, arms = [arm(1), arm(-1)];
  const head = new THREE.Group(); head.position.copy(neck); man.add(head); head.add(limb(V(-.02, -.12, 0), V(0, .08, 0), .11, skin)); const face = mesh(new THREE.SphereGeometry(.27, 32, 24), skin, .03, .3, 0); face.scale.set(.95, 1.08, .92); head.add(face);
  const shell = mesh(new THREE.SphereGeometry(.345, 40, 28, 0, PI * 2, 0, PI * .56), org, -.01, .36, 0); shell.rotation.z = .16; head.add(shell); const rim = mesh(new THREE.TorusGeometry(.338, .024, 10, 44), ink, 0, .3, 0); rim.rotation.x = PI / 2; rim.rotation.y = .16; head.add(rim);
  head.add(mesh(rbox(.2, .16, .44, .07), mat('#16233D', .12, { metalness: .3 }), .24, .35, 0)); const nose = mesh(new THREE.SphereGeometry(.05, 16, 12), skin, .3, .24, 0); head.add(nose); const smile = mesh(new THREE.TorusGeometry(.07, .012, 8, 20, PI * .8), mat('#7A2E1C', .6), .262, .185, 0); smile.rotation.set(0, PI / 2, -PI * .9, 'YXZ'); head.add(smile);
  const stripe = mesh(new THREE.TorusGeometry(.35, .035, 10, 40, PI * .9), paint, -.01, .36, 0); stripe.rotation.z = .3; head.add(stripe);
  const ears = [1, -1].map((k) => { const h = new THREE.Group(); h.position.set(-.04, .66, k * .13); h.add(mesh(rbox(.05, .32, .19, .025), mat(C.kraft, .85), 0, .15, 0)); h.rotation.x = k * .32; head.add(h); return h; });
  g.userData = { wheels, body, lean, head, ears, rack: V(-1.38, 1.535, 0) };
  /** t = seconds, go = 0..1 how fast, wave = 0..1 */
  g.userData.live = (t, go, wave = 0) => { const b = go * Math.sin(t * 17) * .011 + Math.sin(t * 5) * .006; body.position.y = b; man.position.y = b * 1.6; head.rotation.set(Math.sin(t * 1.3) * .05 - wave * .55, -wave * .5 + Math.sin(t * .9) * .06, -.03 + Math.sin(t * 2.6) * .025); ears.forEach((e, i) => { e.rotation.x = (i ? -1 : 1) * (.3 + Math.sin(t * 9 + i) * .07 * go); e.rotation.z = go * (.42 + Math.sin(t * 11 + i) * .1); }); arms.forEach(([s, e], i) => { const k = i ? -1 : 1, w = i ? wave : 0; s.rotation.set((-.12 * k) * (1 - w) + w * 2.7, 0, .92 * (1 - w) + .62 * w); e.rotation.set(w * (.15 + Math.sin(t * 9) * .4), 0, .52 * (1 - w)); }); }; g.userData.live(0, 0); return g;
}
