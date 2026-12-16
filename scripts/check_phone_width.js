// ponytail: opens every sitemap page in headless Chrome at 390 px (a phone) and fails if the page scrolls sideways
// or a class="cards" table is missing its labels. 2026-12-15: long source URLs had two guides scrolling sideways,
// one of them the most-read page, and no guard looked at a page's width.
// usage: node scripts/check_phone_width.js [local|live]
const { execFile } = require('child_process'), assert = require('assert'), fs = require('fs'), http = require('http'), path = require('path');
const R = path.join(__dirname, '..'), live = process.argv[2] === 'live', port = 9334, web = 8793;
const ROUTES = Object.fromEntries([...fs.readFileSync(R + '/worker.js', 'utf8').matchAll(/'(\/[^']*)':\s*'(\/[^']+\.html)'/g)].map(m => [m[1], m[2]]));
const paths = [...fs.readFileSync(R + '/sitemap.xml', 'utf8').matchAll(/<loc>https:\/\/alwayshave\.fun([^<]*)/g)].map(m => m[1]);
const server = http.createServer((q, s) => {
  const f = ROUTES[q.url] || (q.url === '/site.css' && q.url);
  if (!f) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': f.endsWith('.css') ? 'text/css' : 'text/html' }); s.end(fs.readFileSync(R + f));
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  if (!live) await new Promise(r => server.listen(web, '127.0.0.1', r));
  const chrome = execFile('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    ['--headless=new', `--remote-debugging-port=${port}`, '--no-first-run', '--user-data-dir=/tmp/chk-width', 'about:blank']);
  const bad = []; let cards = 0;
  try {
    let t; for (let i = 0; i < 40 && !t; i++) { try { t = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch { await sleep(250); } }
    const ws = new WebSocket(t.find(x => x.type === 'page').webSocketDebuggerUrl);
    let id = 0, loaded; const pending = {};
    const send = (method, params = {}) => new Promise(res => { pending[++id] = res; ws.send(JSON.stringify({ id, method, params })); });
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) pending[d.id](d.result); else if (d.method === 'Page.loadEventFired') loaded(); };
    await new Promise(r => ws.onopen = r);
    await send('Page.enable'); await send('Network.enable');
    await send('Network.setBlockedURLs', { urls: ['*/e/*'] });   // never reach live analytics
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    for (const p of paths) {
      const done = new Promise(r => loaded = r);
      await send('Page.navigate', { url: (live ? 'https://alwayshave.fun' : `http://127.0.0.1:${web}`) + p });
      await Promise.race([done, sleep(10000)]);
      const { result } = await send('Runtime.evaluate', { returnByValue: true, expression: `(() => { const T = [...document.querySelectorAll('table.cards')];
        return { h1: !!document.querySelector('h1'), felt: getComputedStyle(document.documentElement).getPropertyValue('--felt') !== '', sw: document.documentElement.scrollWidth,
          cards: T.length, bare: T.filter(t => !t.classList.contains('on') || [...t.rows].slice(1).some(r => [...r.cells].some(c => c.dataset.l === undefined))).length }; })()` });
      const v = result.value; cards += v.cards;
      if (!v.h1 || v.sw > 390 || v.bare || (!v.felt && p !== '/final-hand/')) bad.push(p + ' ' + JSON.stringify(v));
    }
    ws.close();
  } finally { chrome.kill(); server.close(); }
  assert(!bad.length, 'pages that fail at 390 px:\n' + bad.join('\n'));
  assert(cards >= 18, 'card tables found: ' + cards);
  console.log(`ok; ${paths.length} pages fit a 390 px phone, ${cards} card tables labelled`);
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
