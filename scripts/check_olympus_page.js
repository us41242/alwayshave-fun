// ponytail: runs the Olympus page's own script (repo file or live HTML) with no DOM, against the numbers in its copy.
// usage: node scripts/check_olympus_page.js <guides/caesars-olympus/index.html>
const fs = require('fs'), assert = require('assert');
if (!process.argv[2]) { console.error('usage: node check_olympus_page.js <index.html>'); process.exit(2); }
const html = fs.readFileSync(process.argv[2], 'utf8');
const js = html.split('<script>').slice(1).map(x => x.split('</script>')[0]).find(x => x.includes('function olx'));
assert(js, 'Olympus script missing');
const olx = new Function(js + '; return olx;')();
const r = (game, bonus, have = 0, bet = 25) => olx({ have, game, bonus, bet });
// the four-route table
let k = r('slots', false); assert.equal(k.coinIn, 1500000); assert.equal(Math.round(k.loss), 120000);
k = r('slots', true); assert.equal(k.coinIn, 500000); assert.equal(Math.round(k.loss), 40000); assert.deepEqual(k.days, Array(20).fill(5000));
k = r('vp', false); assert.equal(k.coinIn, 3000000); assert.equal(Math.round(k.loss), 13800);
k = r('vp', true); assert.equal(k.coinIn, 1000000); assert.equal(Math.round(k.loss), 4600);
// prose: ~67 hours, a bit over 3 h per bonus day, ~$22,000 swing, 1/26 of the price
assert.equal(Math.round(k.hours), 67); assert(k.dayHours > 3 && k.dayHours < 3.5); assert.equal(Math.round(k.sd / 1000), 22);
assert.equal(Math.round(120000 / k.loss), 26);
// edges: already there, partial year, slots have no published variance
assert.equal(r('vp', true, 300000).loss, 0); assert.equal(r('vp', true, 450000).need, 0);
k = r('vp', true, 290000); assert.equal(k.need, 10000); assert(k.earn <= 5000 && k.earn >= 3334);
assert.equal(r('slots', true).sd, null); assert.equal(r('vp', true, 0, 0).hours, 0);
for (const s of ['$1,500,000', '$120,000', '$500,000', '$40,000', '$3,000,000', '$13,800', '$1,000,000', '$4,600', '$22,000', '$700 to $1,400', '$500 to $1,000', '$200 to $400 a year</b>', '$200 to $400 a year more']) assert(html.includes(s), 'copy missing ' + s);
// the 40%: video poker earns 1 Reward Credit per $10, worth $1 per 200 (free play) or per 100 (food and rooms); 40% faster on $1 million of coin-in
const rc = 1e6 / 10, usd40 = per => [rc / per, rc * 1.4 / per, rc * 0.4 / per].map(Math.round);
assert.deepEqual(usd40(200), [500, 700, 200]); assert.deepEqual(usd40(100), [1000, 1400, 400]);
assert(!html.includes('a year extra'), 'the whole faster-rate return is not the extra');
// #questions (2026-11-22): $450 free slot play is "about a tenth" of the cheapest route's loss; dates and credit levels as read
assert.equal(Math.round(450 / r('vp', true).loss * 10), 1, '$450 vs cheapest loss is no longer about a tenth');
for (const s of ['id="questions"', 'Founder\'s Party at Caesars Palace Las Vegas in March 2027', 'Experience Credit for every 250,000 Tier Credits', '$450 of free slot play', '$800 Forum Shops gift card', 'redeemed by January 31, 2027', 'finished by June 30, 2027', 'WSOP Online', 'don\'t trigger the daily bonus', 'gives back about a tenth']) assert(html.includes(s), 'questions copy missing ' + s);
// 2026-12-06: #what-is, #vs-seven-stars (Seven Stars column from Caesars' grid + Seven Stars rules).
// 2027-01-02: the December #time-left table is gone (the Founding Members count closed 2026-12-31). What must hold now:
// the route arithmetic, the Earn for Next Year cap the 20-day run reaches, no December deadline left in copy or script,
// and every "as of" sentence dated to the last read (caesars.com refused reads on January 1 and 2).
const dayWorth = 5000 + 10000; assert.equal(r('vp', true).days.length, 20); assert.equal(20 * dayWorth, 300000);
assert.equal(Math.min(20000, Math.floor(20 * 5000 / 500) * 100), 20000, '20 days of 5,000 earned no longer reach the Earn for Next Year cap');
for (const s of ['id="time-left"', 'that count closed on December 31, 2026', 'If Caesars keeps 300,000 as the line', 'caesars.com would not load for us on January 1 or January 2', 'last read December 31, 2026', '&ldquo;will be notified in January 2027&rdquo;', 'added no later than January 31, 2027 by its rules', 'href="/caesars-diamond/#earn-for-next-year"', 'no 2027 line']) assert(html.includes(s), 'January copy missing ' + s);
for (const s of ['between now and December 31', 'fits before December 31', 'days left in 2026', 'Date.UTC(2026', 'First bonus day', 'If you are making this run', 'The first step is 300,000', 'needs 300,000 Tier Credits by December 31, 2026']) assert(!html.includes(s), 'December wording still on the page: ' + s);
for (const s of ['id="what-is"', 'id="vs-seven-stars"', 'id="benefits"', 'twice the 150,000 that Seven Stars takes', '<td>Earned 40% faster</td>', 'Two to four nights, airfare up to $1,200, a $500 folio. Or 50,000 Reward Credits instead.', 'Seven nights at any Caesars Rewards destination. Airfare and folio not stated.', 'Complimentary suite upgrades, subject to availability', '"does not guarantee membership"', '<title>Caesars Olympus Tier:']) assert(html.includes(s), 'copy missing ' + s);
console.log('ok');
