import Link from 'next/link';
import CityMap from '@/components/CityMap';
import Faq from '@/components/Faq';
import Find from '@/components/Find';
import Included from '@/components/Included';
import LiveCity from '@/components/LiveCity';
import { VanScroll } from '@/components/Loading';
import Quote from '@/components/Quote';
import Speeds from '@/components/Speeds';
import Story from '@/components/Story';
import { DISTRICTS } from '@/lib/city';
import { pick } from '@/lib/questions';

export default function Page() {
  return (
    <main>
      <Story />
      <section className="band" id="price"><Quote /></section>
      <section className="band ink"><h2 className="wide rise">Three speeds. No detours.</h2><Speeds /><p className="more"><Link className="btn" href="/services">Compare the services</Link></p></section>
      <section className="band"><h2 className="wide rise">Comes with every parcel</h2><Included /></section>
      <section className="finder"><CityMap className="fill" /><LiveCity /><div className="find-card"><h2>Where is my parcel?</h2><Find /></div></section>
      <section className="band places"><h2 className="rise">Door to door in twelve areas</h2><ul>{DISTRICTS.map((d) => <li key={d.id}><Link href={`/quote?from=${d.id}${d.id === 'elm' ? '&to=depot' : ''}`}>{d.name}</Link></li>)}</ul><p className="more"><Link className="btn dark" href="/areas">See prices by area</Link></p></section>
      <VanScroll><h2>Send every day?</h2><p>Shops, clinics and offices get one account, one monthly bill and a pickup time that never moves.</p><Link className="btn dark" href="/business">See business accounts</Link></VanScroll>
      <section className="band asks"><h2 className="wide">Before you book</h2><div><Faq list={pick(['sending', 0], ['sending', 1], ['tracking', 2], ['sending', 3])} /><p>More on the <Link href="/faq">help page</Link>.</p></div></section>
    </main>
  );
}
