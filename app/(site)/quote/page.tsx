import type { Metadata } from 'next';
import Quote from '@/components/Quote';
import { district } from '@/lib/city';
export const metadata: Metadata = { title: 'Get a price and book', description: 'See your courier price in seconds, then book the pickup.' };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams, one = (k: string) => (typeof q[k] === 'string' ? q[k] as string : undefined);
  return <main className="page"><Quote full start={{ from: district(one('from'))?.id, to: district(one('to'))?.id, size: one('size'), speed: one('speed') }} /></main>;
}
