// ponytail: guards /players-cards-compared/#sign-up (new-member bonuses, sources read 2026-12-18; ten more casinos 2026-12-20, four more 2026-12-22).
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
  'the day you enroll is day one', 'Experiential Spend', 'casino where you earned the credits', 'each of you gets 500 Tier Credits', 'Genting Base Points', 'Eight programs were checked',
  // Resorts World, re-read 2026-12-31: rules '2026 v2 (12.18.2026)' extend the offer a month
  'January 31, 2027 (extended from December 31, 2026)', 'through 11:59 p.m. (PT) on Sunday, January 31, 2027', 'on your first rating day',
  'non-local Genting Rewards members must complete a qualifying hotel stay at RWLV during the specified offer dates to redeem Free Play, Free Bet, or Match Play'])
  assert(sec.includes(t), 'copy missing ' + t);
// Ten more casinos (read 2026-12-20). Thresholds and rates as published; same SLOT and VP as above.
assert.equal((sec.split('id="signup2"')[1].split('</table>')[0].match(/<tr><td>/g) || []).length, 14, 'fourteen casinos in the second table');
const c2 = n => '$' + (n).toFixed(2);
assert.equal(15 + 25 + 60 + 150 + 250, 500); assert.equal(5 + 5 + 15 + 50 + 75, 150);
// Palms: 1 Tier Point per $1 slots, 1 per $4 video poker; steps at 250 / 500 / 1,000 / 5,000 / 10,000.
assert(sec.includes(`first $15 takes ${m(250)} of slot play (about ${m(250 * SLOT)} of expected loss) or ${m(250 * 4)} of video poker (about ${c2(250 * 4 * VP)})`), 'Palms 250');
assert(sec.includes(`paid ${m(15 + 25 + 60)} for ${m(1000)} of slot play (about ${m(1000 * SLOT)}) or ${m(4000)} of video poker (about ${m(4000 * VP)})`), 'Palms 1,000');
assert(sec.includes(`take ${m(10000)} of slot play (about ${m(10000 * SLOT)}) or ${m(40000)} of video poker (about ${m(40000 * VP)}), for $500`), 'Palms 10,000');
// Sahara: 1 slot point per $1; steps at 50 / 100 / 500 / 1,500 / 5,000.
assert(sec.includes(`pay ${m(5 + 5)} for ${m(100)} of slot play, about ${m(100 * SLOT)} of expected loss`), 'Sahara 100');
assert(sec.includes(`full $150 takes ${m(5000)} of slot play (about ${m(5000 * SLOT)})`), 'Sahara 5,000');
// Fontainebleau: 250 Play Points at 1 per $2.50 slots, 1 per $10 video poker.
assert(sec.includes(`takes ${m(250 * 2.5)} of slot play (about ${m(250 * 2.5 * SLOT)} of expected loss) or ${m(250 * 10)} of video poker (about ${c2(250 * 10 * VP)})`), 'Fontainebleau 250');
// Virgin: 250 Base Points at 1 per $1 of slot play; the rules count slot play only, so no video poker figure.
assert(sec.includes(`the $25 takes ${m(250)} of slot play, about ${m(250 * SLOT)} of expected loss`), 'Virgin 250');
assert(!/Virgin[^<]*\$750 of video poker/.test(sec), 'Virgin video poker is not priced');
// Golden Nugget (read 2026-12-22): 50 Slot Points at 1 per $4 slots, 1 per $10 video poker; smallest prize $10.
assert(sec.includes(`take ${m(50 * 4)} of slot play (about ${m(50 * 4 * SLOT)} of expected loss) or ${m(50 * 10)} of video poker (about ${c2(50 * 10 * VP)})`), 'Golden Nugget 50');
assert(50 * 4 * SLOT > 10 && 50 * 10 * VP < 10, 'Golden Nugget: $10 minimum is under the slot cost and over the video poker cost');
for (const t of ['between $10 and $1,000', 'two $25 increments', '48 hours after redemption', 'any other Golden Nugget casino', '$10 to $1,000 in free slot play, a $25 blackjack match play', 'a special offer for our visitors', 'New Sign-Up Bonus', 'Slot Points are earned through slot play only', 'on Slots and Video Poker only', 'can\'t be redeemed for cash', 'DaVinci Rewards', 'Free Play Bonus Credits', 'Five of the fourteen can be priced', 'read 2026-12-22'])
  assert(sec.includes(t), 'copy missing ' + t);
// Last steps: Palms 1,000 -> 10,000 adds $150 + $250; Sahara 500 -> 5,000 adds $50 + $75.
assert(sec.includes(`add ${m(150 + 250)} for about ${m(9000 * SLOT)} more`) && sec.includes(`add ${m(50 + 75)} for about ${m(4500 * SLOT)}`), 'last steps');
for (const t of ['250, 500, 1,000, 5,000 and 10,000 Tier Points', 'The first five days from sign-up', '250 Play Points for the dining credit', '72 hours from your first rated play', 'ended June 30, 2026', '50, 100, 500, 1,500 and 5,000 slot points', 'first rated day of play', 'December 31, 2027',
  '25 same-day base slot points', '250 Base Points', 'October 1 to December 31, 2026', '200 Base Points', '$5 to $500 in free play', '$10 more for downloading the Silverton app', 'Until midnight on the day you sign up', 'Up to $50 Free Slot Play', 'were not checked',
  'eligible slot play', 'expires seven days after it is issued', 'Previous Cherry Rewards members', 'any other promotion, including a tier match', '100 slot points for the spin and 2,500 for the coin', '$20 to $100 in free slot play', 'closed Tuesday and Wednesday', 'first three at Palms taken together', 'same gaming date', 'Fourteen more Las Vegas casinos'])
  assert(sec.includes(t), 'copy missing ' + t);
assert(!/apply now|promo code|href="https?:\/\/(?!alwayshave)/i.test(sec), 'no outbound or affiliate links in this section');
assert(html.includes('<a href="#sign-up">'), 'toc link');
console.log('ok; sign-up bonuses: 8 programs + 14 more casinos, 16 + 22 derived figures match');
