'use client';
import { useEffect, useRef } from 'react';

export default function Story() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => { let end = () => {}, gone = false; import('@/scene/main').then((m) => { if (!gone) end = m.mount(root.current!); }); return () => { gone = true; end(); }; }, []);
  return (
    <section className="story" ref={root}>
      <div className="story-pin">
        <div className="wash" style={{ background: '#FF5B1A' }} />
        <div className="wash" data-wash="0.88" style={{ background: '#0F1A2E' }} />
        <div className="wash" data-wash="3.3" style={{ background: '#DCE7EC' }} />
        <div className="wash" data-wash="6.05" style={{ background: '#F1EEE8' }} />
        <div className="wash" data-wash="7.9" style={{ background: '#FFC629' }} />
        <h1 className="big" data-from="0" data-to="0.85"><span>Here now.</span> <span>There today.</span></h1>
        <div className="stage" aria-hidden="true" />
        <p className="under" data-from="0" data-to="0.7">Same-day courier across Example City. Tell us where it is going and see the price in seconds.</p>
        <div className="say light" data-from="1.0" data-to="2.62"><h2>Pack it.</h2><p>Four sizes, up to 70 pounds. No box? We bring one, and the tape.</p></div>
        <div className="say card" data-from="3.75" data-to="6.0"><h2>Send it.</h2><p>We collect within the hour, and one courier carries it all the way.</p></div>
        <div className="say card" data-from="6.35" data-to="7.95"><h2>Track it.</h2><p>Follow the courier street by street. No app, no login, just your code.</p>
          <div className="eta"><b data-eta>42 min away</b><i><s data-bar /></i><span>Harbor Gate to Elm Park</span></div></div>
        <div className="say card" data-from="8.45" data-to="99"><h2>Get it.</h2><p>Handed over at the door, and you both hear about it straight away.</p></div>
      </div>
    </section>
  );
}
