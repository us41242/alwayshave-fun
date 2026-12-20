// ponytail: runs the Venetian page's own script (repo file or live HTML) with no DOM, against the numbers in its copy.
// usage: node scripts/check_venetian_page.js <guides/venetian-rewards-tiers/index.html>
const fs = require('fs'), assert = require('assert');
if (!process.argv[2]) { console.error('usage: node check_venetian_page.js <index.html>'); process.exit(2); }
const html = fs.readFileSync(process.argv[2], 'utf8');
const js = html.split('<script>').slice(1).map(x => x.split('</script>')[0]).find(x => x.includes('function vnx'));
assert(js, 'venetian script missing');
const { vnx, tierYearEnd } = new Function(js + '; return { vnx, tierYearEnd };')();
const $ = n => '$' + Math.round(n).toLocaleString('en-US');
// every table cell = one kind of spend alone
const T = { 3000: [1500, 1500, 12000, 30000], 20000: [10000, 10000, 80000, 200000], 50000: [25000, 25000, 200000, 500000] };
for (const [g, [sp, tb, sl, vp]] of Object.entries(T)) {
  assert.equal(vnx({ goal: +g, spend: sp }).need, 0, g + ' spend'); assert(vnx({ goal: +g, spend: sp - 1 }).need > 0, g + ' spend not minimal');
  assert.equal(vnx({ goal: +g, game: 'table' }).coin, tb); assert.equal(vnx({ goal: +g, game: 'slots' }).coin, sl); assert.equal(vnx({ goal: +g, game: 'vp' }).coin, vp);
  for (const d of [sp, sl, vp]) assert(html.includes('<td>' + $(d) + '</td>') || html.includes('<td><b>' + $(d) + '</b></td>'), 'cell missing ' + $(d));
}
// expected-loss table
const L = { 3000: [929, 138], 20000: [6192, 920], 50000: [15480, 2300] };
for (const [g, [s, v]] of Object.entries(L)) {
  assert.equal(Math.round(vnx({ goal: +g, game: 'slots', edge: 7.74 }).loss), s, 'slots loss ' + g); assert(html.includes($(s)), 'copy ' + $(s));
  assert.equal(Math.round(vnx({ goal: +g, game: 'vp', edge: 0.46 }).loss), v, 'vp loss ' + g); assert(html.includes($(v)), 'copy ' + $(v));
  assert.equal(vnx({ goal: +g, game: 'table', edge: 99 }).loss, T[g][1], 'table theo ' + g);
}
// worked example: $5,000 spend = 10,000; rest 10,000
assert.equal(vnx({ goal: 20000, spend: 5000 }).fromSpend, 10000);
const v = vnx({ goal: 20000, spend: 5000, edge: 0.46 }); assert.equal(v.coin, 100000); assert.equal(Math.round(v.loss), 460);
const s = vnx({ goal: 20000, spend: 5000, game: 'slots', edge: 7.74 }); assert.equal(s.coin, 40000); assert.equal(Math.round(s.loss), 3096);
assert.equal(Math.round(4 * 7.74), 31); assert.equal((10 * 0.46).toFixed(1), '4.6');
// edges
assert.equal(vnx({ goal: 20000, have: 25000 }).need, 0); assert.equal(vnx({ goal: 20000, spend: -5 }).need, 20000); assert.equal(vnx({ goal: 3000, game: 'table', have: 2999 }).coin, 1);
assert.equal(tierYearEnd(new Date(2026, 9, 13)), 'February 28, 2027'); assert.equal(tierYearEnd(new Date(2027, 1, 10)), 'February 28, 2027');
assert.equal(tierYearEnd(new Date(2027, 2, 1)), 'February 29, 2028');
for (const t of ['$80,000', '$200,000', '$10,000 of resort spend', '7.74%', '0.46%', 'about $460', 'about $3,096', '2 per $1', '$0.01', '90 days']) assert(html.includes(t), 'copy missing ' + t);
// questions section (2026-11-14): the 8,400-point example is the calculator's own arithmetic, and the Rewards Point returns follow from the multipliers
const q = k => vnx(Object.assign({ goal: 20000, have: 11600 }, k));
assert.equal(q({ spend: 4200 }).need, 0); assert.equal(q({ spend: 4199 }).need > 0, true);
assert.equal(q({ game: 'slots', edge: 7.74 }).coin, 33600); assert.equal(Math.round(q({ game: 'slots', edge: 7.74 }).loss), 2601);
assert.equal(q({ game: 'vp', edge: 0.46 }).coin, 84000); assert.equal(Math.round(q({ game: 'vp', edge: 0.46 }).loss), 386);
assert.equal(1.5 / 4, 0.375); assert.equal(1 / 4, 0.25);
for (const t of ['8,400 more Tier Points', '$4,200 of resort spend', '$33,600 of slot coin-in (about $2,601', '$84,000 of video poker coin-in (about $386', 'returns 0.375% of coin-in', 'no point-multiplier day', 'read 2026-11-30', 'id="questions"']) assert(html.includes(t), 'copy missing ' + t);
// questions round 2 (2026-11-30): Sapphire and Ruby answers repeat the table, so re-derive them; the video poker
// theo answer prices 1,000 Tier Points on two pay tables; Grazie Gifts and the benefit terms are pinned as read.
const sap = k => vnx(Object.assign({ goal: 3000 }, k));
assert(html.includes(`${$(1500)} of direct-booked resort spend, ${$(sap({ game: 'table' }).coin)} of table theo, ${$(sap({ game: 'slots' }).coin)} of slot coin-in (about ${$(sap({ game: 'slots', edge: 7.74 }).loss)} expected loss at 7.74%) or ${$(sap({ game: 'vp' }).coin)} of video poker coin-in (about ${$(sap({ game: 'vp', edge: 0.46 }).loss)} at 0.46%)`), 'Sapphire answer != calculator');
assert.equal(sap({ spend: 1500 }).need, 0);
const rub = k => vnx(Object.assign({ goal: 20000 }, k));
assert(html.includes(`${$(10000)} of direct-booked resort spend, ${$(rub({ game: 'slots' }).coin)} of slot coin-in or ${$(rub({ game: 'vp' }).coin)} of video poker`), 'Ruby answer != calculator');
const k10 = vnx({ goal: 1000, game: 'vp', edge: 0.46 }); assert.equal(k10.coin, 10000);   // $10,000 of video poker = 1,000 Tier Points
assert(html.includes(`about <b>${$(k10.loss)}</b> on 9/6 (0.46%)`) && html.includes(`about <b>${$(10000 * (100 - 97.30) / 100)}</b> on 8/5 (2.70%)`), 'video poker theo example');
for (const t of ['<b>3,000 Tier Points</b>', '<b>20,000 Tier Points</b>', 'checked for every tier from Jade up', '<b>one suite per stay</b>', 'at least 14 days ahead', 'used in a single transaction',
  '"Rewards multipliers do not apply to tier progression."', '<b>December 14 to 20, 2026</b>', '1 Grazie Gifts Point for every Tier Point', '15% at Sapphire, 30% at Ruby, 50% at Diamond and Chairman',
  '"which may be subject to error"', 'only for table games', 'same revision']) assert(html.includes(t), 'copy missing ' + t);
assert.equal((html.match(/<h3>/g) || []).length, 9, 'questions count');
// 2026-12-20: Rewards Point expiry, from the terms (Bing query "do venetian rewards points expire").
for (const t of ['twelve months without earning one', 'entire balance expires and resets to zero', 'expires 72 hours after it is issued']) assert(html.includes(t), 'expiry answer missing ' + t);
assert(html.includes("The room rate itself doesn't change with tier."), 'Ruby has no better rate: the member-rate row is the same at every tier');
console.log('ok');
