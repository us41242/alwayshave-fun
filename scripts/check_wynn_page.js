// ponytail: guards /wynn-rewards-tiers/ by DERIVING its numbers from the page's own calculator
// constants (same pattern as check_boyd_tiers.js): the #fc price table, the lede's $2,500 /
// $193.50 / $23, the "8.4 times" ratio, the tier bands, and the 29-row benefit chart with
// Chairman's Club kept out of it (Wynn's chart has three columns; the terms add the fourth tier).
// usage: node scripts/check_wynn_page.js <guides/wynn-rewards-tiers/index.html>
const fs = require('fs'), assert = require('assert');
const html = fs.readFileSync(process.argv[2], 'utf8');

const src = html.split('const PER_PT')[1].split('if (typeof document')[0];
const { wynn, PER_PT, BONUS, EDGE, WYNN_TIERS } = new Function(
  'const console = { assert: (c, m) => { if (!c) throw new Error("page self-assert failed: " + m); } };' +
  'const PER_PT' + src + 'return { wynn, PER_PT, BONUS, EDGE, WYNN_TIERS };')();

const money = x => '$' + x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const whole = x => '$' + x.toLocaleString('en-US', { minimumFractionDigits: x % 1 ? 2 : 0, maximumFractionDigits: 2 });
const r2 = x => Math.round(x * 100) / 100;
const sec = id => { const p = html.split('id="' + id + '"'); assert(p.length === 2, 'section missing: ' + id); return p[1].split('<h2')[0]; };
const text = s => s.replace(/<[^>]+>/g, ' ').replace(/&mdash;|&ndash;/g, '-').replace(/&rsquo;/g, "'").replace(/\s+/g, ' ');

// --- $5 of FREE CREDIT = 500 points; coin-in and expected loss per tier -------------------------
const cost = (game, tier) => 500 * PER_PT[game] / BONUS[tier];
const fc = text(sec('fc').split('</table>')[0]);
for (const tier of ['Red', 'Platinum', 'Black']) {
  const s = cost('slots', tier), v = cost('vp10', tier);
  const want = [whole(r2(s)), money(r2(s * EDGE.slots)), whole(r2(v)), money(r2(v * EDGE.vp10))].join(' ');
  assert(fc.includes(want), `#fc ${tier} row should read "${want}"`);
  assert.equal(wynn(Math.ceil(s * 100) / 100, 'slots', tier, 0).fc, 5, tier + ': the row coin-in must actually pay $5');
}
const lede = text(html.split('class="lede">')[1].split('</p>')[0]);
for (const s of [whole(cost('slots', 'Red')), money(cost('slots', 'Red') * EDGE.slots), whole(cost('vp10', 'Red') * EDGE.vp10)])
  assert(lede.includes(s), 'lede should quote ' + s);
const ratio = (cost('slots', 'Red') * EDGE.slots / (cost('vp10', 'Red') * EDGE.vp10)).toFixed(1);
assert(text(sec('free-credit')).includes(ratio + ' times'), 'ratio should be ' + ratio + ' times');
assert(text(sec('free-credit')).includes(whole(cost('vp20', 'Red') * EDGE.vp20)), 'vp20 Red price');
assert(cost('slots', 'Black') * EDGE.slots / (cost('vp10', 'Red') * EDGE.vp10) > 6, '"more than six times"');

