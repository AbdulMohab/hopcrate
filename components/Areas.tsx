'use client';
import Link from 'next/link';
import { useState } from 'react';
import { DISTRICTS, district, miles } from '@/lib/city';
import { quote, usd } from '@/lib/rates';
import CityMap from './CityMap';
/** Choose where you are, see every trip from there. */
export default function Areas() {
  const [from, setFrom] = useState('depot'), [to, setTo] = useState('elm'), a = district(from)!, list = DISTRICTS.filter((d) => d.id !== from).map((d) => ({ ...d, far: miles(a.at, d.at) })).sort((x, y) => x.far - y.far), end = to === from ? list[0].id : to;
  return (
    <div className="areas">
      <div className="areas-map"><CityMap from={from} to={end} /></div>
      <div>
        <label className="field">I am sending from<select value={from} onChange={(e) => setFrom(e.target.value)}>{DISTRICTS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
        <table><thead><tr><th scope="col">To</th><th scope="col">Miles</th><th scope="col">Same day</th><th scope="col">Rush</th></tr></thead><tbody>{list.map((d) => <tr key={d.id} data-on={d.id === end} onMouseEnter={() => setTo(d.id)}><th scope="row"><Link href={`/quote?from=${from}&to=${d.id}`} onFocus={() => setTo(d.id)}>{d.name}</Link></th><td>{d.far}</td><td>{usd(quote(from, d.id, 's', 'today')!.total)}</td><td>{usd(quote(from, d.id, 's', 'rush')!.total)}</td></tr>)}</tbody></table>
        <p className="hint">Prices for a small parcel. Choose an area to book the trip.</p>
      </div>
    </div>
  );
}
