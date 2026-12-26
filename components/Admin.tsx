'use client';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { district } from '@/lib/city';
import { LABEL, sizeOf, speedOf, usd } from '@/lib/rates';
import type { AdminParcel, Message, Status } from '@/lib/types';
import Logo from './Logo';

type Call = <T>(path: string, method?: string, data?: object) => Promise<T | null>;
type Data = { parcels: AdminParcel[]; open: boolean; stats: { live: number; day: number; sales: number } };
export default function Admin({ signedIn }: { signedIn: boolean }) {
  const [inside, setInside] = useState(signedIn), [error, setError] = useState('');
  const call: Call = useCallback(async (path, method = 'GET', data) => {
    try { const r = await fetch('/api/admin/' + path, { method, headers: data ? { 'content-type': 'application/json' } : undefined, body: data ? JSON.stringify(data) : undefined }), j = await r.json(); if (r.ok) { setError(''); return j; } if (r.status === 401 && path !== 'login') setInside(false); setError(j.error); } catch { setError('No connection to the server. Trying again.'); } return null;
  }, []);
  return inside ? <Desk call={call} error={error} leave={async () => { if (await call('logout', 'POST')) setInside(false); }} /> : <Login call={call} error={error} enter={() => setInside(true)} />;
}
function Login({ call, error, enter }: { call: Call; error: string; enter: () => void }) {
  const [busy, setBusy] = useState(false);
  async function go(e: FormEvent<HTMLFormElement>) { e.preventDefault(); setBusy(true); if (await call('login', 'POST', { password: new FormData(e.currentTarget).get('password') })) enter(); setBusy(false); }
  return <main className="page login"><form className="form" onSubmit={go}><Logo /><h1>Booking desk</h1><label className="field">Password<input type="password" name="password" autoComplete="current-password" required autoFocus /></label>{error && <p className="warn" role="alert">{error}</p>}<button className="btn" disabled={busy}>{busy ? 'Checking' : 'Sign in'}</button></form></main>;
}
const COLS: [Status, string][] = [['booked', 'To collect'], ['collected', 'Loaded'], ['onway', 'On the way']];
function Desk({ call, error, leave }: { call: Call; error: string; leave: () => void }) {
  const [tab, setTab] = useState<'now' | 'past' | 'notes'>('now'), [data, setData] = useState<Data | null>(null);
  const load = useCallback(async () => { const d = await call<Data>(`bookings?view=${tab === 'past' ? 'past' : 'now'}`); if (d) setData(d); }, [call, tab]);
  useEffect(() => { load(); const i = setInterval(() => { if (!document.hidden) load(); }, 5000); return () => clearInterval(i); }, [load]);
  const move = async (id: string, status: Status) => { await call(`bookings/${id}`, 'PATCH', { status }); await load(); };
  return (
    <main className="admin">
      <header><a className="brand" href="/" aria-label="Hopcrate website"><Logo /></a><div className="tabs">{([['now', 'Live parcels'], ['past', 'Finished'], ['notes', 'Messages']] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={tab === k} onClick={() => { if (k !== tab) { setData((d) => d && { ...d, parcels: [] }); setTab(k); } }}>{l}</button>)}</div><button type="button" className="link" onClick={leave}>Sign out</button></header>
      <div className="stats"><p><b>{data?.stats.live ?? '0'}</b>live now</p><p><b>{data?.stats.day ?? '0'}</b>booked in 24 hours</p><p><b>{data ? usd(data.stats.sales) : '$0'}</b>demo sales in 24 hours</p>
        {data && <label className="switch"><input type="checkbox" role="switch" checked={data.open} onChange={async (e) => { if (await call('settings', 'PATCH', { open: e.target.checked })) load(); }} /><span />{data.open ? 'Taking bookings' : 'Bookings paused'}</label>}</div>
      {error && <p className="warn" role="alert">{error}</p>}
      {tab === 'notes' ? <Notes call={call} /> : tab === 'past' ? <div className="cards wrap">{data?.parcels.map((p) => <Card key={p.id} p={p} move={move} />)}{data && !data.parcels.length && <p className="empty">Nothing finished yet.</p>}</div>
        : <div className="board">{COLS.map(([s, l]) => { const list = data?.parcels.filter((p) => p.status === s) ?? []; return <section key={s}><h2>{l} <span>{list.length}</span></h2><div className="cards">{list.map((p) => <Card key={p.id} p={p} move={move} />)}{data && !list.length && <p className="empty">Nothing here.</p>}</div></section>; })}</div>}
    </main>
  );
}
const NEXT: Partial<Record<Status, [Status, string]>> = { booked: ['collected', 'Mark collected'], collected: ['onway', 'Start driving'], onway: ['delivered', 'Mark delivered'] };
function Card({ p, move }: { p: AdminParcel; move: (id: string, s: Status) => Promise<void> }) {
  const [sure, setSure] = useState(false), [busy, setBusy] = useState(false), next = NEXT[p.status], go = async (s: Status) => { setBusy(true); await move(p.id, s); setBusy(false); setSure(false); };
  return (
    <article className="card" data-speed={p.speed}>
      <h3>{p.code}</h3><p className="tags"><b>{speedOf(p.speed)?.name}</b> {sizeOf(p.size)?.name}, {p.miles} mi, <time>{new Date(p.createdAt).toLocaleString('en-US', { hour: 'numeric', minute: '2-digit', month: 'short', day: 'numeric' })}</time></p>
      <dl><div><dt>{district(p.from)?.name}</dt><dd>{p.name}, {p.phone}<br />{p.pickup}</dd></div><div><dt>{district(p.to)?.name}</dt><dd>{p.recipient}<br />{p.dropoff}</dd></div></dl>{p.note && <p className="note">{p.note}</p>}
      <footer><strong>{usd(p.total)}</strong>{!next ? <span>{LABEL[p.status]}</span> : sure ? <><button type="button" className="link" onClick={() => setSure(false)}>Keep it</button><button type="button" className="btn dark" disabled={busy} onClick={() => go('cancelled')}>Yes, cancel</button></> : <><button type="button" className="link" onClick={() => setSure(true)}>Cancel</button><button type="button" className="btn" disabled={busy} onClick={() => go(next[0])}>{next[1]}</button></>}</footer>
    </article>
  );
}
function Notes({ call }: { call: Call }) {
  const [list, setList] = useState<Message[] | null>(null), load = useCallback(async () => { const m = await call<Message[]>('messages'); if (m) setList(m); }, [call]);
  useEffect(() => { load(); }, [load]);
  return <div className="cards wrap">{list?.map((m) => <article className="card" key={m.id} data-done={m.handled}><h3>{m.kind === 'business' ? m.company : { contact: 'Message', courier: 'Courier application', claim: 'Problem with a parcel' }[m.kind]}</h3>{m.detail && <p><b>{m.detail}</b></p>}{m.text && <p className="note">{m.text}</p>}<p>{m.name}<br />{m.email}</p><footer><span>{m.handled ? 'Done' : 'Waiting'}</span><button type="button" className={m.handled ? 'link' : 'btn'} onClick={async () => { if (await call(`messages/${m.id}`, 'PATCH', { handled: !m.handled })) load(); }}>{m.handled ? 'Open again' : 'Mark as done'}</button></footer></article>)}{list && !list.length && <p className="empty">No messages yet.</p>}</div>;
}
