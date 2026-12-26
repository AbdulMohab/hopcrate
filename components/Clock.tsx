/** Book at 10 am: when each speed collects and delivers. Hours are counted from 10 am. */
const ROWS = [['Rush', 0, 1, 1.5, 'There by 11:30 am'], ['Same day', 0, 1, 10, 'There by 8 pm'], ['Next morning', 0, 10, 26, 'There by noon tomorrow']] as const, MAX = 26, at = (h: number) => `${h / MAX * 100}%`;
export default function Clock() {
  return (
    <figure className="clock"><figcaption>If you book at 10 am</figcaption>
      {ROWS.map(([n, , c, e, l]) => <div key={n} className="clock-row"><b>{n}</b><div className="bar"><i style={{ left: 0, width: at(c) }} /><i className="go" style={{ left: at(c), width: at(e - c) }} /></div><span>{l}</span></div>)}
      <div className="clock-row axis" aria-hidden="true"><b /><div className="bar">{([[0, '10 am'], [10, '8 pm'], [26, 'Noon']] as const).map(([h, t]) => <small key={t} style={{ left: at(h) }}>{t}</small>)}</div><span /></div>
      <p className="keys"><span><i />Collected by</span><span><i className="go" />Delivered by</span></p>
    </figure>
  );
}
