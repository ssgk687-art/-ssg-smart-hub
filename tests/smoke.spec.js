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

function makeMinimalPdf(label) {
  const stream = `BT /F1 18 Tf 40 80 Td (${label}) Tj ET`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 144] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
     `<< /Length ${Buffer.byteLength(stream)} >>\\nstream\\n${stream}\\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  ];
  let pdf = '%PDF-1.4\\n';
  const offsets = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\\n${objects[i]}\\nendobj\\n`;
  }
  const xref = pdf.length;
  pdf += `xref\\n0 ${objects.length + 1}\\n0000000000 65535 f \\n`;
  for (const offset of offsets.slice(1)) pdf += String(offset).padStart(10,'0') + ' 00000 n \\n';
  pdf += `trailer\\n<< /Size ${objects.length + 1} /Root 1 0 R >>\\nstartxref\\n${xref}\\n%%EOF`;
  return Buffer.from(pdf, 'ascii');
}

test('QR generator creates a real QR image from text', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="qr"]').click();
  await page.locator('#qrText').fill('https://example.com/ssg');
  await page.locator('#makeQR').click();
  await expect(page.locator('#qrResult canvas, #qrResult img').first()).toBeVisible();
  await expect(page.locator('#qrStatus')).toContainText(/generated|ready|success/i);
});

test('PDF merge creates a downloadable PDF from two valid sample files', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="pdf"]').click();
  await page.locator('#pdfMergeFiles').setInputFiles([
    { name: 'one.pdf', mimeType: 'application/pdf', buffer: makeMinimalPdf('First sample') },
    { name: 'two.pdf', mimeType: 'application/pdf', buffer: makeMinimalPdf('Second sample') }
  ]);
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#mergeBtn').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('ssg-merged.pdf');
  await expect(page.locator('#pdfMergeStatus')).toContainText('Merged 2 files');
});
