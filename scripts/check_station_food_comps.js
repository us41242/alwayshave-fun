// ponytail: runs the Station page's own PTS table + stnComp() (repo file or live HTML) against the comp-rate
// table in its copy, and re-derives the Chairman worked example from stnx so the two can't drift apart.
// usage: node scripts/check_station_food_comps.js <guides/station-boarding-pass-tiers/index.html>
const fs = require('fs'), assert = require('assert');
if (!process.argv[2]) { console.error('usage: node check_station_food_comps.js <index.html>'); process.exit(2); }
const html = fs.readFileSync(process.argv[2], 'utf8');
const js = html.split('<script>').slice(1).map(x => x.split('</script>')[0]).find(x => x.includes('function stnx'));
assert(js, 'station script missing');
const { PTS, stnComp, stnx, stnDay } = new Function(js + '; return { PTS, stnComp, stnx, stnDay };')();

// Station's published Reward Point rates, points per $1 wagered. Pinned here on purpose: this is the
// only assertion that fails if someone edits the page's rate away from what Station publishes.
const PUBLISHED = { pari: 20, keno: 15, bingo: 5, slots: 1, sports: 1, vp: 0.5 };
assert.deepEqual(PTS, PUBLISHED, "point rates drifted from Station's published chart");

// every row of the comp-rate table is derived, not typed: $1 of comps = 1,000 points
const LABEL = { pari: 'Pari-mutuel race', keno: 'Live keno', bingo: 'Bingo', slots: 'Slots and video keno', sports: 'Race and sports', vp: 'Video poker and multi-game' };
for (const [k, pts] of Object.entries(PTS)) {
  const { wager, rate } = stnComp(pts);
  assert.equal(wager, 1000 / pts, k);
  assert.equal(rate, pts / 10, k);
  const cells = '<tr><td>' + LABEL[k] + ' (' + pts + ')</td><td>$' + Math.round(wager).toLocaleString('en-US') + '</td><td>' + rate.toFixed(2) + '%</td></tr>';
  assert(html.includes(cells), 'comp-rate row wrong or missing: ' + cells);
}
// video poker must be the worst comp rate and pari-mutuel the best, or the prose below the table lies
const rates = Object.entries(PTS).map(([k, p]) => [k, stnComp(p).rate]);
assert.equal(rates.reduce((a, b) => a[1] < b[1] ? a : b)[0], 'vp', 'vp is no longer the lowest comp rate');
assert.equal(rates.reduce((a, b) => a[1] > b[1] ? a : b)[0], 'pari', 'pari-mutuel is no longer the highest comp rate');

// Chairman worked example, chained to the tier engine rather than retyped
const chair = g => stnx({ goal: 300000, game: g, edge: g === 'slots' ? 6.5 : 0.46 });
const food = coin => Math.round(coin * PTS.slots / 1000), foodVp = coin => Math.round(coin * PTS.vp / 1000);
const s = chair('slots'), v = chair('vp');
assert.equal(s.coin, 100000); assert.equal(food(s.coin), 100); assert.equal(Math.round(s.loss), 6500);
assert.equal(v.coin, 300000); assert.equal(foodVp(v.coin), 150); assert.equal(Math.round(v.loss), 1380);
assert.equal(Math.round((s.loss / food(s.coin)) / (v.loss / foodVp(v.coin))), 7, 'the "seven times the price" claim no longer holds');
for (const str of ['$100,000 of coin-in', '<b>$100 of food</b>', '<b>$6,500</b>', '<b>$150 of food</b>', '<b>$1,380</b>', '$65 of expected loss per comp dollar', 'seven times the price',
  // the point of the whole section: status buys no food, and the unpublished part is named as unpublished
  'not one of them is a food or dining comp', '20% cash discount on catering', '$1 of comps per hour played',
  '<b>$0 of food</b>', "invited locals' multipliers", 'who gets invited or what the mailed offers are',
  '1000 Points = $1 for comps, cashback, or free slot play', 'id="food-comps"']) assert(html.includes(str), 'copy missing: ' + str);
