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
