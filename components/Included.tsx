/** What comes with every parcel. The little drawings move when they scroll into view. */
export default function Included() {
  const box = <><path d="M20 62 60 80l40-18v44l-40 20-40-20z" fill="#D9A266" /><path d="M60 80v46l40-20V62z" fill="#BF874B" /></>;
  return (
    <ul className="included">
      <li><svg viewBox="0 0 120 140" aria-hidden="true"><path className="lid" d="M20 62 60 44l40 18-40 18z" fill="#EBBE89" />{box}<path className="tapes" d="M38 53.500 80 72v14" fill="none" stroke="#FF5B1A" strokeWidth="11" pathLength="1" /></svg><h3>Box, tape and label</h3><p>Hand us the thing itself. The courier packs it at your door.</p></li>
      <li><svg viewBox="0 0 120 140" aria-hidden="true"><path d="M18 118h46V74h38" fill="none" stroke="#DCE7EC" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" /><path className="trace" d="M18 118h46V74h38" fill="none" stroke="#FF5B1A" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" pathLength="1" /><g className="drop"><path d="M102 74c-9-13-20-21-20-33a20 20 0 0 1 40 0c0 12-11 20-20 33z" fill="#0F1A2E" transform="translate(-6 0)" /><circle cx="96" cy="41" r="8" fill="#fff" /></g></svg><h3>Live 3D tracking</h3><p>One code for you and the person waiting. It opens in any browser.</p></li>
      <li><svg viewBox="0 0 120 140" aria-hidden="true"><g className="tag"><path d="M14 74 62 26h42v42l-48 48z" fill="#FFC629" /><circle cx="87" cy="43" r="8" fill="#FBF8F3" /><path d="m43 76 11 11 22-22" fill="none" stroke="#0F1A2E" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" className="tick" pathLength="1" /></g></svg><h3>One fixed price</h3><p>The total you see before you book is the total you pay.</p></li>
      <li><svg viewBox="0 0 120 140" aria-hidden="true"><circle cx="60" cy="76" r="44" fill="#0F1A2E" /><path d="M60 76V46" stroke="#fff" strokeWidth="8" strokeLinecap="round" /><path className="hand" d="M60 76h22" stroke="#FF5B1A" strokeWidth="8" strokeLinecap="round" /><circle cx="60" cy="76" r="6" fill="#fff" /></svg><h3>Free to cancel</h3><p>Change your mind at no cost, any time before we collect.</p></li>
    </ul>
  );
}
