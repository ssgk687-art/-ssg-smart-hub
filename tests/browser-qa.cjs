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

    // Real local image processing using a tiny synthetic PNG fixture.
    const pngBuffer = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=', 'base64');
    await page.locator('#imgFile').setInputFiles({name:'qa-pixel.png',mimeType:'image/png',buffer:pngBuffer});
    await page.waitForFunction(() => document.querySelector('#imgPreview img')?.naturalWidth > 0, null, {timeout:10000}).catch(()=>{});
    record('Image upload loads a real PNG preview', await page.locator('#imgPreview img').count() === 1 && (await page.locator('#imgStatus').textContent()).includes('Loaded'));
    await page.locator('#imgWidth').fill('2'); await page.locator('#imgHeight').fill('2'); await page.locator('#processImage').click();
    await page.waitForFunction(() => document.querySelector('#imgResult img')?.naturalWidth === 2, null, {timeout:10000}).catch(()=>{});
    record('Image resize creates a 2x2 output', (await page.locator('#imgResult').textContent()).includes('2 × 2'));
    await page.locator('[data-image-tab="compress"]').click(); await page.locator('#processImage').click();
    await page.waitForFunction(() => document.querySelector('#imgStatus')?.textContent.includes('processed successfully'), null, {timeout:10000}).catch(()=>{});
    record('Image compression creates JPEG output', (await page.locator('#imgResult').textContent()).includes('image/jpeg'));
    await page.locator('[data-image-tab="convert"]').click(); await page.locator('#imgFormat').selectOption('image/webp'); await page.locator('#processImage').click();
    await page.waitForFunction(() => document.querySelector('#imgStatus')?.textContent.includes('processed successfully'), null, {timeout:10000}).catch(()=>{});
    record('Image conversion creates WebP output', (await page.locator('#imgResult').textContent()).includes('image/webp'));
    await page.locator('[data-image-tab="crop"]').click(); await page.locator('#cropW').fill('1'); await page.locator('#cropH').fill('1'); await page.locator('#processImage').click();
    await page.waitForFunction(() => document.querySelector('#imgResult img')?.naturalWidth === 1, null, {timeout:10000}).catch(()=>{});
    record('Image crop creates a 1x1 output', (await page.locator('#imgResult').textContent()).includes('1 × 1'));
    await page.locator('[data-image-tab="background"]').click();
    await page.locator('#bgSourceFile').setInputFiles({name:'qa-pixel.png',mimeType:'image/png',buffer:pngBuffer});
    await page.waitForFunction(() => document.querySelector('#bgCanvas')?.width === 1 && document.querySelector('#bgStatus')?.textContent.includes('Loaded'), null, {timeout:10000}).catch(()=>{});
    record('Manual background editor loads the source image', await page.locator('#bgCanvas').evaluate(el=>el.width===1 && el.height===1));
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

    // Create a valid PDF in-browser and exercise actual local PDF operations.
    const pdfBase64 = await page.evaluate(async () => {
      if (!window.PDFLib) return '';
      const doc = await PDFLib.PDFDocument.create(); doc.addPage([200,200]);
      const bytes = await doc.save(); let binary=''; for (const b of bytes) binary += String.fromCharCode(b);
      return btoa(binary);
    });
    if (pdfBase64) {
      const pdfBuffer = Buffer.from(pdfBase64,'base64');
      await page.locator('#pdfInfoFile').setInputFiles({name:'qa-one-page.pdf',mimeType:'application/pdf',buffer:pdfBuffer});
      await page.locator('#pdfInfoBtn').click();
      await page.waitForFunction(()=>document.querySelector('#pdfInfoResult')?.textContent.includes('Pages:'),null,{timeout:10000}).catch(()=>{});
      record('PDF information reads a valid one-page PDF', (await page.locator('#pdfInfoResult').textContent()).includes('Pages: 1'));
      await page.locator('#pdfMergeFiles').setInputFiles([
        {name:'qa-a.pdf',mimeType:'application/pdf',buffer:pdfBuffer},
        {name:'qa-b.pdf',mimeType:'application/pdf',buffer:pdfBuffer}
      ]);
      const mergePromise=page.waitForEvent('download',{timeout:15000}).catch(()=>null);
      await page.locator('#mergeBtn').click(); const merged=await mergePromise;
      await page.waitForFunction(()=>document.querySelector('#pdfMergeStatus')?.textContent.includes('Merged 2 files'),null,{timeout:10000}).catch(()=>{});
      record('PDF merge creates a downloadable two-page PDF', !!merged && (await page.locator('#pdfMergeStatus').textContent()).includes('Merged 2 files'));
      await page.locator('#pdfExtractFile').setInputFiles({name:'qa-one-page.pdf',mimeType:'application/pdf',buffer:pdfBuffer});
      await page.locator('#pdfPages').fill('1');
      const extractPromise=page.waitForEvent('download',{timeout:15000}).catch(()=>null);
      await page.locator('#extractBtn').click(); const extracted=await extractPromise;
      await page.waitForFunction(()=>document.querySelector('#pdfExtractStatus')?.textContent.includes('Extracted 1 page'),null,{timeout:10000}).catch(()=>{});
      record('PDF extraction creates a downloadable selected page', !!extracted && (await page.locator('#pdfExtractStatus').textContent()).includes('Extracted 1 page'));
    } else record('PDF library loads for real-file tests', false, 'PDFLib CDN unavailable');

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
