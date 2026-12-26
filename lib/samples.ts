import { quote } from './rates';
import type { PublicParcel, Size, Speed, Status } from './types';

// Made-up parcels, one for every status. They are worked out on the spot, so they never run out and are never in the database.
type Sample = { code: string; status: Status; from: string; to: string; size: Size; speed: Speed; ago: number[] };
export const SAMPLES: Sample[] = [
  { code: 'HOP-SAMPL-E2222', status: 'booked', from: 'mill', to: 'college', size: 'm', speed: 'rush', ago: [6] },
  { code: 'HOP-SAMPL-E3333', status: 'collected', from: 'glass', to: 'kiln', size: 'xl', speed: 'today', ago: [46, 4] },
  { code: 'HOP-SAMPL-E4444', status: 'onway', from: 'depot', to: 'elm', size: 'm', speed: 'rush', ago: [38, 7, 3] },
  { code: 'HOP-SAMPL-E5555', status: 'delivered', from: 'market', to: 'orchard', size: 's', speed: 'today', ago: [96, 60, 55, 31] },
  { code: 'HOP-SAMPL-E6666', status: 'cancelled', from: 'west', to: 'north', size: 'l', speed: 'morning', ago: [190, 152] },
];
export function sample(code: string | null): PublicParcel | null {
  const s = SAMPLES.find((x) => x.code === code); if (!s) return null;
  const q = quote(s.from, s.to, s.size, s.speed)!, LOOP = 22 * 60_000, start = Math.floor(Date.now() / LOOP) * LOOP; // times stand still for 22 minutes, then begin again
  const flow: Status[] = s.status === 'cancelled' ? ['booked', 'cancelled'] : ['booked', 'collected', 'onway', 'delivered'], steps = s.ago.map((m, i) => ({ status: flow[i], at: new Date(start - m * 60_000).toISOString() }));
  return { code: s.code, status: s.status, from: s.from, to: s.to, size: s.size, speed: s.speed, miles: q.miles, total: q.total, steps, createdAt: steps[0].at };
}
