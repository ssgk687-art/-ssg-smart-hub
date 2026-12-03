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

    // Functional smoke tests for every remaining tool family.
    await page.locator('#toolGrid [data-tool="qr"]').click();
    await page.locator('#qrText').fill('https://example.com/ssg-qa');
    await page.locator('#makeQR').click();
    await page.waitForFunction(() => !!document.querySelector('#qrResult canvas, #qrResult img'), null, {timeout:10000}).catch(()=>{});
    record('QR code generates an image', await page.locator('#qrResult canvas, #qrResult img').count() > 0, await page.locator('#qrStatus').textContent());

    await page.locator('#toolGrid [data-tool="color"]').click();
    await page.locator('#colorPicker').fill('#ff0000');
    record('Color picker updates HEX and RGB values', (await page.locator('#hexColor').inputValue()).toLowerCase() === '#ff0000' && (await page.locator('#colorValues').textContent()).includes('255, 0, 0'));

    await page.locator('#toolGrid [data-tool="creator"]').click();
    await page.locator('#captionTopic').fill('browser testing');
    await page.locator('#makeCaption').click();
    record('Creator caption generator returns topic-based text', (await page.locator('#captionResult').textContent()).includes('browser testing'));
    await page.locator('#hashTopic').fill('travel tips');
    await page.locator('#makeHashtags').click();
    record('Creator hashtag generator returns hashtags', (await page.locator('#hashResult').textContent()).includes('#traveltips'));

    await page.locator('#toolGrid [data-tool="web"]').click();
    await page.locator('#unitValue').fill('1');
    await page.locator('#unitFrom').selectOption('km');
    await page.locator('#unitTo').selectOption('m');
    await page.locator('#convertUnit').click();
    record('Unit converter calculates kilometers to meters', (await page.locator('#unitResult').textContent()).includes('1000'));
    await page.locator('[data-web-tab="date"]').click();
    await page.locator('#dateStart').fill('2026-01-01');
    await page.locator('#dateEnd').fill('2026-01-11');
    await page.locator('#dateDiff').click();
    record('Date calculator returns correct day difference', (await page.locator('#dateResult').textContent()).includes('10'));
    await page.locator('[data-web-tab="case"]').click();
    await page.locator('#utilityText').fill('one\ntwo');
    await page.locator('#reverseText').click();
    record('Text utility reverses text', (await page.locator('#utilityResult').textContent()) === 'owt\neno');
    await page.locator('#utilityText').fill('b\na\nb');
    await page.locator('#sortLines').click();
    record('Text utility sorts lines', (await page.locator('#utilityResult').textContent()) === 'a\nb\nb');
    await page.locator('#removeDuplicates').click();
    record('Text utility removes duplicate lines', (await page.locator('#utilityResult').textContent()) === 'b\na');

    await page.locator('#toolGrid [data-tool="learning"]').click();
    record('Learning Center opens and contains guides', await page.locator('#tool-learning.active li').count() >= 4);

    await page.locator('#toolGrid [data-tool="pdf"]').click();
    await page.locator('#pdfInfoBtn').click();
    record('PDF information reports missing file instead of crashing', (await page.locator('#pdfInfoResult').textContent()).length > 0);
    await page.locator('#mergeBtn').click();
    record('PDF merge reports missing files instead of crashing', (await page.locator('#pdfMergeStatus').textContent()).length > 0);
    await page.locator('#extractBtn').click();
    record('PDF extraction reports missing file instead of crashing', (await page.locator('#pdfExtractStatus').textContent()).length > 0);

    await page.locator('#toolGrid [data-tool="text"]').click();
    await page.locator('#textInput').fill('hello WORLD');
    await page.locator('[data-case="upper"]').click();
    record('Text uppercase control transforms text', (await page.locator('#textInput').inputValue()) === 'HELLO WORLD');
    await page.locator('[data-case="lower"]').click();
    record('Text lowercase control transforms text', (await page.locator('#textInput').inputValue()) === 'hello world');
    await page.locator('#cleanText').click();
    record('Text clean control remains functional', (await page.locator('#textInput').inputValue()) === 'hello world');

    await page.setViewportSize({width:1280,height:900});
    await page.locator('#language').selectOption('ur');
    record('Urdu language option can be selected', await page.locator('#language').inputValue() === 'ur');
    await page.locator('#language').selectOption('hi');
    record('Hindi language option can be selected', await page.locator('#language').inputValue() === 'hi');
    await page.locator('#language').selectOption('en');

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
