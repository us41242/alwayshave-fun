// Guard for /tier-benefits-expire/: the quoted rules, the dates beside them and the date arithmetic must keep agreeing.
// Fails if a quoted rule is lost, if a row's data-end date drifts from the words in the same row, or if the book-ahead arithmetic is edited wrong.
// usage: node scripts/check_tier_benefits.js [page.html]   (sibling pages are read from the repo)
const fs = require('fs'), assert = require('assert');
const R = __dirname + '/../', text = h => h.replace(/<[^>]+>/g, ' ').replace(/&\w+;/g, ' ').replace(/\s+/g, ' ');
const page = fs.readFileSync(process.argv[2] || R + 'guides/tier-benefits-expire/index.html', 'utf8'), t = text(page);
const rows = [...page.match(/<table class="cards" id="tb">[\s\S]*?<\/table>/)[0].matchAll(/<tr><td>[\s\S]*?<\/tr>/g)].map(m => m[0]);
assert.equal(rows.length, 13, 'thirteen benefit rows in the table');
const quotes = [
  '2026 Caesars Rewards benefits are valid February 1, 2026 - January 31, 2027',
  'one (1) $100 voucher per benefit year (February 1 - January 31, annually)', 'the remaining amount is considered forfeited',
  'All travel must be fully completed no later than January 31, 2027', 'Retreat must be booked a minimum of 14 days in advance of travel date',
  'Sailings must be fully completed no later than January 31, 2027', 'Voyage must be booked 30 days in advance of travel date',
  'All unused 2026 Signature Experience Credits will expire after January 31, 2027',
  'The Tier Celebration Credit must be redeemed within twelve months of earning the benefit',
  'must be booked and completed within twelve months from qualifying for the benefit', 'credits do not carry over to future trips',
  'must be redeemed on or before January 4 of each year', 'will remain valid for up to 10 days',
  'are valid from the date the Tier is attained until January 31 of the following year', 'Members may only redeem the spa credit benefit one (1) time from (February 1 through January 31)', 'valid status level Boarding Pass Card', 'for one (1) year after issuance', 'must be redeemed on the date received',
  'must be redeemed before the last day of that month',
  'are valid from the date a Tier is attained through the end of that Tier Year', 'Benefit must be used during the Tier Year in which the specified Tier level is reached',
  'Any unused tier benefits will expire when a new, advanced tier is reached or at the end of their advanced tier status',
  'your benefits continue until your card level expires',
  'Tier Celebration Credits earned starting January 1, 2027 will be issued in March 2027',
];
for (const q of quotes) assert(t.includes(q), 'page lost the quote: ' + q);
// Every dated row: the data-end attribute is the date the row states in words.
const long = iso => new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
let dated = 0;
for (const r of rows) for (const m of r.matchAll(/data-end="([\d-]+)"/g)) { dated++; assert(text(r).includes(long(m[1])), 'row says a different date than data-end ' + m[1] + ': ' + text(r).slice(0, 80)); }
assert.equal(dated, 8, 'eight dated rows');
// The page's own functions.
const js = page.match(/function addM[\s\S]*?(?=if \(typeof document)/)[0];
const { addM, daysLeft, leftText, mgmLines } = new Function(js + '; return { addM, daysLeft, leftText, mgmLines };')();
const D = (y, m, d) => new Date(y, m - 1, d);
assert.equal(daysLeft(D(2027, 1, 31), D(2026, 12, 25)), 37, 'December 25 to January 31');
assert.equal(daysLeft(D(2027, 1, 4), D(2026, 12, 25)), 10, 'December 25 to January 4');
assert.equal(leftText(37), '(37 days left)'); assert.equal(leftText(1), '(1 day left)'); assert.equal(leftText(0), '(today is the last day)'); assert.equal(leftText(-3), '(this date has passed)');
assert.equal(addM(D(2026, 3, 14), 12).toDateString(), D(2027, 3, 14).toDateString(), 'twelve months');
assert.equal(addM(D(2028, 2, 29), 12).toDateString(), D(2029, 2, 28).toDateString(), 'twelve months from a leap day');
assert(/on or about March 14, 2027/.test(mgmLines(D(2026, 3, 14), D(2026, 12, 25))[0]) && /79 days from today/.test(mgmLines(D(2026, 3, 14), D(2026, 12, 25))[1]));
assert(/has passed/.test(mgmLines(D(2025, 6, 1), D(2026, 12, 25))[1]));
// The book-ahead arithmetic in #book, redone here.
const back = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - n).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
assert.equal(back(D(2027, 1, 30), 30), 'December 31'); assert(t.includes('30 days before January 30 is December 31'), 'Voyage arithmetic sentence');
assert.equal(back(D(2027, 1, 29), 14), 'January 15'); assert(t.includes('starts January 29, and 14 days before that is January 15'), 'Retreat arithmetic sentence');
// [words on this page, sibling page, words that must be on the sibling]
for (const [here, f, there] of [
  ['$100 for reaching Gold, $200 for Platinum', 'guides/mgm-gold-platinum/index.html', '$100 Tier Celebration Credit'],
  ['2026 Caesars Rewards benefits are valid February 1, 2026 - January 31, 2027', 'guides/players-card-changes/index.html', '2026 Caesars Rewards benefits are valid February 1, 2026 - January 31, 2027'],
  ['Two Boyd benefits have a wait of their own', 'guides/boyd-rewards-tiers/index.html', '15th of the month after your upgrade'],
  ['MGM and Boyd carry a capped amount over', 'guides/casino-points-expire/index.html', 'MGM and Boyd carry a capped amount over'],
]) { assert(t.includes(here), 'page lost: ' + here); assert(text(fs.readFileSync(R + f, 'utf8')).includes(there), f + ' no longer says: ' + there); }
console.log('ok: 13 rows, ' + quotes.length + ' quotes, 8 dated rows match their words, date arithmetic holds, 4 copied facts agree with their pages');
