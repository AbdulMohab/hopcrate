'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { tidyCode } from '@/lib/rates';

export default function Find() {
  const router = useRouter(), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  return (
    <form className="find" noValidate onSubmit={async (e) => {
      e.preventDefault(); const code = tidyCode(String(new FormData(e.currentTarget).get('code') ?? '')); if (!code) return setError('A code looks like HOP-7K2MQ-4XW9C.'); setBusy(true); setError('');
      try { const r = await fetch('/api/track/' + code); if (r.ok) return router.push('/track/' + code); setError((await r.json()).error); } catch { setError('No connection. Please try again.'); } setBusy(false);
    }}>
      <label className="field">Tracking code<input name="code" placeholder="HOP-7K2MQ-4XW9C" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={30} aria-invalid={!!error} aria-describedby={error ? 'code-e' : undefined} onInput={() => setError('')} />{error && <em id="code-e" role="alert">{error}</em>}</label>
      <button className="btn" disabled={busy}>{busy ? 'Looking' : 'Find my parcel'}</button>
      <p className="hint">No code? <Link href="/track/sample">Watch a sample delivery</Link></p>
    </form>
  );
}
