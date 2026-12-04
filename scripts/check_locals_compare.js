// ponytail: re-derives the Boyd vs Club One vs South Point numbers from each club's posted rates and pins them in the prose.
// usage: node scripts/check_locals_compare.js <guides/players-cards-compared/index.html>
const fs = require('fs'), assert = require('assert');
const html = fs.readFileSync(process.argv[2], 'utf8');
const sec = html.split('id="boyd-circa-south-point"')[1].split('<h4 id="binions"')[0];
const pct = x => (x * 100).toFixed(2) + '%', usd = n => '$' + n.toLocaleString('en-US');
// [slot $ per point, vp $ per point, $ per point] — read 2026-12-03 (South Point club rules, clubone.vegas/faqs, Boyd points page)
const R = { boyd: [1, 2, 1 / 1000], one: [5, 10, 1 / 100], sp: [1, 2, 3 / 1000] };
const want = { boyd: ['0.10%', '0.05%'], one: ['0.20%', '0.10%'], sp: ['0.30%', '0.15%'] };
for (const k in R) {
  const [s, v, val] = R[k];
  assert.deepEqual([pct(val / s), pct(val / v)], want[k], k);
  for (const w of want[k]) assert(sec.includes('<b>' + w + '</b>'), k + ' rebate cell missing ' + w);
}
const vp5k = k => 5000 / R[k][1] * R[k][2];
assert.deepEqual([vp5k('boyd'), vp5k('one'), vp5k('sp')], [2.5, 5, 7.5]);
assert.equal(R.sp[2] / R.sp[0] / (R.boyd[2] / R.boyd[0]), 3);            // "three times what Boyd pays"
assert.equal(R.one[2] / R.one[0] / (R.boyd[2] / R.boyd[0]), 2);          // "two to one"
assert.equal(10 * R.sp[2], 0.03);                                         // bingo: 10 points per $1 buy-in
const MAV = 6000, LEG = 30000, ch = pts => pts <= 1000 ? pts / 50 * 5 : pts >= 2000 ? 300 : 100; // D's page: $5 per 50 to 1,000; $300 at 2,000
assert.equal(ch(1000), 100); assert.equal(ch(2000), 300);
const pins = ['<td>$2.50</td>', '<td>$5 of free play</td>', '<td>$7.50 cash</td>', 'three times what Boyd pays', 'two to one', 'which is 3% back',
  `${usd(MAV * 5)} through slots or ${usd(MAV * 10)} through video poker`, `${usd(LEG * 5)} or ${usd(LEG * 10)}`,
  `$100 on ${usd(1000 * 5)} of slot play (${100 / 5000 * 100}%) or $300 on ${usd(2000 * 5)} (${300 / 10000 * 100}%)`,
  'Gambler 0&ndash;5,999, Maverick 6,000&ndash;29,999, Legend 30,000+', 'Sapphire 750, Emerald 15,000, Onyx 50,000, Titanium 200,000',
  'None published', 'once per lifetime of the account', '1000 points = $3.00', 'read on 2026-12-03'];
for (const t of pins) assert(sec.includes(t), 'copy missing ' + t);
// the old secondhand figure (0.3% on video poker too) must not come back, and the match bullet must stay consistent
assert(!/South Point at 0\.3% on slots and video poker/.test(html), 'stale South Point video poker rate');
assert(html.includes('0.3% on slots and 0.15% on video poker'), 'locals lede South Point rates');
assert(html.split('id="status-match"')[1].split('<h2')[0].includes(`${usd(MAV * 5)} of slot play`), 'status-match Maverick price');
console.log('ok');
