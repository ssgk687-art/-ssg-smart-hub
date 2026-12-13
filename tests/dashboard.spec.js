const { test, expect } = require('@playwright/test');

const tools = [
  ['image', 'Image Tools'],
  ['pdf', 'PDF Tools'],
  ['qr', 'QR Tools'],
  ['agriculture', 'Agriculture & Farmers'],
  ['news', 'News & Information'],
  ['creator', 'Creator Studio'],
  ['planner', '7-Day Planner'],
  ['business', 'Business Writer'],
  ['resume', 'Resume Builder'],
  ['ideas', 'Idea Generator']
];

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto('/');
});

test('mobile dashboard renders exactly ten approved tools', async ({ page }) => {
  await expect(page.locator('[data-tool-card]')).toHaveCount(10);
  for (const [id, name] of tools) {
    const card = page.locator('[data-tool-card="' + id + '"]');
    await expect(card).toBeVisible();
    await expect(card).toContainText(name);
  }
  await expect(page.locator('body')).not.toContainText(/NEXORA|Text Tools|Owner Wallet/i);
});

test('dashboard stays within phone width with compact two-column cards', async ({ page }) => {
  const metrics = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('[data-tool-card]')];
    const first = cards[0].getBoundingClientRect();
    const second = cards[1].getBoundingClientRect();
    return {
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
      columns: Math.abs(first.top - second.top) < 3 ? 2 : 1,
      cardWidth: first.width
    };
  });
  expect(metrics.document).toBeLessThanOrEqual(metrics.viewport + 1);
  expect(metrics.columns).toBe(2);
  expect(metrics.cardWidth).toBeGreaterThan(100);
  expect(metrics.cardWidth).toBeLessThan(220);
});

test('each dashboard card opens its own clear next-step panel', async ({ page }) => {
  for (const [id, name] of tools) {
    await page.locator('[data-tool-card="' + id + '"]').click();
    await expect(page.locator('#tool-stage')).toBeVisible();
    await expect(page.locator('#tool-stage h2')).toHaveText(name);
    await expect(page.locator('#tool-stage')).toContainText('اگلے مرحلے میں');
    await page.locator('#back-to-dashboard').click();
    await expect(page.locator('#tool-stage')).toBeHidden();
  }
});

test('dashboard has no unapproved navigation, search, or filler sections', async ({ page }) => {
  await expect(page.locator('input, select, textarea')).toHaveCount(0);
  await expect(page.locator('a[href]')).toHaveCount(0);
  await expect(page.locator('[data-tool-card]')).toHaveCount(10);
  await expect(page.locator('footer, .hero, .social, .all-tools')).toHaveCount(0);
});

test('dashboard remains phone-first at narrow and wide viewport widths', async ({ page }) => {
  for (const width of [320, 360, 393, 430, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const result = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
      cols: getComputedStyle(document.querySelector('.tool-grid')).gridTemplateColumns.split(' ').length
    }));
    expect(result.scroll).toBeLessThanOrEqual(result.client + 1);
    expect(result.cols).toBe(2);
  }
});
