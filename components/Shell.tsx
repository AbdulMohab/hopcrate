'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';
import { CO } from '@/lib/company';
import Logo from './Logo';

const NAV = [['/services', 'Services'], ['/prices', 'Prices'], ['/areas', 'Areas'], ['/track', 'Track a parcel'], ['/business', 'Business'], ['/faq', 'Help']];
export const Phone = () => <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" /></svg>;
export default function Shell({ children }: { children: ReactNode }) {
  const path = usePathname(), nav = useRef<HTMLDialogElement>(null); useEffect(() => { nav.current?.close(); }, [path]);
  return (
    <>
      <a className="skip" href="#content">Skip to content</a>
      <header className="head">
        <Link className="brand" href="/" aria-label="Hopcrate, home"><Logo /></Link>
        <nav aria-label="Main">{NAV.map(([h, t]) => <Link key={h} href={h} aria-current={path.startsWith(h) ? 'page' : undefined}>{t}</Link>)}</nav>
        <div className="tools">
          <a className="btn call" href={`tel:${CO.tel}`} aria-label={`Call ${CO.phone}`}><Phone /><span>{CO.phone}</span></a>
          <Link className="btn go" href="/quote">Get a price</Link>
          <button type="button" className="burger" onClick={() => nav.current?.showModal()} aria-label="Open the menu"><svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M4 8h16M4 16h16" /></svg></button>
        </div>
      </header>
      <dialog ref={nav} className="sheet" aria-label="Menu" onClick={(e) => { if ((e.target as HTMLElement).closest('a')) nav.current?.close(); }}>
        <div><Logo /><button type="button" className="btn line" onClick={() => nav.current?.close()}>Close</button></div>
        <nav>{[['/', 'Home'], ['/quote', 'Get a price'], ['/how-it-works', 'How it works'], ...NAV, ['/about', 'About'], ['/contact', 'Contact']].map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}</nav>
      </dialog>
      <div id="content">{children}</div>
      <footer className="foot">
        <div className="foot-top"><h2>Got something to send?</h2><div className="row"><Link className="btn" href="/quote">Get a price</Link><a className="btn line" href={`tel:${CO.tel}`}><Phone />{CO.phone}</a></div></div>
        <div className="cols">
          <div><Logo /><p>{CO.street}, {CO.city}<br />{CO.email}</p></div>
          <nav aria-label="Send"><h3>Send</h3><Link href="/quote">Get a price</Link><Link href="/services">Services</Link><Link href="/prices">Prices</Link><Link href="/areas">Areas</Link><Link href="/business">Business accounts</Link></nav>
          <nav aria-label="Help"><h3>Help</h3><Link href="/track">Track a parcel</Link><Link href="/faq">Help</Link><Link href="/claims">Report a problem</Link><Link href="/contact">Contact</Link></nav>
          <nav aria-label="Company"><h3>Hopcrate</h3><Link href="/how-it-works">How it works</Link><Link href="/about">About</Link><Link href="/drive">Ride with us</Link></nav>
          <div><h3>Open</h3>{CO.hours.map(([d, h]) => <p key={d}>{d}<br /><b>{h}</b></p>)}</div>
        </div>
        <p className="legal"><span>Hopcrate is an example brand. The company, prices and addresses are made up.</span><span><Link href="/privacy">Privacy</Link> <Link href="/terms">Terms</Link> Designed and built by <a href="https://progriso.com">Progriso</a>.</span></p>
      </footer>
    </>
  );
}
