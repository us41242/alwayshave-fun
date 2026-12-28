// Guard for /win-loss-statement/: the table, the counts and the "when" section must keep agreeing.
// Fails if a row is added or dropped without the counts following, if a program is in neither the "when" list nor the
// "give no date" sentence (or in both), or if a pinned casino or IRS phrase changes. A change to a pin is a change of fact: re-read the source first.
// usage: node scripts/check_win_loss.js [page.html]
const fs = require('fs'), assert = require('assert'), R = __dirname + '/../';
const page = fs.readFileSync(process.argv[2] || R + 'guides/win-loss-statement/index.html', 'utf8');
const ent = s => s.replace(/&rsquo;/g, '’').replace(/&ldquo;/g, '“').replace(/&rdquo;/g, '”').replace(/&middot;/g, '·').replace(/&amp;/g, '&');
const text = h => ent(h.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const ids = [...page.match(/<table class="cards" id="wl">[\s\S]*?<\/table>/)[0].matchAll(/<tr id="r-([a-z0-9]+)">/g)].map(m => m[1]);
assert.equal(new Set(ids).size, ids.length, 'duplicate row id');
const n = ids.length - 1;   // programs, not rows: True Rewards has two rows (strat = its casinos, pts = PT's Taverns)
assert(ids.includes('strat') && ids.includes('pts'), 'the two True Rewards rows changed: recount the programs');
for (const [what, re] of [['title', /<title>[^<]*Where (\d+) Programs/], ['description', /name="description" content="[^"]*from (\d+) Las Vegas/], ['og', /og:description" content="(\d+) Las Vegas/], ['h1', /<h1>[^<]*<span>(\d+) Las Vegas/]])
  assert.equal(+(page.match(re) || [])[1], n, what + ' count is not the table’s ' + n);
if (!process.argv[2]) for (const f of ['index.html', 'llms.txt', 'README.md', 'guides/players-cards-compared/index.html']) {   // sibling files carry the count too
  const m = fs.readFileSync(R + f, 'utf8').match(/[Ww]here (\d+) (?:Las Vegas )?(?:players card )?programs put the (?:2026 |win\/loss )/);
  assert(m && +m[1] === n, f + ' does not say ' + n + ' programs');
}
// Every row is either in the "when" list or named in the "give no date" sentence, never both.
const body = text(page.slice(page.indexOf('<body>')));
const when = body.slice(body.indexOf('When the 2026 statement is ready Few'), body.indexOf('What a statement covers, in the casinos’ words Only'));
const [dated, undated] = when.split('The pages we read for');
const NAME = { caesars: 'Caesars', mgm: 'MGM', station: 'Station', boyd: 'Boyd', wynn: 'Wynn', venetian: 'Venetian', rw: 'Resorts World', rio: 'Rio', southpoint: 'South Point', strat: 'STRAT', pts: 'PT’s Taverns', clubone: 'Circa',
  fontainebleau: 'Fontainebleau', nugget: 'Golden Nugget', palms: 'Palms', plaza: 'Plaza', rampart: 'Rampart', railroad: 'Railroad Pass', sahara: 'Sahara', ti: 'Treasure Island', virgin: 'Virgin', westgate: 'Westgate', allaccess: 'Four Queens', ellis: 'Ellis Island', elcortez: 'El Cortez', aplay: 'Silver Sevens', penn: 'M Resort' };
for (const id of ids) {
  assert(NAME[id], 'row ' + id + ' has no name in this guard');
  const a = dated.includes(NAME[id] + ':'), b = undated.split('give no date')[0].includes(NAME[id]);
  assert(a !== b, NAME[id] + (a ? ' is in both the dated list and the no-date sentence' : ' is in neither the dated list nor the no-date sentence'));
}
for (const pin of ['“Statements will be available after January 15th”', '“in early February”', 'limited to 90% of the losses and may not exceed gambling winnings', '“Her deduction is limited to 90% of those losses, or $5,130.”',
  'leaves $270 of her winnings uncovered ($5,400 less $5,130)', '“The report will not appear until AFTER the calendar year concludes.”', '“For all PT’s Taverns and Golden Route Operations locations, please visit one of our locations to request a Win/Loss statement.”', 'notice of proposed rulemaking', '“The minimum threshold amount for payments made in calendar year 2026 is $2,000.”', '“including winnings that aren’t reported on a Form W-2G”',
  '“We Do Not Provide Current Year Statements.”', 'https://www.mgmresorts.com/account/win-loss/', 'casinocagesupervisors@riolasvegas.com', 'riorewards@riolasvegas.com', '“3rd Party (Name) / Delivery Method”', 'do not give tax advice', '“Win/Loss Statement Request for 2026”', 'winloss@tlccasinos.com', 'please have it notarized, and then mail it to the address on the form', '“Win/Loss statements will only be processed for the current year.”', '“Request form may be emailed to winloss@ellisnv.com”', 'vip@elcortez.net and clubcortez@elcortez.net', '“Be sure to select your specific property.”', '“You can also view your Win/Loss Statement on the website. Visit PENNPlay.com', '“Return to: Arizona Charlie’s Boulder ATTN: TRUE REWARDS CLUB”'])
  assert(body.includes(pin), 'pinned phrase missing: ' + pin);
assert.equal(5400 - Math.round(5700 * 0.9), 270);
// 12-28: every row ends its second cell with one https link to the page it quotes, and nothing else on the page links out.
const out = [...page.matchAll(/<a class="out" href="(https:\/\/[^"]+)" rel="noopener">Open the (?:page|form) at ([^<]+)<\/a><\/td><td>/g)];
assert.equal(out.length, ids.length, 'rows with a source link: ' + out.length + ' of ' + ids.length);
for (const [, url, host] of out) assert.equal(new URL(url).host.replace(/^www\./, ''), host, 'link label does not name the host of ' + url);
assert.equal((page.match(/<a [^>]*href="https?:\/\/(?!alwayshave\.fun)/g) || []).length, ids.length, 'an outbound link outside the table rows');
console.log('win_loss ok: ' + n + ' programs, ' + ids.filter(id => dated.includes(NAME[id] + ':')).length + ' with a date sentence');
