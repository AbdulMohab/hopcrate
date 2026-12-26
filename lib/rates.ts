import { district, miles } from './city';
import type { Size, Speed, Status } from './types';

// Rules shared by the browser and the server. All prices are in cents.
export const SPEEDS: { id: Speed; name: string; when: string; line: string; base: number; mile: number }[] = [
  { id: 'rush', name: 'Rush', when: 'Within 90 minutes', line: 'One courier, one parcel, straight there.', base: 1400, mile: 220 },
  { id: 'today', name: 'Same day', when: 'By 8 pm today', line: 'Book before 3 pm and it travels this afternoon.', base: 900, mile: 140 },
  { id: 'morning', name: 'Next morning', when: 'By noon tomorrow', line: 'Collected today, delivered with the first run.', base: 700, mile: 90 },
];
export const SIZES: { id: Size; name: string; dims: string; limit: string; fits: string; add: number; box: [number, number, number] }[] = [
  { id: 's', name: 'Small', dims: '12 x 9 x 6 in', limit: 'Up to 5 lb', fits: 'Keys, documents, a phone', add: 0, box: [12, 9, 6] },
  { id: 'm', name: 'Medium', dims: '18 x 14 x 12 in', limit: 'Up to 20 lb', fits: 'Shoes, a birthday cake, a laptop', add: 300, box: [18, 14, 12] },
  { id: 'l', name: 'Large', dims: '24 x 18 x 18 in', limit: 'Up to 40 lb', fits: 'A coffee machine, a suitcase', add: 800, box: [24, 18, 18] },
  { id: 'xl', name: 'Extra large', dims: '36 x 24 x 24 in', limit: 'Up to 70 lb', fits: 'An office chair, a flat pack desk', add: 1800, box: [36, 24, 24] },
];
export const speedOf = (id: unknown) => SPEEDS.find((s) => s.id === id);
export const sizeOf = (id: unknown) => SIZES.find((s) => s.id === id);
export const usd = (cents: number) => '$' + (cents % 100 ? (cents / 100).toFixed(2) : String(cents / 100));

/** The price of a trip, or null when something is missing. */
export function quote(from: unknown, to: unknown, size: unknown, speed: unknown) {
  const a = district(from), b = district(to), z = sizeOf(size), v = speedOf(speed);
  if (!a || !b || !z || !v) return null;
  const far = miles(a.at, b.at), trip = Math.round(far * v.mile);
  return { miles: far, base: v.base, trip, size: z.add, total: v.base + trip + z.add };
}

export const FLOW: Status[] = ['booked', 'collected', 'onway', 'delivered'];
export const LABEL: Record<Status, string> = { booked: 'Booked', collected: 'Collected', onway: 'On the way', delivered: 'Delivered', cancelled: 'Cancelled' };
/** Accepts "hop k7m2q 4xw9c" and the like. Returns the tidy code or null. */
export function tidyCode(raw: string) {
  const c = raw.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^HOP/, '');
  return /^[2-9A-HJ-NP-Z]{10}$/.test(c) ? `HOP-${c.slice(0, 5)}-${c.slice(5)}` : null;
}
