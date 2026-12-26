import * as THREE from 'three';
import { PITCH } from '../lib/city';
export const world = ([i, j]) => new THREE.Vector3(i * PITCH, 0, (j - 4) * PITCH);
/** Streets as evenly spaced points with rounded corners. `end` can stop the last street early. */
export function path(cells, end) {
  const P = cells.map(world), pts = [], R = 3.2; if (end != null) P[P.length - 1].x = end;
  P.forEach((p, i) => { const a = P[i - 1], b = P[i + 1]; if (!a || !b || a.clone().sub(p).normalize().dot(b.clone().sub(p).normalize()) > .9) return pts.push(p.clone()); const u0 = p.clone().add(a.clone().sub(p).setLength(R)), u1 = p.clone().add(b.clone().sub(p).setLength(R)); for (let k = 0; k <= 12; k++) { const t = k / 12, u = 1 - t; pts.push(new THREE.Vector3().addScaledVector(u0, u * u).addScaledVector(p, 2 * u * t).addScaledVector(u1, t * t)); } });
  const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + pts[i].distanceTo(pts[i - 1])); const L = len.at(-1);
  const at = (s, out) => { s = Math.min(L, Math.max(0, s)); let i = 1; while (len[i] < s && i < len.length - 1) i++; return out.lerpVectors(pts[i - 1], pts[i], (s - len[i - 1]) / (len[i] - len[i - 1] || 1)); };
  return { L, at, even: [...Array(420)].map((_, i) => at(L * i / 419, new THREE.Vector3())) };
}
