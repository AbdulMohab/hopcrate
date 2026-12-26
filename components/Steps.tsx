'use client';
import { useEffect, useRef, useState } from 'react';
import Scene, { type SceneState } from './Scene';
const STEPS = [
  ['Book it', 'Choose where it goes, how big it is and how fast. The price is on the screen the whole time.', 'You get a tracking code straight away.'],
  ['We collect it', 'A courier comes to your door within the hour, with a box, tape and a label if you need them.', 'The code changes to Collected.'],
  ['It travels', 'The same courier keeps your parcel until it is handed over. It is not sorted or stored on the way.', 'Follow it street by street in 3D.'],
  ['It arrives', 'Handed over at the door. If nobody answers, we call the number on the booking.', 'The code changes to Delivered.'],
];
/** Four steps on the right, one living scene on the left that follows them. */
export default function Steps() {
  const root = useRef<HTMLOListElement>(null), state = useRef<SceneState>({ step: 0 }), [on, setOn] = useState(0); state.current.step = on;
  useEffect(() => {
    const look = () => { const line = innerWidth > 820 ? innerHeight * .55 : innerHeight * .8; let n = 0; [...root.current!.children].forEach((e, i) => { if (e.getBoundingClientRect().top < line) n = i; }); setOn(n); };
    look(); addEventListener('scroll', look, { passive: true }); addEventListener('resize', look); return () => { removeEventListener('scroll', look); removeEventListener('resize', look); };
  }, []);
  return <div className="how"><div className="how-view"><Scene kind="ride" state={state.current} /></div><ol className="how-steps" ref={root}>{STEPS.map(([h, p, c], i) => <li key={h} data-on={i === on}><h2>{h}</h2><p>{p}</p><p className="code-note">{c}</p></li>)}</ol></div>;
}
