const { test, expect } = require('@playwright/test');

test('language selection translates the dashboard and expansion workspaces', async ({ page }) => {
  await page.goto('/');
  const language = page.locator('#language');
  await language.selectOption('ur');
  await expect(page.locator('#ssgHub-dashboard')).toContainText('مزید مفید ٹولز');
  await expect(page.locator('#ssgHub-dashboard')).toContainText('زراعت اور کسان');
  await page.locator('#ssgHub-dashboard [data-open-nx="news"]').click();
  await expect(page.locator('#nx-news h2')).toContainText('خبریں اور معلومات');
  await expect(page.locator('#nx-news .news-intro')).toContainText('اس نیوز ڈیسک کو کیسے استعمال کریں');
  await language.selectOption('hi');
  await expect(page.locator('#nx-news h2')).toContainText('समाचार और जानकारी');
  await page.locator('#nx-news [data-nx-close]').click();
  await page.locator('#ssgHub-dashboard [data-open-nx="agriculture"]').click();
  await page.locator('#nx-agriculture [data-agri-topic="water"]').click();
  await expect(page.locator('#agri-lesson-title')).toHaveText('पानी और सिंचाई');
});

test('browser back returns from an expansion workspace to the dashboard', async ({ page }) => {
  await page.goto('/');
  await page.locator('#ssgHub-dashboard [data-open-nx="news"]').click();
  await expect(page.locator('#nx-news')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#nx-news')).toBeHidden();
  await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
});

test('dark theme keeps dashboard cards and tool copy readable', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const cardText = await page.locator('#ssgHub-dashboard .ssgHub-primary-card strong').first().evaluate(el => getComputedStyle(el).color);
  const quickText = await page.locator('#ssgHub-dashboard .ssgHub-quick-grid button strong').first().evaluate(el => getComputedStyle(el).color);
  expect(cardText).toBe('rgb(237, 245, 255)');
  expect(quickText).toBe('rgb(237, 245, 255)');
});

test('manual background editor presents a full-width upload area and editor workspace', async ({ page }) => {
  await page.goto('/');
  await page.locator('#ssgHub-dashboard [data-open-tool="image"]').click();
  await page.locator('#imageTabs [data-image-tab="background"]').click();
  await expect(page.locator('#backgroundControls')).toBeVisible();
  await expect(page.locator('#bgSourceFile')).toBeVisible();
  await expect(page.locator('#bgEditorStage')).toBeVisible();
  const display = await page.locator('#backgroundControls').evaluate(el => getComputedStyle(el).display);
  expect(display).toBe('grid');
});

test('mobile menu toggles closed and Android-style back closes it', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile-only navigation check');
  await page.goto('/');
  await page.locator('#menuToggle').click();
  await expect(page.locator('#navlinks')).toHaveClass(/open/);
  await page.goBack();
  await expect(page.locator('#navlinks')).not.toHaveClass(/open/);
  await page.locator('#menuToggle').click();
  await page.locator('#menuToggle').click();
  await expect(page.locator('#navlinks')).not.toHaveClass(/open/);
});
