const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  const results = [];
  const record = (name, pass, detail='') => results.push({ test: name, result: pass ? 'PASS' : 'FAIL', detail });
  try {
    const response = await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle', timeout: 30000 });
    record('Homepage responds successfully', !!response && response.status() === 200, String(response && response.status()));
    record('Correct page title', (await page.title()).includes('SSG SMART HUB'), await page.title());
    record('All eight categories render', await page.locator('#toolGrid .tool-card').count() === 8, 'Expected 8 category cards');
    record('App JavaScript initializes', await page.locator('#year').count() === 1 && await page.locator('#year').textContent() !== '', 'Footer year populated');
    await page.locator('#toolGrid [data-tool="text"]').click();
    record('Text tool opens', await page.locator('#tool-text.active').count() === 1);
    const textInput = page.locator('#textInput');
    if (await textInput.count()) {
      await textInput.fill('Hello world from browser QA');
      const stats = page.locator('#textStats');
      record('Text statistics update', (await stats.textContent()).length > 0);
    } else record('Text input is available', false, 'Missing #textInput');
    await page.locator('#toolGrid [data-tool="image"]').click();
    record('Image tool opens', await page.locator('#tool-image.active').count() === 1);
    await page.locator('#menuToggle').click();
    record('Mobile navigation opens', await page.locator('#menuToggle').getAttribute('aria-expanded') === 'true');
    const manifestHref = await page.locator('link[rel="manifest"]').getAttribute('href');
    const manifestResponse = await page.request.get(new URL(manifestHref, page.url()).href);
    record('Manifest loads from deployed base path', manifestResponse.ok(), manifestHref);
    if (manifestResponse.ok()) {
      const manifest = await manifestResponse.json();
      record('Manifest scope and start URL are relative', String(manifest.scope).startsWith('./') && String(manifest.start_url).startsWith('./'), JSON.stringify({scope:manifest.scope,start_url:manifest.start_url}));
      for (const icon of manifest.icons || []) {
        const iconResponse = await page.request.get(new URL(icon.src, page.url()).href);
        record('PWA icon loads: ' + icon.src, iconResponse.ok(), String(iconResponse.status()));
      }
    }
    const swHref = await page.evaluate(() => {
      const scripts = [...document.scripts].map(s => s.src);
      return scripts;
    });
    const appScript = swHref.find(x => x.endsWith('/assets/app.js'));
    record('App script loads under project path', !!appScript, String(appScript || 'not found'));
    await page.setViewportSize({width:1280,height:900});
    record('Desktop viewport renders category grid', await page.locator('#toolGrid .tool-card').count() === 8);
    record('No uncaught browser errors', errors.length === 0, errors.join(' | '));
  } catch (error) {
    record('QA execution completed without exception', false, error.stack || error.message);
  } finally {
    fs.mkdirSync('qa-artifacts', {recursive:true});
    fs.writeFileSync(path.join('qa-artifacts','browser-results.json'), JSON.stringify({results, browser_errors:errors}, null, 2));
    await page.screenshot({path:'qa-artifacts/homepage-mobile.png',fullPage:true}).catch(()=>{});
    await browser.close();
    console.log(JSON.stringify({results, browser_errors:errors}, null, 2));
    if (results.some(item => item.result === 'FAIL')) process.exitCode = 1;
  }
})();