// the two corrected claims: points redeem for comps, and the old "cash back or free slot play" only wording is gone
assert(!/points as cash back or free slot play/.test(html), 'stale redemption wording still present');
assert(html.includes('1,000 points = $1 for comps, cash back or free slot play'), 'redemption rule not corrected');
assert(html.includes('pari-mutuel race wagers at 10'), 'pari-mutuel missing from the status-credit recap');

// #multiplier-days (12-09): Station's published 10x point days. Every table cell, the Chairman example and
// the gift-day prices are re-derived from the page's own PTS / stnDay / stnx, so a rate edit can't leave them behind.
const MULT = 10, $2 = n => '$' + n.toFixed(2), net = n => (n < 0 ? '&minus;' : '+') + $2(Math.abs(n));
for (const [label, pts, edge] of [['Slots', PTS.slots, 6.5], ['8/5 Jacks or Better', PTS.vp, 2.7], ['9/6 Jacks or Better', PTS.vp, 0.46]]) {
  const base = stnDay(pts, 1, edge), d = stnDay(pts, MULT, edge);
  const row = '<tr><td>' + label + ' (' + edge.toFixed(2) + '%)</td><td>' + $2(base.back) + '</td><td>' + $2(d.back) + '</td><td>' + $2(d.loss) + '</td><td>' + net(d.net) + '</td></tr>';
  assert(html.includes(row), 'multiplier-day row wrong or missing: ' + row);
}
// only 9/6 comes out ahead on paper; if that flips, the paragraph under the table is wrong
assert(stnDay(PTS.vp, MULT, 0.46).net > 0 && stnDay(PTS.vp, MULT, 2.7).net < 0 && stnDay(PTS.slots, MULT, 6.5).net < 0, 'sign of a multiplier-day row changed');
assert.equal(stnComp(PTS.slots * MULT).rate, 1); assert.equal(stnComp(PTS.vp * MULT).rate, 0.5);
// Chairman on 10x days: same coin-in and loss as the base example, ten times the comps
const sc = s.coin * PTS.slots * MULT / 1000, vc = v.coin * PTS.vp * MULT / 1000;
assert.equal(sc, 1000); assert.equal(vc, 1500);
assert.equal((s.loss / sc).toFixed(2), '6.50'); assert.equal((v.loss / vc).toFixed(2), '0.92');
// half-point dining doubles a point: 10x Thursday spent on a half-point Wednesday
assert.equal(stnComp(PTS.vp * MULT).rate * 2, 1); assert.equal(stnComp(PTS.slots * MULT).rate * 2, 2);
// gift days: 300 base points
const GIFT = 300;
assert.equal(GIFT / PTS.slots, 300); assert.equal(GIFT / PTS.vp, 600);
assert.equal(Math.round(GIFT / PTS.slots * 0.065), 20); assert.equal(Math.round(GIFT / PTS.vp * 0.0046), 3);
for (const str of ['id="multiplier-days"', 'every Thursday and Sunday', 'Red Rock, Durango, Green Valley Ranch, Palace, Boulder, Sunset and Santa Fe',
  'Slots go from 0.10% back to <b>1.00%</b>', 'Video poker goes from 0.05% to <b>0.50%</b>',
  // the caveats that keep the +$0.40 row honest
  'participating games', '<b>zero base points</b> on designated video poker and slot machines', 'Ten times zero is zero', 'not a promise about one Thursday',
  'A 10x day does <b>nothing for status</b>', '<b>$1,000 of comps</b> instead of $100', '<b>$1,500 of comps</b> instead of $150', '$6.50 of expected loss per comp dollar on slots and <b>$0.92</b>',
  "Station doesn't say what gets you invited", '<b>50 and older</b>', '1,000 points buys $2 of food instead of $1', '1.00% back on video poker coin-in and 2.00% on slots',
  '<b>300 same-day base points</b>', '$300 of slot coin-in (about $20 of expected loss) or $600 of video poker (about $3 at 9/6)', '<b>Chairman and President can pick up from 9 am</b>',
  'href="#multiplier-days">10x point days on Thursdays and Sundays</a>']) assert(html.includes(str), 'copy missing: ' + str);
console.log('ok');
