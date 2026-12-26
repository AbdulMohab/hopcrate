import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Barcode from '@/components/Barcode';
import Logo from '@/components/Logo';
import PrintButton from '@/components/PrintButton';
import { bookings, toPublic } from '@/lib/bookings';
import { district } from '@/lib/city';
import { quote, sizeOf, speedOf, tidyCode, usd } from '@/lib/rates';
import { sample } from '@/lib/samples';
export const metadata: Metadata = { title: 'Label and receipt', robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const code = tidyCode((await params).code), demo = sample(code), b = !demo && code ? await (await bookings()).findOne({ code }) : null, p = demo ?? (b && toPublic(b)); if (!p) notFound();
  const size = sizeOf(p.size)!, speed = speedOf(p.speed)!, q = quote(p.from, p.to, p.size, p.speed)!;
  return (
    <main className="page label-page">
      <div className="no-print"><h1>Label and receipt</h1><p>Print this page, cut out the label and tape it to the top of the box.</p>{p.status === 'cancelled' && <p className="warn">This booking was cancelled, so the label is no longer valid.</p>}<div className="row"><PrintButton /><Link className="btn line" href={`/track/${p.code}`}>Back to tracking</Link></div></div>
      <div className="sheets">
        <section className="label" aria-label="Parcel label"><header><Logo /><b>{speed.name}</b></header><div className="fromto"><p>From<strong>{district(p.from)!.name}</strong></p><p>To<strong>{district(p.to)!.name}</strong></p></div><Barcode text={p.code} /><footer><span>{size.name}, {size.limit.toLowerCase()}</span><span>{size.dims}</span></footer></section>
        <section className="receipt" aria-label="Receipt"><h2>Receipt</h2><dl className="rows"><div><dt>{speed.name}</dt><dd>{usd(q.base)}</dd></div><div><dt>{p.miles} miles</dt><dd>{usd(q.trip)}</dd></div><div><dt>{size.name} parcel</dt><dd>{q.size ? usd(q.size) : 'Included'}</dd></div><div><dt>Total</dt><dd>{usd(p.total)}</dd></div></dl><p className="hint">Demo booking. Nothing was charged.</p></section>
      </div>
    </main>
  );
}
