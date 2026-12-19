const { test, expect } = require('@playwright/test');

// A single responsive regression matrix checks every public tool at representative
// phone, tablet and desktop CSS viewport widths. This is viewport emulation,
// not a claim of testing every physical handset.
const widths = [320, 340, 360, 375, 390, 393, 412, 430, 600, 768, 820, 1024, 1280, 1440];
const pages = [
  { name: 'Dashboard', path: '/' },
  { name: 'Image Creator', path: '/v2/index.html' },
  { name: 'PDF Tools', path: '/pdf-studio.html' },
  { name: 'QR Tools', path: '/qr-studio.html' },
  { name: 'Agriculture & Farmers', path: '/agriculture-farmers.html' },
  { name: 'News & Information', path: '/news-studio.html' },
  { name: 'Creator Studio', path: '/creator-studio.html' },
  { name: '7-Day Planner', path: '/planner-studio.html' },
  { name: 'Business Writer', path: '/business-writer.html' },
  { name: 'Resume Builder', path: '/resume-builder.html' },
  { name: 'Idea Generator', path: '/idea-generator.html' }
];

// Built-in fixtures are used here; project is available through testInfo, not fixtures.
test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile,
  'The full viewport matrix runs once in Chromium desktop; shared functional tests cover other profiles.');

for (const item of pages) {
  test(`responsive layout: ${item.name} fits phone, tablet and desktop widths`, async ({ page }) => {
    for (const width of widths) {
      await page.setViewportSize({ width, height: 850 });
      const response = await page.goto(item.path);
      expect(response, `${item.name} should respond at ${width}px`).not.toBeNull();
      expect(response.status(), `${item.name} should load at ${width}px`).toBe(200);
      await expect(page.locator('body')).toBeVisible();

      const layout = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        document: document.documentElement.scrollWidth,
        body: document.body.scrollWidth,
        metaViewport: Boolean(document.querySelector('meta[name="viewport"]'))
      }));
      expect(layout.metaViewport, `${item.name}: viewport metadata missing at ${width}px`).toBe(true);
      expect(layout.document, `${item.name}: horizontal document overflow at ${width}px: ${JSON.stringify(layout)}`)
        .toBeLessThanOrEqual(layout.viewport + 2);
      expect(layout.body, `${item.name}: horizontal body overflow at ${width}px: ${JSON.stringify(layout)}`)
        .toBeLessThanOrEqual(layout.viewport + 2);
    }
  });
}
