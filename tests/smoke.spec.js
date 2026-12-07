const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#page-home')).toHaveClass(/active/);
});

test('home page loads and all eight tool categories exist', async ({ page }) => {
  await expect(page).toHaveTitle(/SSG SMART HUB/);
  await expect(page.locator('#toolGrid .tool-card')).toHaveCount(8);
  for (const category of ['image','pdf','text','qr','color','creator','web','learning']) {
    await expect(page.locator(`#toolGrid [data-tool="${category}"]`)).toBeVisible();
  }
});

test('navigation opens the tools page on desktop and mobile', async ({ page }) => {
  if (await page.locator('#menuToggle').isVisible()) {
    await page.locator('#menuToggle').click();
    await expect(page.locator('#menuToggle')).toHaveAttribute('aria-expanded', 'true');
  }
  await page.locator('[data-page="tools"]').click();
  await expect(page.locator('#page-tools')).toHaveClass(/active/);
});

test('image tool opens and exposes supported operations', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="image"]').click();
  await expect(page.locator('#tool-image')).toHaveClass(/active/);
  for (const id of ['imgFile','imgWidth','imgHeight','imgQuality','imgFormat','cropX','bgErase','bgRestore','bgUndo','bgRedo']) {
    await expect(page.locator('#'+id)).toHaveCount(1);
  }
});

test('text utilities calculate counts and transform text', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="text"]').click();
  await page.locator('#textInput').fill('Hello world');
  await expect(page.locator('#textStats')).toContainText('2');
  await page.locator('#cleanText').click();
  await expect(page.locator('#textStatus')).not.toContainText('error');
});

test('web utilities and date controls are present', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="web"]').click();
  await expect(page.locator('#unitValue')).toBeVisible();
  await expect(page.locator('#dateStart')).toHaveAttribute('type','date');
  await expect(page.locator('#dateEnd')).toHaveAttribute('type','date');
});

test('language selector switches to Urdu RTL and back', async ({ page }) => {
  if (await page.locator('#menuToggle').isVisible()) {
    await page.locator('#menuToggle').click();
    await expect(page.locator('#menuToggle')).toHaveAttribute('aria-expanded', 'true');
  }
  await page.locator('#language').selectOption('ur');
  await expect(page.locator('html')).toHaveAttribute('dir','rtl');
  await page.locator('#language').selectOption('en');
  await expect(page.locator('html')).toHaveAttribute('dir','ltr');
});

test('PWA manifest and service worker source are available', async ({ page, request }) => {
  const manifest = await request.get('/site.webmanifest');
  expect(manifest.ok()).toBeTruthy();
  const data = await manifest.json();
  expect(data.name).toBe('SSG SMART HUB');
  const sw = await request.get('/sw.js');
  expect(sw.ok()).toBeTruthy();
  expect(await sw.text()).toContain('CACHE_NAME');
});

test('no horizontal overflow on the current viewport', async ({ page }) => {
  const sizes = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth
  }));
  expect(sizes.scroll).toBeLessThanOrEqual(sizes.width + 1);
});


test('PDF information reader reports page count from a real PDF', async ({ page }) => {
  const { PDFDocument } = require('pdf-lib');
  const pdf = await PDFDocument.create();
  pdf.addPage([300, 144]);
  pdf.addPage([300, 144]);
  await page.locator('#toolGrid [data-tool="pdf"]').click();
  await page.locator('#pdfInfoFile').setInputFiles({
    name: 'two-pages.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from(await pdf.save())
  });
  await page.locator('#pdfInfoBtn').click();
  await expect(page.locator('#pdfInfoResult')).toContainText('Pages: 2');
});

