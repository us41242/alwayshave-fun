// ponytail: the page promises "best possible", "same cards for everyone" and a fixed score table. This runs the
// page's own engine against an independent brute force. usage: node scripts/check_eight_ways.js <page.html>
const fs = require('fs'), assert = require('assert');
const h = fs.readFileSync(process.argv[2] || 'games/eight-ways/index.html', 'utf8');
const src = h.slice(h.indexOf('/* ENGINE'), h.indexOf('/* END ENGINE */'));
new Function(h.slice(h.lastIndexOf('<script>') + 8, h.lastIndexOf('</script>')));   // the whole page script must at least parse (12-15: a duplicate const shipped past the engine checks)
const E = new Function(src + ';return {LINES,PTS,val,total,scoreBoard,deal,best,dayNumber,dealer};')();
assert.deepEqual([22, 21, 20, 19, 18, 17, 16, 5].map(E.PTS), [0, 10, 6, 4, 3, 2, 1, 1]);
assert.deepEqual([[1, 10, 10], [1, 1, 9], [1, 5, 5], [1, 1, 1], [10, 10, 2]].map(E.total), [21, 21, 21, 13, 22]);
assert.equal(E.dayNumber(new Date(2026, 11, 14, 23, 59)), 1); assert.equal(E.dayNumber(new Date(2027, 2, 15, 0, 1)), 92);
const L = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const pts = (a, b, c) => { let s = a + b + c; if ((a === 1 || b === 1 || c === 1) && s <= 11) s += 10; return s > 21 ? 0 : ({ 21: 10, 20: 6, 19: 4, 18: 3, 17: 2 }[s] || 1); };
function brute(cards) {               // every ordered 9 of 12, distinct by value, no pruning
  const n = Array(11).fill(0), g = []; cards.forEach(c => n[Math.min(c % 13 + 1, 10)]++); let top = 0;
  (function go(k) { if (k === 9) { let s = 0; for (const l of L) s += pts(g[l[0]], g[l[1]], g[l[2]]); if (s > top) top = s; return; }
    for (let v = 1; v < 11; v++) if (n[v]) { n[v]--; g[k] = v; go(k + 1); n[v]++; } })(0);
  return top;
}
assert.equal(E.best(E.deal(1)[0]).score, brute(E.deal(1)[0]), 'solver disagrees with brute force');
assert.equal(E.best(E.deal(2)[1]).score, brute(E.deal(2)[1]), 'solver disagrees with brute force');
let worst = 0, sum = 0, n = 0, lo = 99, seen = new Set();
for (let d = 1; d <= 40; d++) {
  const b = E.deal(d); assert.equal(new Set(b.flat()).size, 36); assert.deepEqual(b, E.deal(d)); seen.add(b.flat().join());
  for (const x of b) { const t = Date.now(), r = E.best(x); worst = Math.max(worst, Date.now() - t);
    assert(r.cells.every(c => x.includes(c)) && new Set(r.cells).size === 9); assert.equal(E.scoreBoard(r.cells), r.score);
    sum += r.score; n++; lo = Math.min(lo, r.score); }
}
assert.equal(seen.size, 40);
// The dealer. The page says: fixed rule, never sees the next card, burns only when every square lowers the board's
// expected score. Replayed here with an independent expected-score function (floats, own point table).
const ev = v => v.length === 3 ? pts(...v) : [1,2,3,4,5,6,7,8,9,10].reduce((s, x) => s + (x === 10 ? 4 : 1) / 13 * ev([...v, x]), 0);
const bev = g => L.reduce((s, l) => s + ev(l.map(i => g[i]).filter(x => x), 0), 0), V = c => Math.min(c % 13 + 1, 10);
let dsum = 0, dn = 0, dslow = 0, beat = 0;
for (let d = 1; d <= 40; d++) for (const x of E.deal(d)) {
  const t = Date.now(), r = E.dealer(x); dslow = Math.max(dslow, Date.now() - t);
  assert.deepEqual(r, E.dealer(x)); assert(r.cells.every(c => x.includes(c)) && new Set(r.cells).size === 9);
  assert.equal(E.scoreBoard(r.cells), r.score); assert(r.score <= E.best(x).score, 'dealer beat the best board');
  const g = Array(9).fill(0); let burns = 3, k = 0;                // replay: each move must be the rule's move
  for (const c of x) { if (k === 9) break;
    const at = r.cells.indexOf(c), stay = bev(g), opts = g.map((y, i) => { if (y) return -1; g[i] = V(c); const e = bev(g); g[i] = 0; return e; }), top = Math.max(...opts);
    if (at < 0) { assert(burns-- > 0, 'dealer burned a fourth card'); assert(top <= stay + 1e-9, 'dealer burned a card that helped'); }
    else { assert(!g[at]); assert(opts[at] >= top - 1e-9, 'dealer missed the best square'); assert(!burns || opts[at] > stay - 1e-9, 'dealer placed a card that hurt with a burn left'); g[at] = V(c); k++; } }
  assert.equal(k, 9);
  const y = x.slice(); [y[10], y[11]] = [y[11], y[10]]; const r2 = E.dealer(y);   // no look ahead: swap the last two cards
  const first = x.slice(0, 10).filter(c => r.cells.includes(c)); assert(first.every(c => r.cells.indexOf(c) === r2.cells.indexOf(c)), 'dealer saw a later card');
  dsum += r.score; dn++; if (r.score === E.best(x).score) beat++;
}
assert(dsum / dn > 30 && dsum / dn < 45, 'dealer strength moved: ' + dsum / dn); assert(dslow < 200);
for (const w of ['Place nine cards so the rows, columns and diagonals add up to <b>21</b>.', "ping('ew-b1')", 'Three boards, the same cards for everyone. No betting, no account, no ads.', 'It never looks at the next card', 'burns a card when every square would make the board worse', 'The same total is a push'])
  assert(h.replace(/\s+/g, ' ').includes(w), 'page copy lost: ' + w);
console.log(`ok: dealer follows its rule on 120 boards, avg ${(dsum / dn).toFixed(1)}, ties the best board ${beat} times, slowest ${dslow} ms`);
console.log(`ok: solver matches brute force; 120 boards, best avg ${(sum / n).toFixed(1)}, lowest ${lo}, slowest solve ${worst} ms`);
