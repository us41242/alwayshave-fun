// /players-card-changes/ copies facts from the program pages. This fails if a copy and its page stop agreeing,
// or if the lede's "three of the eight" stops matching the table under it (12-21: a lede said five over a table of six).
// usage: node scripts/check_changes.js [page.html]   (sibling pages are read from the repo)
const fs = require('fs'), assert = require('assert');
const R = __dirname + '/../', text = f => fs.readFileSync(f, 'utf8').replace(/<[^>]+>/g, ' ').replace(/&\w+;/g, ' ').replace(/\s+/g, ' ');
const page = fs.readFileSync(process.argv[2] || R + 'guides/players-card-changes/index.html', 'utf8'), t = text(process.argv[2] || R + 'guides/players-card-changes/index.html');
const rows = [...page.match(/<table class="cards" id="ch">[\s\S]*?<\/table>/)[0].matchAll(/<tr><td>.*?<\/td><td>(.*?)<\/td>/g)].map(m => m[1]);
assert.equal(rows.length, 8, 'eight programs in the table');
assert.equal(rows.filter(r => !/^Nothing/.test(r)).length, 3, 'programs with something published');
assert(/Three of the eight/.test(t) && /three of eight have/.test(fs.readFileSync(R + 'index.html', 'utf8')), 'lede and homepage count');
// [words on this page, sibling page, words that must be on the sibling]
for (const [here, f, there] of [
  ['through March 31, 2027', 'guides/mgm-gold-platinum/index.html', 'through March 31, 2027'],
  ['start 2027 with 7,500', 'guides/mgm-gold-platinum/index.html', '7,500'],
  ['you start with 25,000', 'guides/mgm-gold-platinum/index.html', '25,000'],
  ['will be issued in March 2027', 'guides/mgm-gold-platinum/index.html', 'will be issued in March 2027'],
  ['Gold at 75,000 and Platinum at 200,000', 'guides/mgm-gold-platinum/index.html', '200,000'],
  ['earn 300,000 Tier Credits', 'guides/caesars-olympus/index.html', '300,000 Tier Credits'],
  ['Diamond Plus from zero goes from 9,000 earned Tier Credits to 10,000', 'guides/caesars-diamond/index.html', '+2,500 from January 5, 2027'],
  ['receive a bonus of 2,500 Tier Credits and earn Platinum status in one day', 'guides/caesars-diamond/index.html', 'receive a bonus of 2,500 Tier Credits and earn Platinum status in one day'],
  ['benefits beginning February 1, 2027', 'guides/caesars-olympus/index.html', 'February 1, 2027'],
  ['Resorts World Rewards', 'guides/resorts-world-genting-rewards-tiers/index.html', 'Changing February 1, 2027'],
  ['closes January 4, 2027', 'guides/resorts-world-genting-rewards-tiers/index.html', 'January 4, 2027'],
  ['January 8 and 22, 2027', 'guides/station-boarding-pass-tiers/index.html', 'January 8 and 22, 2027'],
  ['no later than January 30', 'guides/players-cards-compared/index.html', 'no later than January 30'],
  ['end of February 2027', 'guides/players-cards-compared/index.html', 'February 28, 2027'],
]) { assert(t.includes(here), 'page lost: ' + here); assert(text(R + f).includes(there), f + ' no longer says: ' + there); }
console.log('ok: 8 rows, 3 with changes, 14 copied facts agree with their pages');
