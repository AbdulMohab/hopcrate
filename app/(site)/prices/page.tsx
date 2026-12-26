import type { Metadata } from 'next';
import Link from 'next/link';
import Faq from '@/components/Faq';
import Quote from '@/components/Quote';
import { district } from '@/lib/city';
import { GROUPS } from '@/lib/questions';
import { SIZES, SPEEDS, quote, sizeOf, usd } from '@/lib/rates';
export const metadata: Metadata = { title: 'Prices', description: 'A starting price, plus the miles, plus the size. See the total before you book.' };
const TRIPS = [['depot', 'market', 's'], ['mill', 'college', 'm'], ['glass', 'kiln', 'l'], ['west', 'orchard', 'xl']] as const;
export default function Page() {
  return (
    <main>
      <section className="price-top"><h1>Speed, plus miles, plus size</h1><p>Add the three together and that is your price. No fuel fee, no booking fee.</p></section>
      <section className="band sums"><div className="rise"><h2>Speed</h2><dl className="rows">{SPEEDS.map((s) => <div key={s.id}><dt>{s.name}</dt><dd>{usd(s.base)}</dd></div>)}</dl></div><div className="rise"><h2>Miles</h2><dl className="rows">{SPEEDS.map((s) => <div key={s.id}><dt>{s.name}</dt><dd>{usd(s.mile)} each</dd></div>)}</dl></div><div className="rise"><h2>Size</h2><dl className="rows">{SIZES.map((s) => <div key={s.id}><dt>{s.name}</dt><dd>{s.add ? usd(s.add) : 'Included'}</dd></div>)}</dl></div></section>
      <section className="band trips"><h2 className="wide">Four trips, worked out</h2><div className="scrolls"><table><thead><tr><th scope="col">Trip</th>{SPEEDS.map((s) => <th scope="col" key={s.id}>{s.name}</th>)}</tr></thead><tbody>{TRIPS.map(([a, b, z]) => <tr key={a + b}><th scope="row"><Link href={`/quote?from=${a}&to=${b}&size=${z}`}>{district(a)!.name} to {district(b)!.name}</Link><small>{quote(a, b, z, 'today')!.miles} miles, {sizeOf(z)!.name.toLowerCase()} parcel</small></th>{SPEEDS.map((s) => <td key={s.id}>{usd(quote(a, b, z, s.id)!.total)}</td>)}</tr>)}</tbody></table></div></section>
      <section className="band"><Quote /></section>
      <section className="band asks sky"><h2 className="wide">About the price</h2><div><Faq list={GROUPS[2].list} /></div></section>
    </main>
  );
}
