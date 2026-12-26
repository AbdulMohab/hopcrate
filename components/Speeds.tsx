import Link from 'next/link';
import { SPEEDS, usd } from '@/lib/rates';
export default function Speeds() {
  return <ul className="speedlist">{SPEEDS.map((s) => <li key={s.id}><Link href={`/quote?speed=${s.id}`}><h3>{s.name}</h3><p><b>{s.when}</b>{s.line}</p><strong>{usd(s.base)}<small>plus {usd(s.mile)} a mile</small></strong><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h16M13 5l7 7-7 7" /></svg></Link></li>)}</ul>;
}
