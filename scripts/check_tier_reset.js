// Guard for /tier-credits-reset/: the lookup copies thresholds, rates and date rules from the program pages.
// Pins the copies to those pages, the worked examples to the lookup's own output, and the date rules to the #deadlines table.
// usage: node scripts/check_tier_reset.js [tier-credits-reset.html] [players-cards.html]   (program pages are read from the repo)
const fs = require('fs'), assert = require('assert');
const h = fs.readFileSync(process.argv[2] || 'guides/tier-credits-reset/index.html', 'utf8');
const pc = fs.readFileSync(process.argv[3] || 'guides/players-cards-compared/index.html', 'utf8');
const text = s => s.replace(/<[^>]+>/g, ' ').replace(/&rsquo;/g, "'").replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ');
const js = [...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('function gap'));
const { P, gap, lines } = new Function(js + '; return { P, gap, lines };')();
const page = f => fs.readFileSync('guides/' + f + '/index.html', 'utf8'), T = new Date(2027, 0, 1), c = n => n.toLocaleString('en-US');

// 1. constants equal the program pages' own calculator constants (source text, so a rate change there fails here)
const has = (f, s) => assert(page(f).includes(s), `${f}: no longer contains ${s}`);
has('caesars-diamond', 'RATE = { slots: 1 / 5, vp: 1 / 10 }, EDGE = { slots: 0.08, vp: 0.0046 }');
has('caesars-diamond', "BONUS = [[500, 125], [1000, 1000], [2500, 5000], [5000, 10000]], TIERS = { 5000: 'Platinum', 15000: 'Diamond', 25000: 'Diamond Plus', 75000: 'Diamond Elite' }");
has('mgm-gold-platinum', "BONUS = [[5000, 1250], [10000, 5000], [20000, 20000], [40000, 60000]], TIERS = { 20000: 'Pearl', 75000: 'Gold', 200000: 'Platinum' }");
has('mgm-gold-platinum', 'total >= 125000 ? 25000 : total >= 50000 ? 7500 : 0');
has('wynn-rewards-tiers', "WYNN_TIERS = [['Red', 0], ['Platinum', 7000], ['Black', 70000]]");
has('boyd-rewards-tiers', "BOYD_TIERS = [['Ruby', 0, 0], ['Sapphire', 750, 500], ['Emerald', 15000, 5000], ['Onyx', 50000, 10000], ['Titanium', 200000, 40000]]");
has('station-boarding-pass-tiers', "slots: 3, vp: 1 }, TIERS = { 1000: 'Gold', 40000: 'Platinum', 100000: 'President', 300000: 'Chairman' }");
has('station-boarding-pass-tiers', 'expected loss at 6.50%');
has('resorts-world-genting-rewards-tiers', "RATE = { slots: [3, 1], vp: [3, 3.5] }, TIERS = { 3000: 'Elite', 75000: 'Prime', 250000: 'Monarch', 1000000: 'Imperial' }");
has('venetian-rewards-tiers', "RATE = { spend: 2, table: 2, slots: 1 / 4, vp: 1 / 10 }, TIERS = { 3000: 'Sapphire', 20000: 'Ruby', 50000: 'Diamond' }");
const rio = text(pc.split('id="rio"')[1].split('<h2')[0]);
for (const s of ['1 point per $1 of coin-in', '1 per $5', '2 per $1', 'Sapphire; 15,000 points required', 'Gold; 50,000 points required', 'Platinum; 200,000 points required', '8% hold', 'lasts at least the rest of that year and all of the next']) assert(rio.includes(s), 'Rio section: ' + s);
const eq = (a, b, m) => assert.deepStrictEqual(a, b, m);
eq(P.caesars.tiers, [['Platinum', 5000], ['Diamond', 15000], ['Diamond Plus', 25000], ['Diamond Elite', 75000]]);
eq([P.caesars.rate, P.caesars.hold, P.caesars.bonus], [{ slots: 1 / 5, vp: 1 / 10 }, 0.08, [[500, 125], [1000, 1000], [2500, 5000], [5000, 10000]]]);
eq([P.mgm.tiers, P.mgm.bonus, P.mgm.spend[0], P.mgm.rate], [[['Pearl', 20000], ['Gold', 75000], ['Platinum', 200000]], [[5000, 1250], [10000, 5000], [20000, 20000], [40000, 60000]], 4, undefined]);
eq([P.wynn.tiers, P.wynn.rate, P.wynn.spend], [[['Platinum', 7000], ['Black', 70000]], undefined, undefined]);
eq([P.boyd.tiers, P.boyd.cap, P.boyd.rate], [[['Sapphire', 750], ['Emerald', 15000], ['Onyx', 50000], ['Titanium', 200000]], { Sapphire: 500, Emerald: 5000, Onyx: 10000, Titanium: 40000 }, undefined]);
eq([P.station.tiers, P.station.rate, P.station.hold, P.station.spend[0]], [[['Gold', 1000], ['Platinum', 40000], ['President', 100000], ['Chairman', 300000]], { slots: 3, vp: 1 }, 0.065, 50]);
eq([P.rw.tiers, P.rw.rate, P.rw.spend[0]], [[['Elite', 3000], ['Prime', 75000], ['Monarch', 250000], ['Imperial', 1000000]], { slots: 3, vp: 3 / 3.5 }, 5]);
eq([P.venetian.tiers, P.venetian.rate, P.venetian.spend[0]], [[['Sapphire', 3000], ['Ruby', 20000], ['Diamond', 50000]], { slots: 1 / 4, vp: 1 / 10 }, 2]);
eq([P.rio.tiers, P.rio.rate, P.rio.hold, P.rio.spend[0]], [[['Sapphire', 15000], ['Gold', 50000], ['Platinum', 200000]], { slots: 1, vp: 1 / 5 }, 0.08, 2]);
// 2027-01-01: Rio's rules changed that day while its Rio Rewards page still showed the 2026 figures, so the lookup must say which it used
{ const o = lines('rio', 0, 15000, new Date(2027, 0, 2)).join(' '); for (const w of ['15,000 points short of Sapphire', '$75,000 of video poker coin-in', '$15,000 of slot coin-in at about $1,200', '$7,500 of dining', 'Rio updated its rules on January 1, 2027', 'Ask the Rio Rewards desk', 'Sapphire set by this count runs to at least December 31, 2028']) assert(o.includes(w), 'Rio lookup: ' + w + '\n' + o); }

