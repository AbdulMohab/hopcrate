'use client';
import { useRef, type ReactNode } from 'react';
import Scene, { type SceneState } from './Scene';
/** Home page: the van is loaded as you scroll. */
export function VanScroll({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null), state = useRef<SceneState & { calm?: boolean }>({ p: 0 });
  state.current.read = () => { const el = root.current; if (!el) return; if (state.current.calm) { state.current.p = .18; return; } const b = el.getBoundingClientRect(), run = Math.max(1, b.height - innerHeight), y = -b.top; state.current.p = y < 0 ? y / innerHeight : y > run ? 1 + (y - run) / innerHeight : y / run; };
  return <section className="vanload" ref={root}><div className="vanload-pin"><Scene kind="load" state={state.current} /><div className="vanload-text">{children}</div></div></section>;
}
/** Business page: the same van, on repeat. */
export function VanLoop() {
  const state = useRef<SceneState & { calm?: boolean }>({ p: .15 });
  state.current.read = (t) => { state.current.p = state.current.calm ? .18 : ((t / 10.5 + .32) % 1) * 2.35 - .55; };
  return <Scene kind="load" state={state.current} />;
}
/** The courier riding through town. */
export function Riding() { const state = useRef<SceneState>({ step: 2 }); return <Scene kind="ride" state={state.current} />; }
