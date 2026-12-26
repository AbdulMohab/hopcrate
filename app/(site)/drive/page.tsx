import type { Metadata } from 'next';
import { Riding } from '@/components/Loading';
import MessageForm from '@/components/Forms';
export const metadata: Metadata = { title: 'Ride with us', description: 'Become a Hopcrate courier by scooter or van.' };
export default function Page() {
  return (
    <main>
      <section className="hero3d orange"><div><h1>Ride with us</h1><p>Know the shortcuts? We need couriers on scooters and in vans, all over town.</p><div className="row"><a className="btn dark" href="#apply">Apply now</a></div></div><Riding /></section>
      <section className="band two" id="apply"><dl className="facts"><div><dt>Choose your hours</dt><dd>Mornings, evenings or the full day. Tell us what suits you.</dd></div><div><dt>We supply the kit</dt><dd>Helmet, jacket, boxes, tape and a phone mount.</dd></div><div><dt>What you need</dt><dd>A valid license for the vehicle, a clean driving record and a phone.</dd></div></dl><MessageForm kind="courier" /></section>
    </main>
  );
}
