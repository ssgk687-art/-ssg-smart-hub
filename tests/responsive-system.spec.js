const { test, expect } = require('@playwright/test');

const routes = [
  '/', '/agriculture-farmers.html', '/business-writer.html',
  '/creator-studio.html', '/idea-generator.html', '/news-studio.html',
  '/pdf-studio.html', '/planner-studio.html', '/qr-studio.html',
  '/resume-builder.html'
];

test('shared responsive foundation prevents horizontal page overflow on mobile and tablet widths', async ({ page }, testInfo) => {
  test.skip(!['chromium-android-pixel', 'webkit-iphone'].includes(testInfo.project.name),
    'Run responsive viewport matrix on Android Chromium and iPhone WebKit profiles.');
  for (const route of routes) {
    for (const viewport of [
      { width: 320, height: 740 },
      { width: 360, height: 800 },
      { width: 375, height: 812 },
      { width: 390, height: 844 },
      { width: 412, height: 915 },
      { width: 430, height: 932 },
      { width: 768, height: 1024 },
      { width: 1024, height: 1366 }
    ]) {
      await page.setViewportSize(viewport);
      await page.goto(route);
      await expect(page.locator('body')).toBeVisible();
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        document: document.documentElement.scrollWidth,
        body: document.body.scrollWidth,
        stylesheet: [...document.styleSheets].some(sheet =>
          sheet.href && sheet.href.includes('responsive-system.css'))
      }));
      expect(dimensions.stylesheet, `shared stylesheet missing on ${route}`).toBeTruthy();
      expect(dimensions.document, `document overflow on ${route} at ${viewport.width}px`)
        .toBeLessThanOrEqual(dimensions.viewport + 1);
      expect(dimensions.body, `body overflow on ${route} at ${viewport.width}px`)
        .toBeLessThanOrEqual(dimensions.viewport + 1);
    }
  }
});
