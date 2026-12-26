'use client';
import { useEffect, useRef, type RefObject } from 'react';

export type SceneState = { p?: number; step?: number; size?: number; read?: (t: number) => void };
/** Runs `start` once the element is close to the screen, and its clean-up when the page goes. */
export function useNear(host: RefObject<HTMLElement | null>, start: (el: HTMLElement) => Promise<() => void>) {
  const run = useRef(start); run.current = start;
  useEffect(() => {
    const el = host.current!; let end = () => {}, gone = false;
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); run.current(el).then((f) => { if (gone) f(); else end = f; }).catch(() => { /* no 3D here: the page works without it */ }); }, { rootMargin: '700px' });
    io.observe(el); return () => { gone = true; io.disconnect(); end(); };
  }, [host]);
}
/** One of the small 3D scenes. `state` is a plain object the page may change at any time. */
export default function Scene({ kind, state = {}, className = '' }: { kind: 'load' | 'ride' | 'size'; state?: SceneState; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  useNear(host, async (el) => (await import('@/scene/small')).mountSmall(el, kind, state));
  return <div className={'scene ' + className} ref={host} aria-hidden="true" />;
}
