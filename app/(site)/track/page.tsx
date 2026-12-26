import type { Metadata } from 'next';
import Link from 'next/link';
import CityMap from '@/components/CityMap';
import Faq from '@/components/Faq';
import Find from '@/components/Find';
import LiveCity from '@/components/LiveCity';
import { GROUPS } from '@/lib/questions';
import { LABEL } from '@/lib/rates';
import { SAMPLES } from '@/lib/samples';
export const metadata: Metadata = { title: 'Track a parcel', description: 'Type your Hopcrate code and follow the courier to the door.' };
export default function Page() {
  return (
    <main>
      <section className="finder solo"><CityMap className="fill" /><LiveCity /><div className="find-card"><h1>Where is my parcel?</h1><Find /></div></section>
      <section className="band samples"><h2 className="wide">No parcel yet? Try one of ours</h2><ul>{SAMPLES.map((s) => <li key={s.code}><Link href={`/track/${s.code}`} data-status={s.status}><b>{LABEL[s.status]}</b><span>{s.code}</span></Link></li>)}</ul></section>
      <section className="band asks sky"><h2 className="wide">About tracking</h2><div><Faq list={GROUPS[1].list} /><p>Something wrong? <Link href="/claims">Report a problem</Link>.</p></div></section>
    </main>
  );
}
