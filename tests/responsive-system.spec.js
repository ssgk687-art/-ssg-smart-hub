const { test, expect } = require('@playwright/test');

const routes = [
  '/', '/agriculture-farmers.html', '/business-writer.html',
  '/creator-studio.html', '/idea-generator.html', '/news-studio.html',
  '/pdf-studio.html', '/planner-studio.html', '/qr-studio.html',
  '/resume-builder.html', '/v2/index.html'
];

const viewportMatrix = [
  { width: 360, height: 800 },
  { width: 412, height: 850 },
  { width: 768, height: 1024 },
  { width: 1024, height: 900 }
];

test('all app routes fit the required phone and tablet viewport matrix', async ({ page }, testInfo) => {
  test.skip(!['chromium-android-pixel', 'webkit-iphone'].includes(testInfo.project.name),
    'Run the viewport matrix on Android Chromium and iPhone WebKit profiles.');

  for (const route of routes) {
    for (const viewport of viewportMatrix) {
      await page.setViewportSize(viewport);
      await page.goto(route);
      await expect(page.locator('body')).toBeVisible();

      const layout = await page.evaluate(() => {
        const viewportWidth = document.documentElement.clientWidth;
        const images = [...document.images].filter(image => {
          const rect = image.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0;
        });
        const visibleButtons = [...document.querySelectorAll('button, input[type="button"], input[type="submit"], input[type="reset"], [role="button"]')]
          .filter(element => {
            const rect = element.getBoundingClientRect();
            const style = getComputedStyle(element);
            return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
          });
        return {
          viewportWidth,
          documentWidth: document.documentElement.scrollWidth,
          bodyWidth: document.body.scrollWidth,
          viewportMeta: document.querySelector('meta[name="viewport"]')?.content || '',
          sharedStylesheet: [...document.styleSheets].some(sheet =>
            sheet.href && sheet.href.includes('responsive-system.css')),
          oversizedImages: images.filter(image => image.getBoundingClientRect().right > viewportWidth + 1)
            .map(image => image.currentSrc || image.src),
          shortButtons: visibleButtons.map(element => ({
            label: (element.getAttribute('aria-label') || element.textContent || element.id || element.type || 'button').trim().slice(0, 60),
            height: Math.round(element.getBoundingClientRect().height)
          })).filter(item => item.height < 44)
        };
      });

      expect(layout.viewportMeta, 'viewport meta missing on ' + route)
        .toContain('width=device-width');
      expect(layout.sharedStylesheet, 'shared responsive stylesheet missing on ' + route).toBeTruthy();
      expect(layout.documentWidth, 'document horizontal overflow on ' + route + ' at ' + viewport.width + 'px')
        .toBeLessThanOrEqual(layout.viewportWidth + 1);
      expect(layout.bodyWidth, 'body horizontal overflow on ' + route + ' at ' + viewport.width + 'px')
        .toBeLessThanOrEqual(layout.viewportWidth + 1);
      expect(layout.oversizedImages, 'images exceed viewport on ' + route).toEqual([]);
      expect(layout.shortButtons, 'visible tap targets below 44px on ' + route + ': ' + JSON.stringify(layout.shortButtons))
        .toEqual([]);

      if (route === '/') {
        const cards = await page.locator('.tool-card:visible').evaluateAll(elements =>
          elements.map(element => Math.round(element.getBoundingClientRect().height)));
        expect(cards, 'dashboard must render all ten tool cards').toHaveLength(10);
        expect(cards.every(height => height >= 44), 'tool cards must be at least 44px tall').toBeTruthy();
      }
    }
  }
});
