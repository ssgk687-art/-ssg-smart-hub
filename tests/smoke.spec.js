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
