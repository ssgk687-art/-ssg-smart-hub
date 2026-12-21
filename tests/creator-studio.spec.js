const { test, expect } = require('@playwright/test');
const fs = require('fs');

async function openCreator(page) {
  await page.goto('/');
  await page.locator('[data-tool-card="creator"]').click();
  await expect(page).toHaveURL(/creator-studio\.html$/);
  await expect(page.locator('#creator-topic')).toBeVisible();
  await page.evaluate(() => window.SSGI18N.setLanguage('en'));
}

test('dashboard Creator Studio card opens its real standalone workspace', async ({ page }) => {
  await openCreator(page);
  await expect(page.locator('h1')).toContainText('Creator Studio');
  await expect(page.locator('#generate-post')).toBeVisible();
});

test('Creator Studio validates blank topics and generates all platform and tone combinations', async ({ page }) => {
  await openCreator(page);
  await page.locator('#generate-post').click();
  await expect(page.locator('#creator-status')).toContainText('Enter a topic first.');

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
      await page.locator('#creator-platform').selectOption(platform);
      await page.locator('#creator-tone').selectOption(tone);
      await page.locator('#content-language').selectOption('en');
      await page.locator('#creator-topic').fill('handmade home bakery');
      await page.locator('#generate-post').click();
      const result = page.locator('#creator-result');
      await expect(result).toContainText(platform + ' content ideas for handmade home bakery');
      await expect(result).toContainText(phrase);
      await expect(result).toContainText('Hook:');
      await expect(result).toContainText('#handmadehomebakery');
    }
  }
});

test('Creator Studio treats Unicode and HTML-like topics as plain text', async ({ page }) => {
  await openCreator(page);
  const topic = 'پاکستانی ہوم بیکری <img src=x onerror=alert(1)>';
  await page.locator('#creator-topic').fill(topic);
  await page.locator('#generate-post').click();
  const result = page.locator('#creator-result');
  await expect(result).toContainText(topic);
  await expect(result.locator('img')).toHaveCount(0);
});

test('Profile Bio validates both fields and creates two useful suggestions', async ({ page }) => {
  await openCreator(page);
  await page.locator('#tab-bio').click();
  await page.locator('#generate-bio').click();
  await expect(page.locator('#bio-status')).toContainText('Enter both fields.');
  await page.locator('#profile-name').fill('Faizan Studio');
  await page.locator('#generate-bio').click();
  await expect(page.locator('#bio-status')).toContainText('Enter both fields.');
  await page.locator('#profile-niche').fill('handmade gifts');
  await page.locator('#bio-language').selectOption('en');
  await page.locator('#generate-bio').click();
  await expect(page.locator('#bio-result')).toContainText('Faizan Studio');
  await expect(page.locator('#bio-result')).toContainText('handmade gifts');
  await expect(page.locator('#bio-result')).toContainText('Sharing useful ideas');
});

test('Creator Studio copies and downloads the exact generated draft', async ({ page, context }) => {
  await openCreator(page);
  await page.locator('#creator-platform').selectOption('Instagram');
  await page.locator('#creator-tone').selectOption('Professional');
  await page.locator('#content-language').selectOption('en');
  await page.locator('#creator-topic').fill('organic dates');
  await page.locator('#generate-post').click();
  const expected = await page.locator('#creator-result').textContent();
  await page.addInitScript(() => {
    let copiedText = '';
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async (value) => { copiedText = String(value); },
      readText: async () => copiedText
    }});
  });
  await page.locator('#copy-post').click();
  await expect(page.locator('#creator-status')).toContainText('Copied.');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(expected);

  const downloadPromise = page.waitForEvent('download');
  await page.locator('#download-post').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('social-content-drafts.txt');
  const saved = fs.readFileSync(await download.path(), 'utf8');
  expect(saved).toBe(expected);
});

test('Post and bio workspaces keep independent drafts when switching tabs', async ({ page }) => {
  await openCreator(page);
  await page.locator('#content-language').selectOption('en');
  await page.locator('#creator-topic').fill('handmade soap');
  await page.locator('#generate-post').click();
  const postDraft = await page.locator('#creator-result').textContent();

  await page.locator('#tab-bio').click();
  await page.locator('#profile-name').fill('Soap House');
  await page.locator('#profile-niche').fill('handmade soap');
  await page.locator('#bio-language').selectOption('en');
  await page.locator('#generate-bio').click();
  await expect(page.locator('#bio-result')).toContainText('Soap House');

  await page.locator('#tab-post').click();
  await expect(page.locator('#creator-result')).toHaveText(postDraft);
  await expect(page.locator('#creator-result')).not.toContainText('Soap House');
});

test('Creator Studio localizes all ten interface languages and RTL direction', async ({ page }) => {
  await openCreator(page);
  const languages = ['en','zh','hi','es','ar','fr','bn','pt','id','ur'];
  for (const language of languages) {
    await page.evaluate(lang => window.SSGI18N.setLanguage(lang), language);
    await expect(page.locator('#generate-post')).not.toBeEmpty();
    const direction = await page.locator('html').getAttribute('dir');
    expect(direction).toBe(['ar','ur'].includes(language) ? 'rtl' : 'ltr');
  }
});

test('Creator Studio fits narrow mobile screens without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await openCreator(page);
  await page.locator('#creator-topic').fill('mobile photography');
  await page.locator('#generate-post').click();
  await expect(page.locator('#creator-result')).toContainText('mobile photography');
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport + 2);
});


test('Creator Studio preserves explicitly selected bio language when UI language changes', async ({ page }) => {
  await openCreator(page);
  await page.locator('#tab-bio').click();
  await page.locator('#bio-language').selectOption('ur');
  await page.evaluate(() => window.SSGI18N.setLanguage('ar'));
  await expect(page.locator('#bio-language')).toHaveValue('ur');
  await page.locator('#profile-name').fill('Test Studio');
  await page.locator('#profile-niche').fill('handmade gifts');
  await page.locator('#generate-bio').click();
  await expect(page.locator('#bio-result')).toContainText('کے بارے میں مفید آئیڈیاز');
});

test('Creator Studio preserves post and bio drafts when UI language changes', async ({ page }) => {
  await openCreator(page);
  await page.locator('#content-language').selectOption('en');
  await page.locator('#creator-topic').fill('handmade home bakery');
  await page.locator('#generate-post').click();
  const postDraft = await page.locator('#creator-result').textContent();

  await page.evaluate(() => window.SSGI18N.setLanguage('ur'));
  await expect(page.locator('#creator-result')).toHaveText(postDraft);
  await expect(page.locator('#creator-tone option[value="Friendly"]')).toHaveText('دوستانہ');
  await expect(page.locator('#profile-name')).toHaveAttribute('placeholder', 'مثال: فیضان اسٹوڈیو');

  await page.locator('#tab-bio').click();
  await page.locator('#profile-name').fill('Faizan Studio');
  await page.locator('#profile-niche').fill('handmade gifts');
  await page.locator('#bio-language').selectOption('en');
  await page.locator('#generate-bio').click();
  const bioDraft = await page.locator('#bio-result').textContent();

  await page.evaluate(() => window.SSGI18N.setLanguage('ar'));
  await expect(page.locator('#bio-result')).toHaveText(bioDraft);
  await expect(page.locator('#profile-niche')).toHaveAttribute('placeholder', 'مثال: هدايا يدوية');
});