// 2. date rules reproduce the #deadlines table on players-cards and this page's own static table
const fmt = d => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
const dl = text(pc.split('id="deadlines"')[1].split('<h2')[0]), own = text(h.split('id="dl"')[1].split('</table>')[0]);
const WANT26 = { caesars: ['December 31, 2026', 'January 31, 2028'], mgm: ['December 31, 2026', 'January 31, 2028'], wynn: ['December 31, 2026', 'January 31, 2028'],
  boyd: ['December 31, 2026', 'December 31, 2027'], rio: ['December 31, 2026', 'December 31, 2027'], station: ['December 31, 2026', 'June 30, 2027'],
  rw: ['January 4, 2027', 'January 4, 2028'], venetian: ['February 28, 2027', 'February 29, 2028'] };
const WANT = { caesars: ['December 31, 2027', 'January 31, 2029'], mgm: ['December 31, 2027', 'January 31, 2029'], wynn: ['December 31, 2027', 'January 31, 2029'],
  boyd: ['December 31, 2027', 'December 31, 2028'], rio: ['December 31, 2027', 'December 31, 2028'], station: ['June 30, 2027', 'December 31, 2027'],
  rw: WANT26.rw, venetian: WANT26.venetian };
for (const [id, [close, runs]] of Object.entries(WANT)) {
  const k = gap(id, 0, P[id].tiers[0][1], T);
  eq([fmt(k.close), fmt(k.runs)], [close, runs], id + ' dates');
  assert(own.includes(close) && own.includes(runs), id + ': static table lacks ' + close + ' / ' + runs);
}
for (const s of ['Caesars Rewards December 31, 2027 February 1, 2028 to January 31, 2029', 'MGM Rewards December 31, 2027 From the day you reach it to January 31, 2029',
  'Wynn Rewards December 31, 2027 From the day you reach it to January 31, 2029', 'Boyd Rewards December 31, 2027 From the day you reach it to the end of 2028',
  'Station Boarding Pass June 30, 2027 (January to June period) The next six months, to December 31, 2027', 'Resorts World January 4, 2027 From the day you reach it to January 4, 2028', 'Venetian Rewards February 28, 2027 From the day you reach it to the end of February 2028'])
  assert(dl.includes(s), '#deadlines no longer says: ' + s);
