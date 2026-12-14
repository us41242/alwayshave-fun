// ponytail: guards /players-cards-compared/#at-the-bar (Bing query "what does my players card at the bar earn", 2026-12-11 bucket).
// Re-derives the per-$1,000 video poker figures from the page's own PROGRAMS table and the Station bar-tab prices, then pins the quotes.
// usage: node scripts/check_at_the_bar.js <guides/players-cards-compared/index.html>
const fs = require('fs'), assert = require('assert');
const html = fs.readFileSync(process.argv[2], 'utf8');
const sec = html.split('id="at-the-bar"')[1].split('<h2')[0];
const P = eval(html.match(/const PROGRAMS = (\[[\s\S]*?\]);/)[1]);
const back = n => '$' + (1000 * P.find(p => p.name.startsWith(n)).vp * P.find(p => p.name.startsWith(n)).value).toFixed(2);
const row = n => sec.match(new RegExp('<tr><td>' + n + '[^<]*</td>.*?</tr>'))[0];
assert(row('Caesars Rewards').includes('<b>' + back('Caesars') + '</b>') && row('Caesars Rewards').includes('$0.50 as free play'), 'Caesars row');
assert(row('Wynn Rewards').includes('<b>' + back('Wynn') + ' or $0.50</b>'), 'Wynn row');
assert(row('Station Boarding Pass').includes('<b>' + back('Station') + '</b>'), 'Station row');
assert(row('Boyd Rewards').includes('<b>' + back('Boyd') + '</b>') && row('Boyd Rewards').includes('Sapphire'), 'Boyd row');
assert(row('MGM Rewards').includes('Not published'), 'MGM row');
// 9/6 and 8/5 Jacks or Better per $1,000; Station Gold 1,000 and Platinum 40,000 status credits at 30 per bar dollar.
assert(sec.includes('costs $' + (1000 * 0.0046).toFixed(2)) && sec.includes('it costs $' + Math.round(1000 * 0.027)), 'JoB costs');
const tab = c => '$' + Math.ceil(c / 30).toLocaleString('en-US');
assert(sec.split('<tr><td>Station</td>')[1].split('</tr>')[0].includes('Gold is ' + tab(1000) + ' of drinks, Platinum ' + tab(40000)), 'Station tab prices');
assert(html.includes('Platinum <b>$800</b>') && html.includes('Gold <b>$20</b>'), 'Station thresholds moved (50 per hotel dollar)');
for (const t of ['clearly marked with the different rate', 'based on game', 'not part of any players card', 'ask the bartender',
  'restaurants, bars, lounges and nightclubs', 'bars are not named', 'charged to your suite', 'cannot be retroactively added', '400 Tier Credits'])
  assert(sec.includes(t), 'copy missing ' + t);
assert(html.includes('<a href="#at-the-bar">'), 'toc link');
console.log('ok');
