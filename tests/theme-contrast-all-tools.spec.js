const { test, expect } = require('@playwright/test');

const toolPages = [
  'agriculture-farmers.html',
  'business-writer.html',
  'creator-studio.html',
  'idea-generator.html',
  'news-studio.html',
  'pdf-studio.html',
  'planner-studio.html',
  'qr-studio.html',
  'resume-builder.html'
];

test('Light theme applies readable surfaces and text across all nine tool workspaces', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('ssg-smart-hub-theme-v1', 'light'));

  for (const path of toolPages) {
    await page.goto('/' + path);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('link[href*="theme-tool-overrides.css"]')).toHaveCount(1);

    const audit = await page.locator('main').evaluate((main) => {
      const style = getComputedStyle(main);
      const surface = main.querySelector('.workspace, .panel, .hero, .intro, .preview-panel, .scanner, .quiz, .source, .topic');
      const surfaceStyle = surface ? getComputedStyle(surface) : null;
      return {
        mainColor: style.color,
        bodyBackground: getComputedStyle(document.body).backgroundColor,
        surfaceBackground: surfaceStyle?.backgroundColor || null,
        surfaceColor: surfaceStyle?.color || null
      };
    });

    expect(audit.mainColor, path + ' main text must use the shared dark text token').toBe('rgb(30, 41, 59)');
    expect(audit.bodyBackground, path + ' body must use the shared light background').toBe('rgb(245, 247, 251)');
    expect(audit.surfaceBackground, path + ' first workspace surface must be light').toBe('rgb(255, 255, 255)');
    expect(audit.surfaceColor, path + ' first workspace surface text must be readable').toBe('rgb(30, 41, 59)');
  }
});
