// ponytail: re-derives the players-cards #rio numbers from Rio's posted rates and pins the tier match table.
// Sources read 2026-12-04: riolasvegas.com/rio-rewards, /terms-of-use, Tier Match Offer rules PDF, five tier-match pages.
// 2027-01-01 (evening): /terms-of-use is marked "Updated January 1, 2027" with new machine rates and tiers, while /rio-rewards and the
// brochure still showed the 2026 figures. The section gives both, so both are derived here: NEW from the rules, OLD from the page.
// usage: node scripts/check_rio.js <guides/players-cards-compared/index.html>
const fs = require('fs'), assert = require('assert');
const html = fs.readFileSync(process.argv[2], 'utf8');
const sec = html.split('<h4 id="rio"')[1].split('<h2')[0];
const usd = n => '$' + n.toLocaleString('en-US'), pct = x => (x * 100).toFixed(2) + '%';
const NEW = { SLOT: 1, VP: 5 }, OLD = { SLOT: 1.25, VP: 10 }, DINE = 0.5, VAL = 1 / 100;      // $ per point; $ per point redeemed
assert.deepEqual([pct(VAL / NEW.SLOT), pct(VAL / NEW.VP), pct(VAL / OLD.SLOT), pct(VAL / OLD.VP), pct(VAL / DINE)], ['1.00%', '0.20%', '0.80%', '0.10%', '2.00%']);
for (const w of ['If a point is still a cent, under the updated rules the base rebate is <b>1.00%</b> on slots and <b>0.20%</b> on video poker, up from 0.80% and 0.10%', 'A point is worth a penny and points are earned fast!', '2% on meals if the page&rsquo;s rate still applies',
  '1 point per $1 of coin-in (it was $1.25 through December 31, 2026)', 'earn 1 per $5 (it was $10)', 'the updated rules print no rate for spending']) assert(sec.includes(w), 'missing ' + w);
assert.deepEqual([5000 / NEW.SLOT * VAL, 5000 / NEW.VP * VAL, 5000 / OLD.SLOT * VAL, 5000 / OLD.VP * VAL], [50, 10, 40, 5]);
for (const [name, pts, was, wasPts] of [['Sapphire', 15000, 'Azul', 10000], ['Gold', 50000, 'Gold', 50000], ['Platinum', 200000, 'Platinum', 250000]]) {
  const row = `<tr><td><b>${name}</b></td><td>${pts.toLocaleString('en-US')}</td><td>${usd(pts * NEW.SLOT)}</td><td>${usd(pts * NEW.VP)}</td><td>${usd(pts * DINE)}</td><td>${was}, ${wasPts.toLocaleString('en-US')}: ${usd(wasPts * OLD.SLOT)} of slots</td>`;
  assert(sec.includes(row), 'tier row ' + name);
}
assert.deepEqual([15000 * VAL, 15000 * NEW.SLOT * 0.08, 15000 * DINE, 15000 / 10000, 200000 / 250000], [150, 1200, 7500, 1.5, 0.8]); // half again as many points; a fifth fewer
// Rio's published 2026 match table, row by row
const M = { 'Caesars Rewards': ['Gold', 'Platinum', 'Diamond Plus, Diamond Elite, Seven Stars'], 'MGM Rewards': ['Pearl', 'Gold', 'Platinum, NOIR'],
  'Station Boarding Pass': ['Gold', 'Platinum', 'President, Chairman'], 'Boyd Rewards': ['Sapphire', 'Emerald', 'Onyx, Titanium'] };
const tbl = sec.split('id="riomatch">')[1].split('</table>')[0];
for (const k in M) assert(tbl.includes(`<tr><td><b>${k}</b></td>` + M[k].map(c => `<td>${c}</td>`).join('') + '</tr>'), 'match row ' + k);
assert(tbl.includes('<td class="na">No match</td><td>Emerald, Amber</td><td>Diamond, Turquoise</td>'), 'Palms row');
for (const t of ['$50 of free play', '$15 cash at South Point, $10 at Club One and $5 at Boyd', 'ahead of South Point&rsquo;s $7.50 and Club One&rsquo;s $5', 'the same play paid $40 and $5', 'None of it is cash',
  'ran from June 1 to December 31, 2026', '90 days from sign-up', 'reserves the right to withhold ANY of the tier benefits', 'Plain Caesars Diamond did not appear',
  'pays $150 of free play', 'about $1,200 of expected loss at 8% hold', 'more than one visit&rsquo;s $5,000 cap', 'read on 2026-12-04 and again on the evening of January 1, 2027',
  'Updated January 1, 2027', 'Ask the Rio Rewards desk which your card is on', 'Please see a Rio Rewards representative for more information'])
  assert(sec.includes(t), 'copy missing ' + t);
assert(!/Rio (publishes|lists it|matches)|nothing for 2027 is posted yet/.test(sec), 'the 2026 tier match is back in the present tense');
// the pointers elsewhere on the page must agree with the section
const sm = html.split('id="status-match"')[1].split('<h2')[0];
assert(sm.includes(`cost ${usd(50000 * OLD.SLOT)} of slot play earned the usual way at Rio&rsquo;s 2026 rate (${usd(50000 * NEW.SLOT)} at the rate in its rules as updated January 1, 2027)`) && sm.includes('a matched tier valid for 90 days from the sign up date'), 'status-match Rio bullet');
assert(html.includes('work out to 1% on slots and 0.2% on video poker if a point is still worth a cent (0.8% and 0.1% in 2026), paid as free play or resort credit, not cash'), 'locals lede Rio rates');
assert(!/Vegas Advantage's 2025 survey lists Rio/.test(html), 'secondhand Rio figure is back');
console.log('ok');
