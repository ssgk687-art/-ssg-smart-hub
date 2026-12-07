const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
});

test('NEXORA dashboard renders all six sections and quick links', async ({ page }) => {
  await expect(page.locator('#ssgHub-dashboard .ssgHub-feature')).toHaveCount(6);
  await expect(page.locator('#nx-grid [data-nx]')).toHaveCount(6);
  for (const label of ['CREATE STUDIO','SMART TOOLS','LEARN & WORK','SHOPPING & DEALS','BUSINESS HUB','LIFE & EXPLORE'])
    await expect(page.locator('#ssgHub-dashboard')).toContainText(label);
  await expect(page.locator('#ssgHub-dashboard .ssgHub-quick-grid button')).toHaveCount(8);
});

test('Social Creator Studio generates, copies/downloads template output', async ({ page }) => {
  await page.locator('[data-open-nx="creator"]').first().click();
  await page.locator('#nx-topic').fill('home bakery');
  await page.locator('#nx-generate').click();
  await expect(page.locator('#nx-result')).toContainText('home bakery');
  await expect(page.locator('#nx-result')).toContainText('Hashtags');
  await page.locator('#nx-name').fill('Sweet Oven');
  await page.locator('#nx-niche').fill('custom cakes');
  await page.locator('#nx-bio').click();
  await expect(page.locator('#nx-bio-result')).toContainText('Sweet Oven');
  const download = page.waitForEvent('download');
  await page.locator('#nx-download').click();
  expect((await download).suggestedFilename()).toBe('social-content-drafts.txt');
});

test('7-day planner produces seven scheduled ideas and downloadable plan', async ({ page }) => {
  await page.locator('#nx-grid [data-nx="planner"]').click();
  await page.locator('#nx-plan-topic').fill('coffee shop');
  await page.locator('#nx-plan').click();
  await expect(page.locator('#nx-plan-result')).toContainText('Monday');
  await expect(page.locator('#nx-plan-result')).toContainText('Sunday');
  const download = page.waitForEvent('download');
  await page.locator('#nx-plan-download').click();
  expect((await download).suggestedFilename()).toBe('7-day-content-plan.txt');
});

test('Small Business Writer validates inputs and creates a draft', async ({ page }) => {
  await page.locator('#nx-grid [data-nx="business"]').click();
  await page.locator('#nx-business-generate').click();
  await expect(page.locator('#nx-business-result')).toContainText('Enter the product');
  await page.locator('#nx-product').fill('handmade candles');
  await page.locator('#nx-benefit').fill('a relaxing atmosphere');
  await page.locator('#nx-business-generate').click();
  await expect(page.locator('#nx-business-result')).toContainText('handmade candles');
  await expect(page.locator('#nx-business-result')).toContainText('relaxing atmosphere');
});

test('Resume builder requires real details and creates downloadable draft', async ({ page }) => {
  await page.locator('#nx-grid [data-nx="resume"]').click();
  await page.locator('#nx-cv-build').click();
  await expect(page.locator('#nx-cv-result')).toContainText('Complete all fields');
  await page.locator('#nx-cv-name').fill('Test Applicant');
  await page.locator('#nx-cv-role').fill('Office Assistant');
  await page.locator('#nx-cv-skills').fill('Excel, communication');
  await page.locator('#nx-cv-experience').fill('Two years administrative experience');
  await page.locator('#nx-cv-build').click();
  await expect(page.locator('#nx-cv-result')).toContainText('Test Applicant');
  await expect(page.locator('#nx-cv-result')).toContainText('Two years administrative experience');
  const download = page.waitForEvent('download');
  await page.locator('#nx-cv-download').click();
  expect((await download).suggestedFilename()).toBe('resume-draft.txt');
});

test('Idea Generator returns ideas and Explore labels resources honestly', async ({ page }) => {
  await page.locator('#nx-grid [data-nx="ideas"]').click();
  await page.locator('#nx-ideas-generate').click();
  await expect(page.locator('#nx-ideas-result')).toContainText('Enter a topic');
  await page.locator('#nx-idea-topic').fill('gardening');
  await page.locator('#nx-ideas-generate').click();
  await expect(page.locator('#nx-ideas-result')).toContainText('gardening');
  await page.locator('[data-open-nx="explore"]').first().click();
  await expect(page.locator('#nx-explore')).toContainText('No live prices are shown');
  await expect(page.locator('#nx-explore')).toContainText('Job availability will not be claimed');
});

test('existing Smart Hub tool buttons still open their original tools', async ({ page }) => {
  for (const tool of ['image','pdf','qr','text','color','web','learning']) {
    await page.locator('#ssgHub-dashboard [data-open-tool="' + tool + '"]').first().click();
    await expect(page.locator('#tool-' + tool)).toBeVisible();
  }
});

test('original category cards and navigation remain functional', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="qr"]').click();
  await expect(page.locator('#tool-qr')).toBeVisible();
  const mobileMenu = page.locator('#menuToggle');
  if (await mobileMenu.isVisible()) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await mobileMenu.click();
    await expect(page.locator('#navlinks')).toBeVisible();
  }
  await page.locator('[data-page="privacy"]').click();
  await expect(page.locator('#page-privacy')).toBeVisible();
  if (await mobileMenu.isVisible()) {
    await mobileMenu.click();
    await expect(page.locator('#navlinks')).toBeVisible();
  }
  await page.locator('[data-page="home"]').click();
  await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
});

test('QR tool creates a canvas and downloadable PNG', async ({ page }) => {
  await page.locator('#ssgHub-dashboard [data-open-tool="qr"]').click();
  await page.locator('#qrText').fill('https://example.com');
  await page.locator('#makeQR').click();
  await expect(page.locator('#qrStatus')).toContainText('QR code generated');
  await expect(page.locator('#qrResult canvas')).toHaveAttribute('width', /\d+/);
  const download = page.waitForEvent('download');
  await page.locator('#downloadQR').click();
  expect((await download).suggestedFilename()).toBe('ssg-qr-code.png');
});

test('language switching and responsive dashboard do not overflow horizontally', async ({ page }) => {
  if (await page.locator('#menuToggle').isVisible()) await page.locator('#menuToggle').click();
  await page.locator('#language').selectOption('ur');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  const sizes = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
  expect(sizes.scroll).toBeLessThanOrEqual(sizes.width + 2);
  await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
});

test('service worker is registered and expansion asset is in the shell cache', async ({ page, context }) => {
  await page.reload();
  await page.waitForFunction(async () => {
    if (!('serviceWorker' in navigator)) return true;
    const registration = await navigator.serviceWorker.getRegistration('/');
    if (!registration) return false;
    const names = await caches.keys();
    for (const name of names) { const cache = await caches.open(name); if (await cache.match('/assets/ssg-expansion.js')) return true; }
    return false;
  }, { timeout: 12000 });
  const result = await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return { supported: false };
    const registration = await navigator.serviceWorker.getRegistration('/');
    const names = await caches.keys();
    let cached = false;
    for (const name of names) { const cache = await caches.open(name); if (await cache.match('/assets/ssg-expansion.js')) cached = true; }
    return { supported: true, registered: !!registration, cached };
  });
  expect(result.supported).toBeTruthy();
  expect(result.registered).toBeTruthy();
  expect(result.cached).toBeTruthy();
});
