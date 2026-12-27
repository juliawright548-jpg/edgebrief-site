// Checks the built site, or a live one, in a real browser. Read-only: it follows no mailto links and sends nothing.
//   node .claude/skills/verify/check.js /tmp/edgebrief-build
//   node .claude/skills/verify/check.js https://edgebrief.us
const fs = require('fs'), http = require('http'), path = require('path');
const { chromium } = require('playwright');

const target = process.argv[2];
if (!target) { console.error('usage: check.js <build folder or URL>'); process.exit(2); }
const live = /^https?:/.test(target);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.txt': 'text/plain' };
const ADDRESS = '849 Fairmount Ave, Ste 200 #1246, Towson, MD 21286';
const problems = [];
const expect = (ok, message) => { if (!ok) problems.push(message); };

// Same URL rules as Cloudflare: /page serves page.html, unknown paths serve 404.html.
function serve(root) {
  return new Promise(done => {
    const server = http.createServer((req, res) => {
      const p = path.normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
      const file = [p, p + '.html', path.join(p, 'index.html')].map(f => path.join(root, f))
        .find(f => fs.existsSync(f) && fs.statSync(f).isFile());
      const send = file || path.join(root, '404.html');
      res.writeHead(file ? 200 : 404, { 'content-type': TYPES[path.extname(send)] || 'application/octet-stream' });
      res.end(fs.readFileSync(send));
    }).listen(0, '127.0.0.1', () => done(server));
  });
}

(async () => {
  const server = live ? null : await serve(path.resolve(target));
  const base = live ? target.replace(/\/$/, '') : `http://127.0.0.1:${server.address().port}`;
  const proxy = live && process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined;
  const browser = await chromium.launch({ proxy });
  const seen = new Set(), queue = ['/', '/thanks', '/404'];
  let dialogs = 0;

  async function open(url, width = 1280) {
    const page = await browser.newPage({ viewport: { width, height: 800 } });
    page.on('dialog', d => { dialogs++; d.dismiss(); });
    page.on('pageerror', e => problems.push(`${url}: script error: ${e.message}`));
    page.on('console', m => { if (/content security policy/i.test(m.text())) problems.push(`${url}: ${m.text()}`); });
    const res = await page.goto(base + url, { waitUntil: 'load' });
    return { page, status: res.status() };
  }

  // Every page reachable from the start pages: loads, fits a phone, carries the address, has no checkout.
  while (queue.length) {
    const url = queue.shift();
    if (seen.has(url)) continue;
    seen.add(url);
    const { page, status } = await open(url, 390);
    expect(status === 200 || url === '/404', `${url}: HTTP ${status}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${url}: scrolls sideways at 390px`);
    expect((await page.innerText('body')).includes(ADDRESS), `${url}: postal address missing`);
    expect(!/paypal\.com/i.test(await page.content()), `${url}: PayPal is back on the page (checkout is off)`);
    for (const href of await page.$$eval('a[href]', as => as.map(a => a.href))) {
      const u = new URL(href);
      if (u.origin === new URL(base).origin) queue.push(u.pathname.replace(/\.html$/, ''));
    }
    await page.close();
  }

  // Both price-test variants, and values that aren't a variant.
  const A = ['$99', '$199', '$299'], B = ['$129', '$249', '$299'];
  for (const [query, want] of [['', A], ['?v=b', B], ['?v=B', A], ['?v=%3Cscript%3Ealert(1)%3C/script%3E', A]]) {
    const { page } = await open('/' + query);
    const got = await page.$$eval('#plans .big', els => els.map(e => e.textContent));
    expect(got.join() === want.join(), `/${query}: prices ${got} instead of ${want}`);
    const links = await page.$$eval('#plans a.btn', as => as.map(a => decodeURIComponent(a.href)));
    expect(links.length === 3 && links.every((l, i) => l.startsWith('mailto:edgebrief.team@gmail.com') && l.includes(want[i] + '/mo')),
      `/${query}: plan buttons don't email the plan and price`);
    expect(links.every(l => l.includes('[b]') === (want === B)), `/${query}: plan emails carry the wrong price-test mark`);
    const hero = await page.$$eval('.hero a[href="#offer"]', as => as.map(a => a.innerText).join());
    expect(hero === '$39 a month for our first five customers', `/${query}: the $39 offer is missing at the top`);
    const ask = decodeURIComponent(await page.$eval('#ask', a => a.href));
    expect(ask.startsWith('mailto:edgebrief.team@gmail.com?subject=Free sample brief&body=') && ask.includes('Company website:'), `/${query}: the sample button doesn't open a filled-in email`);
    const offer = await page.$$eval('#offer', els => els.map(e => e.innerText).join());
    expect(/\$39 a month for our first five customers/.test(offer) && offer.includes('12 months'), `/${query}: the $39 founding offer is missing`);
    await page.close();
  }

  // Readers that don't run scripts must still see the plans and what we watch.
  const plain = await browser.newPage({ javaScriptEnabled: false });
  await plain.goto(base + '/');
  expect((await plain.$$eval('#plans .big', els => els.map(e => e.textContent))).join() === A.join(), '/: plan prices missing without scripts');
  expect(await plain.$$eval('#watch > div', els => els.length) === 8, '/: "What we watch" list missing without scripts');
  await plain.close();

  // Hostile text in the address bar must stay text.
  const { page } = await open('/thanks?plan=%22%3E%3Cimg%20src=x%20onerror=alert(1)%3E%26bcc=x@example.com&sub=%0Abcc:x@example.com%26bcc=x@example.com');
  expect(await page.$$eval('img', i => i.length) === 0, '/thanks: injected markup was rendered');
  const mail = await page.getAttribute('#mail', 'href');
  expect(!/[\r\n]/.test(mail) && !/[?&]bcc=/i.test(mail), '/thanks: a link can add email headers');
  expect(dialogs === 0, 'injected script ran');

  await browser.close();
  if (server) server.close();
  console.log(`Checked ${seen.size} pages and 4 price links on ${live ? target : 'the local build'}.`);
  console.log(problems.length ? problems.map(p => 'PROBLEM ' + p).join('\n') : 'No problems found.');
  process.exit(problems.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
