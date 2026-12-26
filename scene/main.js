// The scroll story: pack, send, track, get. One 3D world, one camera, driven by the scroll position.
import * as THREE from 'three';
import * as B from './build.js';
import { path } from './path.js';
import { PITCH, STORY } from '../lib/city';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ease = (k) => k * k * (3 - 2 * k), seg = (t, a, b) => ease(clamp((t - a) / (b - a))), lin = (t, a, b) => clamp((t - a) / (b - a)), PI = Math.PI;
const pop = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
export const LENGTH = 10.4; // screens of scroll

export function mount(root) {
  const stop = new AbortController(), on = (n, f, o) => addEventListener(n, f, { ...o, signal: stop.signal }), $ = (s) => root.querySelector(s);
  const host = $('.stage'), texts = [...root.querySelectorAll('[data-from]')].map((el) => ({ el, a: +el.dataset.from, b: +el.dataset.to })), washes = [...root.querySelectorAll('[data-wash]')].map((el) => ({ el, a: +el.dataset.wash })), eta = $('[data-eta]'), bar = $('[data-bar]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let vw = 1, vh = 1, wide = true, raf = 0, p = 0, time = 0, prev = performance.now(), draw3d = null, resize3d = null, seen = true, manual = false, auto = false;
  const spot = new THREE.Vector2(.5, .55);

  const scrolled = () => -root.getBoundingClientRect().top / vh;
  function page(p) { // words and colours
    texts.forEach(({ el, a, b }) => { const i = a <= 0 ? 1 : seg(p, a, a + .34), o = b > 90 ? 0 : seg(p, b - .3, b), v = i * (1 - o); el.style.opacity = v.toFixed(3); el.style.visibility = v < .01 ? 'hidden' : 'visible'; el.style.setProperty('--in', (1 - i).toFixed(3)); el.style.setProperty('--out', o.toFixed(3)); });
    washes.forEach(({ el, a }) => { const k = lin(p, a, a + .42), r = k * k * 150; el.style.visibility = k > 0 ? 'visible' : 'hidden'; el.style.clipPath = k >= 1 ? 'none' : `circle(${r.toFixed(2)}vmax at ${(spot.x * 100).toFixed(2)}% ${(spot.y * 100).toFixed(2)}%)`; });
    const m = Math.max(0, Math.round(mix(42, 0, lin(p, 3.7, 8.55)))); if (eta) eta.textContent = m ? `${m} min away` : 'At the door'; if (bar) bar.style.transform = `scaleX(${lin(p, 3.7, 8.55).toFixed(4)})`;
  }
  function layout() { vh = innerHeight; vw = document.documentElement.clientWidth; wide = vw / vh > 1; resize3d?.(); }
  on('resize', layout); layout(); p = Math.max(0, scrolled());
  on('keydown', (e) => { if (e.key.toLowerCase() === 'p' && !e.metaKey && !e.ctrlKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName ?? '')) { auto = !auto; document.documentElement.style.scrollBehavior = auto ? 'auto' : ''; } });
  ['wheel', 'touchstart'].forEach((n) => on(n, () => { auto = false; }, { passive: true }));
  function frame(now) {
    const dt = Math.min(.05, Math.max(0, (now - prev) / 1000)); prev = now; raf = requestAnimationFrame(frame); if (manual) return; time += dt;
    if (auto) scrollTo(0, scrollY + dt * vh * .55);
    const to = scrolled(); if (to > LENGTH + 1.2) { p = LENGTH; return; }
    p = calm ? to : mix(p, to, 1 - Math.exp(-dt * 8)); if (Math.abs(p - to) < .0005) p = to; p = Math.max(0, p); draw3d?.(p); page(p);
  }
  raf = requestAnimationFrame(frame); page(p);

  const canvas = document.createElement('canvas'); host.append(canvas); let renderer = null;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { /* the words still tell the story */ }
  if (renderer) Promise.all(['800 expanded 40px Archivo', '700 expanded 40px Archivo', '600 40px Figtree'].map((f) => document.fonts.load(f))).then(() => { if (!stop.signal.aborted) start(); }).catch((e) => console.error('3D did not start', e));

  function start() {
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 1, 700); scene.environment = B.studio(renderer); scene.environmentIntensity = .5;
    const sun = new THREE.DirectionalLight('#FFF1DC', 2.7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .04; scene.add(sun, sun.target);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.ShadowMaterial({ opacity: .24, color: '#0F1A2E' })); ground.rotation.x = -PI / 2; ground.position.y = -.005; ground.receiveShadow = true; scene.add(ground);

    const road = path(STORY, 107), box = B.parcel(), things = B.things(), bike = B.rider(), home = B.house(), bang = B.confetti(); scene.add(box, bike, home, bang); const lanes = new THREE.Group(), lm = new THREE.MeshBasicMaterial({ color: '#fff', transparent: true }); for (let i = 0; i < 22; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(1.7, .15), lm); l.rotation.x = -PI / 2; lanes.add(l); } scene.add(lanes); things.forEach((t) => scene.add(t));
    const grid = { pitch: PITCH, x0: -5, x1: 12, z0: -8, z1: 6 }, near = road.even.filter((_, i) => i % 4 === 0);
    let town = new THREE.Group(); town.userData.grow = { value: 0 }; const building = B.city({ ...grid,
      skip: (i, j) => (i <= 0 && i >= -2 && j >= -1 && j <= 0) || (i === 7 && j === 0) || (i === 0 && j === -1) ? 'empty' : j >= 1 && j <= 3 && i >= 7 && i <= 8 ? 'lawn' : (i === 6 && j === 1) || (i === 3 && j === -4) || (i === 1 && j === 1) || (i === 9 && j === -2) ? 'park' : '',
      // houses beside the route stay low, so the camera always sees the van
      low: (x, z) => x > 84 && x < 98 && z > 0 && z < 14 ? 1 : near.some((q) => Math.hypot(q.x - x, q.z - z) < 10.5) ? 1 : 6,
      order: (x, z) => clamp(Math.hypot(x + 4, z) / 150) }, () => stop.signal.aborted), streets = B.roads(grid); scene.add(streets);
    const lineA = B.ribbon(road.even, 1.5, B.C.ink, .2), lineB = B.ribbon(road.even, 1.5, B.C.orange, .24), pinA = B.pin(B.C.ink), pinB = B.pin(B.C.orange); scene.add(lineA, lineB, pinA, pinB); pinA.position.set(0, 0, 0); pinB.position.set(102, 0, 9);
    const DOOR = new THREE.Vector3(102, 0, 8.6); home.position.copy(DOOR);

    const cur = new THREE.Vector3(), nxt = new THREE.Vector3(), target = new THREE.Vector3(), v = new THREE.Vector3();
    // camera: [scroll, target x, y, z (or "van"), turn, height angle, distance, shift right, shift down]
    const K = [
      [0, [-.1, 1.42, 0], 34, 9, 11.6, 0, .17], [.75, [-.2, 1.35, 0], 20, 12, 10.4, .02, .13], [1.25, [0, .95, 0], 24, 40, 7.8, .2, .06], [2.1, [0, .8, 0], 46, 36, 7.4, .2, .06], [2.62, [.5, 1.1, -.5], 24, 19, 11.4, .13, .07],
      [3.0, [1.7, 1.25, -.8], 22, 14, 12.6, .08, .06], [3.55, [2.2, 1.35, -.9], 30, 13, 12, .08, .06], [4.0, 'van', 40, 24, 17, .08, .05], [4.7, 'van', 34, 38, 23, .1, .03], [5.5, 'van', -24, 42, 26, .1, .03], [6.0, 'van', -6, 52, 44, .1, .03],
      [6.7, [53, 0, -7], 0, 87, 206, .165, .02], [7.45, [53, 0, -7], 0, 85, 202, .165, .02], [8.2, [103, 1.4, 12], -16, 34, 30, .14, .04], [8.6, [103, 1.5, 10.5], 14, 13, 18, .16, .05], [9.2, [103.1, 1.7, 9.9], 12, 11, 16.5, .15, .05], [9.8, [103.1, 1.65, 9.9], 9, 12, 17, .13, .05], [LENGTH, [103.1, 1.6, 9.9], 5, 13, 17, .13, .05],
    ].map(([t, at, az, el, d, sx, sy]) => ({ t, at, az, el, d: Math.log(d), sx, sy }));
    const where = (k, out) => k.at === 'van' ? out.copy(bike.position).setY(1.2) : out.set(...k.at), A = new THREE.Vector3(), Z = new THREE.Vector3();
    const ptr = { x: 0, y: 0, sx: 0, sy: 0 }; on('pointermove', (e) => { ptr.x = e.clientX / innerWidth - .5; ptr.y = e.clientY / innerHeight - .5; });

    resize3d = () => { renderer.setPixelRatio(Math.min(devicePixelRatio, wide ? 1.6 : 2)); renderer.setSize(vw, vh, false); cam.aspect = vw / vh; }; resize3d();

    draw3d = (p) => {
      /* rider: rides on the spot, sets the box down, comes back for it, then crosses the city */
      const leave = lin(p, .86, 1.3), arrive = 1 - (1 - lin(p, 2.44, 3.0)) ** 3, trip = lin(p, 3.72, 8.62), s0 = 4.5, s = trip <= 0 ? s0 : mix(s0, road.L - 1.5, trip < .12 ? trip * trip / .24 : trip > .92 ? 1 - (1 - trip) ** 2 / .16 : trip - .06 + (trip - .12) / .8 * .08), U = bike.userData, intro = p < .3 && !calm ? 1 - (1 - lin(time, 0, 1.5)) ** 3 : 1;
      road.at(s, cur); road.at(Math.min(road.L, s + 1.6), nxt); road.at(Math.max(0, s - 1.6), v); const face = Math.atan2(-(nxt.z - v.z), nxt.x - v.x), here = face; road.at(Math.min(road.L, s + 4), nxt); const ahead = Math.atan2(-(nxt.z - cur.z), nxt.x - cur.x), off = p > 2 && trip < .12 ? 1 - ease(trip / .12) : 0;
      if (p < 2) bike.position.set(-14 * (1 - intro) + leave * leave * 26, 0, 0); else bike.position.copy(cur).setZ(cur.z - 1.7 * off); if (p >= 2 && trip <= 0) bike.position.x = mix(-24, 3.4, arrive); else if (trip > 0 && trip < .12) bike.position.x -= 1.1 * off;
      bike.rotation.y = trip > 0 && trip < .12 ? here - Math.sin(ease(trip / .12) * PI) * .16 : here; const bend = trip > 0 && trip < .97 ? clamp(Math.atan2(Math.sin(ahead - here), Math.cos(ahead - here)), -1, 1) : 0; U.lean.rotation.x = calm ? 0 : -bend * .3;
      const grown = seg(p, 6.15, 6.75) * (1 - seg(p, 7.55, 8.15)); bike.scale.setScalar(1 + grown * 3); bike.visible = p < 1.3 || p > 2.3;
      const go = p < 1.3 ? 1 : trip > 0 && trip < 1 ? 1 : 1 - arrive, wave = seg(p, 9.0, 9.25) * (1 - seg(p, 10.2, 10.4)); U.live(calm ? 0 : time, go, calm ? 0 : wave); const roll = p < 2 ? (calm ? 0 : time * 13) + p * 9 + bike.position.x / .46 : trip > 0 ? s / .46 : bike.position.x / .46; U.wheels.forEach((w) => { w.rotation.z = -roll; });
      U.lean.rotation.z = p < 2 ? (1 - intro) * .22 + Math.sin(leave * PI) * .2 : trip > 0 && trip < .08 ? Math.sin(trip / .08 * PI) * .16 : trip > .93 && trip < 1 ? -Math.sin((trip - .93) / .07 * PI) * .07 : 0;
      lanes.visible = p < 1; lm.opacity = .95 * (1 - seg(p, .74, .95)); if (lanes.visible) lanes.children.forEach((l, i) => { const G = 3.1, T = 22 * G; l.position.set(((i * G - (calm ? 0 : time * 8.5) - p * 16) % T + T) % T - T / 2, .012, -1.5); });
      bike.updateMatrixWorld(true); const rackAt = v.copy(U.rack).clone(); U.body.localToWorld(rackAt);

      /* parcel */
      const SM = .66, h1 = lin(p, 3.1, 3.46), idle = 0, down = lin(p, .8, 1.12), onRack = p < .8 || (h1 >= 1 && p < 8.76);
      const shutBase = [seg(p, 1.72, 1.86), seg(p, 1.8, 1.94), seg(p, 1.92, 2.08), seg(p, 2.0, 2.16)], unwrap = seg(p, 9.42, 9.72), wig = calm ? 0 : Math.sin(time * 8) * .07 * (1 - down);
      const shut = shutBase.map((k, i) => { const out = i < 2 ? -1 + wig * (i ? 1 : -1) : -1, c = mix(out, 1, k); return mix(c, i === 2 ? -.9 : -1, seg(p, 9.44 + (3 - i) * .05, 9.66 + (3 - i) * .05)); });
      box.userData.pose(shut, lin(p, 2.12, 2.42) * (1 - seg(p, 9.36, 9.46)), pop(lin(p, 2.42, 2.54)) * (p > 2.42 ? 1 : 0) * (1 - seg(p, 9.36, 9.46)));
      const land = (k) => Math.sin(clamp(k) * PI);
      box.rotation.set(0, 0, 0); box.position.set(0, 0, 0); let sq = 0, sc = 1; const grab = () => { box.position.copy(rackAt); bike.getWorldQuaternion(box.quaternion); sc = SM * bike.scale.x; };
      if (p < .8) grab(); else if (down < 1) { const e = down; box.position.lerpVectors(v.set(-1.38 + leave * leave * 6, 1.535, 0), new THREE.Vector3(0, 0, 0), e); box.position.y += Math.sin(e * PI) * 1.5; box.rotation.set(0, e * PI * 2, 0); sc = mix(SM, 1, e); } sq -= land(lin(p, 1.1, 1.22)) * .14;
      things.forEach((_, i) => { sq -= land(lin(p, 1.22 + i * .1, 1.34 + i * .1)) * .035; }); sq -= land(lin(p, 2.42, 2.56)) * .05 + land(lin(p, 2.98, 3.1)) * .12;
      if (h1 > 0 && h1 < 1) { box.position.lerpVectors(v.set(0, 0, 0), rackAt, h1); box.position.y += Math.sin(h1 * PI) * 1.4; box.rotation.z = -Math.sin(h1 * PI) * .25; sq += Math.sin(h1 * PI) * .1; sc = mix(1, SM, h1); } else if (onRack && p > 3) { grab(); sq -= land(lin(p, 3.46, 3.62)) * .14; }
      if (p >= 8.76) { const e = lin(p, 8.76, 9.14); box.position.set(mix(rackAt.x, 101.95, e), mix(rackAt.y, .31, e) + Math.sin(e * PI) * 1.4, mix(rackAt.z, 9.35, e)); box.rotation.set(0, mix(0, .16, ease(e)), Math.sin(e * PI) * .25); sq += Math.sin(e * PI) * .09 - land(lin(p, 9.12, 9.3)) * .15; sc = mix(SM, .84, e); }
      box.scale.set(sc * (1 - sq * .5), sc * (1 + sq), sc * (1 - sq * .5));

      /* things to pack: they circle the open box, jump in, and peek out again at the door */
      const spots = [[-1.95, 1.35, .5, .4], [2.15, 1.75, -.3, -.5], [-3.1, 1.9, -.5, .3], [1.95, .6, .7, 0], [3.15, .95, .2, .5]], rest = [[-.45, .1, .25], [.4, .08, .2], [-.36, .3, -.28], [.38, .25, -.3], [0, .42, .05]], back = p > 9.4, sp = wide ? 1 : .62;
      things.forEach((o, i) => {
        const [x, y, z, r] = spots[i], [ix, iy, iz] = rest[i], k = lin(p, 1.02 + i * .1, 1.26 + i * .1), e = ease(k); const come = pop(lin(p, .82 + i * .035, 1.04 + i * .035)); o.visible = (p > .82 && p < 2.2) || back; if (!o.visible) return;
        if (!back) { const f = calm ? 0 : Math.sin(time * 1.4 + i * 1.9) * .1 * (1 - k); o.position.set(mix(x * sp, ix, e), mix(y + f, iy, e * e) + Math.sin(k * PI) * 1.15, mix(z, iz, e)); o.rotation.set(Math.sin(i * 2 + (calm ? 0 : time * .5)) * .35 * (1 - k) + k * (1 - k) * 5, r + (calm ? 0 : time * .35) * (1 - k) + i, .25 * (1 - k)); o.scale.setScalar(Math.max(.001, come) * mix(1.12, .92, e)); }
        else { const u = pop(lin(p, 9.54 + i * .04, 9.86 + i * .04)); o.position.set(ix, mix(.1, .62 + iy * .75, u), iz * .8).multiplyScalar(.84).applyAxisAngle(new THREE.Vector3(0, 1, 0), .16).add(box.position); o.rotation.set(.1, r + i, (i % 2 ? -.2 : .2) * u); o.scale.setScalar(.8); }
      });
      bang.userData.at(lin(p, 9.5, 10.3)); bang.position.set(101.95, 1.4, 9.4);

      /* city */
      const flat = seg(p, 6.05, 6.6) * (1 - seg(p, 7.6, 8.15)); town.userData.grow.value = lin(p, 3.35, 5.0) * 1.0; town.scale.y = mix(1, .02, flat); town.visible = p > 3.3; streets.userData.fade(seg(p, 3.45, 3.9));
      const hk = pop(lin(p, 7.75, 8.3)); home.visible = p > 7.75; home.scale.set(1, Math.max(.001, hk), 1); home.userData.door.rotation.y = -seg(p, 9.3, 9.62) * 1.45;
      const onMap = p > 6.1 && p < 8.1, f = s / road.L; lineA.visible = lineB.visible = onMap; lineA.userData.show(lin(p, 6.3, 6.95)); lineB.userData.show(Math.min(f, lin(p, 6.2, 6.4))); lineA.position.y = lineB.position.y = flat * .3;
      const pk = pop(lin(p, 6.4, 6.62)) * (1 - seg(p, 7.6, 7.85)), qk = pop(lin(p, 6.85, 7.08)) * (1 - seg(p, 7.6, 7.85)); pinA.visible = p > 6.4 && pk > .01; pinB.visible = p > 6.85 && qk > .01; pinA.scale.setScalar(Math.max(.01, pk) * 2.4); pinB.scale.setScalar(Math.max(.01, qk) * 2.8);

      /* camera */
      let i = 1; while (i < K.length - 1 && K[i].t < p) i++; const a = K[i - 1], b = K[i], q = ease(lin(p, a.t, b.t)); where(a, A); where(b, Z); target.lerpVectors(A, Z, q); if (!wide) target.x += seg(p, 8.5, 8.9) * .75;
      ptr.sx = mix(ptr.sx, ptr.x, .06); ptr.sy = mix(ptr.sy, ptr.y, .06); const mm = calm ? 0 : 1 - grown;
      let az = mix(a.az, b.az, q) + ptr.sx * -9 * mm, el = clamp(mix(a.el, b.el, q) + ptr.sy * 5 * mm, 4, 89), d = Math.exp(mix(a.d, b.d, q));
      if (!wide) { az = mix(az, 90, grown); d *= mix(mix(1.62 + seg(p, 8.6, 9.2) * .16, 2.15, seg(p, 2.25, 2.7) * (1 - seg(p, 3.7, 4.2))), 1.36, grown); }
      const ra = az * PI / 180, re = el * PI / 180; cam.position.set(target.x + Math.sin(ra) * Math.cos(re) * d, target.y + Math.sin(re) * d, target.z + Math.cos(ra) * Math.cos(re) * d); cam.up.set(0, 1, 0); cam.lookAt(target); cam.near = Math.max(.5, d * .1); cam.far = d * 6 + 60;
      const sx = wide ? mix(a.sx, b.sx, q) : 0, sy = wide ? mix(a.sy, b.sy, q) : mix(mix(.07, .0, seg(p, 3.7, 4.3)), -.13, seg(p, 6.1, 6.7)) + seg(p, 7.8, 8.5) * .05; cam.setViewOffset(vw, vh, -sx * vw, -sy * vh, vw, vh); cam.updateMatrixWorld();
      const r = clamp(d * .62, 7, 95); sun.target.position.copy(target); sun.position.set(target.x - r * .85, target.y + r * 1.5, target.z + r * .75); const sc2 = sun.shadow.camera; if (Math.abs(sc2.right - r) > .01) { sc2.left = sc2.bottom = -r; sc2.right = sc2.top = r; sc2.near = .1; sc2.far = r * 5; sc2.updateProjectionMatrix(); } sun.shadow.normalBias = .02 + r * .0012;

      v.copy(box.position); v.y += .5; v.project(cam); spot.set(v.x * .5 + .5, .5 - v.y * .5);
      renderer.render(scene, cam);
    };
    // the courier rides at once; the city is built quietly while the visitor reads the headline
    building.then(async (made) => {
      if (!made) return; made.visible = false; await renderer.compileAsync(made, cam, scene); if (stop.signal.aborted) return;
      scene.add(made); town = made; document.documentElement.dataset.ready = '1'; window.__film = film;
    }).catch((e) => console.error('The city did not start', e));
    // frame-exact rendering, used to film the site
    const film = (pos, clock = 0) => { manual = true; time = clock; document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, root.offsetTop + pos * vh); p = pos; draw3d(pos); page(pos); };
  }
  return () => { stop.abort(); cancelAnimationFrame(raf); draw3d = resize3d = null; delete window.__film; delete document.documentElement.dataset.ready; document.documentElement.style.scrollBehavior = ''; renderer?.dispose(); renderer?.forceContextLoss(); canvas.remove(); };
}
