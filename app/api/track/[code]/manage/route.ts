import { bookings, toPublic } from '@/lib/bookings';
import { body, fail, guard, sameOrigin, str, tooMany } from '@/lib/http';
import { tidyCode } from '@/lib/rates';
import { sample } from '@/lib/samples';
import type { Status } from '@/lib/types';

/** The sender changes the note for the courier, or cancels. The last four digits of the phone number prove who it is. */
export const POST = (req: Request, { params }: { params: Promise<{ code: string }> }) => guard(async () => {
  if (!sameOrigin(req)) return fail(403, 'Request refused.');
  const code = tidyCode((await params).code), b = await body(req), last4 = str(b?.last4, 10), note = str(b?.note, 300), cancel = b?.action === 'cancel';
  if (sample(code)) return fail(409, 'This is a sample parcel, so it cannot be changed. Book one to try it.');
  if (!/^\d{4}$/.test(last4)) return fail(400, 'Please check the marked fields.', { fields: { last4: 'Add the last 4 digits of the phone number.' } });
  if (!cancel && note.length < 3) return fail(400, 'Please check the marked fields.', { fields: { note: 'Write a short note for the courier.' } });
  if (await tooMany(req, 'manage', 6, 10)) return fail(429, 'Too many tries. Please wait ten minutes, or call us.');
  const col = await bookings(), p = code && await col.findOne({ code });
  if (!p || p.sender.phone.replace(/\D/g, '').slice(-4) !== last4) return fail(403, 'Those digits do not match this booking.', { fields: { last4: 'Use the phone number from the booking.' } });
  const from: Status[] = cancel ? ['booked'] : ['booked', 'collected', 'onway'];
  const done = cancel ? await col.findOneAndUpdate({ _id: p._id, status: { $in: from } }, { $set: { status: 'cancelled' }, $push: { steps: { status: 'cancelled', at: new Date() } } }, { returnDocument: 'after' })
    : await col.findOneAndUpdate({ _id: p._id, status: { $in: from } }, { $set: { note } }, { returnDocument: 'after' });
  return done ? Response.json(toPublic(done)) : fail(409, cancel ? 'The courier already has this parcel, so it cannot be cancelled here. Please call us.' : 'This parcel is finished, so there is nothing to change.');
});
