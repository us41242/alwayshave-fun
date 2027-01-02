// ponytail: runs the MGM page's own script (repo file or live HTML) with no DOM, against the numbers in its copy.
// usage: node scripts/check_mgm_page.js <guides/mgm-gold-platinum/index.html>
const fs = require('fs'), assert = require('assert');
if (!process.argv[2]) { console.error('usage: node check_mgm_page.js <index.html>'); process.exit(2); }
const html = fs.readFileSync(process.argv[2], 'utf8');
const js = html.split('<script>').slice(1).map(x => x.split('</script>')[0]).find(x => x.includes('function mgmx'));
assert(js, 'mgm script missing');
const mgmx = new Function(js + '; return mgmx;')();
const r = (goal, bonus, have = 0, rate = 4, edge = 0) => mgmx({ goal, have, rate, bonus, edge });
// table: spread vs Accelerator days
const T = { 20000: [5000, 3750], 75000: [18750, 10000], 200000: [50000, 20000] };
for (const [g, row] of Object.entries(T)) assert.deepEqual([r(+g, false).spend, r(+g, true).spend], row, 'tier ' + g);
// plans in the table/prose
assert.deepEqual(r(20000, true).days, [10000]); assert.equal(r(20000, true).earn, 15000);
assert.deepEqual(r(75000, true).days, [40000]); assert.equal(r(75000, true).day, 10000);
assert.deepEqual(r(200000, true).days, [40000, 40000]);
assert.equal(2 * (20000 + 20000), 80000); assert(80000 >= 75000); // two 20,000 days also clear Gold for $10,000
assert.equal((40000 + 60000) / 10000, 10); assert.equal(10 / 4, 2.5);
// Gold then a second $10,000 day = Platinum
assert.equal(r(200000, true, 100000).spend, 10000);
// #questions Platinum answer: $50,000/yr = ~$4,167/mo; Gold (75,000) -> Platinum = $31,250 spread, ~$14,700 on three Accelerator days
assert.equal(Math.round(50000 / 12), 4167); assert.equal(r(200000, false, 75000).spend, 31250);
{ const p = r(200000, true, 75000); assert.equal(p.days.length, 3); assert.equal(Math.round(p.spend / 100) * 100, 14700); }
for (const s of ['<b>$50,000 in one calendar year</b>', '<b>$20,000 on two days</b>', 'about $4,167 a month', '$31,250 spread out', 'about $14,700 across three Accelerator days', 'href="#calc"']) assert(html.includes(s), 'copy missing ' + s);
// returns on the Platinum plan: $200 points + $100 + $200 celebration + $600 air
assert.equal(20000 * 0.01 + 100 + 200 + 600, 1100);
// gaming: your rate and edge
assert.equal(r(75000, true, 0, 1, 0.46).loss, 40000 * 0.0046);
// edges
assert.equal(r(75000, true, 80000).need, 0); assert.equal(r(75000, true, 75000).spend, 0); assert.equal(r(75000, true, 0, 0).spend, 0);
for (const s of ['$18,750', '$10,000', '$50,000', '$20,000', '$5,000', '$3,750', '$1,100', '$100 Tier Celebration Credit', '<b>$200</b>', 'up to $600', '0.46%', 'December 31, 2026', 'id="questions"', 'not the nightly room rate', '<b>90 days</b>', 'href="#gaming"', 'id="gaming"']) assert(html.includes(s), 'copy missing ' + s);
// #which-card / #credit-cards (12-05): tier chart rows from MGM's Las Vegas grid, card math from the card page + Iconic terms
{ const t = html.split('id="mgm-tiers"')[1].split('</table>')[0], cells = n => { const m = t.split('<tr><td>' + n + '</td>')[1]; assert(m, 'tier row missing: ' + n); return m.split('</tr>')[0].replace(/<\/td>/g, '|').replace(/<[^>]+>/g, '').split('|').slice(0, 5); };
  const G = { 'Bonus on SLOT DOLLARS earned': 'no,10%,20%,30%,40%', 'Free self-parking': 'no,yes,yes,yes,yes', 'Free valet parking': 'no,no,yes,yes,yes', 'Resort fee waived, booked direct': 'no,no,yes,yes,yes', 'Priority check-in line': 'no,no,yes,yes,yes', 'Tier Celebration Credit': 'no,no,$100,$200,$500', 'Retail shop discount': '5%,10%,10%,15%,15%', 'Air Travel Credit': 'no,no,no,up to $600,up to $1;200', 'One suite upgrade a year (up to 3 nights)': 'no,no,no,yes,yes', 'Airport transportation with a hotel stay': 'no,no,no,no,yes', 'Marriott Bonvoy match': 'no,Silver Elite,Gold Elite,Gold Elite,Ambassador Elite', 'Tier Credits in a calendar year': '0,20;000,75;000,200;000,invitation' };
  for (const [n, want] of Object.entries(G)) assert.equal(cells(n).join(',').replace(/(\d),(\d{3})/g, '$1;$2'), want, 'tier row ' + n);
  assert.equal(75000 / 3, 25000); assert.equal(75000 / 6, 12500); assert.equal(75000 / (4 + 6), 7500); assert.equal(249 - 200, 49);
  for (const x of ['<b>$25,000</b> of MGM charges on the no-fee card or <b>$12,500</b> on the Iconic', 'a net <b>$49</b> a year', 'is 10 Tier Credits and Gold is $7,500', 'both set your tier to Pearl automatically', 'Neither page says one replaces the other', 'We earn nothing from either card', '<td>Annual fee</td><td>none</td><td>$249</td>', 'Gold is the one that changes what a trip costs']) assert(html.includes(x), 'copy missing ' + x);
  assert(!/firstbankcard|fnbo\.com|Apply now/i.test(html), 'no card application links (charter rule 6)'); }