test('PDF merge creates a downloadable PDF from two valid files', async ({ page }) => {
  const { PDFDocument } = require('pdf-lib');
  const first = await PDFDocument.create();
  first.addPage([300, 144]);
  const second = await PDFDocument.create();
  second.addPage([300, 144]);
  second.addPage([300, 144]);
  await page.locator('#toolGrid [data-tool="pdf"]').click();
  await page.locator('#pdfMergeFiles').setInputFiles([
    { name: 'first.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await first.save()) },
    { name: 'second.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await second.save()) }
  ]);
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#mergeBtn').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('ssg-merged.pdf');
  await expect(page.locator('#pdfMergeStatus')).toContainText('Merged 2 files (3 pages)');
});

test('PDF extract creates a downloadable selected-page PDF', async ({ page }) => {
  const { PDFDocument } = require('pdf-lib');
  const source = await PDFDocument.create();
  source.addPage([300, 144]);
  source.addPage([300, 144]);
  source.addPage([300, 144]);
  await page.locator('#toolGrid [data-tool="pdf"]').click();
  await page.locator('#pdfExtractFile').setInputFiles({
    name: 'three-pages.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from(await source.save())
  });
  await page.locator('#pdfPages').fill('1,3');
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#extractBtn').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('ssg-extracted-pages.pdf');
  await expect(page.locator('#pdfExtractStatus')).toContainText('Extracted 2 page(s)');
});

test('color picker updates HEX and RGB/HSL values', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="color"]').click();
  await page.locator('#colorPicker').fill('#ff0000');
  await expect(page.locator('#hexColor')).toHaveValue('#ff0000');
  await expect(page.locator('#colorValues')).toContainText('RGB');
  await expect(page.locator('#colorValues')).toContainText('255');
});

test('unit converter returns the expected kilometer to mile conversion', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="web"]').click();
  await page.locator('#unitValue').fill('10');
  await page.locator('#unitFrom').selectOption('km');
  await page.locator('#unitTo').selectOption('mi');
  await page.locator('#convertUnit').click();
  await expect(page.locator('#unitResult')).toContainText('6.21');
});

test('image resize processes a real local image and exposes a downloadable PNG', async ({ page }) => {
  const onePixelPng = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/S7sAAAAASUVORK5CYII=', 'base64');
  await page.locator('#toolGrid [data-tool="image"]').click();
  await page.locator('#imgFile').setInputFiles({
    name: 'one-pixel.png',
    mimeType: 'image/png',
    buffer: onePixelPng
  });
  await expect(page.locator('#imgWidth')).toHaveValue('1');
  await expect(page.locator('#imgHeight')).toHaveValue('1');
  await page.locator('#processImage').click();
  await expect(page.locator('#imgStatus')).toContainText('processed successfully');
  const link = page.locator('#imgResult a[download]');
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute('download', /resize\.png$/);
  const downloadPromise = page.waitForEvent('download');
  await link.click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/resize\.png$/);
});

test('creator generates caption and hashtag suggestions from entered topic', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="creator"]').click();
  await page.locator('#captionTopic').fill('small business');
  await page.locator('#makeCaption').click();
  await expect(page.locator('#captionResult')).toContainText('small business');
  await page.locator('#hashTopic').fill('small business');
  await page.locator('#makeHashtags').click();
  await expect(page.locator('#hashResult')).toContainText('#smallbusiness');
  await expect(page.locator('#hashResult')).toContainText('#SSGSmartHub');
});

test('learning center shows practical guides for image, QR and PDF tools', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="learning"]').click();
  await expect(page.locator('#tool-learning')).toHaveClass(/active/);
  await expect(page.locator('#tool-learning')).toContainText('Compress an image');
  await expect(page.locator('#tool-learning')).toContainText('Edit an image background');
  await expect(page.locator('#tool-learning')).toContainText('Create a QR code');
  await expect(page.locator('#tool-learning')).toContainText('PDF tips');
});

test('QR tool handles missing CDN library with a clear user-facing message', async ({ page }) => {
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js', route => route.abort());
  await page.reload();
  await page.locator('#toolGrid [data-tool="qr"]').click();
  await page.locator('#qrText').fill('https://example.com');
  await page.locator('#makeQR').click();
  await expect(page.locator('#qrStatus')).toContainText('QR library did not load');
});

