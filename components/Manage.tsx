'use client';
import { useRef, useState } from 'react';
import type { PublicParcel } from '@/lib/types';
import { Field, useForm } from './Form';
/** The sender changes the courier note or cancels, after typing the last digits of their phone number. */
export default function Manage({ p, changed }: { p: PublicParcel; changed: (p: PublicParcel) => void }) {
  const box = useRef<HTMLDialogElement>(null), [what, setWhat] = useState<'note' | 'cancel'>('note'), [ok, setOk] = useState(false), can = p.status === 'booked', f = useForm<PublicParcel>(`/api/track/${p.code}/manage`, (v) => { changed(v); setOk(true); });
  return (
    <>
      <button type="button" className="link" onClick={() => { setOk(false); setWhat('note'); box.current?.showModal(); }}>{can ? 'Change or cancel' : 'Leave a note'}</button>
      <dialog ref={box} className="pop" aria-label="Change this parcel" onClick={(e) => { if (e.target === box.current) box.current?.close(); }}>
        {ok ? <div role="status"><h2>{what === 'cancel' ? 'Cancelled.' : 'Note saved.'}</h2><p>{what === 'cancel' ? 'Nothing was charged.' : 'Your courier will see it.'}</p><button type="button" className="btn" onClick={() => box.current?.close()}>Done</button></div>
          : <form noValidate onSubmit={(e) => f.send(e, { action: what })}><h2>{can ? 'Change this parcel' : 'Leave a note'}</h2>
            {can && <div className="tabs" role="group" aria-label="What to do"><button type="button" aria-pressed={what === 'note'} onClick={() => setWhat('note')}>Leave a note</button><button type="button" aria-pressed={what === 'cancel'} onClick={() => setWhat('cancel')}>Cancel it</button></div>}
            {what === 'note' ? <Field label="Note for the courier" area maxLength={300} {...f.bind('note')} /> : <p className="say-so">The courier has not collected it yet, so cancelling is free. This cannot be undone.</p>}
            <Field label="Last 4 digits of your phone number" inputMode="numeric" autoComplete="off" maxLength={4} {...f.bind('last4')} />
            {f.error && <p className="warn" role="alert">{f.error}</p>}
            <div className="row"><button className={what === 'cancel' ? 'btn dark' : 'btn'} disabled={f.busy}>{f.busy ? 'Saving' : what === 'cancel' ? 'Cancel this parcel' : 'Save the note'}</button><button type="button" className="btn line" onClick={() => box.current?.close()}>Close</button></div></form>}
      </dialog>
    </>
  );
}
