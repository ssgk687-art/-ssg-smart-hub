import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';

const root = process.cwd();
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8'
};
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    let target = pathname === '/' ? path.join(root, 'index.html') : path.resolve(root, '.' + pathname);
    if (!target.startsWith(root + path.sep) && target !== path.join(root, 'index.html')) {
      res.writeHead(403).end('Forbidden');
      return;
    }
    if (pathname === '/') target = path.join(root, 'index.html');
    else if ((await stat(target).catch(() => null))?.isDirectory()) target = path.join(target, 'index.html');
    const body = await readFile(target);
    res.writeHead(200, { 'content-type': mime[path.extname(target)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
});
await new Promise((resolve) => server.listen(4173, '127.0.0.1', resolve));

let browser;
try {
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
  await page.locator('#year').waitFor();
  assert.match(await page.title(), /SSG SMART HUB/);
  console.log('PASS: homepage loads and app initializes');

  await page.locator('button[data-page="tools"]').click();
  await page.locator('.tool-card[data-tool="text"]:visible').first().click();
  await page.locator('#textInput').fill('hello world. this is a test.');
  assert.match(await page.locator('#textStats').innerText(), /Words:\s*6/);
  await page.locator('[data-case="upper"]').click();
  assert.equal(await page.locator('#textInput').inputValue(), 'HELLO WORLD. THIS IS A TEST.');
  console.log('PASS: tool navigation, text statistics and uppercase');

  await page.locator('#language').selectOption('ur');
  assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
  await page.locator('#language').selectOption('hi');
  assert.equal(await page.locator('html').getAttribute('dir'), 'ltr');
  await page.locator('#language').selectOption('en');
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  console.log('PASS: Urdu RTL, Hindi LTR and English language switching');

  await page.locator('button[data-page="tools"]').click();
  await page.locator('.tool-card[data-tool="web"]:visible').first().click();
  await page.locator('#unitValue').fill('1');
  await page.locator('#unitFrom').selectOption('km');
  await page.locator('#unitTo').selectOption('mi');
  await page.locator('#convertUnit').click();
  assert.match(await page.locator('#unitResult').innerText(), /0\.621371/);
  await page.locator('#unitFrom').selectOption('km');
  await page.locator('#unitTo').selectOption('kg');
  await page.locator('#convertUnit').click();
  assert.match(await page.locator('#unitResult').innerText(), /same measurement group/);
  console.log('PASS: unit conversion');

  await page.locator('button[data-page="tools"]').click();
  const categories = ['image','pdf','text','qr','color','creator','web','learning'];
  assert.equal(await page.locator('#toolGrid .tool-card').count(), 8, 'Expected all eight tool categories');
  for (const category of categories) {
    await page.locator('.tool-card[data-tool="' + category + '"]:visible').first().click();
    assert.equal(await page.locator('#tool-' + category).getAttribute('class').then(v => v.includes('active')), true, 'Category did not open: ' + category);
    await page.locator('#tool-' + category + ' [data-close]').click();
  }
  console.log('PASS: all eight tool categories open and close');

  await page.locator('.tool-card[data-tool="color"]:visible').first().click();
  await page.locator('#hexColor').fill('#ff0000');
  assert.match(await page.locator('#colorValues').innerText(), /RGB:\s*255,\s*0,\s*0/);
  assert.match(await page.locator('#colorValues').innerText(), /HSL:\s*0°,\s*100%,\s*50%/);
  console.log('PASS: HEX to RGB and HSL color conversion');

  await page.locator('#tool-color [data-close]').click();
  await page.locator('.tool-card[data-tool="creator"]:visible').first().click();
  await page.locator('#captionTopic').fill('Testing');
  await page.locator('#makeCaption').click();
  assert.match(await page.locator('#captionResult').innerText(), /Testing/);
  await page.locator('#hashTopic').fill('Smart Tools');
  await page.locator('#makeHashtags').click();
  assert.match(await page.locator('#hashResult').innerText(), /#smarttools/i);
  console.log('PASS: creator captions and hashtags');

  await page.locator('#tool-creator [data-close]').click();
  await page.locator('.tool-card[data-tool="web"]:visible').first().click();
  await page.locator('[data-web-tab="date"]').click();
  await page.locator('#dateStart').fill('2026-01-01');
  await page.locator('#dateEnd').fill('2026-01-31');
  await page.locator('#dateDiff').click();
  assert.match(await page.locator('#dateResult').innerText(), /30 day/);
  await page.locator('[data-web-tab="case"]').click();
  await page.locator('#utilityText').fill('alpha\nbeta\nalpha');
  await page.locator('#removeDuplicates').click();
  assert.equal(await page.locator('#utilityResult').innerText(), 'alpha\nbeta');
  await page.locator('[data-web-tab="date"]').click();
  await page.locator('#addDate').fill('2026-01-01');
  await page.locator('#addDays').fill('30');
  await page.locator('#addDateBtn').click();
  assert.equal(await page.locator('#addDateResult').innerText(), '2026-01-31');
  await page.locator('#addDays').fill('1.5');
  await page.locator('#addDateBtn').click();
  assert.match(await page.locator('#addDateResult').innerText(), /whole number of days/);
  await page.locator('[data-web-tab="case"]').click();
  await page.locator('#utilityText').fill('abc\nxyz');
  await page.locator('#reverseText').click();
  assert.equal(await page.locator('#utilityResult').innerText(), 'zyx\ncba');
  await page.locator('#sortLines').click();
  assert.equal(await page.locator('#utilityResult').innerText(), 'abc\nxyz');
  console.log('PASS: date calculator and duplicate-line utility');

  await page.locator('#tool-web [data-close]').click();
  await page.locator('.tool-card[data-tool="image"]:visible').first().click();
  const onePixelPng = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADUlEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC', 'base64');
  await page.locator('#imgFile').setInputFiles({ name: 'smoke.png', mimeType: 'image/png', buffer: onePixelPng });
  await page.locator('#imgPreview img').waitFor({ timeout: 10000 });
  await page.locator('#imgWidth').fill('2');
  await page.locator('#imgHeight').fill('2');
  await page.locator('#processImage').click();
  await page.locator('#imgResult img').waitFor({ timeout: 10000 });
  assert.match(await page.locator('#imgResult').innerText(), /2 × 2/);
  console.log('PASS: image upload, preview, resize and output');
  for (const mode of ['compress','convert','crop']) {
    await page.locator('[data-image-tab="' + mode + '"]').click();
    if (mode === 'compress') {
      await page.locator('#imgMaxWidth').fill('1');
      await page.locator('#imgQuality').fill('75');
    } else if (mode === 'convert') {
      await page.locator('#imgFormat').selectOption('image/webp');
    } else {
      await page.locator('#cropX').fill('0');
      await page.locator('#cropY').fill('0');
      await page.locator('#cropW').fill('1');
      await page.locator('#cropH').fill('1');
    }
    const expected = mode === 'compress' ? '.jpg' : mode === 'convert' ? '.webp' : '.png';
    await page.locator('#processImage').click();
    await page.waitForFunction(suffix => document.querySelector('#imgResult a')?.getAttribute('download')?.endsWith(suffix), expected);
    assert.ok((await page.locator('#imgResult a').getAttribute('download')).endsWith(expected), mode + ' output filename/format mismatch');
  }
  await page.locator('[data-image-tab="crop"]').click();
  await page.locator('#cropW').fill('2');
  await page.locator('#cropH').fill('2');
  await page.locator('#processImage').click();
  assert.match(await page.locator('#imgStatus').innerText(), /Crop rectangle must fit inside the original image/);
  console.log('PASS: image compression, WebP conversion, crop output and invalid crop rejection');
  await page.locator('[data-image-tab="background"]').click();
  await page.locator('#bgSourceFile').setInputFiles({ name: 'background.png', mimeType: 'image/png', buffer: onePixelPng });
  await page.waitForFunction(() => document.querySelector('#bgStatus').innerText.includes('Loaded 1 × 1'));
  await page.locator('#bgCanvas').click({ position: { x: 0, y: 0 } });
  await page.locator('#bgUndo').click();
  await page.locator('#bgRedo').click();
  await page.locator('#bgUseColor').check();
  await page.locator('#bgColor').fill('#00ff00');
  const [transparentDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#downloadTransparent').click()
  ]);
  assert.equal(transparentDownload.suggestedFilename(), 'ssg-transparent-background.png');
  const transparentPath = await transparentDownload.path();
  const transparentBytes = await (await import('node:fs/promises')).readFile(transparentPath);
  assert.deepEqual([...transparentBytes.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  const [backgroundJpg] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#downloadJPG').click()
  ]);
  assert.equal(backgroundJpg.suggestedFilename(), 'ssg-background-edited.jpg');
  console.log('PASS: manual background erase/restore history, color replacement and PNG/JPG exports');



  await page.locator('button[data-page="tools"]').click();
  await page.locator('.tool-card[data-tool="qr"]:visible').first().click();
  await page.locator('#qrText').fill('https://example.com');
  await page.locator('#makeQR').click();
  await page.locator('#qrResult canvas:visible, #qrResult img:visible').first().waitFor({ timeout: 15000 });
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 15000 }),
    page.locator('#downloadQR').click()
  ]);
  const filePath = await download.path();
  assert.ok(filePath, 'QR download did not produce a file');
  const { readFile: readDownloaded } = await import('node:fs/promises');
  const png = await readDownloaded(filePath);
  assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], 'QR download is not a valid PNG');
  console.log('PASS: QR generation and PNG download');

  const pdfBytes = await page.evaluate(async () => {
    const doc = await PDFLib.PDFDocument.create();
    doc.addPage([300, 300]);
    doc.setTitle('SSG SMART HUB smoke test');
    return Array.from(await doc.save());
  });
  const pdfBuffer = Buffer.from(pdfBytes);
  await page.locator('#tool-qr [data-close]').click();
  await page.locator('.tool-card[data-tool="pdf"]:visible').first().click();
  await page.locator('#pdfInfoFile').setInputFiles({ name: 'sample.pdf', mimeType: 'application/pdf', buffer: pdfBuffer });
  await page.locator('#pdfInfoBtn').click();
  await page.waitForFunction(() => document.querySelector('#pdfInfoResult').innerText.includes('Pages: 1'));
  assert.match(await page.locator('#pdfInfoResult').innerText(), /SSG SMART HUB smoke test/);
  await page.locator('#pdfMergeFiles').setInputFiles([
    { name: 'first.pdf', mimeType: 'application/pdf', buffer: pdfBuffer },
    { name: 'second.pdf', mimeType: 'application/pdf', buffer: pdfBuffer }
  ]);
  const [merged] = await Promise.all([
    page.waitForEvent('download', { timeout: 15000 }),
    page.locator('#mergeBtn').click()
  ]);
  assert.equal(merged.suggestedFilename(), 'ssg-merged.pdf');
  assert.match(await page.locator('#pdfMergeStatus').innerText(), /Merged 2 files \(2 pages\)/);
  await page.locator('#pdfExtractFile').setInputFiles({ name: 'sample.pdf', mimeType: 'application/pdf', buffer: pdfBuffer });
  await page.locator('#pdfPages').fill('1');
  const [extracted] = await Promise.all([
    page.waitForEvent('download', { timeout: 15000 }),
    page.locator('#extractBtn').click()
  ]);
  assert.equal(extracted.suggestedFilename(), 'ssg-extracted-pages.pdf');
  assert.match(await page.locator('#pdfExtractStatus').innerText(), /Extracted 1 page/);
  await page.locator('#pdfPages').fill('0');
  await page.locator('#extractBtn').click();
  await page.waitForFunction(() => document.querySelector('#pdfExtractStatus').innerText.includes('Page range must be between 1 and 1'));
  assert.match(await page.locator('#pdfExtractStatus').innerText(), /Page range must be between 1 and 1/);
  await page.locator('#pdfOpenFile').setInputFiles({ name: 'open.pdf', mimeType: 'application/pdf', buffer: pdfBuffer });
  const [pdfPopup] = await Promise.all([
    page.context().waitForEvent('page'),
    page.locator('#openPdfBtn').click()
  ]);
  assert.ok(pdfPopup && !pdfPopup.isClosed(), 'Open PDF action did not create a browser tab');
  await pdfPopup.close();
  await page.locator('#pdfInfoFile').setInputFiles({ name: 'bad.pdf', mimeType: 'application/pdf', buffer: Buffer.from('not a pdf file') });
  await page.locator('#pdfInfoBtn').click();
  await page.waitForFunction(() => document.querySelector('#pdfInfoResult').innerText.includes('valid PDF header'));
  console.log('PASS: PDF metadata, merge, extraction and invalid-file rejection');

  await page.locator('button[data-footer-page="privacy"]').click();
  assert.ok((await page.locator('#page-privacy').getAttribute('class')).includes('active'));
  console.log('PASS: privacy policy footer navigation');

  for (const pageName of ['about','contact','privacy','terms','disclaimer','cookies']) {
    await page.locator('button[data-footer-page="' + pageName + '"]').click();
    assert.ok((await page.locator('#page-' + pageName).getAttribute('class')).includes('active'), 'Footer page failed: ' + pageName);
  }
  console.log('PASS: all six information and policy pages navigate');

  const contactLink = page.locator('#page-contact a[href="mailto:Muhammadfaizan22f@gmail.com"]');
  assert.equal(await contactLink.count(), 1, 'Contact page must expose the configured support email');
  assert.equal(await page.locator('footer a[href="mailto:Muhammadfaizan22f@gmail.com"]').count(), 1, 'Footer support email link is missing');
  await page.locator('button[data-footer-page="privacy"]').click();
  assert.equal(await page.locator('#page-privacy a[href="mailto:Muhammadfaizan22f@gmail.com"]').count(), 1, 'Privacy policy contact email is missing');
  await page.locator('#language').selectOption('ur');
  assert.match(await page.locator('#page-contact').innerText(), /سپورٹ کے لیے ای میل کریں/);
  assert.match(await page.locator('#page-privacy').innerText(), /نجی Owner Control Center/);
  await page.locator('#language').selectOption('hi');
  assert.match(await page.locator('#page-contact').innerText(), /सहायता के लिए ईमेल करें/);
  assert.match(await page.locator('#page-privacy').innerText(), /निजी Owner Control Center/);
  await page.locator('#language').selectOption('en');
  console.log('PASS: support email links and contact localization in English, Urdu and Hindi');


  await page.goto('http://127.0.0.1:4173/owner/', { waitUntil: 'domcontentloaded' });
  await page.locator('#launchProgress').waitFor();
  assert.match(await page.locator('body').innerText(), /Access protection required/);
  assert.equal(await page.locator('#launchChecks .check').count(), 22);
  assert.equal(await page.locator('#ownerEmail').getAttribute('href'), 'mailto:Muhammadfaizan22f@gmail.com');
  assert.match(await page.locator('#ownerEmailStatus').innerText(), /Pending/);
  await page.locator('button[data-tab="finance"]').click();
  await page.locator('#entryAmount').fill('12.50');
  await page.locator('#entryNote').fill('Smoke test');
  await page.locator('#financeForm button[type="submit"]').click();
  assert.match(await page.locator('#financeRows').innerText(), /Smoke test/);
  assert.match(await page.locator('#sumIncome').innerText(), /12[.,]50/);
  await page.locator('button[data-tab="calendar"]').click();
  await page.locator('#taskTitle').fill('Browser smoke task');
  await page.locator('#taskForm button[type="submit"]').click();
  assert.match(await page.locator('#taskRows').innerText(), /Browser smoke task/);
  await page.getByRole('checkbox', { name: 'Mark task done: Browser smoke task' }).check();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('#launchProgress').waitFor();
  await page.locator('button[data-tab="finance"]').click();
  assert.match(await page.locator('#financeRows').innerText(), /Smoke test/);
  await page.locator('button[data-tab="calendar"]').click();
  assert.equal(await page.getByRole('checkbox', { name: 'Mark task done: Browser smoke task' }).isChecked(), true);
  console.log('PASS: owner finance, task and checklist data persist across page reload');
  await page.locator('button[data-tab="adsense"]').click();
  await page.locator('#launchChecks input[data-check="0"]').check();
  assert.match(await page.locator('#launchProgress').innerText(), /5%/);
  await page.locator('button[data-tab="finance"]').click();
  const [ownerBackup] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#backupData').click()
  ]);
  assert.equal(ownerBackup.suggestedFilename(), 'ssg-smart-hub-owner-backup.json');
  const ownerBackupPath = await ownerBackup.path();
  assert.ok(ownerBackupPath, 'Owner JSON backup did not produce a file');
  const backupData = JSON.parse(await (await import('node:fs/promises')).readFile(ownerBackupPath, 'utf8'));
  assert.equal(backupData.entries.length, 1);
  assert.equal(backupData.tasks.length, 1);
  assert.equal(backupData.checks['0'], true);
  const [csvDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#exportFinance').click()
  ]);
  const csvPath = await csvDownload.path();
  const csvText = await (await import('node:fs/promises')).readFile(csvPath, 'utf8');
  assert.match(csvText, /"date","type","category","amount","currency","note"/);
  assert.match(csvText, /Smoke test/);
  await page.locator('button[data-tab="calendar"]').click();
  await page.locator('#taskTitle').fill('Temporary restore test');
  await page.locator('#taskForm button[type="submit"]').click();
  page.once('dialog', dialog => dialog.accept());
  await page.locator('#restoreData').setInputFiles(ownerBackupPath);
  await page.waitForFunction(() => !document.querySelector('#taskRows').innerText.includes('Temporary restore test'));
  assert.match(await page.locator('#taskRows').innerText(), /Browser smoke task/);
  console.log('PASS: owner JSON backup integrity, CSV export and validated restore');
  assert.equal(await page.getByRole('checkbox', { name: 'Mark task done: Browser smoke task' }).count(), 1);
  await page.locator('button[data-tab="health"]').click();
  await page.locator('#runHealth').click();
  await page.waitForFunction(() => document.querySelector('#fileHealth').innerText.includes('/assets/app.js — Available'));
  assert.match(await page.locator('#fileHealth').innerText(), /\/sw\.js — Available/);
  console.log('PASS: owner task accessible names and site health checks');


  console.log('PASS: owner finance, task, checklist and backup interactions');
  for (const width of [320, 360, 390, 430, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const ownerDimensions = await page.evaluate(() => ({
      pageWidth: document.documentElement.scrollWidth,
      viewportWidth: document.documentElement.clientWidth
    }));
    assert.ok(ownerDimensions.pageWidth <= ownerDimensions.viewportWidth, 'Owner dashboard horizontal overflow at ' + width + 'px: ' + JSON.stringify(ownerDimensions));
  }
  console.log('PASS: owner dashboard responsive layout at 320, 360, 390, 430, 768 and 1440px');



  console.log('PASS: owner workspace renders and exposes the 22-stage checklist (Access still requires Cloudflare setup)');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  assert.equal(overflow, false, 'Homepage has horizontal overflow at 390px');
  console.log('PASS: mobile viewport has no horizontal page overflow');

  for (const width of [320, 360, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
    const dimensions = await page.evaluate(() => ({
      pageWidth: document.documentElement.scrollWidth,
      viewportWidth: document.documentElement.clientWidth
    }));
    assert.ok(dimensions.pageWidth <= dimensions.viewportWidth, 'Horizontal overflow at viewport width ' + width + ': ' + JSON.stringify(dimensions));
  }
  console.log('PASS: responsive layout at 320, 360, 390, 430, 768, 1024 and 1440px');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
  await page.locator('#menuToggle').click();
  await page.locator('#language').selectOption('ur');
  assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
  const rtlOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  assert.equal(rtlOverflow, false, 'Urdu RTL homepage has horizontal overflow on mobile');
  await page.selectOption('#language', 'hi');
  assert.equal(await page.locator('html').getAttribute('dir'), 'ltr');
  console.log('PASS: mobile Urdu RTL and Hindi LTR layout');

  // Run a real touch/mobile-emulation context (Pixel 7 profile), not only a narrow desktop viewport.
  const mobileContext = await browser.newContext({ ...devices['Pixel 7'], acceptDownloads: true });
  const mobilePage = await mobileContext.newPage();
  const mobileErrors = [];
  mobilePage.on('pageerror', error => mobileErrors.push(error.message));
  await mobilePage.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
  await mobilePage.locator('#menuToggle').click();
  await mobilePage.locator('#language').selectOption('ur');
  assert.equal(await mobilePage.locator('html').getAttribute('dir'), 'rtl');
  // The language selector is inside the expanded mobile menu; keep it open for navigation.
  await mobilePage.locator('button[data-page="tools"]').click();
  assert.equal(await mobilePage.locator('#toolGrid .tool-card').count(), 8, 'Pixel 7 must render all eight tool categories');
  for (const category of categories) {
    await mobilePage.locator('.tool-card[data-tool="' + category + '"]:visible').first().click();
    assert.equal(await mobilePage.locator('#tool-' + category).getAttribute('class').then(v => v.includes('active')), true, 'Mobile category did not open: ' + category);
    await mobilePage.locator('#tool-' + category + ' [data-close]').click();
  }
  const mobileDimensions = await mobilePage.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
  assert.ok(mobileDimensions.scroll <= mobileDimensions.width, 'Pixel 7 emulation has horizontal overflow');
  assert.deepEqual(mobileErrors, [], 'Mobile browser page errors occurred: ' + mobileErrors.join('; '));
  await mobileContext.close();
  console.log('PASS: Pixel 7 touch-device emulation, Urdu RTL, all eight categories, no overflow or page errors');
  const pwaContext = await browser.newContext();
  const pwaPage = await pwaContext.newPage();
  await pwaPage.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
  await pwaPage.evaluate(async () => {
    await navigator.serviceWorker.register('/sw.js');
    await navigator.serviceWorker.ready;
  });
  await pwaPage.reload({ waitUntil: 'domcontentloaded' });
  await pwaPage.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  await pwaContext.setOffline(true);
  await pwaPage.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
  assert.match(await pwaPage.title(), /SSG SMART HUB/);
  await pwaContext.setOffline(false);
  await pwaContext.close();
  console.log('PASS: PWA service worker installs, controls the page and serves the cached homepage offline');


  assert.deepEqual(pageErrors, [], 'Browser page errors occurred: ' + pageErrors.join('; '));
  console.log('PASS: no uncaught browser page errors');
} finally {
  if (browser) await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
