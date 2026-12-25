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

test('tool pages open directly without a redundant welcome launcher or extra back-to-menu screen', async ({ page }) => {
  for (const path of toolPages) {
    await page.goto('/' + path);
    await expect(page.locator('#tool-launcher')).toHaveCount(0);
    await expect(page.locator('.tool-menu-back')).toHaveCount(0);
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('main')).not.toHaveClass(/tool-menu-mode/);
  }
});

test('dashboard theme toggle persists across tool navigation', async ({ page }) => {
  await page.goto('/');
  const toggle = page.locator('#dashboard-theme-toggle');
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('ssg-smart-hub-theme-v1'))).toBe('light');

  await page.goto('/idea-generator.html');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('link[data-ssg-theme]')).toHaveCount(1);
  await expect.poll(() => page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgb(245, 247, 251)');

  await page.goto('/');
  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.goto('/idea-generator.html');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('Image Creator entrypoint receives the same persisted global theme preference', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('ssg-smart-hub-theme-v1', 'light'));
  await page.goto('/image-creator/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('link[data-ssg-theme]')).toHaveCount(1);
});
