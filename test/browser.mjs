// Real-browser check. Usage: node test/browser.mjs <url> ; needs puppeteer-core and a Chrome binary (CHROME=/path).
import puppeteer from 'puppeteer-core';
const url = process.argv[2] || 'http://localhost:8080/';
const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'], headless: 'new' });
let fail = 0; const ok = (n, c, d) => { if (!c) fail++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' -> ' + d)); };
for (const w of [390, 1280]) {
  const p = await b.newPage(); await p.setViewport({ width: w, height: 900 });
  await p.goto(url, { waitUntil: 'networkidle2' });
  const st = () => p.evaluate(() => ({ lang: document.documentElement.lang, dir: document.documentElement.dir, h1: document.querySelector('h1').textContent, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
    navFirstLeft: document.querySelector('.top nav a').getBoundingClientRect().left, brandLeft: document.querySelector('.brand').getBoundingClientRect().left, brandRight: document.querySelector('.brand').getBoundingClientRect().right, heroAlign: getComputedStyle(document.querySelector('.hero')).direction }));
  const en = await st();
  ok(`${w}: starts English, ltr`, en.lang === 'en' && en.dir === 'ltr' && /Gentle/.test(en.h1), JSON.stringify(en));
  ok(`${w}: no horizontal overflow (en)`, en.sw <= en.cw, `${en.sw}>${en.cw}`);
  await p.click('#lang-toggle');
  const ar = await st();
  ok(`${w}: switch gives Arabic, rtl`, ar.lang === 'ar' && ar.dir === 'rtl' && /[\u0600-\u06FF]/.test(ar.h1), JSON.stringify(ar));
  ok(`${w}: no horizontal overflow (ar)`, ar.sw <= ar.cw, `${ar.sw}>${ar.cw}`);
  ok(`${w}: layout mirrors (brand hugs the left edge in ltr and the right edge in rtl)`, en.brandLeft <= 24 && ar.brandRight >= w - 24, `ltr brand left=${en.brandLeft}, rtl brand right=${ar.brandRight}, width ${w}`);
  await p.screenshot({ path: `/downloads/rtl-ar-${w}.png`, fullPage: true });
  await p.reload({ waitUntil: 'networkidle2' });
  const re = await st(); ok(`${w}: Arabic survives a reload (this browser only)`, re.lang === 'ar' && re.dir === 'rtl', JSON.stringify(re));
  await p.type('input[name=name]', 'Sara'); await p.type('input[name=phone]', '0100 111 2222');
  await p.click('button[type=submit]');
  const msg = await p.$eval('#form-result', e => e.textContent);
  ok(`${w}: form shows the prepared request in Arabic, sends nothing`, /لم يُرسل/.test(msg) && /Sara/.test(msg), msg);
  await p.click('#lang-toggle');
  const msg2 = await p.$eval('#form-result', e => e.textContent);
  ok(`${w}: switching language clears the stale result`, msg2 === '', msg2);
  await p.screenshot({ path: `/downloads/rtl-en-${w}.png`, fullPage: true });
  await p.close();
}
await b.close(); console.log(fail ? 'FAILED' : 'ALL PASS'); process.exit(fail ? 1 : 0);
