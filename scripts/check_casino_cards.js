// ponytail: guards /players-cards-compared/#credit-cards. Re-derives every tier price from the cards' earn rules (read 2026-12-16)
// and checks that the MGM and Caesars pages still state the same rules.
// usage: node scripts/check_casino_cards.js <players-cards> <mgm> <caesars-diamond>
const fs = require('fs'), assert = require('assert');
const [pc, mgm, dia] = process.argv.slice(2, 5).map(f => fs.readFileSync(f, 'utf8'));
const sec = pc.split('<h2 id="credit-cards"')[1].split('<h2')[0];
const cells = n => sec.split('<tr><td>' + n + '</td>')[1].split('</tr>')[0].replace(/<[^>]+>/g, '|');
const $ = n => '$' + n.toLocaleString('en-US');
// MGM: card credits only, Gold 75,000
const GOLD = 75000;
assert(cells('MGM Rewards Mastercard').includes($(GOLD / 3)) && cells('MGM Rewards Mastercard').includes($(GOLD)), 'MGM no-fee');
assert(cells('MGM Rewards Iconic Mastercard').includes($(GOLD / 6)), 'Iconic');
// Caesars: lumps per calendar year, plus 1 per $1 at Caesars
const lump = { none: [[5000, 2500]], prestige: [[5000, 2500], [10000, 2500], [50000, 15000]] };
const reach = (card, goal, base) => { for (let x = 0; x <= 100000; x += 100) if (x * base + lump[card].reduce((t, [a, b]) => t + (x >= a ? b : 0), 0) >= goal) return x; return null; };
assert(cells('Caesars Rewards Visa').includes('Diamond at |' + $(reach('none', 15000, 1))), 'Visa Diamond');
assert(reach('none', 5000, 0) === null && cells('Caesars Rewards Visa').includes('No tier'), 'Visa elsewhere');
const pr = cells('Caesars Rewards Prestige Visa');
assert(pr.includes('Diamond at |' + $(reach('prestige', 15000, 1))), 'Prestige Diamond at Caesars');
assert(pr.includes('Platinum at ' + $(reach('prestige', 5000, 0)) + ', Diamond at ' + $(reach('prestige', 15000, 0))), 'Prestige elsewhere');
// sibling pages agree
assert(mgm.includes('<b>$25,000</b> of MGM charges on the no-fee card or <b>$12,500</b>') && mgm.includes('set your tier to Pearl automatically'), 'MGM page moved');
assert(dia.includes('It takes $10,000 in a calendar year') && dia.includes('<tr><td>$50,000</td><td>2,500</td><td><b>20,000</b></td>'), 'Caesars page moved');
assert(sec.includes('We earn nothing from any card here') && !/href="https?:/.test(sec), 'disclosure, no application links');
assert(pc.includes('<a href="#credit-cards">'), 'toc');
console.log('ok   casino credit cards');
