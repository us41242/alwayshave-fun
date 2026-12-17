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
console.log(`ok; ${rows.length} Las Vegas cards, ${n} listings in ${s} states and provinces, every listed tier finds its match`);
