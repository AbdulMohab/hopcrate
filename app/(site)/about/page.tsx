import type { Metadata } from 'next';
import Link from 'next/link';
import { Riding } from '@/components/Loading';
import { CO } from '@/lib/company';
export const metadata: Metadata = { title: 'About', description: 'One courier, one parcel, door to door. How Hopcrate works and what we promise.' };
export default function Page() {
  return (
    <main>
      <section className="hero3d yellow"><div><h1>Your parcel should not go on a tour</h1><p>Most parcels cross town by way of a warehouse outside it. Ours go from your door to theirs.</p></div><Riding /></section>
      <section className="band promise"><h2 className="wide rise">What we promise</h2><ol><li className="rise"><h3>One courier</h3><p>The person who collects your parcel is the person who hands it over.</p></li><li className="rise"><h3>The right wheels</h3><p>Scooters carry small and medium parcels. A van comes only when the box needs one.</p></li><li className="rise"><h3>Straight answers</h3><p>If something goes wrong we call you, say what happened and put it right.</p></li></ol></section>
      <section className="band sky depot"><div><h2>Come and see us</h2><p>{CO.street}, {CO.city}</p></div><dl className="rows">{CO.hours.map(([d, h]) => <div key={d}><dt>{d}</dt><dd>{h}</dd></div>)}</dl><div className="row"><Link className="btn" href="/contact">Contact us</Link><Link className="btn line" href="/drive">Ride with us</Link></div></section>
    </main>
  );
}
