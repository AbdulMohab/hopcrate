import type { Metadata } from 'next';
import Admin from '@/components/Admin';
import { isAdmin } from '@/lib/auth';
export const metadata: Metadata = { title: 'Booking desk', robots: { index: false } };
export const dynamic = 'force-dynamic';
export default async function Page() { return <Admin signedIn={await isAdmin()} />; }
