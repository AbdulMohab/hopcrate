import type { Metadata } from 'next';
import Link from 'next/link';
import Faq from '@/components/Faq';
import { GROUPS } from '@/lib/questions';
export const metadata: Metadata = { title: 'Help', description: 'Short answers about sending, tracking and prices.' };
export default function Page() { return <main className="page"><h1>How can we help?</h1><div className="help-links"><Link className="btn" href="/track">Track a parcel</Link><Link className="btn line" href="/claims">Report a problem</Link><Link className="btn line" href="/contact">Contact us</Link></div>{GROUPS.map((g) => <section className="asks" id={g.id} key={g.id}><h2>{g.name}</h2><Faq list={g.list} name={g.id} /></section>)}</main>; }
