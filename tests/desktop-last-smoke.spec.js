const { test, expect } = require('@playwright/test');

test('desktop last: dashboard and ten launchers fit a desktop viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('#ssgHub-dashboard')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#ssgHub-tool-search')).toBeVisible();
  const result = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    page: document.documentElement.scrollWidth,
    launchers: document.querySelectorAll('#ssgHub-dashboard .ssgHub-primary-card, #ssgHub-dashboard .ssgHub-quick-grid button').length
  }));
  expect(result.page).toBeLessThanOrEqual(result.viewport + 1);
  expect(result.launchers).toBe(10);
});

test('desktop last: dashboard search remains functional', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#ssgHub-dashboard')).toBeVisible({ timeout: 20000 });
  await page.locator('#ssgHub-tool-search').fill('agriculture');
  await expect(page.locator('#ssgHub-search-results [data-search-result="nx:agriculture"]')).toHaveCount(1);
});
