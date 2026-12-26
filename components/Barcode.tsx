/** A real Code 39 barcode, readable by any scanner. */
const T: Record<string, string> = { 0: 'nnnwwnwnn', 1: 'wnnwnnnnw', 2: 'nnwwnnnnw', 3: 'wnwwnnnnn', 4: 'nnnwwnnnw', 5: 'wnnwwnnnn', 6: 'nnwwwnnnn', 7: 'nnnwnnwnw', 8: 'wnnwnnwnn', 9: 'nnwwnnwnn', A: 'wnnnnwnnw', B: 'nnwnnwnnw', C: 'wnwnnwnnn', D: 'nnnnwwnnw', E: 'wnnnwwnnn', F: 'nnwnwwnnn', G: 'nnnnnwwnw', H: 'wnnnnwwnn', I: 'nnwnnwwnn', J: 'nnnnwwwnn', K: 'wnnnnnnww', L: 'nnwnnnnww', M: 'wnwnnnnwn', N: 'nnnnwnnww', O: 'wnnnwnnwn', P: 'nnwnwnnwn', Q: 'nnnnnnwww', R: 'wnnnnnwwn', S: 'nnwnnnwwn', T: 'nnnnwnwwn', U: 'wwnnnnnnw', V: 'nwwnnnnnw', W: 'wwwnnnnnn', X: 'nwnnwnnnw', Y: 'wwnnwnnnn', Z: 'nwwnwnnnn', '-': 'nwnnnnwnw', '*': 'nwnnwnwnn' };
export default function Barcode({ text }: { text: string }) {
  let x = 24; const bars: [number, number][] = [];
  for (const c of `*${text}*`) { [...T[c]].forEach((w, i) => { const s = w === 'w' ? 5 : 2; if (i % 2 === 0) bars.push([x, s]); x += s; }); x += 2; }
  return <figure className="barcode"><svg viewBox={`0 0 ${x + 22} 110`} role="img" aria-label={`Barcode for ${text}`} shapeRendering="crispEdges"><rect width="100%" height="110" fill="#fff" />{bars.map(([a, w]) => <rect key={a} x={a} width={w} height="110" />)}</svg><figcaption>{text}</figcaption></figure>;
}
