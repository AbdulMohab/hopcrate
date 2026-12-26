import { COLS, DISTRICTS, ROWS, district, route, type Cell } from '@/lib/city';

const U = 100, M = 62, px = (c: number) => M + c * U;
const PARKS = new Set(['3,1', '6,5', '1,4', '8,6', '4,6', '9,1']);
/** The point a share k of the way along the route, and which way it is heading. */
function along(pts: Cell[], k: number) {
  const len = pts.slice(1).map((p, i) => Math.abs(p[0] - pts[i][0]) + Math.abs(p[1] - pts[i][1])), all = len.reduce((a, b) => a + b, 0); let left = Math.min(1, Math.max(0, k)) * all;
  for (let i = 0; i < len.length; i++) { if (left <= len[i] || i === len.length - 1) { const t = len[i] ? left / len[i] : 0, a = pts[i], b = pts[i + 1]; return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, turn: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI }; } left -= len[i]; }
  return { x: pts[0][0], y: pts[0][1], turn: 0 };
}
/** The example city from above. Shows a route, and a van on it when `k` (0 to 1) is given. */
export default function CityMap({ from, to, k, className = '' }: { from?: string; to?: string; k?: number; className?: string }) {
  const a = district(from), b = district(to), pts = a && b ? route(a.at, b.at) : null, d = pts?.map((p, i) => `${i ? 'L' : 'M'}${px(p[0])} ${px(p[1])}`).join(' '), van = pts && k != null ? along(pts, k) : null;
  return (
    <svg className={'map ' + className} viewBox={`0 0 ${M * 2 + COLS * U} ${M * 2 + ROWS * U}`} role="img" aria-label={a && b ? `Map of the route from ${a.name} to ${b.name}` : 'Map of the areas we cover'}>
      <rect width="100%" height="100%" fill="#C3CFD8" />
      {Array.from({ length: (COLS + 2) * (ROWS + 2) }, (_, n) => { const i = n % (COLS + 2) - 1, j = Math.floor(n / (COLS + 2)) - 1; return <rect key={n} x={px(i) + 13} y={px(j) + 13} width={U - 26} height={U - 26} rx="12" fill={PARKS.has(`${i},${j}`) ? '#B4DDAE' : '#F6F1E8'} />; })}
      {d && <><path d={d} fill="none" stroke="#fff" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" /><path key={d} className="map-line" d={d} pathLength={1} fill="none" stroke="#0F1A2E" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
        {k != null && <path d={d} pathLength={1} strokeDasharray={`${Math.max(.0001, Math.min(1, k))} 2`} fill="none" stroke="#FF5B1A" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />}</>}
      {DISTRICTS.map((s) => { const end = s === a || s === b, dim = pts && !end, right = s.at[0] >= COLS - 1; return (
        <g key={s.id} transform={`translate(${px(s.at[0])} ${px(s.at[1])})`} opacity={dim ? .5 : 1} className={dim ? 'dim' : ''}>
          <circle r={end ? 21 : 11} fill={s === b ? '#FF5B1A' : '#0F1A2E'} stroke="#fff" strokeWidth={end ? 7 : 5} />
          <text x={right ? -24 : 24} y={end ? -30 : -18} textAnchor={right ? 'end' : 'start'} fontSize={end ? 34 : 25} fontWeight={end ? 800 : 600} fill="#0F1A2E" stroke="#F6F1E8" strokeWidth="9" strokeLinejoin="round" paintOrder="stroke">{s.name}</text></g>); })}
      {van && <g transform={`translate(${px(van.x)} ${px(van.y)})`}><circle r="46" fill="#FF5B1A" opacity=".22" className="map-pulse" /><g transform={`rotate(${van.turn})`}>
        <rect x="-38" y="-20" width="76" height="40" rx="10" fill="#FF5B1A" stroke="#fff" strokeWidth="5" /><rect x="14" y="-14" width="12" height="28" rx="4" fill="#0F1A2E" /><rect x="-10" y="-16" width="8" height="13" rx="3" fill="#D9A266" /><rect x="-10" y="3" width="8" height="13" rx="3" fill="#D9A266" /></g></g>}
    </svg>
  );
}
