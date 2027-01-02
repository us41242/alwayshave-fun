// ponytail: guards /players-cards-compared/#deadlines (2026-12-01) — when each program's count closes,
// restarts, and how long the tier it sets runs. Every cell is re-derived from one rule per program,
// and each tier page must still state the rule the row was built from, so a changed tier page fails here.
// Rolled 2027-01-01: five rows are the counts that opened that day; Resorts World (January 4) and the Venetian
// (end of February) are still on the 2026 count, so each row carries its own year until those two close.
// No program prints the end date of a tier, so every cell in the last column must carry its condition.
// usage: node scripts/check_deadlines.js <players-cards> <caesars-diamond> <mgm> <wynn> <boyd> <station> <rw> <venetian>
const fs = require('fs'), assert = require('assert');
const [pc, dia, mgm, wynn, boyd, stn, rw, ven] = process.argv.slice(2).map(f => fs.readFileSync(f, 'utf8'));
const text = h => h.replace(/<[^>]+>/g, '').replace(/&rsquo;/g, '’').replace(/&ldquo;|&rdquo;/g, '"').replace(/&sect;/g, '§').replace(/\s+/g, ' ').trim();
const sec = pc.split('id="deadlines"')[1].split('<h2')[0];

const M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const D = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
const fmt = d => `${M[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
const next = d => { const n = new Date(d.getTime() + 864e5); return `${M[n.getUTCMonth()]} ${n.getUTCDate()}`; };
const lastOfFeb = y => new Date(Date.UTC(y, 2, 0));
const Y = 2026;                                   // the count Resorts World and the Venetian are still on
const R = Y + 1;                                  // the count the other five opened on January 1, 2027
const from = 'From the day you reach it to ';
// a tier page states the rule with the years of the count it was written for: take the rule, check the year gap
const span = (re, gap) => h => { const m = text(h).match(re); return !!m && +m[2] - +m[1] === gap; };
const says = s => h => text(h).includes(s);

// program -> [close date, close suffix, "the tier it sets runs" (derived), the condition the cell must carry, tier page, rule that page must still state]
const ROWS = {
  'Caesars Rewards': [D(R, 12, 31), '', `February 1, ${R + 1} to January 31, ${R + 2}`, ', if Caesars keeps its February-to-January benefit year', dia, says('Tier Credits reset to 0 on January 1')],
  'MGM Rewards': [D(R, 12, 31), '', `${from}January 31, ${R + 2}`, ' under rule 17 of its Program Rules, "unless otherwise indicated by MGM"', mgm, span(/benefit year February 1, (\d{4}) to January 31, (\d{4})/, 1)],
  'Wynn Rewards': [D(R, 12, 31), '', `${from}January 31, ${R + 2}`, ' under §29 of its terms as they stand', wynn, span(/earned in (\d{4}) runs through the end of January (\d{4})/, 2)],
  'Boyd Rewards': [D(R, 12, 31), '', `${from}the end of ${R + 1}`, ' at least', boyd, says('kept for the rest of that year and all of the next')],
  'Station Boarding Pass': [D(R, 6, 30), ' (January to June period)', `The next six months, to ${fmt(D(R, 12, 31))}`, ', by its Boarding Pass page. Its FAQ calls the credits "Earned annually" (both wordings), so ask at the desk.', stn, says('status earned in a period is kept for the next six months')],
  'Resorts World': [D(Y + 1, 1, 4), '', `${from}${fmt(D(Y + 2, 1, 4))}`, ' under today’s rules. Genting Rewards becomes Resorts World Rewards on February 1, 2027, and the new rules are not out yet.', rw, says(`holds through ${fmt(D(Y + 2, 1, 4))}`)],
  'Venetian Rewards': [lastOfFeb(Y + 1), '', `${from}the end of February ${Y + 2}`, ' under its tier year rule (March 1 to the last day of February)', ven, says('reset to zero on March 1')],
};
const rows = [...sec.split('<table id="dl">')[1].split('</table>')[0].matchAll(/<tr><td>(.*?)<\/td><td>(.*?)<\/td><td>(.*?)<\/td><\/tr>/g)]
  .map(m => m.slice(1, 4).map(text));
assert.equal(rows.length, 7, 'seven programs');
const restarts = {};
for (const [name, close, runs] of rows) {
  const r = ROWS[name]; assert(r, 'unknown program ' + name);
  assert.equal(close, fmt(r[0]) + r[1], name + ' close');
  (restarts[next(r[0])] = restarts[next(r[0])] || []).push(name);
  assert(r[3].trim().length > 3, name + ': an end date no program prints needs its condition');
  assert.equal(runs, r[2] + r[3], name + ' tier runs');
  assert(r[5](r[4]), name + ': tier page no longer states the rule this row was built from');
  delete ROWS[name];
}
assert.equal(Object.keys(ROWS).length, 0, 'row missing');

// prose: the restart sentence and the lede count from the rows, and the Wynn example from the same rule
const t = text(sec);
assert.deepEqual([restarts['January 1'].length, restarts['July 1'], restarts['January 5'], restarts['March 1']], [4, ['Station Boarding Pass'], ['Resorts World'], ['Venetian Rewards']]);
const rolled = rows.filter(r => / 2027/.test(r[1]) && !/^(January 4|February)/.test(r[1])).length;   // counts that opened January 1, 2027
assert.equal(rolled, restarts['January 1'].length + restarts['July 1'].length); assert.equal(rolled, 5);
assert(t.includes('Each count restarts at zero the day after it closes. Five did on January 1, 2027, and Station’s next restart is July 1 by the six-month periods on its Boarding Pass page. Resorts World restarts on January 5 and the Venetian on March 1.'));
assert(t.includes('Five of the seven programs on this page stopped counting for 2026 on December 31 and opened a new count on January 1, 2027'));
assert(t.includes(`the count it opened on January 1 closes on ${fmt(D(R, 6, 30))}`));
// the tiers the closed (Y) counts set: the same rules, one year back
assert(t.includes(`at Caesars, February 1, ${Y + 1} to January 31, ${Y + 2}, the benefit year its ${Y} pages give; at MGM and Wynn, to January 31, ${Y + 2}; at Boyd, to at least the end of ${Y + 1}; at Station, for its July to December period, to ${fmt(D(Y + 1, 6, 30))} by its Boarding Pass page`));
assert(t.includes('Two programs give some of the old balance back. Boyd carries over a capped slice from Sapphire up') && text(boyd).includes('with a capped carryover from Sapphire up'));
// 12-16: MGM's rollover was missing here for two weeks (nobody had read its Milestones page). Three pages must agree.
assert(t.includes('MGM adds 7,500 Tier Credits to your 2027 count if you earned 50,000 in 2026, or 25,000 if you earned 125,000') && text(boyd).includes('7,500 at 50,000 earned, 25,000 at 125,000'));
assert(text(mgm).includes('If you earned 125,000 you start with 25,000') && text(mgm).includes('yours from that day') && !/nothing carries over:|Only Boyd carries/.test(text(mgm) + t));
// MGM published the rollover for 2026 into 2027 only (Milestones page, read 2027-01-01)
assert(t.includes('MGM published that rollover for the 2026 count only: on January 1, 2027 its Milestones page said of 2027 "More details coming soon" and printed no rollover into 2028'));
const months = (a, b) => (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth() + (b.getUTCDate() - a.getUTCDate()) / 31;
const early = months(D(R, 1, 2), D(R + 2, 1, 31)), late = months(D(R, 12, 30), D(R + 2, 1, 31));
assert.equal(Math.floor(late), 13); assert(early > 24.9 && early < 25);
assert(t.includes(`So, while that rule stands, Wynn Platinum reached on January 2, ${R} runs almost 25 months, to January 31, ${R + 2}`));
assert(t.includes(`Reached on December 30, ${R} it runs 13, to the same day, for the same 7,000 Tier Credits`));
assert(t.includes('MGM, Boyd and the Venetian work the same way') && t.includes('Resorts World does too under today’s rules, but Genting Rewards becomes Resorts World Rewards on February 1, 2027'));
assert(text(wynn).includes('Platinum is 7,000 Tier Credits'), 'Wynn Platinum threshold');
// MGM: $18,750 = 75,000 Tier Credits at 4 per $1; the Accelerator price is the MGM page's own
assert.equal(75000 / 4, 18750);
assert(t.includes('Gold one $10,000 day instead of $18,750 of spend') && text(mgm).includes('$10,000 for Gold in one day'));
for (const p of ['Resorts World counts until January 4, 2027 and the Venetian until the end of February', 'first read on 2026-12-01',
  'caesars.com would not load for us that day', 'each is the program’s rule applied to the count beside it, and it holds only while the rule does',
  'earned 1,250 Tier Credits in December, which extends it to January 31, 2028', 'needed 300,000 Tier Credits by December 31, 2026',
  'December 14 to 20, 2026', 'on or before January 4', 'no later than January 30', 'read again on 2027-01-01, now runs it to March 31, 2027',
  `holds the tier to January 31, ${R + 2} under MGM’s rule 17`, `held longest under the rules in the table: to January 31, ${R + 2} at Wynn and MGM, and to at least the end of ${R + 1} at Boyd`,
  'don’t say how soon a mid-year upgrade shows'])
  assert(t.includes(p), 'copy missing: ' + p);
assert(!/stop counting on|closes to new members|What else ends with the year|plain rule for December/.test(t), 'a 2026-close sentence is back');
assert(pc.includes('<a href="#deadlines">when Tier Credits reset</a>'), 'toc link');
assert(pc.includes('Tier Credit reset dates, first read 2026-12-01. Re-read 2027-01-01'), 'source line');
console.log('ok: 7 deadline rows re-derived, 7 tier pages agree');
