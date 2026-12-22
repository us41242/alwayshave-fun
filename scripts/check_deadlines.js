// ponytail: guards /players-cards-compared/#deadlines (2026-12-01) — when each program's count closes,
// restarts, and how long the tier it sets runs. Every cell is re-derived from one rule per program,
// and each tier page must still state the rule the row was built from, so a changed tier page fails here.
// The table is written for the 2026 close: check_dated_claims.py fires 2027-01-01 to roll it forward.
// usage: node scripts/check_deadlines.js <players-cards> <caesars-diamond> <mgm> <wynn> <boyd> <station> <rw> <venetian>
const fs = require('fs'), assert = require('assert');
const [pc, dia, mgm, wynn, boyd, stn, rw, ven] = process.argv.slice(2).map(f => fs.readFileSync(f, 'utf8'));
const text = h => h.replace(/<[^>]+>/g, '').replace(/&rsquo;/g, '’').replace(/&ldquo;|&rdquo;/g, '"').replace(/\s+/g, ' ').trim();
const sec = pc.split('id="deadlines"')[1].split('<h2')[0];

const M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const D = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
const fmt = d => `${M[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
const next = d => { const n = new Date(d.getTime() + 864e5); return `${M[n.getUTCMonth()]} ${n.getUTCDate()}`; };
const lastOfFeb = y => new Date(Date.UTC(y, 2, 0));
const Y = 2026;                                   // the earning year this table closes
const benefitYear = `February 1, ${Y + 1} to January 31, ${Y + 2}`;

// program -> [close date, close suffix, "the tier it sets runs", tier page, sentence that page must still carry]
const ROWS = {
  'Caesars Rewards': [D(Y, 12, 31), '', benefitYear, dia, 'Tier Credits reset to 0 on January 1'],
  'MGM Rewards': [D(Y, 12, 31), '', `From the day you reach it to January 31, ${Y + 2}`, mgm, `benefit year ${benefitYear}`],
  'Wynn Rewards': [D(Y, 12, 31), '', `From the day you reach it to January 31, ${Y + 2}`, wynn, `runs through the end of January ${Y + 2}`],
  'Boyd Rewards': [D(Y, 12, 31), '', `From the day you reach it to the end of ${Y + 1}`, boyd, 'kept for the rest of that year and all of the next'],
  'Station Boarding Pass': [D(Y, 12, 31), ' (July to December period)', `The next six months, to ${fmt(D(Y + 1, 6, 30))}`, stn, 'status earned in a period is kept for the next six months'],
  'Resorts World': [D(Y + 1, 1, 4), '', `From the day you reach it to ${fmt(D(Y + 2, 1, 4))}`, rw, `holds through ${fmt(D(Y + 2, 1, 4))}`],
  'Venetian Rewards': [lastOfFeb(Y + 1), '', `From the day you reach it to the end of February ${Y + 2}`, ven, 'reset to zero on March 1'],
};
const rows = [...sec.split('<table id="dl">')[1].split('</table>')[0].matchAll(/<tr><td>(.*?)<\/td><td>(.*?)<\/td><td>(.*?)<\/td><\/tr>/g)]
  .map(m => m.slice(1, 4).map(text));
assert.equal(rows.length, 7, 'seven programs');
const restarts = {};
for (const [name, close, runs] of rows) {
  const r = ROWS[name]; assert(r, 'unknown program ' + name);
  assert.equal(close, fmt(r[0]) + r[1], name + ' close');
  (restarts[next(r[0])] = restarts[next(r[0])] || []).push(name);
  assert.equal(runs, r[2], name + ' tier runs');
  assert(text(r[3]).includes(r[4]), name + ': tier page no longer says "' + r[4] + '"');
  delete ROWS[name];
}
assert.equal(Object.keys(ROWS).length, 0, 'row missing');

// prose: the restart sentence and the lede count from the rows, and the Wynn example from the same rule
const t = text(sec);
assert.deepEqual([restarts['January 1'].length, restarts['January 5'], restarts['March 1']], [5, ['Resorts World'], ['Venetian Rewards']]);
assert(t.includes('restarts at zero the day after it closes: January 1 at five programs, January 5 at Resorts World, March 1 at the Venetian'));
assert(t.includes('Two programs give some of the old balance back. Boyd carries over a capped slice from Sapphire up') && text(boyd).includes('with a capped carryover from Sapphire up'));
// 12-16: MGM's rollover was missing here for two weeks (nobody had read its Milestones page). Three pages must agree.
assert(t.includes('MGM adds 7,500 Tier Credits to your 2027 count if you earned 50,000 in 2026, or 25,000 if you earned 125,000') && text(boyd).includes('7,500 at 50,000 earned, 25,000 at 125,000'));
assert(text(mgm).includes('Earn 125,000 and you start with 25,000') && text(mgm).includes('yours from that day') && !/nothing carries over:|Only Boyd carries/.test(text(mgm) + t));
const dec31 = rows.filter(r => r[1].startsWith(`December 31, ${Y}`)).length;
assert.equal(dec31, 5); assert(t.includes('Five of the seven programs on this page stop counting on December 31'));
const months = (a, b) => (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth() + (b.getUTCDate() - a.getUTCDate()) / 31;
const late = months(D(Y, 12, 30), D(Y + 2, 1, 31)), early = months(D(Y + 1, 1, 2), D(Y + 3, 1, 31));
assert.equal(Math.floor(late), 13); assert(early > 24.9 && early < 25);
assert(t.includes(`Wynn Platinum reached on December 30, ${Y} runs 13 months, to January 31, ${Y + 2}`));
assert(t.includes(`Reached on January 2, ${Y + 1} it runs almost 25, to January 31, ${Y + 3}, for the same 7,000 Tier Credits`));
assert(text(wynn).includes('Platinum is 7,000 Tier Credits'), 'Wynn Platinum threshold');
// MGM: $18,750 = 75,000 Tier Credits at 4 per $1; the Accelerator price is the MGM page's own
assert.equal(75000 / 4, 18750);
assert(t.includes('Gold one $10,000 day instead of $18,750 of spend') && text(mgm).includes('$10,000 for Gold in one day'));
for (const p of ['Resorts World counts until January 4 and the Venetian until the end of February', 'read on 2026-12-01',
  'earn 1,250 Tier Credits in December, which extends it to January 31, 2028', '300,000 Tier Credits by December 31, 2026',
  'December 14 to 20, 2026', 'on or before January 4', 'no later than January 30', 'now runs it to March 31, 2027',
  'don’t say how soon a mid-year upgrade shows'])
  assert(t.includes(p), 'copy missing: ' + p);
assert(pc.includes('<a href="#deadlines">'), 'toc link');
assert(pc.includes('Year-end deadlines, all read 2026-12-01'), 'source line');
console.log('ok: 7 deadline rows re-derived, 7 tier pages agree');