// #time-left (rewritten 2027-01-02): the December table is gone; the posting rule, the two "MGM doesn't say" caveats and rule 17's condition stay
for (const x of ['id="time-left">The 2026 count has closed', 'posted at about 2:00 am on <b>January 1</b>', 'are posted nightly at or about 2:00 am PT and are deemed to be earned on the promotional day that they are posted', 'but the rules never address that night', 'but no page says which year a bonus issued on January 1 belongs to', 'The reset does not lower your tier before February 1', 'unless otherwise indicated by MGM', 'href="#time-left"', 'href="/tier-credits-reset/#after-reset"']) assert(html.includes(x), 'copy missing ' + x);
for (const x of ['id="mgm-left"', 'before December 31', 'earn it by December 30', 'may miss the cutoff', 'too late for 2026', 'ask at an MGM Rewards desk before you spend', 'December 2026?']) assert(!html.includes(x), 'December text still on the page: ' + x);
// #rollover (12-16; 2027-01-02: past tense, the December break-even paragraph and the calculator's rollover row are gone, MGM publishes a rollover for 2026 only)
{ const roll = n => n >= 125000 ? 25000 : n >= 50000 ? 7500 : 0, $ = n => '$' + n.toLocaleString('en-US');
  const t = html.split('id="mgm-roll"')[1].split('</table>')[0], rows = t.split('<tr><td>').slice(1).map(x => x.split('</tr>')[0].replace(/<\/td>/g, '|').replace(/<[^>]+>/g, '').split('|').slice(0, 4));
  [49999, 124999, 200000].forEach((n, i) => { const k = roll(n); assert.deepEqual(rows[i].slice(1), [k.toLocaleString('en-US'), $((75000 - k) / 4) + ' of spend', $((200000 - k) / 4) + ' of spend'], 'rollover row ' + i); });
  { const k = r(75000, true, 25000); assert.equal(k.days.length, 2); assert.equal(Math.round(k.spend / 10) * 10, 7190); assert.equal(r(75000, true, 7500).spend, 10000); assert.equal(r(200000, true, 7500).spend, 20000); }
  assert.equal(r(75000, true).roll, 7500); assert.equal(r(200000, true).roll, 25000); assert.equal(r(20000, true).roll, 0); assert.equal(r(75000, false, 125000).roll, 25000);
  for (const x of ['id="rollover"', 'allow until January 31, 2027', 'The combined balance on December 31, 2026 decided', 'Gold is about $7,190 across two days', 'The Milestones page doesn\'t mention the Accelerator either way', 'It publishes a rollover for 2026 into 2027 only', 'More details coming soon.']) assert(html.includes(x), 'copy missing ' + x);
  for (const x of ['o-roll', 'Rolls over to 2027, if bonuses count']) assert(!html.includes(x), 'calculator still shows a 2027 rollover row: ' + x); }
// Accelerator end: MGM's page gave 2026-12-31 until 12-18 and 2027-03-31 on 12-21; prose, calculator and both questions must agree
for (const x of ['Las Vegas only, through March 31, 2027', 'aEnd = Date.UTC(2027, 2, 31)', '<b>Yes, through March 31, 2027.</b>', 'id="december-bonus"', 'Until March 31, 2027, MGM']) assert(html.includes(x), 'copy missing ' + x);
for (const x of ['so does the Accelerator', 'after the offer has ended', 'through December 31, 2026)', "MGM hasn't said. Its Accelerator page"]) assert(!html.includes(x), 'stale Accelerator end: ' + x);
console.log('ok');
