// ponytail: re-derives the players-cards #rio numbers from Rio's posted rates and pins the tier match table.
// Source read 2026-12-04: riolasvegas.com/rio-rewards, /terms-of-use, Tier Match Offer rules PDF, five tier-match pages.
// usage: node scripts/check_rio.js <guides/players-cards-compared/index.html>
const fs = require('fs'), assert = require('assert');
const html = fs.readFileSync(process.argv[2], 'utf8');
const sec = html.split('<h4 id="rio"')[1].split('<h2')[0];
const usd = n => '$' + n.toLocaleString('en-US'), pct = x => (x * 100).toFixed(2) + '%';
const SLOT = 1.25, VP = 10, DINE = 0.5, VAL = 1 / 100;      // $ per point; $ per point redeemed
assert.deepEqual([pct(VAL / SLOT), pct(VAL / VP), pct(VAL / DINE)], ['0.80%', '0.10%', '2.00%']);
for (const w of ['<b>0.80%</b> on slots', '<b>0.10%</b> on video poker', '2% on meals']) assert(sec.includes(w), 'missing ' + w);
assert.equal(5000 / SLOT * VAL, 40); assert.equal(5000 / VP * VAL, 5);
for (const [name, pts] of [['Azul', 10000], ['Gold', 50000], ['Platinum', 250000]]) {
  const row = `<tr><td><b>${name}</b></td><td>${pts.toLocaleString('en-US')}</td><td>${usd(pts * SLOT)}</td><td>${usd(pts * VP)}</td><td>${usd(pts * DINE)}</td>`;
  assert(sec.includes(row), 'tier row ' + name);
}
assert.equal(10000 * VAL, 100); assert.equal(10000 * SLOT * 0.08, 1000); assert.equal(10000 * DINE, 5000); // Azul = one visit's dining cap
// Rio's published match table, row by row
const M = { 'Caesars Rewards': ['Gold', 'Platinum', 'Diamond Plus, Diamond Elite, Seven Stars'], 'MGM Rewards': ['Pearl', 'Gold', 'Platinum, NOIR'],
  'Station Boarding Pass': ['Gold', 'Platinum', 'President, Chairman'], 'Boyd Rewards': ['Sapphire', 'Emerald', 'Onyx, Titanium'] };
const tbl = sec.split('id="riomatch">')[1].split('</table>')[0];
for (const k in M) assert(tbl.includes(`<tr><td><b>${k}</b></td>` + M[k].map(c => `<td>${c}</td>`).join('') + '</tr>'), 'match row ' + k);
assert(tbl.includes('<td class="na">No match</td><td>Emerald, Amber</td><td>Diamond, Turquoise</td>'), 'Palms row');
for (const t of ['$40 of free play', '$15 cash at South Point, $10 at Club One and $5 at Boyd', 'trails South Point&rsquo;s $7.50', 'None of it is cash',
  'June 1 to December 31, 2026', '90 days from sign-up', 'reserves the right to withhold ANY of the tier benefits', 'Plain Caesars Diamond does not appear',
  'pays $100 of free play', 'about $1,000 of expected loss at 8% hold', 'read on 2026-12-04']) assert(sec.includes(t), 'copy missing ' + t);
// the pointers elsewhere on the page must agree with the section
const sm = html.split('id="status-match"')[1].split('<h2')[0];
assert(sm.includes(`costs ${usd(50000 * SLOT)} of slot play`) && sm.includes('a matched tier valid for 90 days from the sign up date'), 'status-match Rio bullet');
assert(html.includes('0.8% on slots and 0.1% on video poker, paid as free play or resort credit, not cash'), 'locals lede Rio rates');
assert(!/Vegas Advantage's 2025 survey lists Rio/.test(html), 'secondhand Rio figure is back');
console.log('ok');