// rollovers of the calendar: Station's halves, Resorts World's January 4, a leap February, the Accelerator's end
eq(fmt(gap('station', 0, 1000, new Date(2027, 2, 1)).close), 'June 30, 2027'); eq(fmt(gap('station', 0, 1000, new Date(2027, 2, 1)).runs), 'December 31, 2027');
eq(fmt(gap('rw', 0, 3000, new Date(2027, 0, 4)).close), 'January 4, 2027'); eq(fmt(gap('rw', 0, 3000, new Date(2027, 0, 5)).close), 'January 4, 2028');
eq(fmt(gap('venetian', 0, 3000, new Date(2027, 2, 1)).close), 'February 29, 2028'); eq(gap('caesars', 0, 5000, new Date(2026, 11, 31)).left, 1);
eq(gap('mgm', 0, 75000, new Date(2026, 11, 31)).spend, 10000); eq(gap('mgm', 0, 75000, new Date(2027, 0, 1)).spend, 10000); eq(gap('mgm', 0, 75000, new Date(2027, 2, 31)).spend, 10000); eq(gap('mgm', 0, 75000, new Date(2027, 3, 1)).spend, 18750);
assert(!lines('caesars', 0, 15000, new Date(2027, 0, 1)).join(' ').includes('Earn for Next Year'), 'Caesars promotion shown after it ended');
assert(lines('mgm', 68000, 75000, new Date(2027, 0, 1)).join(' ').includes("Check MGM's Milestones page"), 'MGM rollover claimed for 2027');
// the wait line belongs to the end of a count: shown on December 21, not on the first day of the next count or in June
for (const id of ['wynn', 'boyd']) { const w = d => lines(id, 0, P[id].tiers[1][1], d).join(' ').includes('less than halfway');
  assert(w(new Date(2026, 11, 21)) && w(new Date(2026, 11, 31)), id + ': wait line missing in December'); assert(!w(new Date(2027, 0, 1)) && !w(new Date(2027, 5, 1)), id + ': told to wait a year with most of the count left'); }
assert(lines('venetian', 0, P.venetian.tiers[1][1], new Date(2027, 0, 1)).join(' ').includes('less than halfway') || !P.venetian.wait, 'Venetian count is still open on January 1 and closes within two months');

// 3. the worked examples are the lookup's own answers for 2027-01-01
const page_text = text(h.split('id="examples"')[1].split('<h2')[0]);
const ex = (id, have, goal, wants) => { const out = lines(id, have, goal, T).join(' '); for (const w of wants) { assert(out.includes(w), `${id} ${have}: lookup does not say ${w}\n${out}`); } };
ex('caesars', 0, 15000, ['15,000 Tier Credits short of Diamond', 'one bonus day of 5,000', '$50,000 of video poker coin-in, about $230', '$25,000 of slot coin-in at about $2,000', '$150,000 of video poker', 'runs to January 31, 2029 if Caesars keeps']);
ex('mgm', 7500, 75000, ['67,500 Tier Credits short of Gold', '$16,875 of hotel', 'it is $10,000, using one bonus day of 40,000', "Check MGM's Milestones page", 'runs to January 31, 2029']);
ex('boyd', 3000, 50000, ['47,000 Tier Credits short of Onyx', 'cannot be priced', 'runs to at least December 31, 2028']);
for (const s of ['15,000 short', '5,000 Tier Credits from play pays a 10,000 bonus', '$50,000 of video poker coin-in, about $230', '$25,000 of slot coin-in at about $2,000', '$150,000 of video poker',
  '67,500 short', '$16,875 of hotel', '40,000 Tier Credits pays 60,000 more', '$10,000 of spend', 'Onyx is 47,000 away'])
  assert(page_text.includes(s), 'examples section lacks: ' + s);
