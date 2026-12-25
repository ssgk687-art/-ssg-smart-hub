const { test, expect } = require('@playwright/test');

test('non-image home tool tiles are compact, readable and fit a phone viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const cards = page.locator('.tool-grid .tool-card:not([data-tool-card="image"])');
  await expect(cards).toHaveCount(9);

  for (let i = 0; i < await cards.count(); i++) {
    const card = cards.nth(i);
    await expect(card.locator('.tool-name')).toBeVisible();
    const box = await card.boundingBox();
    expect(box.height, 'tool tile keeps a usable touch height').toBeGreaterThanOrEqual(44);
    expect(box.height, 'non-image tool tile stays compact').toBeLessThanOrEqual(72);
  }

  const metrics = await page.evaluate(() => ({
    viewportWidth: document.documentElement.clientWidth,
    pageWidth: document.documentElement.scrollWidth,
    viewportHeight: window.innerHeight,
    pageHeight: document.documentElement.scrollHeight,
    gridHeight: document.querySelector('.tool-grid').getBoundingClientRect().height
  }));
  expect(metrics.pageWidth).toBeLessThanOrEqual(metrics.viewportWidth);
  expect(metrics.gridHeight).toBeLessThanOrEqual(380);
  expect(metrics.pageHeight).toBeLessThanOrEqual(metrics.viewportHeight);
});

test('PDF tile no longer receives featured oversized styling on tablet and desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto('/');
  const pdf = page.locator('.tool-card[data-tool-card="pdf"]');
  const image = page.locator('.tool-card[data-tool-card="image"]');
  const pdfBox = await pdf.boundingBox();
  const imageBox = await image.boundingBox();
  expect(pdfBox.height).toBeLessThanOrEqual(100);
  expect(imageBox.height).toBeGreaterThanOrEqual(pdfBox.height);
  expect(await pdf.evaluate(el => getComputedStyle(el).gridColumnStart)).toBe('auto');
});
