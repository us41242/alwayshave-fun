// ponytail: guards /players-cards-compared/#sign-up (new-member bonuses, sources read 2026-12-18).
// Re-derives every dollar figure in the prose from the earn rates and thresholds, then pins the rule facts.
// usage: node scripts/check_sign_up.js <guides/players-cards-compared/index.html>
const fs = require('fs'), assert = require('assert');
const html = fs.readFileSync(process.argv[2], 'utf8');
const sec = html.split('id="sign-up"')[1].split('<h2')[0].replace(/&rsquo;/g, "'");
const SLOT = 0.0774, VP = 0.0046, m = n => '$' + Math.round(n).toLocaleString('en-US');
// Venetian: 100 Rewards Points at Jade = 1 per $4 slots, 1 per $10 video poker.
assert(sec.includes(`${m(100 * 4)} of slot play, about ${m(100 * 4 * SLOT)} of expected loss`), 'Venetian slots');
assert(sec.includes(`${m(100 * 10)} of video poker, about $${(100 * 10 * VP).toFixed(2)}`), 'Venetian video poker');
// Resorts World: 3 points per $1 of reel slots, 3 per $3.50 of video poker; thresholds 300 / 3,000 / 8,000.
const rw = pts => [pts / 3, pts / 3 * SLOT, pts / 3 * 3.5, pts / 3 * 3.5 * VP].map(m);
let [s, sl, v, vl] = rw(300);
assert(sec.includes(`takes ${s} of slot play (about ${sl} of expected loss) or ${v} of video poker (about ${vl})`), 'RW 300: ' + rw(300));
[s, sl, v, vl] = rw(3000);
assert(sec.includes(`takes ${s} of slot play in total (about ${sl}) or ${v} of video poker (about ${vl})`), 'RW 3,000: ' + rw(3000));
[s, sl, v, vl] = rw(8000);
assert(sec.includes(`takes about ${s} of slot play (about ${sl}) or about ${v} of video poker (about ${vl})`), 'RW 8,000: ' + rw(8000));
// Wynn: 150 slot points a spin at 1 per $5 of slots, 1 per $10 or $20 of video poker.
assert(sec.includes(`each spin is ${m(150 * 5)} of slot play, about ${m(150 * 5 * SLOT)} of expected loss, or ${m(150 * 10)} to ${m(150 * 20)} of video poker, about ${m(150 * 10 * VP)} to ${m(150 * 20 * VP)}`), 'Wynn spin');
// Boyd: four prizes, one a day.
assert.equal(5 + 10 + 15 + 20, 50); assert(sec.includes('$50 in all') && sec.includes('four visits to the kiosk on four days'), 'Boyd total');
assert.equal((sec.split('id="signup"')[1].split('</table>')[0].match(/<tr><td>/g) || []).length, 8, 'eight programs in the table');
for (const t of ['$25, $50, $100, $250, $500, $1,000 or $5,000', 'Earn 100 Rewards Points', 'April 22, 2027', '300 points for the first, 3,000 in total for the second, 8,000 in total',
  'Three calendar days', '10, 30, 60 and 100 Tier Credits', 'Seven days from sign-up', 'redeemed within 24 hours of sign-up', 'no play since October 2023', '$5, $10, $25, $50, $100, $200, $500 or $5,000 in free credit', 'One spin for every 150 slot points', 'two hours of rated table play', 'Seven days from your first rated play',
  'the day you enroll is day one', 'Experiential Spend', 'casino where you earned the credits', 'each of you gets 500 Tier Credits', 'Genting Base Points', 'Eight programs were checked'])
  assert(sec.includes(t), 'copy missing ' + t);
assert(!/apply now|promo code|href="https?:\/\/(?!alwayshave)/i.test(sec), 'no outbound or affiliate links in this section');
assert(html.includes('<a href="#sign-up">'), 'toc link');
console.log('ok; sign-up bonuses: 8 programs, 16 derived figures match');