assert(text(h).includes('Gold one $10,000 day instead of $18,750 of spend') && gap('mgm', 0, 75000, T).spend === 10000 && gap('mgm', 0, 75000, T).spendPlain === 18750, 'MGM Gold prices');
// 4. programs with no published rate must get no price
for (const id of ['wynn', 'boyd']) assert(!/\$\d/.test(lines(id, 0, P[id].tiers[1][1], T).join(' ')), id + ' was given a dollar price');
assert(!lines('mgm', 0, 75000, T).join(' ').includes('coin-in'), 'MGM was given a coin-in price');
// 5. #last-day: eight rows, each program's rules sentence as read 2026-12-23, and our advice labelled as ours
const ld = h.split('id="last-day"')[1].split('<h2 id="posts-later"')[0], ldt = text(ld);
assert.strictEqual((ld.match(/<tr><td>/g) || []).length, 8, '#last-day should have eight program rows');
for (const s of ['calendar year (January 1 through December 31)', 'annually begins January 1 and ends December 31', 'reset to zero annually (January 1 of each calendar year)',
  'accumulated on a calendar year basis and is reset at the beginning of each calendar year', 'Your annual Tier Credits (as of December 31st) will determine your tier for the following year', 'qualify you for your tier beginning February 1', 'the combined Tier Credit balance as of December 31, 2026 determines the number of Rollover Tier Credits', 'Tier updates are typically made within 24 hours', 'On March 1st each year, all Tier Points reset to zero, and your Tier for that program year is established', 'during the current calendar year', 'earned during a six month time period', 'Status credit periods are January 1', 'Earned annually from January 1 to December 31', 'updated in real time', "a gaming session is complete only after a member's Card is removed", 'June 30', 'July 1',
  'The Tier earning year at RWLV is January 5 to January 4.', 'starting on March 1st of a given year through the last day of February', 'Promotional days vary by location',
  'at or about 2:00 am PT', 'None gives an hour', "Daily Tier Credit Bonuses earned on December 31 count toward the previous year's Tier Score.", 'begins at 12:00 am PT and ends at 11:59 pm PT', 'up to seventy-two (72) hours', "our reading, not a casino's rule", 'Genting Tier Points reset at the start of gaming day on January 5 of each year.', 'Neither page says what hour a gaming day starts'])
  assert(ldt.includes(s), '#last-day no longer says: ' + s);
// 6. #after-reset: eight rows; each "last day" is the day before the period this count's tier starts, i.e. the #dl end date
// one period earlier (a year; six months at Station), and each rule sentence as read 2026-12-30
const ar = h.split('id="after-reset"')[1].split('<h2 id="dates"')[0], art = text(ar);
const rows = [...ar.matchAll(/<tr><td>(?:<a[^>]*>)?([^<]+)(?:<\/a>)?<\/td><td>([^<]+)<\/td><td>([^<]+)<\/td>/g)].map(m => [m[1], m[2], m[3]]);
assert.strictEqual(rows.length, 8, '#after-reset should have eight program rows');
const back = (id, s) => { const d = new Date(s); return fmt(id === 'station' ? new Date(d.getFullYear(), d.getMonth() - 5, 0) : id === 'venetian' ? new Date(d.getFullYear() - 1, 2, 0) : new Date(d.getFullYear() - 1, d.getMonth(), d.getDate())); };
Object.keys(WANT26).forEach((id, i) => { assert(rows[i][2].startsWith(back(id, WANT26[id][1])), `#after-reset ${rows[i][0]}: last day ${rows[i][2]} is not ${back(id, WANT26[id][1])}`);
  const z = new Date(rows[i][1].match(/^\w+ \d+, \d{4}/)[0]), l = new Date(back(id, WANT26[id][1])); assert.strictEqual(fmt(new Date(l.getFullYear(), l.getMonth(), l.getDate() + 1)) === fmt(z) || ['caesars', 'mgm', 'wynn'].includes(id), true, `#after-reset ${id}: restart ${rows[i][1]}`); });