// --- tier bands as rendered match the constants; Chairman's Club is listed but has no number ----
const bands = [...text(sec('tiers')).matchAll(/(Red|Platinum|Black)\s+([\d,]+)\s*(?:-\s*([\d,]+)|\+)/g)];
assert.equal(bands.length, 3, 'three numbered tiers, got ' + bands.length);
bands.forEach(([, name, lo, hi], i) => {
  assert.equal(name, WYNN_TIERS[i][0]); assert.equal(+lo.replace(/,/g, ''), WYNN_TIERS[i][1], name + ' floor');
  if (WYNN_TIERS[i + 1]) assert.equal(+hi.replace(/,/g, ''), WYNN_TIERS[i + 1][1] - 1, name + ' ceiling');
});
assert(/Chairman's Club\s+Invitation only/.test(text(sec('tiers'))), "Chairman's Club row");

// --- benefit chart: 29 benefit rows, 3 tier columns, monotone (no tier loses a benefit above it)
const rows = sec('wtab').split('</table>')[0].split('<tr>').slice(2).filter(r => !r.includes('colspan'));
assert.equal(rows.length, 29, 'benefit chart rows: ' + rows.length);
const CRUISE = /MSC/;  // the three cruise rows are tier-exclusive by design (one per tier)
for (const r of rows) {
  const c = [...r.matchAll(/<td([^>]*)>(.*?)<\/td>/g)].slice(1).map(m => !m[1].includes('na'));
  assert.equal(c.length, 3, 'row needs 3 tier cells: ' + r);
  if (!CRUISE.test(r)) assert(!(c[0] && !c[1]) && !(c[1] && !c[2]), 'higher tier lost a benefit: ' + text(r));
}

// --- #questions (2026-11-28): numbers re-derived from wynn() and the constants, source facts pinned
const q = text(sec('questions'));
const red10 = wynn(10000, 'slots', 'Red', 0), blk10 = wynn(10000, 'slots', 'Black', 0), n = x => x.toLocaleString('en-US');
assert(q.includes(`${n(red10.pts)} points and $${red10.fc} of FREE CREDIT at Red, ${n(blk10.pts)} points and $${blk10.fc} at Black`), 'questions: $10,000 coin-in example drifted from wynn()');
assert(q.includes(`${n(WYNN_TIERS[1][1])} Tier Credits in one calendar year`), 'questions: Platinum threshold');
assert(q.includes(`${Math.round(BONUS.Platinum * 100 - 100)}% at Platinum and ${Math.round(BONUS.Black * 100 - 100)}% at Black`), 'questions: tier bonus');
const chart = text(sec('wtab')), plat = k => +chart.match(new RegExp(k + ' - \\$(\\d+) \\$(\\d+)'))[1];  // Platinum column of the chart
// 2026-12-25: Black threshold from the constants, Black-over-Platinum dollar figures from the chart, and the "neither MGM nor Caesars" answer
assert(q.includes(`${n(WYNN_TIERS[2][1])} Tier Credits in one calendar year`) && q.includes(`ten times Platinum's ${n(WYNN_TIERS[1][1])}`) && WYNN_TIERS[2][1] === 10 * WYNN_TIERS[1][1], 'questions: Black threshold');
const blk = k => chart.match(new RegExp(k + ' - \\$(\\d+) \\$(\\d+)')).slice(1);
for (const [k, w] of [['spa or salon credit', 'spa or salon credit'], ['birthday dinner credit', 'birthday dinner credit']]) {
  const [pl, bl] = blk(k); assert(q.includes(`${w} ($${bl} in place of $${pl})`), 'questions: Black ' + k + ' drifted from the chart');
}
for (const s of ['Black tier is reached when you earn 70,000 Tier Credits in a calendar year', 'effective February 1 through January 31', 'invite-only tier',
  'give no Tier Credit number', 'Members may only redeem once per Tier Benefit Redemption Period', 'will already be deemed to have redeemed',
  'Wynn and Encore Las Vegas and Encore Boston Harbor', 'mentions MGM or Caesars', "publishes no match from another casino's card into its Las Vegas tiers"])
  assert(q.includes(s), 'questions copy missing: ' + s);
// every chart row where Black differs from Platinum must be named in the Black answer (the first draft left out six)
const cell = m => m[1].includes('na') ? '' : m[2].replace(/<[^>]+>/g, '') || 'yes';
const differs = rows.filter(r => { const c = [...r.matchAll(/<td([^>]*)>(.*?)<\/td>/g)].slice(1).map(cell); return c[1] !== c[2]; }).map(text);
const NAMED = { 'Bonus on slot points': 'bonus on slot points (30% in place of 20%)', 'Personal Casino Host': 'Personal Casino Host', 'Priority restaurant seating': 'priority restaurant seating',
  'Preferred restaurant reservations': 'preferred restaurant reservations', 'hotel stay\\(s\\)': 'complimentary hotel stay(s)', 'nightclub entry': 'nightclub entry for two guests',
  'late checkout': 'late checkout on request', 'Room upgrade to Tower Suites': 'room upgrade to Tower Suites', 'Courtesy check-in': 'courtesy check-in at Tower Suites',
  'valet service': 'valet service', 'Oceanview': 'in place of an Oceanview stateroom', 'Aurea': 'an Aurea Suite', 'Connoisseur': 'Connoisseur Series classes (4 in place of 2)',
  'round of golf': 'round of golf for two', 'Encore Boston Harbor hotel stay': 'one-night Encore Boston Harbor hotel stay', 'spa or salon credit': 'spa or salon credit', 'birthday dinner credit': 'birthday dinner credit' };
for (const r of differs) {
  const k = Object.keys(NAMED).find(k => new RegExp(k).test(r)); assert(k, 'chart row differs between Platinum and Black but the Black answer has no entry for it: ' + r);
  assert(q.includes(NAMED[k]), 'Black answer should name: ' + NAMED[k]);
}
assert.equal(differs.length, Object.keys(NAMED).length, 'Black-vs-Platinum rows: ' + differs.length);
assert(q.includes(`add up to $${plat('spa or salon credit') + plat('birthday dinner credit')} a year`), 'questions: Platinum annual dollars drifted from the chart');
for (const s of ['Priority seating at The Buffet (max 4 people)', 'you still pay for the meal', 'must be redeemed before the last day of that month',
  'Delilah, Cipriani, Urth Caff', 'before check-out if you are', 'February 1 through January 31', 'reset to zero on January 1',
  'average bet, type of game played, and length of play', 'hold up to $10,000 and spend up to $20,000 in a day', 'no cash value', 'contain no $100 rule and no point multiplier'])
  assert(q.includes(s), 'questions copy missing: ' + s);
// the buffet answer is "No": the only "free/complimentary buffet" wording allowed is the question and the denial
assert.equal((text(html).match(/free buffet|complimentary buffet/gi) || []).length, 2, 'the page must not promise a free buffet');

// --- the static default answer matches the calculator's default inputs --------------------------
const d = wynn(2500, 'slots', 'Red', 0);
assert(html.includes('<div class="big" id="w-fc">' + whole(d.fc) + '</div>'), 'static w-fc');
assert(html.includes('id="w-loss">' + money(d.loss) + ' at 7.74%'), 'static w-loss');
console.log('ok: wynn page — #fc ×3 tiers, lede, ratio ' + ratio + '×, 3 bands + Chairman, 29 benefit rows, 9 questions, static default');
