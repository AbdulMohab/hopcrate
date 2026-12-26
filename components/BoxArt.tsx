/** A parcel drawn to scale from its real measurements, in inches. */
export default function BoxArt({ box: [w, d, h], scale = 1.55 }: { box: [number, number, number]; scale?: number }) {
  const W = 104, H = 92, c = .866 * scale, s = .5 * scale, x0 = W / 2 + (d - w) * c / 2, y0 = H - 4, q = (a: number, b: number, z: number) => `${(x0 + (a - b) * c).toFixed(1)},${(y0 - (a + b) * s - z * scale).toFixed(1)}`, face = (...p: string[]) => p.join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="boxart" aria-hidden="true">
      <polygon points={face(q(0, 0, 0), q(w, 0, 0), q(w, 0, h), q(0, 0, h))} fill="#D9A266" /><polygon points={face(q(0, 0, 0), q(0, d, 0), q(0, d, h), q(0, 0, h))} fill="#BF874B" /><polygon points={face(q(0, 0, h), q(w, 0, h), q(w, d, h), q(0, d, h))} fill="#EBBE89" />
      <polygon points={face(q(0, d * .4, h), q(w, d * .4, h), q(w, d * .6, h), q(0, d * .6, h))} fill="#FF5B1A" /><polygon points={face(q(0, d * .4, h), q(0, d * .6, h), q(0, d * .6, h * .68), q(0, d * .4, h * .68))} fill="#E04A0E" />
    </svg>
  );
}
