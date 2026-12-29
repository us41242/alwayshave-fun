// ponytail: runs the Resorts World page's own script (repo file or live HTML) with no DOM, against the numbers in its copy.
// usage: node scripts/check_rw_page.js <guides/resorts-world-genting-rewards-tiers/index.html>
const fs = require('fs'), assert = require('assert');
if (!process.argv[2]) { console.error('usage: node check_rw_page.js <index.html>'); process.exit(2); }
const html = fs.readFileSync(process.argv[2], 'utf8');
const js = html.split('<script>').slice(1).map(x => x.split('</script>')[0]).find(x => x.includes('function rwx'));
assert(js, 'rw script missing');
const { rwx, tierYearEnd } = new Function(js + '; return { rwx, tierYearEnd };')();
const $ = n => '$' + Math.round(n).toLocaleString('en-US');
const cell = d => html.includes('<td>' + $(d) + '</td>') || html.includes('<td><b>' + $(d) + '</b></td>');
// every table cell = one kind of spend alone, and minimal
const T = { 3000: [600, 3000, 1000, 3500], 75000: [15000, 75000, 25000, 87500], 250000: [50000, 250000, 83334, 291667], 1000000: [200000, 1000000, 333334, 1166667] };
for (const [g, [sp, nt, sl, vp]] of Object.entries(T)) {
  assert.equal(rwx({ goal: +g, spend: sp }).need, 0, g + ' spend'); assert(rwx({ goal: +g, spend: sp - 1 }).need > 0, g + ' spend not minimal');
  assert.equal(rwx({ goal: +g, night: nt }).need, 0); assert(rwx({ goal: +g, night: nt - 1 }).need > 0);
  assert.equal(rwx({ goal: +g, game: 'slots' }).coin, sl); assert.equal(rwx({ goal: +g, game: 'vp' }).coin, vp);
  assert(Math.floor((sl - 1) * 3) < +g && Math.floor((vp - 1) * 3 / 3.5) < +g, g + ' coin not minimal');
  for (const d of [sp, nt, sl, vp]) assert(cell(d), 'cell missing ' + $(d));
}
// expected-loss table
const L = { 3000: [77, 16], 75000: [1935, 403], 250000: [6450, 1342], 1000000: [25800, 5367] };
for (const [g, [s, v]] of Object.entries(L)) {
  assert.equal(Math.round(rwx({ goal: +g, game: 'slots', edge: 7.74 }).loss), s, 'slots loss ' + g); assert(cell(s), 'copy ' + $(s));
  assert.equal(Math.round(rwx({ goal: +g, game: 'vp', edge: 0.46 }).loss), v, 'vp loss ' + g); assert(html.includes($(v)), 'copy ' + $(v));
}
assert.equal((1935 / 402.5).toFixed(1), '4.8');
// worked example: $3,000 dining = 15,000; rest 60,000
assert.equal(rwx({ goal: 75000, spend: 3000 }).fromSpend, 15000);
const v = rwx({ goal: 75000, spend: 3000, edge: 0.46 }); assert.equal(v.coin, 70000); assert.equal(Math.round(v.loss), 322);
const s = rwx({ goal: 75000, spend: 3000, game: 'slots', edge: 7.74 }); assert.equal(s.coin, 20000); assert.equal(Math.round(s.loss), 1548);
// edges
assert.equal(rwx({ goal: 75000, have: 80000 }).need, 0); assert.equal(rwx({ goal: 75000, spend: -5, night: 'x' }).need, 75000);
assert.equal(rwx({ goal: 3000, spend: 100, night: 50 }).fromSpend, 550);
assert.equal(tierYearEnd(new Date(2026, 9, 14)), 'January 4, 2027'); assert.equal(tierYearEnd(new Date(2027, 0, 4)), 'January 4, 2027');
assert.equal(tierYearEnd(new Date(2027, 0, 5)), 'January 4, 2028');
for (const t of ['$600 of meals', '$15,000 of dining, retail and spa', '7.74%', '0.46%', 'about $322', 'about $1,548', '5 per $1', '3 per $3.50', '5,000 points are worth $5', 'January 4, 2028', 'up to $600']) assert(html.includes(t), 'copy missing ' + t);
// #questions (2026-11-26): pins from RW's benefit terms + program terms, and prices re-derived from rwx()
assert(html.includes('id="questions"'), 'questions section missing');
assert(!/Tier Credits|which it also calls/.test(html.replace(/also known as Tier Credits/, '')), 'RW calls them Genting Tier Points (re-read 2026-11-26)');
const q = html.split('id="questions"')[1].split('Rules that decide the plan')[0];
const vl = g => '$' + Math.round(rwx({ goal: g, game: 'vp', edge: 0.46 }).loss).toLocaleString('en-US');
assert(q.includes(`about ${vl(3000)} of expected loss for Elite, ${vl(75000)} for Prime, ${vl(250000)} for Monarch and ${vl(1000000)} for Imperial`), 'questions: tier prices drifted from rwx()');
assert.equal(rwx({ goal: 3000, spend: 600 }).need, 0); assert(q.includes('$600 of restaurant, shop or spa bills'));
assert.equal(tierYearEnd(new Date(2027, 0, 5)), 'January 4, 2028');   // tier year; status runs one year past it
for (const t of ['holds through January 4, 2028', 'holds through January 4, 2029', 'within five business days', 'Promotional Kiosk', 'valid for up to 10 days', 'one-time-use credit', 'January 4 is the last day',
  'Monarch (up to $200) and Imperial (up to $500)', 'twice per tier year, one per trip', 'stay at Resorts World Las Vegas', 'comes back as <b>free play</b>', '24 hours after you activate it',
  'receive their Tier Level through a tier match program or have been gifted their Tier Level', 'your average bet and how long you play', '20,000,000 Genting Points per calendar year'])
  assert(q.includes(t), 'questions copy missing: ' + t);
