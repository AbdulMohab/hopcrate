import type { Metadata } from 'next';
import Link from 'next/link';
import Clock from '@/components/Clock';
import { Riding } from '@/components/Loading';
import Sizes from '@/components/Sizes';
import { SPEEDS, usd } from '@/lib/rates';
export const metadata: Metadata = { title: 'Services', description: 'Rush, same-day and next-morning delivery: how fast each one is, what it costs and what we carry.' };
const MORE: Record<string, { text: string; good: string[] }> = {
  rush: { text: 'A courier comes straight to you, then rides straight there. Nothing else is on board.', good: ['Forgotten keys and passports', 'Contracts that need signing today', 'Spare parts for a stopped machine'] },
  today: { text: 'Collected within the hour and delivered by the evening, along with a few others going the same way.', good: ['Shop orders and returns', 'Cakes, flowers and gifts', 'A laptop left at the office'] },
  morning: { text: 'Hand it over by 8 pm. It goes out with the first run and is there before lunch.', good: ['Orders placed in the afternoon', 'Large boxes that can wait a night', 'Regular restocks'] },
};
const WHO = [['Shops', 'Orders reach the customer the same day, with your parcel on their screen the whole way.'], ['Clinics and labs', 'Sealed samples go directly to the lab, with one courier from door to door.'], ['Law and property', 'Signed papers and keys, handed to a person and not left in a mailbox.'], ['Bakeries and florists', 'Upright, unhurried, and there before the party starts.']];
export default function Page() {
  return (
    <main>
      <section className="hero3d sky"><div><h1>Fast, faster, and by the morning</h1><p>Three ways to send a parcel across town. Every one is collected at your door.</p><div className="row"><Link className="btn" href="/quote">Get a price</Link><a className="btn line" href="#sizes">See the sizes</a></div></div><Riding /></section>
      <section className="band services">{SPEEDS.map((s) => <article key={s.id} id={s.id} className="rise"><h2>{s.name}</h2><div><h3>{s.when}</h3><p>{MORE[s.id].text}</p><ul>{MORE[s.id].good.map((g) => <li key={g}>{g}</li>)}</ul></div><div className="price"><strong>{usd(s.base)}</strong><span>plus {usd(s.mile)} a mile</span><Link className="btn" href={`/quote?speed=${s.id}`}>Book {s.name.toLowerCase()}</Link></div></article>)}</section>
      <section className="band ink"><Clock /></section>
      <section className="band" id="sizes"><h2 className="wide">Pick a box</h2><Sizes /></section>
      <section className="band who"><h2 className="wide rise">Who sends with us</h2><dl>{WHO.map(([t, d]) => <div key={t} className="rise"><dt>{t}</dt><dd>{d}</dd></div>)}</dl><p className="more"><Link className="btn dark" href="/business">Open a business account</Link></p></section>
      <section className="band"><div className="lists"><div><h2>We carry</h2><ul><li>Documents, keys and forgotten phones</li><li>Shop orders and returns</li><li>Flowers, cakes and gifts</li><li>Laptops, cameras and spare parts</li><li>Lab samples in sealed packaging</li></ul></div><div><h2>We do not carry</h2><ul><li>Cash, jewelry or bank cards</li><li>Fuel, gas or fireworks</li><li>Weapons of any kind</li><li>Live animals</li><li>Anything heavier than 70 pounds</li></ul></div></div></section>
    </main>
  );
}