for (const s of ['Tier Status must be earned each year to maintain your status for the following year', '2026 Caesars Rewards benefits are valid February 1, 2026 - January 31, 2027', 'which annually begins February 1 and ends January 31',
  'through February 1, 2025', 'effective February 1 through January 31 of each year', 'at least the entire next year to enjoy it', 'your card may not reflect your most recent tier', 'For the remainder of the current year and for the entire following year',
  'keep it for the next 6 months', 'as well as the duration of the following Tier Level Year', 'valid from the date a Tier is attained through the end of that Tier Year', 'rules again on December 30, 2026', 'Subject to promotional offers and MGM discretion', 'your benefits continue until your card level expires', 'time requirements will be available at the Rewards Center or Player Services',
  'for less than one year', 'Please allow until January 31, 2027 for Rollover Tier Credits to be visible on your account', 'Carryover Tier Credits will be awarded no later than January 30 of that qualifying year', 'no sentence that dates the end of an earned tier', 'December 31, 2026 at the earliest', 'valid through ninety (90) days from sign up date', 'credits earned during a six month time period', 'Rio Rewards year begins January 1st and ends December 31st. Tier Adjustment will take place within the 7 calendar days of the new year.', 'they would be adjusted back to the Rouge tier'])
  assert(art.includes(s), '#after-reset no longer says: ' + s);
// 7. #posts-later: eight rows; the rules sentences on table ratings and hotel charges as read 2026-12-30; no program answers the question
const pl = h.split('id="posts-later"')[1].split('<h2 id="sources"')[0], plt = text(pl);
assert.strictEqual((pl.match(/<tr><td>/g) || []).length, 8, '#posts-later should have eight program rows');
for (const s of ['No program here publishes a rule for a table rating that is entered after the count restarts', 'Points are earned upon receipt of payment.', 'may take up to 7 days to be credited to the member account', 'As of March 1, 2024 hotel room spend itself does not earn Rio Rewards points.', 'provided their card to the table games staff to be rated', 'within 10 days of purchase', 'are deemed to be earned at the time of the purchase/transaction', 'Rewards Points from suite charges will be available within 48 hours of checkout.', 'within 30 days from the date a point transaction is in dispute', 'should be immediately reported to Station Casinos to be eligible for reconsideration', 'The other four (Caesars, Wynn, Boyd, Resorts World)', 'we do not know that it does', 'a supervisor is aware of play when playing table games', 'granted based on the personal observation of Caesars employees', 'The determination of Caesars shall be final with respect to any discrepancies',
  '(Upgrades and room charges during stay may not apply)', 'to a table games pit supervisor prior to table games play', 'will be posted to your MGM Rewards account immediately', 'are posted nightly at or about 2:00 am PT and are deemed to be earned on the promotional day that they are posted',
  'applied within the same promotional day as the day of the purchase', 'providing their Card to a table games dealer prior to beginning their play', 'Tier Credits are earned while playing select slot machines, and table games',
  'based on observation by casino personnel', 'its decision is final and binding', 'You earn Tier Credits for play at Slots, Video Poker, Table Games, and Bingo.', 'Based on type, duration, and wager amount per hand', '$1 Spend = 50 Credits',
  'updated in real time', 'entered into the applicable table games rating system', 'may result in play not being rated and nullification of rewards for that play', 'Genting Points cannot be retroactively added to the Genting Rewards account',
  'must be provided to table games personnel to be rated', 'within ninety (90) days from the date of spend', 'as of the date the request is processed, which may take up to seventy-two (72) hours', "our reading, not a casino's rule"])
  assert(plt.includes(s), '#posts-later no longer says: ' + s);
console.log(`check_tier_reset: 8 programs pinned to their pages, ${Object.keys(WANT).length * 2} dates, 3 worked examples — ok`);
