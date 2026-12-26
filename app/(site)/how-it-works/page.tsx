import type { Metadata } from 'next';
import Link from 'next/link';
import Faq from '@/components/Faq';
import Steps from '@/components/Steps';
import { pick } from '@/lib/questions';
export const metadata: Metadata = { title: 'How it works', description: 'From your door to theirs in four steps: book, collect, travel, arrive.' };
export default function Page() { return <main><section className="how-top"><h1>From your door to theirs</h1></section><Steps /><section className="band asks"><h2 className="wide">Good to know</h2><div><Faq list={pick(['sending', 2], ['tracking', 3], ['tracking', 2])} /><div className="row"><Link className="btn" href="/quote">Get a price</Link><Link className="btn line" href="/track/sample">Watch a sample delivery</Link></div></div></section></main>; }
