// The small 3D scenes on the pages: the van being loaded, the courier at work, and the size viewer.
import * as THREE from 'three';
import * as B from './build.js';

const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, smooth = (k) => k * k * (3 - 2 * k), seg = (p, a, b) => smooth(clamp((p - a) / (b - a)));
const shut = (b, k = 1, tape = 1) => b.userData.pose([k, k, k, k], tape, tape);

/** Each scene adds its things and returns { view, tick }. view = what must fit in the picture. */
const SCENES = {
  // state.p: 0 to 1 while the section is pinned, a little below 0 before it and above 1 after it
  load(scene) {
    const van = B.van(), { doors, ears, wheels, body } = van.userData, X = 1.35, boxes = [[-3.3, 0, 1.0, .35, 1], [-3.75, 0, -.75, -.2, .9], [-3.35, 1.13, .95, .1, .78]].map(([x, y, z, a, k]) => { const b = B.parcel(); shut(b); scene.add(b); return { b, x, y, z, a, k }; }); scene.add(van);
    const order = [2, 0, 1];
    return { view: { at: [-.35, 1.25, 0], w: 9.2, h: 4.6, from: [-.42, .3, 1] }, tick(t, dt, s) {
      const p = s.p, come = seg(p, -.55, .1), go = clamp((p - 1) / .75), x = X + (1 - come) * 11 + go * go * 16; van.position.x = x; wheels.forEach((w) => { w.rotation.z = -x / .42; });
      const open = seg(p, .1, .2) * (1 - seg(p, .84, .94)); doors.forEach((d, i) => { d.rotation.y = (i ? 1 : -1) * open * 2.1; }); let bump = 0;
      order.forEach((n, i) => { const q = boxes[n], a = .2 + i * .2, hop = seg(p, a, a + .12), slide = seg(p, a + .11, a + .18), rear = x - 3.35, scale = mix(q.k, .72, hop); q.b.position.set(mix(mix(q.x, rear, hop), x - 1.2, slide), mix(q.y, .62, hop) + Math.sin(hop * PI) * 1.15, mix(q.z, 0, hop)); q.b.rotation.set(0, mix(q.a, 0, hop), Math.sin(hop * PI) * .22); const wait = hop ? 0 : Math.max(0, Math.sin(t * 2.2 + i * 1.7)) ** 6 * .05; q.b.scale.set(scale * (1 + wait * .5), scale * (1 - wait), scale * (1 + wait * .5)); q.b.visible = slide < 1; bump += Math.max(0, 1 - Math.abs(p - a - .18) / .035); });
      body.position.y = -bump * .07 + Math.sin(t * 22) * .006 * (come < 1 || go > 0 ? 1 : .3); body.rotation.z = -Math.sin(come * PI) * .012 + go * .02; ears.forEach((e, i) => { e.rotation.x = (i ? -1 : 1) * (.38 + Math.sin(t * 3 + i) * .06 + bump * .35); e.rotation.z = go * .5; });
    } };
  },
  // state.step: 0 packed and waiting, 1 collected, 2 on the way, 3 delivered
  ride(scene) {
    const man = B.rider(), box = B.parcel(), bang = B.confetti(80), prop = new THREE.Group(), dash = new THREE.Group(), r = B.rng(23), tone = ['#FFF3E0', '#F6C9A0', '#FFD978', '#CFE0DC', '#F4A77E'], roof = ['#E8694A', '#33425E', '#2F7D6B'], SPAN = 34; scene.add(man, box, bang, prop, dash);
    const solid = (g, c, x, y, z) => { const m = new THREE.Mesh(g, B.mat(c, .8)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
    for (let i = 0; i < 9; i++) { const g = new THREE.Group(), w = 2.4 + r() * .8, h = 1.8 + r() * 1.3; g.position.set(i * SPAN / 9, 0, -5.6 - r() * 1.2); g.add(solid(new THREE.BoxGeometry(w, h, 2.4), tone[i % 5], 0, h / 2, 0)); const c = solid(new THREE.ConeGeometry(w * .8, 1.1, 4), roof[i % 3], 0, h + .55, 0); c.rotation.y = PI / 4; g.add(c); for (let a = -1; a < 2; a += 2) for (let y = 1; y < h - .4; y += 1) g.add(solid(new THREE.BoxGeometry(.5, .56, .06), r() > .6 ? '#FFC95E' : '#33425E', a * w * .24, y, 1.21)); const tree = new THREE.Group(); tree.position.set(1.9, 0, 1.7); tree.add(solid(new THREE.CylinderGeometry(.08, .1, .8, 8), '#8A5A33', 0, .4, 0), solid(new THREE.IcosahedronGeometry(.62, 1), i % 2 ? '#3E9B6A' : '#58B47C', 0, 1.25, 0)); g.add(tree); prop.add(g); }
    for (let i = 0; i < 12; i++) { const d = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .13), new THREE.MeshBasicMaterial({ color: '#fff' })); d.rotation.x = -PI / 2; d.position.set(i * SPAN / 12, .01, 1.75); dash.add(d); }
    let gone = 0, on = null, here = 1, go = 0, wave = 0, pack = 1, far = 0; const kerb = new THREE.Vector3(1.9, 0, 1.15), rack = new THREE.Vector3(), rate = (dt, k) => 1 - Math.exp(-dt * k);
    return { view: { at: [.1, 1.42, 0], w: 6.2, h: 5.5, from: [.5, .24, 1] }, tick(t, dt, s) {
      const st = s.step; if (on == null) { on = st === 1 || st === 2 ? 1 : 0; here = st ? 1 : 0; go = st === 2 ? 1 : 0; pack = st ? 1 : 0; }
      here = mix(here, st ? 1 : 0, rate(dt, 3)); on = mix(on, (st === 1 && here > .93) || st === 2 ? 1 : 0, rate(dt, 4.5)); go = mix(go, st === 2 && on > .9 ? 1 : 0, rate(dt, 2.2)); pack = mix(pack, st ? 1 : 0, rate(dt, 5)); gone = st === 3 ? gone + dt : 0; wave = mix(wave, st === 3 && gone > .7 && gone < 6 ? 1 : 0, rate(dt, 5));
      far = (far + go * dt * 7.5) % (SPAN * 60); man.position.x = -.1 - (1 - here) * 9; man.userData.live(t, Math.max(go, here < .95 ? .8 : 0), wave); man.userData.wheels.forEach((w) => { w.rotation.z = -(far + here * 9) / .46; });
      prop.children.forEach((g, i) => { g.position.x = ((i * SPAN / 9 - far) % SPAN + SPAN) % SPAN - SPAN / 2; }); dash.children.forEach((g, i) => { g.position.x = ((i * SPAN / 12 - far) % SPAN + SPAN) % SPAN - SPAN / 2; });
      rack.set(man.position.x - 1.38, 1.535 + man.userData.body.position.y, 0); const k = smooth(clamp(on)); box.position.lerpVectors(kerb, rack, k); box.position.y += Math.sin(k * PI) * 1.5; box.rotation.y = mix(-.45, 0, k); box.scale.setScalar(mix(.95, .7, k)); const f = clamp(pack * 1.15), a = f < 1 ? mix(-.9, 1, f) : 1; box.userData.pose([a, a, a, a], clamp((pack - .85) / .13), clamp((pack - .9) / .08)); bang.position.copy(box.position); bang.scale.setScalar(1.5); bang.userData.at(st === 3 && !s.calm ? clamp((gone - .5) / 2.2) : 0);
    } };
  },
  // state.size: 0 to 3. The boxes and the vehicles share one scale.
  size(scene, canvas, sig) {
    const box = B.parcel(), bike = B.rider(), van = B.van(), DIM = [[12, 6, 9], [18, 12, 14], [24, 18, 18], [36, 24, 24]], now = [0, 0, 0]; scene.add(box, bike, van); let spin = -.5, drag = null, swap = 1, last = null, inA = 1, inB = 0, pop = 1; canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('pointerdown', (e) => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); }, sig); canvas.addEventListener('pointermove', (e) => { if (drag != null) { spin += (e.clientX - drag) * .012; drag = e.clientX; } }, sig); ['pointerup', 'pointercancel'].forEach((n) => canvas.addEventListener(n, () => { drag = null; }, sig));
    return { view: { at: [.1, 1.12, 0], w: 6.4, h: 4.9, from: [-.3, .3, 1] }, tick(t, dt, s) {
      const d = DIM[s.size], small = s.size < 2, q = (k) => 1 - Math.exp(-dt * k); if (last !== s.size) { if (last != null) pop = 0; else { d.forEach((v, i) => { now[i] = v; }); inA = small ? 1 : 0; inB = 1 - inA; } last = s.size; } pop = Math.min(1, pop + dt * 1.5);
      d.forEach((v, i) => { now[i] = mix(now[i], v, q(7)); }); inA = mix(inA, small ? 1 : 0, q(3.4)); inB = mix(inB, small ? 0 : 1, q(3.4)); if (drag == null && !s.calm) spin += dt * .35;
      const z = Math.sin(pop * PI), sc = .052; box.scale.set(now[0] * sc / 1.6 * (1 - z * .1), now[1] * sc / 1.12 * (1 + z * .16), now[2] * sc / 1.2 * (1 - z * .1)); box.position.set(-1.55, z * .5, 1.35); box.rotation.y = spin; const f = 1 - z * 1.5; box.userData.pose([f, f, f, f], z > .02 ? 0 : 1, z > .02 ? 0 : 1);
      bike.visible = inA > .02; van.visible = inB > .02; bike.position.set(.9 + (1 - inA) * (small ? -10 : 10), 0, -1.1); van.position.set(.75 + (1 - inB) * (small ? 11 : -11), 0, -1.5); bike.userData.live(t, inA < .96 ? 1 : 0, 0); bike.userData.wheels.forEach((w) => { w.rotation.z = -bike.position.x / .46; }); van.userData.wheels.forEach((w) => { w.rotation.z = -van.position.x / .42; }); van.userData.ears.forEach((e, i) => { e.rotation.x = (i ? -1 : 1) * (.38 + Math.sin(t * 3 + i) * .06); });
    } };
  },
};
/** Draws a scene in `host`. `state` is read on every frame. Returns a function that stops everything. */
export function mountSmall(host, kind, state) {
  const stop = new AbortController(), canvas = document.createElement('canvas'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; state.calm = calm; let raf = 0, seen = true, io, ro;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  Promise.all(['800 expanded 40px Archivo', '700 expanded 40px Archivo', '600 40px Figtree'].map((f) => document.fonts.load(f))).then(async () => {
    if (stop.signal.aborted) return; host.append(canvas); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.04; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 1, 120); scene.environment = B.studio(renderer); scene.environmentIntensity = .5; await B.rest(); if (stop.signal.aborted) return;
    const sun = new THREE.DirectionalLight('#FFF1DC', 2.7); sun.position.set(-6, 11, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .03; sun.shadow.bias = -.0004; Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 10, bottom: -10, far: 40 }); scene.add(sun);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), new THREE.ShadowMaterial({ opacity: .22 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; scene.add(ground);
    const { view, tick } = SCENES[kind](scene, canvas, { signal: stop.signal }), at = new THREE.Vector3(...view.at), dir = new THREE.Vector3(...view.from).normalize(), tan = Math.tan(12 * PI / 180) * 2; let w = 0, h = 0;
    const fit = () => { w = host.clientWidth; h = host.clientHeight; if (!w || !h) return; renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(w, h, false); cam.aspect = w / h; const d = Math.max(view.w / (tan * cam.aspect), view.h / tan); cam.position.copy(at).addScaledVector(dir, d); cam.lookAt(at); cam.updateProjectionMatrix(); }; ro = new ResizeObserver(fit); ro.observe(host); fit(); io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }); io.observe(host);
    await B.rest(); await renderer.compileAsync(scene, cam); if (stop.signal.aborted) return;
    let time = 0, prev = performance.now(); const frame = (now) => { raf = requestAnimationFrame(frame); const dt = clamp((now - prev) / 1000, 0, .05); prev = now; if (!seen || document.hidden || !w) return; time += calm ? 0 : dt; state.read?.(time); tick(time, calm ? 9 : dt, state); renderer.render(scene, cam); if (!host.dataset.on) host.dataset.on = '1'; }; raf = requestAnimationFrame(frame);
  }).catch((e) => console.error('3D scene did not start', e));
  return () => { stop.abort(); io?.disconnect(); ro?.disconnect(); cancelAnimationFrame(raf); renderer.dispose(); renderer.forceContextLoss(); canvas.remove(); };
}
