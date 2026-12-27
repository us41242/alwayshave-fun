// Guard for /which-players-card/: the table is the lookup's data, so the table, the counts in the prose and the lookup must keep agreeing.
// Fails if a row is dropped or moved to another card without changing the list here, if a count in the prose drifts, or if the lookup stops finding a casino.
// usage: node scripts/check_which_card.js [page.html]
const fs = require('fs'), assert = require('assert');
const page = fs.readFileSync(process.argv[2] || __dirname + '/../guides/which-players-card/index.html', 'utf8');
const ent = s => s.replace(/&rsquo;/g, '’').replace(/&ldquo;/g, '“').replace(/&rdquo;/g, '”').replace(/&ndash;/g, '–').replace(/&reg;/g, '®').replace(/&middot;/g, '·').replace(/&amp;/g, '&');
const text = h => ent(h.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim(), t = text(page.slice(page.indexOf('<body>'), page.indexOf('<script>', page.indexOf('<body>'))));
const rows = [...page.match(/<table class="cards" id="wc">[\s\S]*?<\/table>/)[0].matchAll(/<tr data-p="([^"]+)"(?: data-a="([^"]*)")?><td>([\s\S]*?)<\/td><td>([\s\S]*?)<\/td><td>([\s\S]*?)<\/td><\/tr>/g)]
  .map(m => ({ p: m[1], a: m[2] || '', name: text(m[3]), card: text(m[4]), where: text(m[5]) }));

// Each program's Las Vegas names as its own page listed them on 2026-12-26 (sources are on the page). A change here is a change of fact: re-read the source first.
const WANT = {
  caesars: ['Caesars Palace', 'Nobu Hotel', 'The Vanderpump Hotel', 'Paris Las Vegas', 'Planet Hollywood', 'Horseshoe Las Vegas', 'Flamingo Las Vegas', 'Harrah’s Las Vegas', 'The LINQ Hotel and Experience'],
  mgm: ['Bellagio', 'ARIA', 'Vdara at ARIA', 'The Cosmopolitan of Las Vegas', 'MGM Grand', 'The Signature at MGM Grand', 'Mandalay Bay', 'W Las Vegas', 'Park MGM', 'The Reserve at Park MGM', 'New York-New York', 'Luxor', 'Excalibur'],
  station: ['Palace Station', 'Boulder Station', 'Sunset Station', 'Santa Fe Station', 'Green Valley Ranch', 'Red Rock', 'Durango', 'Barley’s Casino & Brewing Company', 'Wildfire Casino, Rancho', 'Wildfire Casino, Boulder Highway',
    'Wildfire Casino & Lanes', 'Wildfire Casino, Sunset', 'Wildfire Casino, Anthem', 'Wildfire Casino, Valley View', 'Wildfire Casino, Lake Mead', 'Wildfire on Fremont', 'The Greens'],
  seventysix: ['Seventy Six Taverns'],
  boyd: ['Aliante', 'The Orleans', 'Gold Coast', 'Suncoast', 'Sam’s Town', 'California', 'Fremont', 'Main Street Station', 'Cannery', 'Cadence Crossing Casino'],
  wynn: ['Wynn Las Vegas', 'Encore at Wynn Las Vegas'], venetian: ['The Venetian', 'The Palazzo'], rw: ['Resorts World Las Vegas'], rio: ['Rio'],
  clubone: ['Circa', 'The D', 'Golden Gate'], true: ['The STRAT', 'Arizona Charlie’s Decatur', 'Arizona Charlie’s Boulder', 'PT’s Taverns'], serrano: ['Palms'], fontainebleau: ['Fontainebleau Las Vegas'], infinity: ['Sahara Las Vegas'], cherry: ['Virgin Hotels Las Vegas'],
  passport: ['Ellis Island'], silverton: ['Silverton'], grand: ['Downtown Grand'], treasury: ['Treasure Island'], plaza: ['Plaza'], '24k': ['Golden Nugget'], cortez: ['El Cortez'], davinci: ['Tuscany'],
  southpoint: ['South Point'], allaccess: ['Binion’s', 'Four Queens'], circus: ['Circus Circus'], wow: ['Westgate Las Vegas'],
  penn: ['M Resort'], rampart: ['The Resort at Summerlin'], royale: ['Casino Royale'], aplay: ['Silver Sevens'], moreclub: ['Jerry’s Nugget'],
  junction: ['Railroad Pass'], bigshot: ['Longhorn'], edge: ['Klondike Sunset Casino'],   // added 2026-12-26 evening, each from its own club page
};
const got = {}; rows.forEach(r => (got[r.p] = got[r.p] || []).push(r.name));
assert.deepEqual(got, WANT, 'table rows by program');
const N = rows.length, CARDS = Object.keys(WANT).length, cnt = k => WANT[k].length;
for (const [k, names] of Object.entries(WANT)) {
  assert.equal(new Set(rows.filter(r => r.p === k).map(r => r.card)).size, 1, k + ': one card name per program');
  assert(rows.filter(r => r.p === k).every(r => r.where.length > 20), k + ': every row says where it is published');
  if (names.length > 1) assert(page.includes(`id="n-${k}"`), k + ': a program with several casinos needs its note');
}
assert.equal(new Set(rows.map(r => r.card)).size, CARDS, 'two programs share a card name');
// Counts in the prose come from the table.
for (const s of [`${N} Looked Up`, `${N} casinos, hotels and taverns in and around Las Vegas`, `The ${N} rows below use ${CARDS} different cards`, `The ${N} rows in the table use ${CARDS} different cards`,
  `Caesars Rewards, ${cnt('caesars')} hotels.`, `MGM Rewards, ${cnt('mgm')} resorts.`, `Boarding Pass, ${cnt('station')} locations.`, `Boyd Rewards, ${cnt('boyd')} casinos.`, `True Rewards, ${cnt('true') - 1} casinos and the PT’s taverns.`,
  `the Boarding Pass (${cnt('station')} locations), MGM Rewards (${cnt('mgm')}), Boyd Rewards (${cnt('boyd')}) and Caesars Rewards (${cnt('caesars')})`])
  assert(t.includes(s) || text(page).includes(s), 'count in the prose no longer matches the table: ' + s);
