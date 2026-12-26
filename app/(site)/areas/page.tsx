import type { Metadata } from 'next';
import Link from 'next/link';
import Areas from '@/components/Areas';
export const metadata: Metadata = { title: 'Areas', description: 'The twelve areas we collect from and deliver to, with the price of every trip.' };
export default function Page() { return <main className="page"><h1>Where we go</h1><Areas /><p className="lead after">Not on the map? <Link href="/contact">Ask us</Link> and we will tell you if we can do the trip.</p></main>; }
