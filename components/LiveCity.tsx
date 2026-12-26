'use client';
import { useRef } from 'react';
import { district, route } from '@/lib/city';
import { useNear } from './Scene';
/** A courier riding through the 3D city, over and over. Decoration behind the tracking form. */
export default function LiveCity({ from = 'mill', to = 'station' }: { from?: string; to?: string }) {
  const host = useRef<HTMLDivElement>(null);
  useNear(host, async (el) => {
    const { mountTrack } = await import('@/scene/track'), state = { k: 0, status: 'onway', view: 'van', bike: true }, t0 = performance.now(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const end = mountTrack(el, route(district(from)!.at, district(to)!.at), state), timer = setInterval(() => { state.k = calm ? .4 : Math.min(1, (performance.now() - t0) / 26000 % 1.1); }, 50);
    return () => { clearInterval(timer); end(); };
  });
  return <div className="live3d" ref={host} aria-hidden="true" />;
}
