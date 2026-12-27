const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  // The production PWA is built under /-ssg-smart-hub/; map that base path
  // to the repository root when exercising it through the local test server.
  await page.route('**/-ssg-smart-hub/**', async route => {
    // Serve from the repository root while preserving the browser-visible URL.
    // route.continue({ url }) changes WebKit's module base URL and can make a
    // lazy chunk import the entry bundle a second time under a different path.
    const rewrittenUrl = route.request().url().replace('/-ssg-smart-hub/', '/');
    const response = await route.fetch({ url: rewrittenUrl });
    await route.fulfill({ response });
  });
});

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

test('one dashboard Settings panel controls the theme shared by all nine tools', async ({ page }) => {
  await page.goto('/');
  await page.locator('#menu-toggle').click();
  const trigger = page.locator('#ssg-settings-trigger');
  await expect(trigger).toBeVisible();
  await trigger.click();
  await expect(page.locator('#ssg-settings-overlay')).toBeVisible();
  await page.locator('#ssg-settings-overlay [data-ssg-theme-choice="light"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('ssg-smart-hub-theme-v1'))).toBe('light');

  for (const path of toolPages) {
    await page.goto('/' + path);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('#ssg-settings-trigger')).toBeVisible();
    await expect(page.locator('link[data-ssg-theme]')).toHaveCount(1);
    await expect.poll(() => page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgb(245, 247, 251)');

  }

  // Change to dark once after verifying light mode on every tool. Changing it
  // inside the loop would make the next iteration's light-mode expectation
  // contradictory because the preference is intentionally persistent.
  const lastTool = toolPages[toolPages.length - 1];
  await page.goto('/' + lastTool);
  await page.locator('#ssg-settings-trigger').click();
  await expect(page.locator('#ssg-settings-overlay')).toBeVisible();
  await page.locator('#ssg-settings-overlay [data-ssg-theme-choice="dark"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('ssg-smart-hub-theme-v1'))).toBe('dark');

  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('#menu-toggle').click();
  await page.locator('#ssg-settings-trigger').click();
  await page.locator('#ssg-settings-overlay [data-ssg-theme-choice="light"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('Image Creator exposes the same global theme inside its existing Settings & About modal', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('ssg-smart-hub-theme-v1', 'dark'));
  await page.goto('/image-creator/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const settingsButton = page.locator('#root button[aria-label="Settings and About"]');
  await expect(settingsButton).toBeVisible();
  await settingsButton.click();
  const appSettings = page.locator('#root [role="dialog"][aria-label="Application Settings"]');
  await expect(appSettings).toBeVisible();
  const themeSettings = page.locator('#ssg-image-theme-settings');
  await expect(themeSettings).toBeVisible();
  await themeSettings.locator('[data-ssg-theme-choice="light"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('ssg-smart-hub-theme-v1'))).toBe('light');
  await expect.poll(() => page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgb(245, 247, 251)');
});


test('dashboard tool labels stay high-contrast and the first-run theme matches the light dashboard', async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem('ssg-smart-hub-theme-v1'));
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  const labels = page.locator('.tool-card .tool-name');
  await expect(labels).toHaveCount(10);
  for (let i = 0; i < await labels.count(); i++) {
    const style = await labels.nth(i).evaluate(el => ({
      color: getComputedStyle(el).color,
      opacity: getComputedStyle(el).opacity
    }));
    expect(style.color, 'tool name should remain white on its gradient card').toBe('rgb(255, 255, 255)');
    expect(style.opacity).toBe('1');
  }
  await page.locator('#menu-toggle').click();
  await page.locator('#ssg-settings-trigger').click();
  await page.locator('#ssg-settings-overlay [data-ssg-theme-choice="dark"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  for (let i = 0; i < await labels.count(); i++) {
    await expect(labels.nth(i)).toHaveCSS('color', 'rgb(255, 255, 255)');
  }
});