test('manual background editor loads a local image and exports a transparent PNG', async ({ page }) => {
  const onePixelPng = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/S7sAAAAASUVORK5CYII=', 'base64');
  await page.locator('#toolGrid [data-tool="image"]').click();
  await page.locator('[data-image-tab="background"]').click();
  await page.locator('#bgSourceFile').setInputFiles({
    name: 'background-source.png',
    mimeType: 'image/png',
    buffer: onePixelPng
  });
  await expect(page.locator('#bgStatus')).toContainText('Loaded 1 × 1');
  await expect(page.locator('#bgCanvas')).toHaveAttribute('width', '1');
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#downloadTransparent').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('ssg-transparent-background.png');
  await expect(page.locator('#bgStatus')).toContainText('Transparent PNG downloaded');
});

test('PWA manifest references available launcher icons', async ({ request }) => {
  const response = await request.get('/site.webmanifest');
  expect(response.ok()).toBeTruthy();
  const manifest = await response.json();
  expect(manifest.display).toBe('standalone');
  expect(manifest.start_url).toBe('/');
  for (const icon of manifest.icons) {
    const iconResponse = await request.get(icon.src);
    expect(iconResponse.ok()).toBeTruthy();
    expect(iconResponse.headers()['content-type']).toContain('image/png');
  }
});

test('footer opens Privacy, Terms, Disclaimer and Cookie Policy pages', async ({ page }) => {
  for (const [label, pageId] of [
    ['privacy', 'page-privacy'],
    ['terms', 'page-terms'],
    ['disclaimer', 'page-disclaimer'],
    ['cookies', 'page-cookies']
  ]) {
    await page.locator('[data-footer-page="' + label + '"]').click();
    await expect(page.locator('#' + pageId)).toHaveClass(/active/);
  }
});

test('app automatically registers its service worker and serves the app shell offline', async ({ page, context }) => {
  await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) throw new Error('Service workers are not supported');
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page).toHaveTitle(/SSG SMART HUB/);
  await expect(page.locator('#page-home')).toHaveClass(/active/);
  await context.setOffline(false);
});

test('local image processing does not send uploaded file contents to a server', async ({ page }) => {
  const onePixelPng = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/S7sAAAAASUVORK5CYII=', 'base64');
  const nonGetRequests = [];
  page.on('request', request => {
    if (!['GET', 'HEAD'].includes(request.method())) {
      nonGetRequests.push({ url: request.url(), method: request.method() });
    }
  });
  await page.locator('#toolGrid [data-tool="image"]').click();
  await page.locator('#imgFile').setInputFiles({
    name: 'private-local-test.png',
    mimeType: 'image/png',
    buffer: onePixelPng
  });
  await page.locator('#processImage').click();
  await expect(page.locator('#imgStatus')).toContainText('processed successfully');
  expect(nonGetRequests).toEqual([]);
});

test('QR generator creates a scannable-image canvas and downloads PNG', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="qr"]').click();
  await page.locator('#qrText').fill('https://example.com');
  await page.locator('#makeQR').click();
  await expect(page.locator('#qrStatus')).toContainText('QR code generated');
  await expect(page.locator('#qrResult img')).toBeVisible();
  await expect(page.locator('#qrResult canvas')).toHaveAttribute('width', /\d+/);
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#downloadQR').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('ssg-qr-code.png');
});

test('date calculator returns the exact difference between two dates', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="web"]').click();
  await page.locator('[data-web-tab="date"]').click();
  await page.locator('#dateStart').fill('2026-01-01');
  await page.locator('#dateEnd').fill('2026-01-11');
  await page.locator('#dateDiff').click();
  await expect(page.locator('#dateResult')).toContainText('10 day(s)');
});

test('text utility sorts lines and removes duplicate lines', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="web"]').click();
  await page.locator('[data-web-tab="case"]').click();
  await page.locator('#utilityText').fill('pear\napple\npear\nbanana');
  await page.locator('#sortLines').click();
  await expect(page.locator('#utilityResult')).toHaveText('apple\nbanana\npear\npear');
  await page.locator('#removeDuplicates').click();
  await expect(page.locator('#utilityResult')).toHaveText('pear\napple\nbanana');
});
