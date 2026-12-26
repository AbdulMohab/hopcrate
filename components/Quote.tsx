'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { DISTRICTS } from '@/lib/city';
import { CO } from '@/lib/company';
import { SIZES, SPEEDS, quote, sizeOf, speedOf, usd } from '@/lib/rates';
import type { Size, Speed } from '@/lib/types';
import BoxArt from './BoxArt';
import CityMap from './CityMap';
import { Field, useForm } from './Form';

export type Trip = { from?: string; to?: string; size?: string; speed?: string };
/** Price first, always live. With `full` it also takes the names and addresses and books the pickup. */
export default function Quote({ full = false, start = {} }: { full?: boolean; start?: Trip }) {
  const [from, setFrom] = useState(start.from ?? 'depot'), [to, setTo] = useState(start.to ?? 'elm'), [size, setSize] = useState<Size>(sizeOf(start.size)?.id ?? 'm'), [speed, setSpeed] = useState<Speed>(speedOf(start.speed)?.id ?? 'today');
  const router = useRouter(), id = useRef(''), [sent, setSent] = useState(false), q = quote(from, to, size, speed)!, v = speedOf(speed)!;
  const f = useForm<{ code: string }>('/api/bookings', (r) => { setSent(true); router.push(`/track/${r.code}`); });
  const pick = (name: string, label: string, val: string, set: (v: string) => void) => <label className="field">{label}<select name={name} value={val} onChange={(e) => set(e.target.value)}>{DISTRICTS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>;
  const H = full ? 'h1' : 'h2';
  return (
    <div className="quote">
      <form onSubmit={(e) => { if (!full) { e.preventDefault(); router.push(`/quote?${new URLSearchParams({ from, to, size, speed })}`); return; } id.current ||= crypto.randomUUID(); f.send(e, { requestId: id.current, from, to, size, speed, expected: q.total }); }} noValidate>
        <H>{full ? 'Book a pickup' : 'See the price now'}</H>
        <div className="trip">{pick('from', 'From', from, setFrom)}
          <button type="button" className="swap" aria-label="Swap from and to" onClick={() => { setFrom(to); setTo(from); }}><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4" /></svg></button>
          {pick('to', 'To', to, setTo)}</div>
        <fieldset className="sizes"><legend>How big is it?</legend>{SIZES.map((s) => <label key={s.id}><input type="radio" name="size" value={s.id} checked={size === s.id} onChange={() => setSize(s.id)} /><span><BoxArt box={s.box} /><b>{s.name}</b><small>{s.limit}</small></span></label>)}</fieldset>
        <p className="hint" aria-live="polite">{sizeOf(size)!.dims}. {sizeOf(size)!.fits}.</p>
        <fieldset className="speeds"><legend>How fast?</legend>{SPEEDS.map((s) => <label key={s.id}><input type="radio" name="speed" value={s.id} checked={speed === s.id} onChange={() => setSpeed(s.id)} /><span><b>{s.name}</b><small>{s.when}</small><strong>{usd(quote(from, to, size, s.id)!.total)}</strong></span></label>)}</fieldset>
        {full && <><p className="demo"><strong>This is a demo company.</strong> Nobody will come and nothing is charged, so please use made-up details. Bookings are deleted after 30 days.</p>
          <div className="pair"><div><h2>Pickup</h2><Field label="Your name" autoComplete="name" maxLength={80} {...f.bind('name')} /><Field label="Phone" type="tel" autoComplete="tel" maxLength={30} {...f.bind('phone')} /><Field label="Street address" autoComplete="street-address" maxLength={200} {...f.bind('pickup')} /></div>
            <div><h2>Delivery</h2><Field label="Who is it for?" maxLength={80} {...f.bind('recipient')} /><Field label="Street address" autoComplete="off" maxLength={200} {...f.bind('dropoff')} /><Field label="Note for the driver (optional)" maxLength={300} {...f.bind('note')} /></div></div>
          {f.error && <p className="warn" role="alert">{f.error}</p>}</>}
        <div className="total"><p aria-live="polite"><b>{usd(q.total)}</b><span>{v.when}</span></p>
          <button className="btn" disabled={f.busy || sent}>{full ? f.busy || sent ? 'Booking your pickup' : 'Book the pickup' : 'Book this pickup'}</button></div>
        {!full && <p className="hint">Prefer to talk? <a href={`tel:${CO.tel}`}>Call {CO.phone}</a></p>}
      </form>
      <aside><CityMap from={from} to={to} /><dl><div><dt>{v.name}</dt><dd>{usd(q.base)}</dd></div><div><dt>{q.miles} miles</dt><dd>{usd(q.trip)}</dd></div><div><dt>{sizeOf(size)!.name} parcel</dt><dd>{q.size ? usd(q.size) : 'Included'}</dd></div></dl>{full && <p className="hint">Read <Link href="/services">what we can carry</Link> before you book.</p>}</aside>
    </div>
  );
}
