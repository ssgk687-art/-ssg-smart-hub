const { test, expect } = require('@playwright/test');

test('non-image home tool tiles stay compact, readable and overflow-free across real phone viewports', async ({ page }) => {
  const viewports = [
    [320, 640],
    [360, 740],
    [375, 667],
    [390, 844],
    [412, 915],
    [430, 932]
  ];
  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const cards = page.locator('.tool-grid .tool-card:not([data-tool-card="image"])');
    await expect(cards).toHaveCount(9);

    for (let i = 0; i < await cards.count(); i++) {
      const card = cards.nth(i);
      await expect(card.locator('.tool-name')).toBeVisible();
      const box = await card.boundingBox();
      expect(box.height, width + 'x' + height + ': usable touch height').toBeGreaterThanOrEqual(44);
      expect(box.height, width + 'x' + height + ': compact tile height').toBeLessThanOrEqual(72);
    }

    const metrics = await page.evaluate(() => ({
      viewportWidth: document.documentElement.clientWidth,
      pageWidth: document.documentElement.scrollWidth,
      viewportHeight: window.innerHeight,
      pageHeight: document.documentElement.scrollHeight,
      gridHeight: document.querySelector('.tool-grid').getBoundingClientRect().height
    }));
    expect(metrics.pageWidth, width + 'x' + height + ': no horizontal overflow').toBeLessThanOrEqual(metrics.viewportWidth);
    expect(metrics.gridHeight, width + 'x' + height + ': compact tool grid').toBeLessThanOrEqual(380);
    expect(metrics.pageHeight, width + 'x' + height + ': dashboard should fit without vertical scrolling').toBeLessThanOrEqual(metrics.viewportHeight);
  }
});

test('PDF tile is no longer oversized on tablet and desktop while Image Creator remains separate', async ({ page }) => {
  for (const width of [768, 1024]) {
    await page.setViewportSize({ width, height: 768 });
    await page.goto('/');
    const pdf = page.locator('.tool-card[data-tool-card="pdf"]');
    const image = page.locator('.tool-card[data-tool-card="image"]');
    const pdfBox = await pdf.boundingBox();
    const imageBox = await image.boundingBox();
    expect(pdfBox.height, width + 'px: PDF tile remains compact').toBeLessThanOrEqual(100);
    expect(imageBox.height, width + 'px: Image Creator keeps its existing prominence').toBeGreaterThanOrEqual(pdfBox.height);
    expect(await pdf.evaluate(el => getComputedStyle(el).gridColumnStart)).toBe('auto');
  }
});
