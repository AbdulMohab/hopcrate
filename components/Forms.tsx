'use client';
import { useState } from 'react';
import type { MessageKind } from '@/lib/types';
import { Field, useForm } from './Form';
const WORDS: Record<MessageKind, { title: string; sent: string; text: string; go: string }> = {
  contact: { title: 'Send a message', sent: 'Message sent.', text: 'Message', go: 'Send message' }, business: { title: 'Ask for business rates', sent: 'Request sent.', text: 'What do you send? (optional)', go: 'Ask for rates' },
  courier: { title: 'Apply to be a courier', sent: 'Application sent.', text: 'Anything we should know? (optional)', go: 'Send application' }, claim: { title: 'Report a problem', sent: 'Report sent.', text: 'What happened?', go: 'Send report' },
};
const Choice = ({ name, label, list }: { name: string; label: string; list: string[] }) => <label className="field">{label}<select name={name}>{list.map((o) => <option key={o}>{o}</option>)}</select></label>;

export default function MessageForm({ kind }: { kind: MessageKind }) {
  const [ok, setOk] = useState(false), f = useForm('/api/messages', () => setOk(true)), biz = kind === 'business', w = WORDS[kind];
  if (ok) return <div className="form" role="status"><h2>{w.sent}</h2><p>It is waiting on the booking desk page. This is a demo, so nobody will reply.</p></div>;
  return (
    <form className="form" onSubmit={(e) => f.send(e, { kind })} noValidate>
      <h2>{w.title}</h2>
      <Field label="Name" autoComplete="name" maxLength={80} {...f.bind('name')} />
      {biz && <Field label="Company" autoComplete="organization" maxLength={100} {...f.bind('company')} />}
      <Field label="Email" type="email" autoComplete="email" maxLength={120} {...f.bind('email')} />
      {biz && <Choice name="volume" label="Parcels a week" list={['Fewer than 10', '10 to 50', '50 to 200', 'More than 200']} />}
      {kind === 'courier' && <><Choice name="vehicle" label="What would you drive?" list={['Scooter', 'Van', 'Either one']} /><Choice name="hours" label="When can you work?" list={['Full day', 'Mornings', 'Evenings', 'Weekends']} /></>}
      {kind === 'claim' && <><Field label="Tracking code" autoComplete="off" maxLength={30} {...f.bind('code')} /><Choice name="problem" label="What is the problem?" list={['It is late', 'It is damaged', 'It is missing', 'Something else']} /></>}
      <Field label={w.text} area maxLength={1000} {...f.bind('text')} />
      {f.error && <p className="warn" role="alert">{f.error}</p>}
      <button className="btn" disabled={f.busy}>{f.busy ? 'Sending' : w.go}</button>
      <p className="hint">Demo form: please use made-up details. They are deleted after 30 days.</p>
    </form>
  );
}
