import { bookings, isOpen, newCode, type BookingDoc } from '@/lib/bookings';
import { body, fail, guard, sameOrigin, str, tooMany } from '@/lib/http';
import { quote } from '@/lib/rates';
import type { Size, Speed } from '@/lib/types';

export const POST = (req: Request) => guard(async () => {
  if (!sameOrigin(req)) return fail(403, 'Request refused.');
  const b = await body(req), requestId = str(b?.requestId, 60);
  if (!b || requestId.length < 16) return fail(400, 'We could not read that booking.');
  const col = await bookings();
  // the same click sent twice gives the same booking back
  const before = await col.findOne({ requestId });
  if (before) return Response.json({ code: before.code });

  const name = str(b.name, 80), phone = str(b.phone, 30), pickup = str(b.pickup, 200), recipient = str(b.recipient, 80), dropoff = str(b.dropoff, 200), note = str(b.note, 300);
  const fields: Record<string, string> = {};
  if (name.length < 2) fields.name = 'Add your name.';
  if (phone.replace(/\D/g, '').length < 7) fields.phone = 'Add a phone number with at least 7 digits.';
  if (pickup.length < 6) fields.pickup = 'Add the street address for pickup.';
  if (recipient.length < 2) fields.recipient = 'Add who it is for.';
  if (dropoff.length < 6) fields.dropoff = 'Add the street address for delivery.';
  if (Object.keys(fields).length) return fail(400, 'Please check the marked fields.', { fields });

  // the price is always worked out here, never taken from the browser
  const q = quote(b.from, b.to, b.size, b.speed);
  if (!q) return fail(400, 'Choose where it goes, how big it is and how fast.');
  if (b.expected !== q.total) return fail(409, 'The price has changed. Please reload the page and check the new total.');
  if (await tooMany(req, 'booking', 8, 10)) return fail(429, 'That is a lot of bookings. Please wait ten minutes and try again.');
  if (!(await isOpen())) return fail(409, 'All our vans are out, so online booking is paused. Please call us.');

  const now = new Date();
  const doc: BookingDoc = { code: newCode(), requestId, status: 'booked', from: b.from as string, to: b.to as string, size: b.size as Size, speed: b.speed as Speed, miles: q.miles, total: q.total, sender: { name, phone, pickup }, recipient: { name: recipient, dropoff }, note, steps: [{ status: 'booked', at: now }], createdAt: now };
  try { await col.insertOne(doc); } catch (e) {
    const twin = (e as { code?: number }).code === 11000 ? await col.findOne({ requestId }) : null;
    if (twin) return Response.json({ code: twin.code });
    throw e;
  }
  return Response.json({ code: doc.code }, { status: 201 });
});
