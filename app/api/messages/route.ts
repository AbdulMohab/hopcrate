import { body, fail, guard, isEmail, sameOrigin, str, tooMany } from '@/lib/http';
import { messages } from '@/lib/messages';
import { tidyCode } from '@/lib/rates';
import type { MessageKind } from '@/lib/types';

export const POST = (req: Request) => guard(async () => {
  if (!sameOrigin(req)) return fail(403, 'Request refused.');
  const b = await body(req), fields: Record<string, string> = {}, kind: MessageKind = (['business', 'courier', 'claim'] as const).find((k) => k === b?.kind) ?? 'contact';
  const name = str(b?.name, 80), email = str(b?.email, 120), company = kind === 'business' ? str(b?.company, 100) : '', text = str(b?.text, 1000), code = tidyCode(str(b?.code, 40));
  if (name.length < 2) fields.name = 'Add your name.';
  if (!isEmail(email)) fields.email = 'Add an email address, like sam@example.com.';
  if (kind === 'business' && company.length < 2) fields.company = 'Add your company name.';
  if (kind === 'claim' && !code) fields.code = 'Add the tracking code. It looks like HOP-7K2MQ-4XW9C.';
  if ((kind === 'contact' || kind === 'claim') && text.length < 5) fields.text = kind === 'claim' ? 'Tell us what went wrong.' : 'Write a short message.';
  if (Object.keys(fields).length) return fail(400, 'Please check the marked fields.', { fields });
  if (await tooMany(req, 'message', 6, 30)) return fail(429, 'You have sent a few already. Please try again later.');
  const detail = kind === 'business' ? `${str(b?.volume, 40)} parcels a week` : kind === 'courier' ? `${str(b?.vehicle, 40)}, ${str(b?.hours, 40)}` : kind === 'claim' ? `${code}, ${str(b?.problem, 60)}` : '';
  await (await messages()).insertOne({ kind, name, email, company, detail, text, handled: false, createdAt: new Date() });
  return Response.json({ ok: true }, { status: 201 });
});