for (const t of ['LuckLock for up to 20 minutes twice a day', 'LuckLock for up to 30 minutes twice a day', 're-read 2026-11-26']) assert(html.includes(t), 'copy missing ' + t);
// #tier-booster (2026-12-07): December Tier Booster. Every price re-derived from rwx() at the multiplier; dates and cap pinned from RW's rules PDF.
assert(html.includes('id="tier-booster"'), 'tier-booster section missing');
const tb = html.split('id="tier-booster"')[1].split('<h2>Spend buys something')[0], n = x => Math.round(x).toLocaleString('en-US');
const at = (g, m, game) => rwx({ goal: Math.ceil(g / m), game, edge: game === 'vp' ? 0.46 : 7.74 });
for (const [g, name] of [[3000, 'Elite'], [75000, 'Prime'], [250000, 'Monarch'], [1000000, 'Imperial']]) {
  const s = at(g, 2, 'slots'), v = at(g, 2, 'vp');
  assert(tb.includes(`<tr><td>${name} (${n(g)})</td><td>${n(g / 2)}</td><td>$${n(s.coin)}</td><td>$${n(s.loss)}</td><td>$${n(v.coin)}</td><td><b>$${n(v.loss)}</b></td></tr>`), 'tier-booster 2X row drifted: ' + name);
}
const capBase = Math.ceil(100000 / 9), P = k => [at(75000, 10, k), at(250000, 10, k)];
assert(tb.includes(`after ${n(capBase)} Tier Points of your own play in a day, about $${n(rwx({ goal: capBase, game: 'slots' }).coin)} of slot coin-in or $${n(rwx({ goal: capBase, game: 'vp' }).coin)} of video poker`), 'tier-booster cap sentence drifted');
assert(tb.includes(`Prime from zero was ${n(7500)} Tier Points of play: $${n(P('slots')[0].coin)} of slot coin-in (about $${n(P('slots')[0].loss)} of expected loss) or $${n(P('vp')[0].coin)} of video poker (about $${n(P('vp')[0].loss)})`), 'tier-booster 10X Prime drifted');
assert(tb.includes(`Monarch was ${n(25000)} Tier Points of play, $${n(P('slots')[1].coin)} on slots (about $${n(P('slots')[1].loss)}) or $${n(P('vp')[1].coin)} on video poker (about $${n(P('vp')[1].loss)})`), 'tier-booster 10X Monarch drifted');
assert(225000 > 2 * 100000 && 225000 <= 3 * 100000, 'Monarch bonus needs exactly three capped days');
assert(tb.includes('needed 12,500 more from play at 2X to reach Prime, not 25,000'));
for (const t of ['December 14 to December 28, 2026', '<td>December 14 to 22</td><td><b>2X</b></td>', '<td>December 23 to 25</td><td><b>2X to 10X</b>, assigned at random</td>', '<td>December 26 to 28</td><td><b>2X</b></td>',
  '<td>December 24</td>', '<td>December 28</td>', '<td>December 29</td>', 'December 2X Tier Accelerator', 'Fireplace Fortune Wheel', '100,000 bonus Tier Points per day', "didn't publish the odds", 'activated in each period', 'three days of bonus topped out at 300,000', 'through 11:59 p.m. on its last', 'The last period ends at 11:59 p.m. on Monday, December 28, 2026', 'earned through qualified casino play during the applicable Promotion Period', 'Once activated, receive double Tier Points on all qualifying casino play', 'give your Genting Rewards status a holiday boost', 'activating at a kiosk before 11:59 p.m. on December 28', 'based on spend during such period', 'retains discretion to accommodate Participants', 'revoke any Promotion award', 'left 700,000 Tier Points', 'will render the Participant ineligible to receive promotional Tier Points', 'Full details on the new program are coming in January.'])
  assert(tb.includes(t), 'tier-booster copy missing: ' + t);
assert(!/guarantee[ds]? (a|the|you)|sure thing/i.test(tb), 'no guaranteed-result wording');
assert(html.includes('href="#tier-booster">The December Tier Booster, period by period') && html.includes('bonus was Tier Points') && !/is paying 2X|is multiplying Genting Tier Points|the last two weeks before|once in each period/.test(html) && html.includes('both read 2026-12-07'), 'tier-booster pointers/sources missing');
console.log('ok');
