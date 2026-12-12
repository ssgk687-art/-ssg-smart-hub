const { test, expect } = require('@playwright/test');

test('mobile fast: dashboard opens at Pixel 7 width without horizontal overflow', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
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
  expect(errors).toEqual([]);
});

test('mobile fast: dashboard search returns a usable Agriculture result', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#ssgHub-dashboard')).toBeVisible({ timeout: 20000 });
  await page.locator('#ssgHub-tool-search').fill('agriculture');
  await expect(page.locator('#ssgHub-search-results')).toBeVisible();
  await expect(page.locator('#ssgHub-search-results [data-search-result="nx:agriculture"]')).toHaveCount(1);
});
