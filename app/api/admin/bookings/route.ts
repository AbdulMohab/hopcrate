import { adminOnly } from '@/lib/auth';
import { bookings, isOpen, toAdmin } from '@/lib/bookings';
import type { Status } from '@/lib/types';

const LIVE: Status[] = ['booked', 'collected', 'onway'];
export const GET = (req: Request) => adminOnly(req, async () => {
  const col = await bookings(), past = new URL(req.url).searchParams.get('view') === 'past', since = new Date(Date.now() - 86400_000);
  const [list, day, live, open] = await Promise.all([
    col.find({ status: { $in: past ? ['delivered', 'cancelled'] : LIVE } }).sort({ createdAt: past ? -1 : 1 }).limit(100).toArray(),
    col.aggregate<{ n: number; sum: number }>([{ $match: { createdAt: { $gte: since }, status: { $ne: 'cancelled' } } }, { $group: { _id: null, n: { $sum: 1 }, sum: { $sum: '$total' } } }]).toArray(),
    col.countDocuments({ status: { $in: LIVE } }), isOpen(),
  ]);
  return Response.json({ parcels: list.map(toAdmin), open, stats: { live, day: day[0]?.n ?? 0, sales: day[0]?.sum ?? 0 } }, { headers: { 'cache-control': 'no-store' } });
});
