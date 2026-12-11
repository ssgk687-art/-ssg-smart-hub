const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
});

async function openIdeas(page) {
  await page.locator('#ssgHub-dashboard [data-open-nx="ideas"]').click();
  await expect(page.locator('#nx-ideas')).toBeVisible();
}

test('Idea Generator rejects empty and whitespace topics, clears stale output and blocks invalid downloads', async ({ page }) => {
  await openIdeas(page);
  const result = page.locator('#nx-ideas-result');
  await page.locator('#nx-ideas-generate').click();
  await expect(result).toHaveText('Enter a topic first.');
  await page.locator('#nx-idea-topic').fill('   ');
  await page.locator('#nx-ideas-generate').click();
  await expect(result).toHaveText('Enter a topic first.');

  await page.locator('#nx-idea-topic').fill('home bakery');
  await page.locator('#nx-ideas-generate').click();
  await expect(result).toContainText('home bakery');
  await page.locator('#nx-idea-topic').fill('   ');
  await page.locator('#nx-ideas-generate').click();
  await expect(result).toHaveText('Enter a topic first.');
  await page.locator('#nx-ideas-download').click();
  await expect(page.locator('#nx-ideas-download-status')).toHaveText('Generate valid ideas first.');
});

test('Idea Generator creates eight distinct practical prompts for the supplied topic', async ({ page }) => {
  await openIdeas(page);
  await page.locator('#nx-idea-topic').fill('home bakery');
  await page.locator('#nx-ideas-generate').click();
  const result = page.locator('#nx-ideas-result');
  await expect(result).toContainText('1. 5 beginner mistakes about home bakery');
  await expect(result).toContainText('2. A simple checklist for getting started with home bakery');
  await expect(result).toContainText('3. Myth vs fact');
  await expect(result).toContainText('4. A step-by-step guide');
  await expect(result).toContainText('8. Answer a frequently asked question');
  const lines = (await result.innerText()).split('\n');
  expect(lines).toHaveLength(8);
  expect(new Set(lines).size).toBe(8);
});

test('Idea Generator safely displays Urdu, Unicode and HTML-like input as plain text', async ({ page }) => {
  await openIdeas(page);
  const topic = 'پاکستانی دستکاری <img src=x onerror=alert(1)> ☕';
  await page.locator('#nx-idea-topic').fill(topic);
  await page.locator('#nx-ideas-generate').click();
  const result = page.locator('#nx-ideas-result');
  await expect(result).toContainText(topic);
  await expect(result.locator('img')).toHaveCount(0);
  await expect(result).toContainText('پاکستانی دستکاری');
});

test('Idea Generator downloads the exact generated text with the expected filename', async ({ page }) => {
  await openIdeas(page);
  await page.locator('#nx-idea-topic').fill('learning English');
  await page.locator('#nx-ideas-generate').click();
  const expected = await page.locator('#nx-ideas-result').innerText();
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#nx-ideas-download').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('idea-generator-drafts.txt');
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  expect(Buffer.concat(chunks).toString('utf8')).toBe(expected);
  await expect(page.locator('#nx-ideas-download-status')).toHaveText('Ideas downloaded.');
});

test('Idea Generator output remains isolated after Planner and Resume Builder create other drafts', async ({ page }) => {
  await openIdeas(page);
  await page.locator('#nx-idea-topic').fill('urban gardening');
  await page.locator('#nx-ideas-generate').click();
  const ideaDraft = await page.locator('#nx-ideas-result').innerText();

  await page.locator('#ssgHub-dashboard [data-open-nx="planner"]').click();
  await page.locator('#nx-plan-topic').fill('coffee shop');
  await page.locator('#nx-plan').click();

  await page.locator('#ssgHub-dashboard [data-open-nx="resume"]').click();
  await page.locator('#nx-cv-name').fill('Ayesha Khan');
  await page.locator('#nx-cv-role').fill('Garden assistant');
  await page.locator('#nx-cv-skills').fill('plant care');
  await page.locator('#nx-cv-experience').fill('Community garden volunteer');
  await page.locator('#nx-cv-build').click();

  await openIdeas(page);
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#nx-ideas-download').click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  const downloaded = Buffer.concat(chunks).toString('utf8');
  expect(downloaded).toBe(ideaDraft);
  expect(downloaded).toContain('urban gardening');
  expect(downloaded).not.toContain('coffee shop');
  expect(downloaded).not.toContain('Ayesha Khan');
});

test('Idea Generator enforces topic length and fits the mobile viewport', async ({ page }) => {
  await openIdeas(page);
  await expect(page.locator('#nx-idea-topic')).toHaveAttribute('maxlength', '180');
  await page.locator('#nx-idea-topic').fill('small local business');
  await page.locator('#nx-ideas-generate').click();
  await expect(page.locator('#nx-ideas-result')).toContainText('small local business');
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    page: document.documentElement.scrollWidth
  }));
  expect(dimensions.page).toBeLessThanOrEqual(dimensions.viewport + 2);
});
