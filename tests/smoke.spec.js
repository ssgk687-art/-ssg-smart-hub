const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#page-home')).toHaveClass(/active/);
});

test('home loads with all eight SSG tool categories', async ({ page }) => {
  await expect(page).toHaveTitle(/SSG SMART HUB/);
  await expect(page.locator('#toolGrid .tool-card')).toHaveCount(8);
  for (const category of ['image','pdf','text','qr','color','creator','web','learning']) {
    await expect(page.locator('#toolGrid [data-tool="'+category+'"]')).toBeVisible();
  }
});

test('main navigation and mobile menu operate', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#menuToggle').click();
  await expect(page.locator('#menuToggle')).toHaveAttribute('aria-expanded','true');
  await page.locator('[data-page="tools"]').click();
  await expect(page.locator('#page-tools')).toHaveClass(/active/);
});

test('text tool updates counts and transforms text', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="text"]').click();
  await page.locator('#textInput').fill('hello world');
  await expect(page.locator('#textStats')).toContainText('Words: 2');
  await page.locator('[data-case="upper"]').click();
  await expect(page.locator('#textInput')).toHaveValue('HELLO WORLD');
  await page.locator('#cleanText').click();
});

test('unit conversion calculates kilometres to miles', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="web"]').click();
  await page.locator('#unitValue').fill('1');
  await page.locator('#unitFrom').selectOption('km');
  await page.locator('#unitTo').selectOption('mi');
  await page.locator('#convertUnit').click();
  await expect(page.locator('#unitResult')).toContainText('0.621371');
});

test('date calculator computes calendar-day difference', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="web"]').click();
  await page.locator('[data-web-tab="date"]').click();
  await page.locator('#dateStart').fill('2026-01-01');
  await page.locator('#dateEnd').fill('2026-01-31');
  await page.locator('#dateDiff').click();
  await expect(page.locator('#dateResult')).toContainText('30 day(s)');
});

test('color picker updates HEX, RGB and HSL values', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="color"]').click();
  await page.locator('#colorPicker').fill('#ff0000');
  await expect(page.locator('#colorValues')).toContainText('RGB: 255, 0, 0');
  await expect(page.locator('#colorValues')).toContainText('HSL: 0°, 100%, 50%');
});

test('SSG dashboard opens creator studio and generates a template', async ({ page }) => {
  await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
  await page.locator('#ssgHub-dashboard .ssgHub-feature.creator').click();
  await expect(page.locator('#nx-creator')).toHaveClass(/active/);
  await page.locator('#nx-topic').fill('home bakery');
  await page.locator('#nx-generate').click();
  await expect(page.locator('#nx-result')).toContainText('home bakery');
});

test('Urdu and Hindi language direction switches correctly', async ({ page }) => {
  await page.locator('#language').selectOption('ur');
  await expect(page.locator('html')).toHaveAttribute('dir','rtl');
  await page.locator('#language').selectOption('hi');
  await expect(page.locator('html')).toHaveAttribute('dir','ltr');
  await page.locator('#language').selectOption('en');
});

test('QR generator validates empty input before attempting library use', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="qr"]').click();
  await page.locator('#makeQR').click();
  await expect(page.locator('#qrStatus')).toContainText('Enter text or a URL first.');
  await expect(page.locator('#qrStatus')).toHaveClass(/error/);
});

test('PWA manifest and service worker files are reachable', async ({ page, request }) => {
  const manifest = await request.get('/site.webmanifest');
  expect(manifest.ok()).toBeTruthy();
  const data = await manifest.json();
  expect(data.name).toBe('SSG SMART HUB');
  const sw = await request.get('/sw.js');
  expect(sw.ok()).toBeTruthy();
  expect(await sw.text()).toContain('CACHE_NAME');
});

test('image tools show supported input and export controls', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="image"]').click();
  await expect(page.locator('#imgFile')).toHaveAttribute('accept', /image\/png/);
  await expect(page.locator('#processImage')).toBeVisible();
  await expect(page.locator('#imgResult')).toBeVisible();
});

test('no horizontal overflow at mobile width', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport + 1);
});

test('color picker updates HEX RGB and HSL output', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="color"]').click();
  await page.locator('#colorPicker').fill('#ff0000');
  await expect(page.locator('#hexColor')).toHaveValue('#ff0000');
  await expect(page.locator('#colorValues')).toContainText('RGB: 255, 0, 0');
  await expect(page.locator('#colorValues')).toContainText('HSL: 0°, 100%, 50%');
});

test('PDF information tool validates missing file safely', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="pdf"]').click();
  await page.locator('#pdfInfoBtn').click();
  await expect(page.locator('#pdfInfoResult')).toContainText('Choose a PDF first.');
});

test('PDF merge tool rejects fewer than two files', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="pdf"]').click();
  
  await page.locator('#pdfMergeFiles').setInputFiles([]);
  await page.locator('#mergeBtn').click();
  await expect(page.locator('#pdfMergeStatus')).toContainText('Select at least two PDF files.');
});

test('image resize processes a real PNG sample in browser', async ({ page }) => {
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p0sAAAAASUVORK5CYII=',
    'base64'
  );
  await page.locator('#toolGrid [data-tool="image"]').click();
  await page.locator('#imgFile').setInputFiles({
    name: 'pixel.png',
    mimeType: 'image/png',
    buffer: png
  });
  await expect(page.locator('#imgStatus')).toContainText('Loaded');
  await page.locator('#imgWidth').fill('24');
  await page.locator('#processImage').click();
  await expect(page.locator('#imgStatus')).toContainText('Image processed successfully.');
  await expect(page.locator('#imgResult img')).toHaveCount(1);
});

