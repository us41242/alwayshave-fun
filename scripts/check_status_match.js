// Guard for /status-match/: runs the page's own find() against the tables printed on the page, and pins the rules it quotes.
// usage: node scripts/check_status_match.js [status-match.html] [players-cards.html]
const fs = require('fs'), assert = require('assert');
const h = fs.readFileSync(process.argv[2] || 'guides/status-match/index.html', 'utf8');
const pc = fs.readFileSync(process.argv[3] || 'guides/players-cards-compared/index.html', 'utf8');
const js = h.split('<script>').find(s => s.includes('function find(')).split('</script>')[0];
const { find, TIERS, SAME } = new Function(js + '\nreturn { find, TIERS, SAME };')();
const txt = s => s.replace(/<[^>]+>/g, '').replace(/&rsquo;/g, '’').replace(/&amp;/g, '&').replace(/&clubs;/g, '♣').trim();
const cells = t => [...t.matchAll(/<tr>(.*?)<\/tr>/gs)].map(r => [...r[1].matchAll(/<t[dh][^>]*>(.*?)<\/t[dh]>/gs)].map(c => txt(c[1])));
const list = s => s === 'None' ? [] : s.split(', ');
const [head, ...rows] = cells(h.split('id="lv">')[1].split('</table>')[0]);
const lv = Object.fromEntries(rows.map(r => [r[0], Object.fromEntries(head.slice(1).map((k, i) => [k, list(r[i + 1])]))]));
const states = {};
for (const m of h.matchAll(/<details data-st="([^"]+)"><summary>.*?<span>(\d+) casinos?<\/span>.*?<\/details>/gs)) {
  states[m[1]] = cells(m[0]).slice(1).map(r => [r[0], r[1], list(r[2])]);
  assert.equal(states[m[1]].length, +m[2], m[1] + ' count');
}
const n = Object.values(states).flat().length, s = Object.keys(states).length;
assert(s === 23 && h.includes(`<b>${n} listings across 22 states and Ontario</b>`) && h.includes(`Covers ${n} listings`), `page must say ${n} listings`);
assert(Object.values(states).flat().every(r => r.length === 3 && r[0] && r[1] && r[2].length), 'every row has a casino, a card and a tier');
assert.deepEqual(Object.keys(TIERS), Object.keys(lv), 'finder and table list the same cards');
for (const c in lv) for (const k in lv[c]) for (const t of lv[c][k]) assert(TIERS[c].includes(t), `${c} ${t} is not a tier the finder offers`);

// find() by hand
const f = (...a) => find(lv, states, ...a).join(' '), V = 'Las Vegas';
assert.equal(f(V, 'MGM Rewards', 'Gold'), 'diamond rioGold cortez clubone');
assert.equal(f(V, 'MGM Rewards', 'Sapphire'), 'cortez clubone');
assert.equal(f(V, 'Caesars Rewards', 'Gold'), 'rioAzul cortez clubone');
assert.equal(f(V, 'Caesars Rewards', 'Diamond'), 'rioask cortez clubone');
assert.equal(f(V, 'Station Boarding Pass', 'Platinum'), 'diamond rioGold cortez clubone');
assert.equal(f(V, 'Club Serrano (Palms)', 'Amber'), 'diamondask rioGold cortez clubone');
assert.equal(f(V, '24K Select (Golden Nugget)', 'Elite'), 'diamondask cortez clubone');
assert.equal(f(V, 'Wynn Rewards', 'Red'), 'cortez clubone');
assert.equal(f(V, 'No card yet', 'Any tier'), 'nocard');
assert.equal(f(V, 'Another Las Vegas casino', 'Any tier'), 'cortez clubone');
const at = (st, re) => String(states[st].findIndex(r => re.test(r[0])));
assert.equal(f('Maryland', at('Maryland', /MGM National/), 'Noir'), 'diamond rioPlatinum cortez clubone', 'an MGM card from home is the same card');
assert.equal(f('California', at('California', /Pechanga/), 'Red Card'), 'diamond clubone');
assert.equal(f('California', at('California', /Pechanga/), 'Another tier'), 'clubone');
assert.equal(f('New Jersey', at('New Jersey', /Borgata/), 'Gold'), 'diamond diamondac rioGold cortez clubone');
assert.equal(f('New Jersey', at('New Jersey', /DraftKings/), 'Gold'), 'diamond clubone', 'online cards are not in the Atlantic City match');
for (const st in states) states[st].forEach((r, i) => r[2].forEach(t => assert(find(lv, states, st, String(i), t)[0] === 'diamond', `${st} ${r[0]} ${t}`)));

