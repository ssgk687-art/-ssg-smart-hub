const { test, expect } = require('@playwright/test');
const fs = require('fs');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
});

async function openCreator(page) {
  await page.locator('#ssgHub-dashboard [data-open-all-tools]').click();
  await page.locator('#nx-grid [data-nx="creator"]').click();
  await expect(page.locator('#nx-creator')).toBeVisible();
}

test('Creator Studio validates blank topics and generates content for every platform and tone', async ({ page }) => {
  await openCreator(page);
  await page.locator('#nx-generate').click();
  await expect(page.locator('#nx-result')).toContainText('Enter a topic first.');

  const platforms = ['Instagram', 'Facebook', 'TikTok', 'YouTube', 'WhatsApp', 'LinkedIn'];
  const tones = {
    Friendly: 'A little inspiration for',
    Professional: 'Discover a practical approach to',
    Funny: 'We have a serious case of loving',
    Inspirational: 'Start where you are and grow with',
    Promotional: 'Looking for a better way to enjoy'
  };

  for (const platform of platforms) {
    for (const [tone, phrase] of Object.entries(tones)) {
      await page.locator('#nx-platform').selectOption(platform);
      await page.locator('#nx-tone').selectOption(tone);
      await page.locator('#nx-topic').fill('handmade home bakery');
      await page.locator('#nx-generate').click();
      const result = page.locator('#nx-result');
      await expect(result).toContainText(platform + ' content ideas for handmade home bakery');
      await expect(result).toContainText(phrase);
      await expect(result).toContainText('Hook:');
      await expect(result).toContainText('#handmadehomebakery');
    }
  }
});

test('Creator Studio safely handles Unicode and HTML-like topic text as plain text', async ({ page }) => {
  await openCreator(page);
  const topic = 'پاکستانی ہوم بیکری <img src=x onerror=alert(1)>';
  await page.locator('#nx-topic').fill(topic);
  await page.locator('#nx-generate').click();
  const result = page.locator('#nx-result');
  await expect(result).toContainText(topic);
  await expect(result.locator('img')).toHaveCount(0);
  await expect(result).toContainText('Hook:');
});

test('Profile bio generator validates both fields and creates two usable suggestions', async ({ page }) => {
  await openCreator(page);
  await page.locator('#nx-bio').click();
  await expect(page.locator('#nx-bio-result')).toContainText('Enter both fields.');
  await page.locator('#nx-name').fill('Faizan Studio');
  await page.locator('#nx-bio').click();
  await expect(page.locator('#nx-bio-result')).toContainText('Enter both fields.');
  await page.locator('#nx-niche').fill('handmade gifts');
  await page.locator('#nx-bio').click();
  await expect(page.locator('#nx-bio-result')).toContainText('Faizan Studio');
  await expect(page.locator('#nx-bio-result')).toContainText('handmade gifts');
  await expect(page.locator('#nx-bio-result')).toContainText('Sharing useful ideas');
});

test('Creator Studio copy and downloaded text contain the generated draft', async ({ page, context, browserName }) => {
  await openCreator(page);
  await page.locator('#nx-platform').selectOption('Instagram');
  await page.locator('#nx-tone').selectOption('Professional');
  await page.locator('#nx-topic').fill('organic dates');
  await page.locator('#nx-generate').click();
  const expected = await page.locator('#nx-result').textContent();
  if (browserName !== 'firefox') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.locator('#nx-copy').click();
  await expect(page.locator('#nx-result')).toContainText('Instagram content ideas for organic dates');
  await expect(page.locator('#nx-result')).toContainText('Copied.');
  if (browserName !== 'firefox') await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('Instagram content ideas for organic dates');

  const downloadPromise = page.waitForEvent('download');
  await page.locator('#nx-download').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('social-content-drafts.txt');
  const saved = fs.readFileSync(await download.path(), 'utf8');
  expect(saved).toContain('Instagram content ideas for organic dates');
  expect(saved).toContain('Hook:');
  expect(saved).toBe(expected);
});

test('Creator Studio keeps its own draft after another workspace tool generates output', async ({ page }) => {
  await openCreator(page);
  await page.locator('#nx-topic').fill('handmade soap');
  await page.locator('#nx-generate').click();
  const creatorDraft = await page.locator('#nx-result').textContent();

  await page.locator('#nx-grid [data-nx="planner"]').click();
  await page.locator('#nx-plan-topic').fill('coffee shop');
  await page.locator('#nx-plan').click();

  await page.locator('#nx-grid [data-nx="creator"]').click();
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#nx-download').click();
  const download = await downloadPromise;
  const saved = fs.readFileSync(await download.path(), 'utf8');
  expect(saved).toBe(creatorDraft);
  expect(saved).toContain('handmade soap');
  expect(saved).not.toContain('coffee shop');
});

test('Creator Studio remains usable on mobile without horizontal page overflow', async ({ page }) => {
  await openCreator(page);
  await page.locator('#nx-topic').fill('mobile photography');
  await page.locator('#nx-generate').click();
  await expect(page.locator('#nx-result')).toContainText('mobile photography');
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport + 2);
});
