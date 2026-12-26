import { CRATE, EARS, HOP } from '@/lib/logo';

export const Mark = ({ size = 40 }: { size?: number }) => (
  <svg className="mark" viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
    <g className="mark-hop"><path className="ear l" d={EARS[0]} fill="currentColor" /><path className="ear r" d={EARS[1]} fill="currentColor" /><path d={CRATE} fill="currentColor" fillRule="evenodd" /></g>
    <path d={HOP} stroke="currentColor" strokeWidth="5" strokeLinecap="round" opacity=".35" />
  </svg>
);
export default function Logo() { return <span className="logo"><Mark /><span>hopcrate</span></span>; }
