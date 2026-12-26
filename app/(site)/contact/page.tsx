import type { Metadata } from 'next';
import MessageForm from '@/components/Forms';
import { CO } from '@/lib/company';
export const metadata: Metadata = { title: 'Contact', description: 'Call, email or write to Hopcrate.' };
export default function Page() { return <main className="page"><h1>Talk to us</h1><div className="two"><div className="reach"><a href={`tel:${CO.tel}`}>{CO.phone}</a><a href={`mailto:${CO.email}`}>{CO.email}</a><p>{CO.street}, {CO.city}</p>{CO.hours.map(([d, h]) => <p key={d}><b>{d}</b><br />{h}</p>)}</div><MessageForm kind="contact" /></div></main>; }
