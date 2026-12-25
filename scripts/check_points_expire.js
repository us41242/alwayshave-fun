// Guard for /casino-points-expire/: the table, the lookup and the tier thresholds must keep agreeing.
// Fails if a quoted rule is lost, if the lookup's periods drift from the table, or if a sibling page's threshold changes.
// usage: node scripts/check_points_expire.js [page.html]   (sibling pages are read from the repo)
const fs = require('fs'), assert = require('assert');
const R = __dirname + '/../', text = h => h.replace(/<[^>]+>/g, ' ').replace(/&\w+;/g, ' ').replace(/\s+/g, ' ');
const page = fs.readFileSync(process.argv[2] || R + 'guides/casino-points-expire/index.html', 'utf8'), t = text(page);
const rows = [...page.match(/<table class="cards" id="px">[\s\S]*?<\/table>/)[0].matchAll(/<tr><td>[\s\S]*?<\/tr>/g)].map(m => text(m[0]));
assert.equal(rows.length, 8, 'eight programs in the table');
for (const q of [
  'obtains at least one Reward Credit every six months', 'the entire Reward Credit account balance will expire',
  'for a period of six (6) months', 'are not subject to forfeiture due to account inactivity',
  'expire twelve (12) months from the date of last activity', 'COMP DOLLARS expire twelve (12) months after earning',
  'at least one (1) Venetian Rewards Point every twelve (12) months',
  'for a period of 6 months for Genting Rewards members who are at the Royal Tier level', 'expire after 12 months of no on-property point-earning activity',
  'at least 179 days from the date they were earned', 'at least 395 days from the date they were earned',
  'after 6 months of card inactivity', 'All points expire from an account after 12 months of account inactivity',
  'is only valid for 30 days after Point Play conversion', 'will expire ninety (90) days from issuance',
  'may qualify as gaming activity', 'Unredeemed Club One points expire after 13 months of account inactivity',
  'After six months of inactivity, your Boyd Points will expire',  // Boyd's FAQ, firmer than its rule 15 (read 2026-12-24)
]) assert(t.includes(q), 'page lost the quote: ' + q);
// The lookup: run the page's own functions.
const js = page.match(/const PX = [\s\S]*?(?=if \(typeof document)/)[0];
const { PX, pxWhen, pxLines } = new Function(js + '; return { PX, pxWhen, pxLines };')();
const D = (y, m, d) => new Date(y, m - 1, d), same = (a, b, msg) => assert.equal(a && a.toDateString(), b && b.toDateString(), msg);
// [program, row in the table, each option's unit and number, words the table row must carry]
const want = { caesars: [0, [['m', 6]], /Six months/], mgm: [1, [['m', 6], [null, 0]], /Six months.*Never/], wynn: [2, [['m', 12], ['m', 12]], /twelve months.*twelve months/],
  venetian: [3, [['m', 12]], /Twelve months/], rw: [4, [['m', 6], ['m', 12]], /Six months at Royal\. Twelve months at Elite/], station: [5, [['d', 179], ['d', 395], ['d', 395]], /179 days.*395 days/],
  boyd: [6, [['m', 6]], /Six months/], rio: [7, [['m', 12]], /Twelve months/] };
assert.deepEqual(Object.keys(PX), Object.keys(want), 'lookup programs');
for (const [k, [r, o, re]] of Object.entries(want)) {
  assert.deepEqual(PX[k][2].map(x => [x[1], x[2]]), o, k + ': lookup periods');
  assert(re.test(rows[r]), k + ': table row no longer says ' + re);
}
same(pxWhen('caesars', 0, D(2026, 12, 24)), D(2027, 6, 24), 'six months');
same(pxWhen('caesars', 0, D(2026, 8, 31)), D(2027, 2, 28), 'six months from August 31 is the last day of February');
same(pxWhen('rio', 0, D(2028, 2, 29)), D(2029, 2, 28), 'twelve months from a leap day');
same(pxWhen('station', 0, D(2026, 12, 24)), D(2027, 6, 21), '179 days');
same(pxWhen('station', 1, D(2026, 12, 24)), D(2028, 1, 23), '395 days');
assert.equal(pxWhen('mgm', 1, D(2026, 12, 24)), null, 'Pearl has no inactivity clock');
assert(/no inactivity clock/.test(pxLines('mgm', 1, D(2026, 12, 24), D(2026, 12, 24))[0]));
assert(/on or about June 24, 2027/.test(pxLines('caesars', 0, D(2026, 12, 24), D(2026, 12, 24))[0]) && /182 days from today/.test(pxLines('caesars', 0, D(2026, 12, 24), D(2026, 12, 24))[1]));
assert(/no earlier than June 21, 2027/.test(pxLines('station', 0, D(2026, 12, 24), D(2026, 12, 24))[0]), 'Station is a floor, not a date');
assert(/has passed/.test(pxLines('boyd', 0, D(2026, 1, 1), D(2026, 12, 24))[1]));
// [words on this page, sibling page, words that must be on the sibling]
for (const [here, f, there] of [
  ['Pearl is 20,000 Tier Credits', 'guides/mgm-gold-platinum/index.html', 'Pearl (20,000)'],
  ['Platinum is 40,000 status credits in a six-month period', 'guides/station-boarding-pass-tiers/index.html', 'Platinum is 40,000 status credits in a six-month period'],
  ['Elite is 3,000 Genting Tier Points', 'guides/resorts-world-genting-rewards-tiers/index.html', 'Elite at 3,000'],
  ['179 days', 'guides/station-boarding-pass-tiers/index.html', '395 days instead of 179'],
  ['every six months at Station', 'guides/station-boarding-pass-tiers/index.html', 'January 1 to June 30'],
  ['your Boyd Points will expire', 'guides/boyd-rewards-tiers/index.html', 'your Boyd Points will expire'],
]) { assert(t.includes(here), 'page lost: ' + here); assert(text(fs.readFileSync(R + f, 'utf8')).includes(there), f + ' no longer says: ' + there); }
assert(!/Station and Boyd say they may be forfeited/.test(t), 'Boyd is back under may: its FAQ says will expire');
console.log('ok: 8 rows, 18 quotes, lookup periods match the table, 6 copied facts agree with their pages');
