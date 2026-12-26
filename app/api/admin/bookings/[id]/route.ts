import { ObjectId } from 'mongodb';
import { adminOnly } from '@/lib/auth';
import { bookings, toAdmin } from '@/lib/bookings';
import { body, fail } from '@/lib/http';
import type { Status } from '@/lib/types';

// a parcel only moves one step forward, or is cancelled before it is delivered
const FROM: Partial<Record<Status, Status[]>> = { collected: ['booked'], onway: ['collected'], delivered: ['onway'], cancelled: ['booked', 'collected', 'onway'] };
export const PATCH = (req: Request, { params }: { params: Promise<{ id: string }> }) => adminOnly(req, async () => {
  const { id } = await params, status = str((await body(req))?.status), from = FROM[status];
  if (!/^[a-f\d]{24}$/.test(id) || !from) return fail(400, 'That change is not possible.');
  const b = await (await bookings()).findOneAndUpdate({ _id: new ObjectId(id), status: { $in: from } }, { $set: { status }, $push: { steps: { status, at: new Date() } } }, { returnDocument: 'after' });
  return b ? Response.json(toAdmin(b)) : fail(409, 'That parcel has already moved on. The list is up to date now.');
});
const str = (v: unknown) => (typeof v === 'string' ? v : '') as Status;
