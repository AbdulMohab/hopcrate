import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Track from '@/components/Track';
import { bookings, toPublic } from '@/lib/bookings';
import { tidyCode } from '@/lib/rates';
import { sample } from '@/lib/samples';
import type { PublicParcel } from '@/lib/types';
export const metadata: Metadata = { title: 'Your parcel', robots: { index: false } };
const SHOW: PublicParcel = { code: 'sample', status: 'booked', from: 'depot', to: 'elm', size: 'm', speed: 'rush', miles: 5.4, total: 2888, steps: [{ status: 'booked', at: '' }], createdAt: '' };
export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const raw = (await params).code; if (raw === 'sample') return <Track first={SHOW} sample />;
  const code = tidyCode(raw), demo = sample(code); if (demo) return <Track first={demo} />;
  const b = code && await (await bookings()).findOne({ code }); if (!b) notFound();
  return <Track first={toPublic(b)} />;
}
