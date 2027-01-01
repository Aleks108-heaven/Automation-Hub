#!/usr/bin/env node
// Phone and tablet test: node tests/e2e/mobile.js [--webkit] [--no-timing | --timing]
//   --webkit     use WebKit, the engine of Safari on iPhone (needs "npx playwright install webkit")
//   --no-timing  skip the slow-phone run; --timing does only that one (other work on the computer would distort it)
// Uses the same device emulation as Chrome DevTools (screen size, pixel density, touch, mobile user agent) for six devices, plus
// a slow-phone run (4x CPU throttling). Emulation is not a real device: it cannot show a phone's own fonts, keyboard or browser bars.
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium, webkit, devices } = require('playwright');
const has = f => process.argv.includes(f), safari = has('--webkit');

const hub = pathToFileURL(path.join(__dirname, '..', '..', '1-learning-hub', 'automation-hub.html')).href;
const DEVICES = [['iPhone SE', 'uk'], ['iPhone 15', 'en'], ['iPhone 15 landscape', 'pl'], ['Pixel 7', 'es'], ['Galaxy S9+', 'uk'], ['iPad Mini', 'pl']];
const results = [], errors = [];
const check = (name, ok, extra = '') => results.push({ name, ok: !!ok, extra });

async function onDevice(browser, name, lang) {
  const { defaultBrowserType, ...device } = devices[name];
  const ctx = await browser.newContext(device), p = await ctx.newPage();
  p.on('pageerror', e => errors.push(`${name}: ${e.message}`));
  p.on('console', m => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text())) errors.push(`${name}: ${m.text()}`); });
  const open = async r => { await p.goto(`${hub}?lang=${lang}#${r}`); await p.waitForTimeout(60); };

  await open('');
  const routes = await p.evaluate(() => ['', ...new Set([...document.querySelectorAll('#side a[href^="#"]')].map(a => a.getAttribute('href').slice(1)))]);
  const wide = [], small = [], tiny = [];
  for (const r of routes) {
    await open(r);
    const res = await p.evaluate(() => {
      const shown = e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
      const main = document.querySelector('main');
      return {
        over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        // WCAG 2.2 SC 2.5.8: at least 24 x 24 CSS px; links inside running text are exempt
        small: [...main.querySelectorAll('button, select, input:not([type=file]), [role=radio]')].filter(shown)
          .map(e => { const b = (e.closest('label') || e).getBoundingClientRect(); return [e.className || e.tagName, Math.round(b.width), Math.round(b.height)]; })
          .filter(x => x[1] < 24 || x[2] < 24).map(x => x.join(' ')),
        // fields under 16px make iOS Safari zoom the page on focus
        tiny: [...document.querySelectorAll('input:not([type=file]):not([type=checkbox]):not([type=radio]), select, textarea')].filter(shown)
          .filter(e => parseFloat(getComputedStyle(e).fontSize) < 16).map(e => e.id || e.className || e.tagName),
      };
    });
    if (res.over > 0) wide.push(`#${r || 'home'} +${res.over}px`);
    res.small.forEach(x => small.push(`#${r || 'home'} ${x}`));
    res.tiny.forEach(x => tiny.push(`#${r || 'home'} ${x}`));
  }
  check(`${name}: no sideways scrolling on ${routes.length} pages (${lang})`, !wide.length, wide.join(', '));
  check(`${name}: controls are at least 24 x 24px`, !small.length, [...new Set(small)].slice(0, 6).join(', '));

  // use it by touch: menu, quiz, flashcard, bug lab
  await open('');
  if (await p.locator('#menuBtn').isVisible()) {
    await p.locator('#menuBtn').tap(); await p.waitForTimeout(350);
    check(`${name}: the menu opens by touch`, await p.evaluate(() => document.querySelector('#side').getBoundingClientRect().left >= 0));
    await p.evaluate(() => { const s = document.querySelector('#search'); s && s.focus(); });
    const size = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('#search')).fontSize));
    check(`${name}: the search field does not make iOS zoom in`, size >= 16, `${size}px`);
    await p.locator('#side a[href="#playwright"]').tap(); await p.waitForTimeout(350);
    check(`${name}: choosing a page closes the menu`, await p.evaluate(() => location.hash === '#playwright' && document.querySelector('#side').getBoundingClientRect().right <= 0));
  } else await open('playwright');
  check(`${name}: text fields are at least 16px`, !tiny.length, [...new Set(tiny)].slice(0, 6).join(', '));
  await p.locator('#quiz .opt').first().tap();
  check(`${name}: a tap answers a quiz question`, await p.locator('#quiz .q__why').first().isVisible());
  await open('flashcards');
  await p.locator('#card').tap(); await p.waitForTimeout(200);
  check(`${name}: a tap turns the flashcard`, await p.locator('#card').evaluate(e => e.classList.contains('flipped')));
  await open('lab');
  await p.locator('main .ln').first().tap();
  check(`${name}: a tap marks a line in the bug lab`, await p.locator('main .ln.is-right').count() > 0);
  await ctx.close();
}

async function slowPhone(browser) {
  const { defaultBrowserType, ...device } = devices['Pixel 7'];
  const ctx = await browser.newContext(device), p = await ctx.newPage(), cdp = await ctx.newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.goto(hub); await p.waitForSelector('main h1');
  const first = await p.evaluate(() => performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd);
  check('slow phone (4x CPU throttling): the home page is ready within 5 s', first < 5000, `${Math.round(first)} ms`);
  const route = await p.evaluate(() => new Promise(done => { const t = performance.now(); location.hash = '#playwright'; requestAnimationFrame(function f() { document.querySelector('#quiz .opt') ? done(performance.now() - t) : requestAnimationFrame(f); }); }));
  check('slow phone: opening a module takes under 1 s', route < 1000, `${Math.round(route)} ms`);
  await ctx.close();
}

(async () => {
  const browser = await (safari ? webkit : chromium).launch();
  if (!has('--timing')) await Promise.all(DEVICES.map(([d, l]) => onDevice(browser, d, l)));
  if (!safari && !has('--no-timing')) await slowPhone(browser);   // alone, so the other pages do not distort the timing
  await browser.close();
  results.forEach(r => console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.extra ? '  ' + r.extra : ''}`));
  errors.forEach(e => console.log('ERROR ' + e));
  const bad = results.filter(r => !r.ok).length;
  console.log(`\n${results.length - bad}/${results.length} checks passed, ${errors.length} browser errors`);
  process.exit(bad || errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
