import type { Metadata } from 'next';
import MessageForm from '@/components/Forms';
import { CO } from '@/lib/company';
export const metadata: Metadata = { title: 'Report a problem', description: 'A parcel is late, damaged or missing? Tell us and we will put it right.' };
export default function Page() { return <main className="page"><h1>Something went wrong?</h1><div className="two"><dl className="facts"><div><dt>Late today</dt><dd>Call <a href={`tel:${CO.tel}`}>{CO.phone}</a>. It is the fastest way to reach your courier.</dd></div><div><dt>Damaged</dt><dd>Keep the box and the packing, and tell us within 7 days.</dd></div><div><dt>Missing</dt><dd>Send us the tracking code. We check with the courier who carried it.</dd></div></dl><MessageForm kind="claim" /></div></main>; }
