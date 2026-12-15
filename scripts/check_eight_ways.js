// ponytail: the page promises "best possible", "same cards for everyone" and a fixed score table. This runs the
// page's own engine against an independent brute force. usage: node scripts/check_eight_ways.js <page.html>
const fs = require('fs'), assert = require('assert');
const h = fs.readFileSync(process.argv[2] || 'games/eight-ways/index.html', 'utf8');
const src = h.slice(h.indexOf('/* ENGINE'), h.indexOf('/* END ENGINE */'));
const E = new Function(src + ';return {LINES,PTS,val,total,scoreBoard,deal,best,dayNumber};')();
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
console.log(`ok: solver matches brute force; 120 boards, best avg ${(sum / n).toFixed(1)}, lowest ${lo}, slowest solve ${worst} ms`);
