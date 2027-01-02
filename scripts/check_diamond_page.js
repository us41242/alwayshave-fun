// ponytail: runs the Diamond page's own script (repo file or live HTML) with no DOM, against the numbers in its copy.
// usage: node scripts/check_diamond_page.js <guides/caesars-diamond/index.html>
const fs = require('fs'), assert = require('assert');
if (!process.argv[2]) { console.error('usage: node check_diamond_page.js <index.html>'); process.exit(2); }
const html = fs.readFileSync(process.argv[2], 'utf8');
const js = html.split('<script>').slice(1).map(x => x.split('</script>')[0]).find(x => x.includes('function tierx'));
assert(js, 'tier script missing');
const tierx = new Function(js + '; return tierx;')();
const r = (goal, game, bonus, have = 0, bet = 25) => tierx({ goal, have, game, bonus, bet });
const L = k => Math.round(k.loss);
// Diamond four ways
assert.equal(r(15000, 'slots', false).coinIn, 75000); assert.equal(L(r(15000, 'slots', false)), 6000);
assert.equal(r(15000, 'slots', true).coinIn, 25000); assert.equal(L(r(15000, 'slots', true)), 2000);
assert.equal(r(15000, 'vp', false).coinIn, 150000); assert.equal(L(r(15000, 'vp', false)), 690);
let k = r(15000, 'vp', true); assert.equal(k.coinIn, 50000); assert.equal(L(k), 230); assert.deepEqual(k.days, [5000]);
// prose: 2,000 hands, a bit over 3 h, ~$4,900 swing, 1/26
assert.equal(k.coinIn / 25, 2000); assert(k.hours > 3 && k.hours < 3.5); assert.equal(Math.round(k.sd / 100), 49); assert.equal(Math.round(6000 / k.loss), 26);
// every-tier table, row by row: slots spread, slots bonus, vp spread, vp bonus
const T = { 5000: [2000, 1000, 230, 115], 15000: [6000, 2000, 690, 230], 25000: [10000, 3600, 1150, 414], 75000: [30000, 10000, 3450, 1150] };
for (const [g, row] of Object.entries(T)) assert.deepEqual([r(+g, 'slots', false), r(+g, 'slots', true), r(+g, 'vp', false), r(+g, 'vp', true)].map(L), row, 'tier ' + g);
// bonus-day plans in the prose
assert.deepEqual(r(5000, 'vp', true).days, [2500]);
k = r(25000, 'vp', true); assert.equal(k.earn, 9000); assert.deepEqual(k.days.slice().sort((a, b) => a - b), [1000, 2500, 5000]);
k = r(75000, 'vp', true); assert.equal(k.earn, 25000); assert.deepEqual(k.days, Array(5).fill(5000));
// #bonus-2027 (12-23): Caesars' footnote halves the 2,500 bonus from 2027-01-05. Every cell re-derived with that one level changed.
{ const t27 = new Function(js.replace('[2500, 5000]', '[2500, 2500]') + '; return tierx;')(), r27 = (goal, game, have = 0) => t27({ goal, have, game, bonus: true, bet: 25 });
  assert.notEqual(js, js.replace('[2500, 5000]', '[2500, 2500]'), 'ladder already switched: rewrite #bonus-2027 as the current chart');
  assert.deepEqual(r27(5000, 'vp').days, [2500]); assert.equal(2500 + 2500, 5000);
  for (const g of [5000, 15000, 75000]) for (const game of ['slots', 'vp']) assert.equal(r27(g, game).loss, r(g, game, true).loss, 'unchanged tier ' + g);
  assert.deepEqual(r27(15000, 'vp').days, [5000]); assert.deepEqual(r27(75000, 'vp').days, Array(5).fill(5000));
  k = r27(25000, 'vp'); assert.deepEqual([k.earn, L(k), k.days], [10000, 460, [5000, 5000]]); assert.equal(L(r27(25000, 'slots')), 4000);
  k = r27(15000, 'vp', 5000); assert.deepEqual([k.earn, L(k)], [5000, 230]);
  assert.equal(2 * (2500 + 5000), 15000); assert.equal(2 * (2500 + 2500), 10000);
  const s27 = html.split('id="bonus-2027"')[1].split('<h2 id="earn-for-next-year"')[0];
  for (const s of ['Effective January 5, 2027, members who earn 2,500 Tier Credits in one day will receive a bonus of 2,500 Tier Credits and earn Platinum status in one day.', 'One 2,500 day, worth 7,500', 'worth 5,000: exactly Platinum', '9,000 earned on three days: $3,600 slots, $414 video poker', '<b>10,000 earned</b> on two 5,000 days: $4,000 slots, $460 video poker', 'worth 15,000 today', 'they are worth 10,000', 'That is our reading of the date', 'varies by location and may be modified or discontinued', 'not on the page when we read it on December 22, 2026']) assert(s27.includes(s), '#bonus-2027 missing ' + s);
  for (const s of ['drops from +5,000 to +2,500', '+2,500 from January 5, 2027', 'Diamond from 5,000 takes 5,000 earned, about $230']) assert(html.includes(s), 'copy missing ' + s); }
