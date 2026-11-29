import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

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
  console.log('PASS: unit conversion');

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

  await page.locator('button[data-footer-page="privacy"]').click();
  assert.ok((await page.locator('#page-privacy').getAttribute('class')).includes('active'));
  console.log('PASS: privacy policy footer navigation');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  assert.equal(overflow, false, 'Homepage has horizontal overflow at 390px');
  console.log('PASS: mobile viewport has no horizontal page overflow');

  assert.deepEqual(pageErrors, [], 'Browser page errors occurred: ' + pageErrors.join('; '));
  console.log('PASS: no uncaught browser page errors');
} finally {
  if (browser) await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
