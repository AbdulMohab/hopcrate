'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { district, route } from '@/lib/city';
import { CO } from '@/lib/company';
import { FLOW, LABEL, sizeOf, speedOf, usd } from '@/lib/rates';
import type { PublicParcel, Status } from '@/lib/types';
import BoxArt from './BoxArt';
import CityMap from './CityMap';
import Faq from './Faq';
import Manage from './Manage';
import { GROUPS } from '@/lib/questions';

const SAY: Record<Status, [string, string]> = {
  booked: ['Booked in.', 'A courier is on the way to the pickup address.'], collected: ['Got it.', 'Your parcel is loaded and strapped down.'], onway: ['On the way.', 'It stays with the same courier until it is handed over.'],
  delivered: ['Delivered.', 'Handed over at the door. Thank you for sending it with us.'], cancelled: ['Cancelled.', 'This booking was cancelled. Nothing was charged.'],
};
const SECONDS = 22; // how long the sample delivery takes
export default function Track({ first, sample = false }: { first: PublicParcel; sample?: boolean }) {
  const [p, setP] = useState(first), [lost, setLost] = useState(false), [now, setNow] = useState(0), [run, setRun] = useState(0), over = p.status === 'delivered' || p.status === 'cancelled';
  useEffect(() => { // the real thing: ask the server every few seconds
    if (sample || over) { setNow(Date.now()); return; }
    const look = async () => { setNow(Date.now()); if (document.hidden) return; try { const r = await fetch('/api/track/' + first.code); if (r.ok) setP(await r.json()); setLost(!r.ok); } catch { setLost(true); } };
    setNow(Date.now()); const i = setInterval(look, 4000); document.addEventListener('visibilitychange', look); return () => { clearInterval(i); document.removeEventListener('visibilitychange', look); };
  }, [sample, over, first.code]);
  useEffect(() => { // the sample: a whole delivery in a few seconds
    if (!sample) return; const t0 = Date.now(); let raf = 0, last = '';
    const go = () => { const t = Date.now() - t0, s: Status = t < 3000 ? 'booked' : t < 6000 ? 'collected' : t < SECONDS * 1000 ? 'onway' : 'delivered'; setNow(t); if (s !== last) { last = s; setP({ ...first, status: s, steps: FLOW.slice(0, FLOW.indexOf(s) + 1).map((status) => ({ status, at: '' })) }); } if (s !== 'delivered') raf = requestAnimationFrame(go); };
    raf = requestAnimationFrame(go); return () => cancelAnimationFrame(raf);
  }, [sample, run, first]);

  const step = FLOW.indexOf(p.status), left = p.steps.find((s) => s.status === 'onway')?.at, need = p.miles * 5 * 60_000; // about five minutes a mile
  const k = p.status === 'delivered' ? 1 : p.status !== 'onway' ? 0 : sample ? Math.min(1, (now - 6000) / (SECONDS * 1000 - 6000)) : now && left ? Math.min(.94, Math.max(0, (now - Date.parse(left)) / need)) : 0;
  const min = Math.max(1, Math.ceil((1 - k) * p.miles * 5)), [title, text] = SAY[p.status], time = (s: string) => now && s ? new Date(s).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '';
  const host = useRef<HTMLDivElement>(null), live = useRef<{ k: number; status: Status; view: 'van' | 'all'; bike: boolean }>({ bike: p.size === 's' || p.size === 'm', k, status: p.status, view: 'van' }), [view, setView] = useState<'van' | 'all'>(first.status === 'cancelled' ? 'all' : 'van'), [told, setTold] = useState(''), [copied, setCopied] = useState(false);
  live.current.k = k; live.current.status = p.status; live.current.view = view;
  useEffect(() => { let end = () => {}, gone = false; import('@/scene/track').then((m) => { if (gone) return; try { end = m.mountTrack(host.current!, route(district(first.from)!.at, district(first.to)!.at), live.current); } catch { /* the flat map underneath stays */ } }); return () => { gone = true; end(); }; }, [first.from, first.to]);
  async function share() {
    const url = location.href; try { if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: 'Follow this parcel', url }); else { await navigator.clipboard.writeText(url); setTold('Link copied'); setTimeout(() => setTold(''), 2200); } } catch { /* closed without sharing */ }
  }
  // when to expect it, in the visitor's own time
  const day = (d: Date) => d.toDateString() === new Date(now).toDateString() ? '' : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + ', ', made = new Date(p.createdAt || 0), clock = (d: Date) => day(d) + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const due = () => { if (sample || !now || over) return ''; if (p.status === 'onway') return clock(new Date(now + min * 60_000)); const d = new Date(made); if (p.speed === 'rush') d.setMinutes(d.getMinutes() + 90); else if (p.speed === 'today') d.setHours(20, 0, 0, 0); else { d.setDate(d.getDate() + 1); d.setHours(12, 0, 0, 0); } return clock(d); }, expect = due();
  const list: Status[] = p.status === 'cancelled' ? p.steps.map((s) => s.status) : FLOW;
  const size = sizeOf(p.size)!, speed = speedOf(p.speed)!;
  return (
    <main><section className="track" data-status={p.status}>
      <CityMap from={p.from} to={p.to} k={p.status === 'cancelled' ? undefined : k} className="fill" />
      <div className="live3d" ref={host} aria-hidden="true" />
      <div className="views" role="group" aria-label="Camera">{([['van', 'Follow the parcel'], ['all', 'Whole route']] as const).map(([v, l]) => <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>{l}</button>)}</div>
      <div className="track-card">
        <p className="code">{sample ? 'Sample delivery' : <>{p.code}<button type="button" className="copy" onClick={async () => { try { await navigator.clipboard.writeText(p.code); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* not allowed here */ } }}>{copied ? 'Copied' : 'Copy'}</button></>}</p>
        <div className="track-top"><div role="status"><h1>{title}</h1><p>{text}</p></div><BoxArt box={size.box} /></div>
        {p.status === 'onway' && <><div className="soon"><p className="mins"><b>{min}</b> {min === 1 ? 'minute' : 'minutes'} away</p>{expect && <p>Around <b>{expect}</b></p>}</div><i className="along" aria-hidden="true"><s style={{ transform: `scaleX(${k})` }} /></i></>}
        {expect && p.status !== 'onway' && <p className="due">Expected by <b>{expect}</b></p>}
        {<ol className="steps">{list.map((s, i) => <li key={s} data-on={step < 0 || i <= step} aria-current={s === p.status ? 'step' : undefined}><b>{LABEL[s]}</b><time>{time(p.steps.find((x) => x.status === s)?.at ?? '')}</time></li>)}</ol>}
        <div className="parcel"><dl><div><dt>From</dt><dd>{district(p.from)?.name}</dd></div><div><dt>To</dt><dd>{district(p.to)?.name}</dd></div><div><dt>Trip</dt><dd>{p.miles} miles</dd></div><div><dt>Service</dt><dd>{speed.name}</dd></div><div><dt>Parcel</dt><dd>{size.name}</dd></div><div><dt>Carried by</dt><dd>{live.current.bike ? 'Scooter' : 'Van'}</dd></div></dl></div>
        <div className="row">{sample ? <><Link className="btn" href="/quote">Send yours</Link><button type="button" className="btn line" onClick={() => setRun(run + 1)}>Play again</button></> : <><a className="btn" href={`tel:${CO.tel}`}>Call us</a><button type="button" className="btn line" onClick={share}>{told || 'Share'}</button></>}</div>
        {!sample && p.status !== 'cancelled' && <div className="extra"><Link className="link" href={`/label/${p.code}`}>Print label</Link>{!over && <Manage p={p} changed={setP} />}{over && <Link className="link" href="/claims">Report a problem</Link>}</div>}
        <p className="hint">{lost ? 'We lost the connection. Trying again.' : sample ? 'A made-up trip, played faster than real life.' : over ? 'Keep this code for your records.' : 'This page updates by itself. The position is an estimate.'}{!sample && ' Demo booking: nobody will come.'}</p>
      </div>
    </section>
      <section className="band asks sky"><h2 className="wide">About tracking</h2><div><Faq list={GROUPS[1].list} /></div></section>
    </main>
  );
}