// edges
assert.equal(r(15000, 'vp', true, 15000).loss, 0); assert.equal(r(15000, 'vp', true, 20000).need, 0);
assert.equal(r(15000, 'slots', true).sd, null); assert.equal(r(15000, 'vp', true, 0, 0).hours, 0);
for (const s of ['$75,000', '$6,000', '$25,000', '$2,000', '$150,000', '$690', '$50,000', '$230', '$4,900', '2,000 hands', '$115', '$414', '$1,150', '$3,450', '$30,000', '$10,000', '$3,600', '9,000 earned']) assert(html.includes(s), 'copy missing ' + s);
// forward Tier Credit calculator (#tc-calc): play -> credits, one bonus level per day on gaming only
const tjs = html.split('<script>').slice(1).map(x => x.split('</script>')[0]).find(x => x.includes('function tcx'));
assert(tjs, 'tier credit calculator script missing');
const tcx = new Function(tjs + '; return tcx;')();
let t = tcx({ slots: 5000 }); assert.deepEqual([t.base, t.bonus, t.total, t.tier, t.next.need, t.loss, t.freePlay], [1000, 1000, 2000, 'Gold', 3000, 400, 5]);
assert(html.includes('id="t-total">2,000<'), 'default output must match tcx default');
t = tcx({ slots: 25000 }); assert.equal(t.total, 15000); assert.equal(t.tier, 'Diamond');          // Diamond in a day, as the copy says
t = tcx({ slots: 25000, oneDay: false }); assert.equal(t.total, 5000); assert.equal(t.tier, 'Platinum');
t = tcx({ vp: 50000 }); assert.equal(t.total, 15000); assert.equal(Math.round(t.loss), 230);        // the $230 route
t = tcx({ slots: 12500 }); assert.equal(t.total, 7500);                                              // 2,500 -> +5,000
t = tcx({ slots: 2500 }); assert.equal(t.bonus, 125);
t = tcx({ spend: 5000 }); assert.equal(t.bonus, 0); assert.equal(t.total, 5000);                    // spend never triggers the bonus
t = tcx({ spend: 15000, oneDay: false }); assert.equal(t.tier, 'Diamond');                           // $15,000 no-gambling Diamond
t = tcx({ have: 149999, slots: 5 }); assert.equal(t.tier, 'Seven Stars (invitation only)'); assert.equal(t.next, null);
t = tcx({ have: 24999 }); assert.equal(t.tier, 'Diamond'); assert.equal(t.next.need, 1);
for (const s of ['0&ndash;4,999', '5,000&ndash;14,999', '15,000&ndash;24,999', '25,000&ndash;74,999', '75,000&ndash;149,999', '150,000+', '$1 per 200 Reward Credits', '0.1%']) assert(html.includes(s), 'tier table missing ' + s);
// #earn-for-next-year: 100 per 500 earned Nov 1 - Dec 31, cap 20,000; every row re-derived (bonus, 2027 tier, cost of the bonus credits spread)
const efny = e => Math.min(20000, Math.floor(e / 500) * 100), fmt = n => '$' + (n % 1 ? n.toFixed(2) : n.toLocaleString('en-US'));
const sec = html.split('id="earn-for-next-year"')[1].split('<h2 id="tiers"')[0];
const rows = [...sec.matchAll(/<tr><td>([\d,]+)<\/td><td>([\d,]+)[^<]*<\/td><td>(.*?)<\/td><td>(.*?)<\/td><\/tr>/g)];
assert.equal(rows.length, 6, 'earn-for-next-year table rows');
for (const [, e, b, where, cost] of rows) {
  const E = +e.replace(/,/g, ''), B = +b.replace(/,/g, '');
  assert.equal(B, efny(E), 'bonus for ' + e);
  const t2 = tcx({ have: B });
  assert(where.replace(/<\/?b>/g, '').startsWith(t2.tier), 'tier for ' + e + ': ' + where);
  if (/short of/.test(where)) assert(where.includes(t2.next.need.toLocaleString('en-US') + ' short of'), 'gap for ' + e);
  assert.equal(cost, fmt(+r(B, 'slots', false).loss.toFixed(2)) + ' / ' + fmt(+r(B, 'vp', false).loss.toFixed(2)), 'cost for ' + e);
}
assert.equal(efny(100000), 20000); assert.equal(efny(250000), 20000); assert.equal(efny(499), 0);
k = r(15000, 'vp', true, 1000); assert.deepEqual([k.earn, L(k)], [5000, 230]);
k = r(15000, 'vp', true, 3000); assert.deepEqual([k.earn, L(k)], [5000, 230]);
k = r(15000, 'vp', true, 5000); assert.deepEqual([k.earn, L(k)], [4000, 184]); assert.deepEqual(k.days.slice().sort((a, b) => a - b), [1000, 2500]);
assert.equal(31 + 27, 58);
for (const s of ['Through December 31, 2026', 'every 500 Tier Credits', 'Daily Tier Credit Bonuses don\'t count', '1,000 for 2027, not 3,000', 'eight: Caesars Palace, Flamingo, Harrah\'s, Horseshoe, Paris, Planet Hollywood, The LINQ and The Vanderpump Hotel', 'posts by January 31, 2027', '4,000 earned in all', '$184', '58 at most', '27 winners of 2,027 Tier Credits', 'counts one fifth', 'no later than Sunday, January 31, 2027', 'Ended December 31, 2026', 'href="#earn-for-next-year"', 'read 2026-12-08']) assert(html.includes(s), 'copy missing ' + s);
// #credit-cards (12-16): Caesars Visa page. Lumps per calendar year; every cell and the prose comparison re-derived.
{ const lumps = (marks, s) => marks.reduce((t, [m, c]) => t + (s >= m ? c : 0), 0), num = x => +x.replace(/[^\d]/g, '');
  const SIG = [[5000, 2500]], PRE = [[5000, 2500], [10000, 2500], [50000, 15000]], NEW = [[0.01, 2500], [1000, 2500]];
  const rows2 = html.split('id="czr-cards"')[1].split('</table>')[0].split('<tr><td>').slice(1).map(x => x.split('</tr>')[0].split('</td>').slice(0, 4).map(num));
  assert.deepEqual(rows2.map(x => x[0]), [1000, 5000, 10000, 50000]);
  for (const [s, a, b, c] of rows2) assert.deepEqual([a, b, c], [lumps(SIG, s), lumps(PRE, s), lumps(PRE, s) + lumps(NEW, s)], 'card row ' + s);
  assert.equal(tcx({ have: lumps(PRE, 10000), spend: 10000, oneDay: false }).tier, 'Diamond'); assert.equal(10000 + lumps(PRE, 10000), 15000); assert.equal(5000 + lumps(PRE, 10000) + lumps(NEW, 5000), 15000);
  assert.equal(50000 / 200, 250); assert.equal(50000 * 0.02 - 250, 750);
  k = r(15000, 'vp', true, 10000); assert.deepEqual([k.days, L(k)], [[2500], 115]);
  for (const s of ['clears it with 5,000 to spare', 'about $115 of expected loss', 'costs about $750 in cash back', 'It takes $10,000 in a calendar year if you spend it on rooms and meals at Caesars', 'for the remainder of that calendar year', 'We earn nothing from either card', 'href="#credit-cards"']) assert(html.includes(s), 'copy missing ' + s);
  assert(!/comenity|Apply now/i.test(html), 'no card application links (charter rule 6)'); }
console.log('ok');
