import { bookings, toPublic } from '@/lib/bookings';
import { fail, guard, tooMany } from '@/lib/http';
import { tidyCode } from '@/lib/rates';
import { sample } from '@/lib/samples';

export const GET = (req: Request, { params }: { params: Promise<{ code: string }> }) => guard(async () => {
  const code = tidyCode((await params).code), demo = sample(code);
  if (demo) return Response.json(demo, { headers: { 'cache-control': 'no-store' } });
  const b = code && await (await bookings()).findOne({ code });
  if (b) return Response.json(toPublic(b), { headers: { 'cache-control': 'no-store' } });
  // only wrong codes count, so guessing gets blocked and watching a parcel does not
  if (await tooMany(req, 'track', 20, 10)) return fail(429, 'Too many tries. Please wait ten minutes.');
  return fail(404, 'We could not find that code. Check it against your booking.');
});
