// ponytail: runs the homepage tools' own script (last-hand quiz + tournament EV) (repo file or live HTML) with no DOM
// and checks it against the homepage table's worked example.
// usage: node scripts/check_home_quiz.js <index.html>
const fs = require('fs'), assert = require('assert');
if (!process.argv[2]) { console.error('usage: node check_home_quiz.js <index.html>'); process.exit(2); }
const js = fs.readFileSync(process.argv[2], 'utf8').split('<script>').slice(1).map(x => x.split('</script>')[0]).find(x => x.includes('lh-opts'));
assert(js, 'quiz script missing');
const { wins, deal } = new Function(js + '; return {wins, deal};')();
// homepage table: leader $2,600 bets $500, you $1,800 -> chase $1,325 wins 2, copy wins 1, minimum 0
assert.equal(wins(1800, 2600, 500, 1325), 2); assert.equal(wins(1800, 2600, 500, 500), 1); assert.equal(wins(1800, 2600, 500, 25), 0);
// leader bets big, can't be reached: the minimum (lose with the leader) wins 2, all in 1
assert.equal(wins(1800, 2600, 1500, 25), 2); assert.equal(wins(1800, 2600, 1500, 1800), 1);
const seen = {};
for (let n = 0; n < 20000; n++) {
  const h = deal();
  assert(h.Y < h.L && h.opts.every(o => o[1] >= 25 && o[1] <= h.Y && o[1] % 25 === 0), JSON.stringify(h));
  assert.equal(h.w.filter(x => x === h.best).length, 1);
  seen[h.opts[h.w.indexOf(h.best)][0]] = (seen[h.opts[h.w.indexOf(h.best)][0]] || 0) + 1;
}
console.log('ok; correct answer mix over 20,000 deals:', seen);
// tournament EV calculator (same script as the quiz): the worked example in the homepage copy
const ev = fs.readFileSync(process.argv[2], 'utf8').split('<script>').slice(1).map(x => x.split('</script>')[0]).find(x => x.includes('function tev'));
assert(ev, 'tournament EV script missing');
const tev = new Function(ev + '; return tev;')();
let r = tev(200, 10000, 40, 0); assert.equal(r.share, 250); assert.equal(r.ev, 50); assert.equal(r.be, 50); assert(r.need < 1);
r = tev(200, 10000, 60, 0); assert.equal(Math.round(r.share), 167); assert.equal(Math.round(r.ev), -33); assert.equal(r.need.toFixed(2), '1.20');
assert.equal(tev(200, 10000, 50, 0).ev, 0); assert.equal(tev(200, 10000, 50, 0).need, 1);   // break-even field
r = tev(100, 8000, 100, 0); assert.equal(r.pct, 0.8); assert.equal(r.need, 1.25);            // casino keeps 20%
r = tev(100, 8000, 100, 79); assert.equal(r.be, 380); assert(r.ev > 0);                      // a room flips it
assert.equal(tev(0, 5000, 200, 0).be, Infinity); assert.equal(tev(200, 0, 40, 0).need, Infinity); // freeroll, empty pool
console.log('ok; tournament EV example: $10,000 / 40 entrants at $200 = +$50, break-even 50');
// the opening hand is written into the HTML (no layout shift): it must be the one the script deals first
const html = fs.readFileSync(process.argv[2], 'utf8');
const F = new Function(js + '; return deal(FIRST);')(), usd = n => '$' + n.toLocaleString('en-US');
const opts = [...html.split('id="lh-opts">')[1].split('</div>')[0].matchAll(/<button[^>]*>([^<]+)</g)].map(m => m[1]);
assert.deepEqual(opts, F.opts.map(o => `${o[0]}: ${usd(o[1])}`));
const q = html.split('id="lh-q">')[1].split('</p>')[0].replace(/<[^>]+>/g, '');
assert(q.startsWith(`Leader has ${usd(F.L)} and bets ${usd(F.B)}. You have ${usd(F.Y)} and bet last.`), q);
assert.equal(F.opts[F.w.indexOf(F.best)][0], 'Chase');
// the puzzle picture says "all eight lines make 21"
const b9 = [...html.split('class="b9"')[1].split('</div>')[0].matchAll(/<span[^>]*>(\w+)<\/span>/g)].map(m => m[1] === 'A' ? 11 : +m[1]);
assert.equal(b9.length, 9);
for (const l of [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]) assert.equal(l.reduce((s, i) => s + b9[i], 0), 21, 'line ' + l);
console.log('ok; opening hand matches the script, example board makes 21 on all eight lines');
