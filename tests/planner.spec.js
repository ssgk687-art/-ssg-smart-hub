const { test, expect } = require('@playwright/test');
const fs = require('fs');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
});

async function openPlanner(page) {
  await page.locator('#ssgHub-dashboard [data-open-nx="planner"]').click();
  await expect(page.locator('#nx-planner')).toBeVisible();
}

test('Planner rejects empty and whitespace-only topics and clears stale output', async ({ page }) => {
  await openPlanner(page);
  const topic = page.locator('#nx-plan-topic');
  const result = page.locator('#nx-plan-result');

  await page.locator('#nx-plan').click();
  await expect(result).toHaveText('Enter a topic first.');

  await topic.fill('   ');
  await page.locator('#nx-plan').click();
  await expect(result).toHaveText('Enter a topic first.');

  await topic.fill('coffee shop');
  await page.locator('#nx-plan').click();
  await expect(result).toContainText('Topic: coffee shop');

  await topic.fill('   ');
  await page.locator('#nx-plan').click();
  await expect(result).toHaveText('Enter a topic first.');

  const noDownload = page.waitForEvent('download', { timeout: 1000 }).catch(() => null);
  await page.locator('#nx-plan-download').click();
  expect(await noDownload).toBeNull();
});

test('Planner creates seven ordered days with a topic and a practical format for each day', async ({ page }) => {
  await openPlanner(page);
  await page.locator('#nx-plan-topic').fill('coffee shop');
  await page.locator('#nx-plan').click();

  const result = page.locator('#nx-plan-result');
  const expected = [
    'Monday — Helpful tip\nTopic: coffee shop\nFormat: Carousel or text post',
    'Tuesday — Behind the scenes\nTopic: coffee shop\nFormat: Photo or short clip',
    'Wednesday — Answer a common question\nTopic: coffee shop\nFormat: FAQ post',
    'Thursday — Product or service spotlight\nTopic: coffee shop\nFormat: Product photo or demo',
    'Friday — Short video demonstration\nTopic: coffee shop\nFormat: Short-form video',
    'Saturday — Community question\nTopic: coffee shop\nFormat: Question or testimonial with permission',
    'Sunday — Weekly recap\nTopic: coffee shop\nFormat: Story or recap'
  ].join('\n\n');

  await expect(result).toHaveText(expected);
  expect(await result.innerText()).toBe(expected);
});

test('Planner safely displays Urdu, Unicode and HTML-like input as plain text', async ({ page }) => {
  await openPlanner(page);
  const topic = 'پاکستانی کافی ☕ <img src=x onerror=alert(1)>';
  await page.locator('#nx-plan-topic').fill(topic);
  await page.locator('#nx-plan').click();

  const result = page.locator('#nx-plan-result');
  await expect(result).toContainText('Topic: ' + topic);
  await expect(result.locator('img')).toHaveCount(0);
  expect(await result.innerText()).toContain(topic);
});

test('Planner download contains the exact seven-day plan and correct filename', async ({ page }) => {
  await openPlanner(page);
  await page.locator('#nx-plan-topic').fill('handmade home bakery');
  await page.locator('#nx-plan').click();

  const expected = await page.locator('#nx-plan-result').innerText();
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#nx-plan-download').click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toBe('7-day-content-plan.txt');
  const filePath = await download.path();
  expect(filePath).toBeTruthy();
  expect(fs.readFileSync(filePath, 'utf8')).toBe(expected);
});

test('Planner download remains isolated after another workspace tool generates output', async ({ page }) => {
  await openPlanner(page);
  await page.locator('#nx-plan-topic').fill('weekly gardening tips');
  await page.locator('#nx-plan').click();
  const plannerText = await page.locator('#nx-plan-result').innerText();

  await page.locator('#ssgHub-dashboard [data-open-nx="business"]').click();
  await page.locator('#nx-product').fill('garden starter kit');
  await page.locator('#nx-benefit').fill('easy home growing');
  await page.locator('#nx-business-generate').click();
  await expect(page.locator('#nx-business-result')).toContainText('garden starter kit');

  await openPlanner(page);
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#nx-plan-download').click();
  const download = await downloadPromise;
  expect(fs.readFileSync(await download.path(), 'utf8')).toBe(plannerText);
});

test('Planner remains usable on mobile without horizontal page overflow', async ({ page }) => {
  await openPlanner(page);
  await page.locator('#nx-plan-topic').fill('small local craft business');
  await page.locator('#nx-plan').click();
  await expect(page.locator('#nx-plan-result')).toContainText('Sunday');
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    page: document.documentElement.scrollWidth
  }));
  expect(dimensions.page).toBeLessThanOrEqual(dimensions.viewport + 1);
});
