import type { Metadata } from 'next';
import MessageForm from '@/components/Forms';
import { VanLoop } from '@/components/Loading';
export const metadata: Metadata = { title: 'Business accounts', description: 'One account, one monthly bill and a daily pickup for shops, clinics and offices.' };
export default function Page() {
  return (
    <main>
      <section className="hero3d yellow"><div><h1>A daily van without buying one</h1><p>Your parcels leave at the same time every day. You get one bill at the end of the month.</p><div className="row"><a className="btn dark" href="#rates">Ask for rates</a></div></div><VanLoop /></section>
      <section className="band two" id="rates"><dl className="facts"><div><dt>A pickup that never moves</dt><dd>Choose a time once. We come every working day until you tell us to stop.</dd></div><div><dt>One bill a month</dt><dd>Every trip on one page, with the sender, the address and the price.</dd></div><div><dt>Rates that drop with volume</dt><dd>Tell us how many parcels you send in a week and we price the whole month.</dd></div><div><dt>Tracking your customers can open</dt><dd>Each parcel gets a code that works in any browser. Nothing to install.</dd></div></dl><MessageForm kind="business" /></section>
    </main>
  );
}