assert(new RegExp(`content="[^"]*${N} casinos, hotels and taverns in and around Las Vegas, ${CARDS} cards`).test(page), 'meta description counts');
// The same two counts are repeated on the homepage tile, the comparison page, llms.txt and README (read from the repo).
for (const [f, s] of [['index.html', `${N} casinos, hotels and taverns in and around Las Vegas, ${CARDS} cards`], ['guides/players-cards-compared/index.html', `names the card for ${N} casinos, hotels and taverns`],
  ['llms.txt', `a lookup from ${N} casinos, hotels and taverns in and around Las Vegas to the ${CARDS} players cards`], ['README.md', `a lookup from ${N} casinos, hotels and taverns in and around Las Vegas to the ${CARDS} players cards`]])
  assert(fs.readFileSync(__dirname + '/../' + f, 'utf8').includes(s), f + ' no longer says: ' + s);
// The Bellagio answer names every other MGM row (generated from the table, not from memory).
const bell = t.split('Which players card do you need for Bellagio?')[1].split('Is Wynn Rewards part of')[0];
for (const n of WANT.mgm.slice(1)) assert(bell.includes(n.replace(/^The | at ARIA| of Las Vegas| at MGM Grand/g, '').trim()) || bell.includes(n), 'Bellagio answer misses ' + n);
// MGM: a row may say "named in the FAQ" only if the quoted FAQ sentence names it; the rest must say they are on the resort list only.
const faq = 'Bellagio' + t.split('that includes Bellagio')[1].split('Excalibur.')[0] + 'Excalibur';
for (const r of rows.filter(r => r.p === 'mgm')) {
  const short = r.name.replace(/^The | at ARIA| of Las Vegas| at MGM Grand/g, '').trim(), named = faq.split(', ').map(x => x.replace(/^and /, '')).includes(short);
  if (/Named in MGM’s Cosmopolitan FAQ/.test(r.where)) assert(named, r.name + ' is not in the quoted FAQ sentence');
  else assert(!named && (r.name.includes('Cosmopolitan') || /No MGM sentence we read names it/.test(r.where)), r.name + ': cell must say how it is sourced');
}
// Station's seventeen: each row name must be findable in the rules sentence quoted in the note.
const st = t.split('Participating locations are')[1].split('The Greens.')[0] + 'The Greens';
for (const n of WANT.station) assert(n.split(/, | Casino/)[0].split(' ').every(w => st.includes(w)) && st.includes(n.split(', ').pop().replace('Wildfire on Fremont', 'Wildfire On Fremont')), 'Station row not in the quoted rule: ' + n);
for (const q of [
  'Earn and redeem Reward Credits® at more than 50 destinations', 'opened on May 22, 2026 as the latest Caesars Entertainment property and Caesars Rewards destination',
  'MGM Rewards is officially the loyalty program of The Cosmopolitan', 'that includes Bellagio, ARIA, Vdara, MGM Grand, Signature, Park MGM, Mandalay Bay, Delano Las Vegas, New York-New York, Luxor, and Excalibur', 'No MGM sentence we read names it as a Rewards destination', 'participating MGM Rewards Destinations', 'at The Cosmopolitan are excluded from your Daily Tier Status Accelerator earning',
  'the Seventy Six Taverns VIP Club is separate and distinct from the Boarding Pass Program', 'Guests will need to sign up for each program separately',
  'Valid at participating Boyd Reward properties in Las Vegas, Nevada', 'The Program is available through Wynn Las Vegas and Encore Boston Harbor',
  'Genting Rewards is becoming Resorts World Rewards', 'One Card. Three Properties.', 'you can earn and redeem points at any of our properties all with one card',
  'You can earn and access your Cash Back and Comp Dollars at both properties, using one card',
  'Players Club is our player rewards program', 'Join Player’s Junction Players Club to unlock all the benefits membership has to offer!', 'Our Bigshot Players’ Club rewards you for doing what you love', 'Make sure you join Player’s Edge, our signature loyalty club.', 'will share a rewards card within six to nine months', 'Earn points and redeem your comps at Railroad Pass Casino & Hotel and our sister properties!', 'the Player’s Junction at Railroad Pass or The Pass Casino', 'Great American Pub', 'Sierra Gold Jones & 215', 'at any participating tavern location', 'The Pass Casino has no row in this table', 'Read 2026-12-26'.replace('Read', 'read'),
]) assert(t.includes(q), 'page lost the quote: ' + q);
assert(!/guarantee[ds]? (a|the|you)|sure thing/i.test(t), 'no guaranteed-result wording');
// The lookup: run the page's own functions on the table.
const js = page.match(/function wcNorm[\s\S]*?(?=if \(typeof document)/)[0];
const { wcNorm, wcFind } = new Function(js + '; return { wcNorm, wcFind };')();
const data = rows.map(r => ({ name: r.name, card: ent(r.card), keys: [r.name].concat(r.a ? r.a.split('|') : []).map(wcNorm) }));
const find = q => wcFind(q, data).map(r => r.name), card = q => [...new Set(wcFind(q, data).map(r => r.card))];
for (const r of data) assert.deepEqual(find(r.name), [r.name], 'a casino typed in full must find itself and nothing else: ' + r.name + ' -> ' + find(r.name));
for (const [q, want] of [['bellagio', 'MGM Rewards'], ['The Cosmopolitan', 'MGM Rewards'], ['cosmo', 'MGM Rewards'], ['Cromwell', 'Caesars Rewards'], ['caesars', 'Caesars Rewards'], ['linq', 'Caesars Rewards'],
  ['harrahs', 'Caesars Rewards'], ['Harrah\'s', 'Caesars Rewards'], ['wynn', 'Wynn Rewards'], ['encore', 'Wynn Rewards'], ['Main Street', 'Boyd Rewards'], ['sams town', 'Boyd Rewards'], ['the cal', 'Boyd Rewards'],
  ['rio', 'Rio Rewards'], ['the d', 'Club One'], ['TI', 'Treasury Players Club'], ['nyny', 'MGM Rewards'], ['new york new york', 'MGM Rewards'], ['red rock casino', 'Boarding Pass (Station Casinos)'],
  ['gvr', 'Boarding Pass (Station Casinos)'], ['strat', 'True Rewards'], ['palazzo', 'Venetian Rewards'], ['resorts world', 'Genting Rewards'], ['four queens', 'All Access Players Club'], ['binions', 'All Access Players Club'],
  ['76 taverns', 'Seventy Six Taverns VIP Club'], ['pts', 'True Rewards'], ['PT\'s', 'True Rewards'], ['sierra gold', 'True Rewards'], ['sean patricks', 'True Rewards'], ['great american pub', 'True Rewards'], ['big shot', 'Bigshot Players’ Club'], ['railroad pass', 'Player’s Junction'], ['longhorn', 'Bigshot Players’ Club'], ['klondike', 'Player’s Edge'], ['rampart', 'Rampart Rewards'], ['arizona charlies', 'True Rewards'], ['m resort', 'PENN Play'], ['jerrys nugget', 'MoreClub'], ['golden nugget', '24K Select Club'], ['paris', 'Caesars Rewards'], ['planet hollywood', 'Caesars Rewards'], ['aria', 'MGM Rewards']])
  assert.deepEqual(card(q), [want], `"${q}" should find ${want}, found ${card(q)}`);
assert.deepEqual(find('aria'), ['ARIA'], 'ARIA typed alone is ARIA, not Vdara at ARIA');
assert.deepEqual(find('mgm').sort(), ['MGM Grand', 'Park MGM', 'The Reserve at Park MGM', 'The Signature at MGM Grand'].sort(), 'a partial name lists every match');
assert(find('station').includes('Main Street Station') && find('station').includes('Palace Station'), '"station" shows both Boyd\'s and Station\'s');
for (const [q, want] of [['southpoint', 'South Point'], ['Redrock', 'Red Rock'], ['Sun Coast', 'Suncoast'], ['elcortez', 'El Cortez'], ['4 queens', 'Four Queens']]) assert.deepEqual(find(q), [want], 'spacing variant: ' + q);
// A card's name lists that card's casinos, and only when no casino matched by name.
assert.deepEqual(find('boyd').sort(), WANT.boyd.slice().sort(), '"boyd" lists the ten Boyd casinos');
assert.equal(find('mgm rewards').length, cnt('mgm')); assert.equal(find('station casinos').length, cnt('station')); assert.equal(find('wildfire').length, 8, 'all eight Wildfire rows');
assert(/hit\.length > 6/.test(page) && !/hit\.slice\(/.test(page), 'a long result list must show every match, not the first six');
for (const q of ['', '   ', 'mirage', 'tropicana', 'zzz']) assert.deepEqual(find(q), [], 'no match expected for "' + q + '"');
console.log(`which_card ok: ${N} rows, ${CARDS} cards, lookup finds every row`);
