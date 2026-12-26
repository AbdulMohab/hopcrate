'use client';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { SIZES, usd } from '@/lib/rates';
import Scene, { type SceneState } from './Scene';
/** Pick a size, turn the box, see what carries it. */
export default function Sizes() {
  const [n, setN] = useState(1), state = useRef<SceneState>({ size: 1 }), s = SIZES[n]; state.current.size = n;
  return (
    <div className="sizer">
      <div className="sizer-view"><Scene kind="size" state={state.current} /><p className="tip">Drag the box to turn it</p></div>
      <div className="sizer-side">
        <div className="tabs" role="group" aria-label="Parcel size">{SIZES.map((z, i) => <button key={z.id} type="button" aria-pressed={i === n} onClick={() => setN(i)}>{z.name}</button>)}</div>
        <div aria-live="polite"><h3>{s.dims}</h3><dl className="rows"><div><dt>Weight</dt><dd>{s.limit}</dd></div><div><dt>Fits</dt><dd>{s.fits}</dd></div><div><dt>Travels by</dt><dd>{n < 2 ? 'Scooter' : 'Van'}</dd></div><div><dt>Added to the price</dt><dd>{s.add ? usd(s.add) : 'Nothing'}</dd></div></dl></div>
        <Link className="btn" href={`/quote?size=${s.id}`}>Price this size</Link>
      </div>
    </div>
  );
}