test('QR generator creates a real QR image from text', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="qr"]').click();
  await page.locator('#qrText').fill('https://example.com/ssg');
  await page.locator('#makeQR').click();
  await expect(page.locator('#qrResult img')).toBeVisible();
  await expect(page.locator('#qrStatus')).toContainText(/generated|ready|success/i);
});

test('PDF merge creates a downloadable PDF from two valid sample files', async ({ page }) => {
  const { PDFDocument } = require('pdf-lib');
  const first = await PDFDocument.create();
  first.addPage([300, 144]);
  const second = await PDFDocument.create();
  second.addPage([300, 144]);
  await page.locator('#toolGrid [data-tool="pdf"]').click();
  await page.locator('#pdfMergeFiles').setInputFiles([
    { name: 'one.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await first.save()) },
    { name: 'two.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await second.save()) }
  ]);
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#mergeBtn').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('ssg-merged.pdf');
  await expect(page.locator('#pdfMergeStatus')).toContainText('Merged 2 files');
});

test('PDF extract exports the requested page from a valid PDF', async ({ page }) => {
  const { PDFDocument } = require('pdf-lib');
  const sample = await PDFDocument.create();
  sample.addPage([300, 144]);
  sample.addPage([300, 144]);
  await page.locator('#toolGrid [data-tool="pdf"]').click();
  await page.locator('#pdfExtractFile').setInputFiles({
    name: 'two-pages.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from(await sample.save())
  });
  await page.locator('#pdfPages').fill('2');
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#extractBtn').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('ssg-extracted-pages.pdf');
  await expect(page.locator('#pdfExtractStatus')).toContainText('Extracted 1 page(s).');
});

test('Hindi language selection sets left-to-right layout', async ({ page }) => {
  await page.locator('#language').selectOption('hi');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
});

test('date addition returns the expected calendar date', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="web"]').click();
  await page.locator('[data-web-tab="date"]').click();
  await page.locator('#addDate').fill('2026-01-31');
  await page.locator('#addDays').fill('1');
  await page.locator('#addDateBtn').click();
  await expect(page.locator('#addDateResult')).toContainText('2026-02-01');
});

test('creator caption tool produces content from entered topic', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="creator"]').click();
  await page.locator('#captionTopic').fill('handmade candles');
  await page.locator('#makeCaption').click();
  await expect(page.locator('#captionResult')).not.toBeEmpty();
});

test('manual background editor exposes erase, restore, undo and redo controls', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="image"]').click();
  await page.locator('[data-image-tab="background"]').click();
  for (const id of ['bgSourceFile','bgErase','bgRestore','bgUndo','bgRedo','bgCanvas','downloadTransparent']) {
    await expect(page.locator('#'+id)).toHaveCount(1);
  }
});


test('Urdu language switches direction and displays translated interface', async ({ page }) => {
  await page.locator('#language').selectOption('ur');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('[data-page="home"]')).not.toContainText('Home');
  await page.locator('#language').selectOption('en');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
});

test('manual background editor loads an image and supports brush actions', async ({ page }) => {
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p0sAAAAASUVORK5CYII=',
    'base64'
  );
  await page.locator('#toolGrid [data-tool="image"]').click();
  await page.locator('[data-image-tab="background"]').click();
  await page.locator('#bgSourceFile').setInputFiles({
    name: 'background-sample.png', mimeType: 'image/png', buffer: png
  });
  await expect(page.locator('#bgCanvas')).toBeVisible();
  await expect(page.locator('#bgErase')).toBeEnabled();
  await expect(page.locator('#bgRestore')).toBeEnabled();
  await page.locator('#bgErase').click();
  await page.locator('#bgUndo').click();
  await page.locator('#bgRedo').click();
  await expect(page.locator('#downloadTransparent')).toBeEnabled();
});

test('image conversion exports a downloadable WebP file', async ({ page }) => {
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p0sAAAAASUVORK5CYII=',
    'base64'
  );
  await page.locator('#toolGrid [data-tool="image"]').click();
  await page.locator('[data-image-tab="convert"]').click();
  await page.locator('#imgFile').setInputFiles({name:'convert.png',mimeType:'image/png',buffer:png});
  await page.locator('#imgFormat').selectOption('image/webp');
  await page.locator('#processImage').click();
  await expect(page.locator('#imgStatus')).toContainText('successfully');
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#imgResult a[download]').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/\.webp$/i);
});

test('QR generator download action produces a PNG', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="qr"]').click();
  await page.locator('#qrText').fill('SSG SMART HUB test');
  await page.locator('#makeQR').click();
  await expect(page.locator('#qrResult img')).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#downloadQR').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/\.png$/i);
});

test('PDF extract rejects invalid page selections', async ({ page }) => {
  const { PDFDocument } = require('pdf-lib');
  const sample = await PDFDocument.create();
  sample.addPage([300,144]);
  await page.locator('#toolGrid [data-tool="pdf"]').click();
  await page.locator('#pdfExtractFile').setInputFiles({
    name:'one-page.pdf',mimeType:'application/pdf',buffer:Buffer.from(await sample.save())
  });
  await page.locator('#pdfPages').fill('3');
  await page.locator('#extractBtn').click();
  await expect(page.locator('#pdfExtractStatus')).toContainText(/invalid|range|page/i);
});

test('text utility removes duplicate lines and sorts entries', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="web"]').click();
  await page.locator('[data-web-tab="case"]').click();
  await page.locator('#utilityText').fill('pear\napple\npear');
  await page.locator('#removeDuplicates').click();
  await expect(page.locator('#utilityResult')).toContainText('pear');
  await expect(page.locator('#utilityResult')).not.toContainText('pear\npear');
  await page.locator('#utilityText').fill('pear\napple');
  await page.locator('#sortLines').click();
  await expect(page.locator('#utilityResult')).toHaveText('apple\npear');
});