// the Rio columns must agree with the table on players-cards
const rio = cells(pc.split('id="riomatch">')[1].split('</table>')[0]).slice(1), name = { 'Boyd Rewards': 'Boyd Rewards', Palms: 'Club Serrano (Palms)' };
for (const r of rio) assert.deepEqual(['Rio Azul', 'Rio Gold', 'Rio Platinum'].map(k => lv[name[r[0]] || r[0]][k]), r.slice(1).map(x => x === 'No match' ? [] : list(x)), r[0] + ' differs from #riomatch');
// quotes and rules
for (const q of ['will not be eligible for this offer.', 'present your current player&rsquo;s card from any Las Vegas based casino and we&rsquo;ll match your tier status.',
  'one match for the life of the account', 'up to 30 business days', '100 Tier Credits before certain Diamond benefits', 'Matched December 1 to 30: <b>1,250</b>', 'Match first, then spend.', 'apply in January 2027 and it lasts to January 31, 2028', 'open to existing and new Caesars Rewards members', 'stopped taking new status matches on October 1, 2026'])
  assert(h.includes(q), 'missing: ' + q);
assert.equal(1250 * 5, 6250); assert.equal(Math.round(6250 * 0.08), 500);
assert(h.includes('$6,250 through reel slots') && h.includes('about $500'), '1,250 credits priced');
// #last-days: the dates in the table and prose are arithmetic on the rules' own numbers; recompute them here
const day = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5), md = d => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
const weekdays = (iso, n, skip = []) => { let d = day(iso, 0); while (n) { d = new Date(+d + 864e5); if (d.getUTCDay() % 6 && !skip.includes(d.toISOString().slice(0, 10))) n--; } return d; };
const ld = cells(h.split('id="ld">')[1].split('</table>')[0]);
assert.equal(ld.length, 3, '#ld has a Caesars row and a Rio row');
['2026-12-29', '2026-12-30', '2026-12-31'].forEach((iso, i) => {
  assert(ld[1][i + 2].startsWith('Diamond through January 31, 2027.'), 'Caesars end date for ' + iso);
  assert(ld[2][i + 2].endsWith(`From ${md(day(iso, 0))} that is ${md(day(iso, 90))}, 2027`), 'Rio 90 days from ' + iso);
});
assert(ld[1][4].includes('no row') && !ld[1][4].includes('1,250'), 'no extension row for a December 31 match');
assert.equal(md(day('2026-12-29', 30)), 'January 28'); assert.equal(md(weekdays('2026-12-29', 30)), 'February 9');
assert.equal(md(weekdays('2026-12-29', 30, ['2027-01-01', '2027-01-18'])), 'February 11', 'thirty weekdays without New Year\'s Day and MLK Day (third Monday of January 2027 = the 18th)');
assert.equal(day('2026-12-31', 0).getUTCDay(), 4, 'December 31, 2026 is a Thursday');
for (const q of ['Counted from December 29, thirty days is January 28. Thirty weekdays is February 9, or February 11 if New Year&rsquo;s Day and Martin Luther King Jr. Day are left out.', 'Counted from December 29, that is February 9 or later, after the matched tier ends',
  '&ldquo;must earn 100 Tier Credits to qualify for certain Diamond benefits&rdquo;', 'A year longer for 1,250 Tier Credits earned December 1 to 31', '&ldquo;TIER MATCH DATE&rdquo;', 'only the Official Rules carry the December 31 end', '&ldquo;may be cancelled or modified at any time, without notice&rdquo;',
  '&ldquo;It may take up to 30 days to process your upgrade request.&rdquo;', '&ldquo;up to thirty (30) business days&rdquo;', '&ldquo;December 1 - 30&rdquo;', '&ldquo;December 1 - 31&rdquo;',
  '&ldquo;valid through ninety (90) days from sign up date&rdquo;', '&ldquo;can be redeemed at the Rio Rewards located at the cage&rdquo;', '&ldquo;All Promotion times are approximate&rdquo;', 'December 31, 2026 at 11:59 p.m. PT'])
  assert(h.includes(q), 'missing: ' + q);
console.log(`ok; ${rows.length} Las Vegas cards, ${n} listings in ${s} states and provinces, every listed tier finds its match`);
