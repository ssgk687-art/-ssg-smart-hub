const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
});

async function openBusiness(page) {
  await page.locator('#ssgHub-dashboard [data-open-all-tools]').click();
  await page.locator('#nx-grid [data-nx="business"]').click();
  await expect(page.locator('#nx-business')).toBeVisible();
}

test('Business Writer validates the fields required by each draft type and clears stale drafts', async ({ page }) => {
  await openBusiness(page);
  const result = page.locator('#nx-business-result');
  await page.locator('#nx-business-generate').click();
  await expect(result).toHaveText('Enter the product or service and its main customer benefit.');

  await page.locator('#nx-product').fill('   ');
  await page.locator('#nx-benefit').fill('   ');
  await page.locator('#nx-business-generate').click();
  await expect(result).toHaveText('Enter the product or service and its main customer benefit.');

  await page.locator('#nx-product').fill('Handmade soap');
  await page.locator('#nx-benefit').fill('gentle everyday cleansing');
  await page.locator('#nx-business-generate').click();
  await expect(result).toContainText('Handmade soap');

  await page.locator('#nx-product').fill('   ');
  await page.locator('#nx-business-generate').click();
  await expect(result).toHaveText('Enter the product or service and its main customer benefit.');
  await expect(page.locator('#nx-business-copy-status')).toHaveText('');
  await page.locator('#nx-business-copy').click();
  await expect(page.locator('#nx-business-copy-status')).toHaveText('Create a valid draft first.');
});

test('Business Writer creates the correct text for all four draft types', async ({ page }) => {
  await openBusiness(page);
  const result = page.locator('#nx-business-result');

  await page.locator('#nx-product').fill('Handmade soap');
  await page.locator('#nx-benefit').fill('gentle everyday cleansing');
  await page.locator('#nx-business-type').selectOption({ label: 'Product description' });
  await page.locator('#nx-business-generate').click();
  await expect(result).toHaveText('Handmade soap\n\nDesigned for people who want gentle everyday cleansing. Contact us for details, availability and current pricing.');

  await page.locator('#nx-business-type').selectOption({ label: 'Promotional post' });
  await page.locator('#nx-business-generate').click();
  await expect(result).toHaveText('Discover Handmade soap.\n\nThe key benefit: gentle everyday cleansing.\n\nMessage us to learn more. Availability and terms may apply.');

  await page.locator('#nx-business-type').selectOption({ label: 'Customer thank-you' });
  await page.locator('#nx-business-generate').click();
  await expect(result).toHaveText('Thank you for choosing Handmade soap. We are glad it helps with gentle everyday cleansing.');

  await page.locator('#nx-product').fill('');
  await page.locator('#nx-business-type').selectOption({ label: 'Customer thank-you' });
  await page.locator('#nx-business-generate').click();
  await expect(result).toHaveText('Enter the product or service to thank your customer.');

  await page.locator('#nx-product').fill('');
  await page.locator('#nx-benefit').fill('');
  await page.locator('#nx-business-type').selectOption({ label: 'Polite delay response' });
  await page.locator('#nx-business-generate').click();
  await expect(result).toHaveText('Thank you for your patience. We are checking the details and will share an update as soon as possible.');
});

test('Business Writer safely renders Urdu, Unicode and HTML-like user input as plain text', async ({ page }) => {
  await openBusiness(page);
  const product = 'پاکستانی دستکاری <img src=x onerror=alert(1)> ☕';
  const benefit = 'بہترین معیار & مناسب قیمت';
  await page.locator('#nx-product').fill(product);
  await page.locator('#nx-benefit').fill(benefit);
  await page.locator('#nx-business-generate').click();
  const result = page.locator('#nx-business-result');
  await expect(result).toContainText(product);
  await expect(result).toContainText(benefit);
  await expect(result.locator('img')).toHaveCount(0);
});

test('Business Writer copies the exact generated draft and reports clipboard status', async ({ page, context, browserName }) => {
  await openBusiness(page);
  if (browserName !== 'firefox') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.locator('#nx-product').fill('Organic dates');
  await page.locator('#nx-benefit').fill('naturally sweet energy');
  await page.locator('#nx-business-generate').click();
  const expected = await page.locator('#nx-business-result').innerText();
  await page.locator('#nx-business-copy').click();
  await expect(page.locator('#nx-business-copy-status')).toHaveText('Draft copied.');
  if (browserName !== 'firefox') await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(expected);
});

test('Business Writer draft stays isolated after Planner and Resume Builder generate output', async ({ page, context, browserName }) => {
  if (browserName !== 'firefox') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openBusiness(page);
  await page.locator('#nx-product').fill('Local craft candles');
  await page.locator('#nx-benefit').fill('a relaxing home atmosphere');
  await page.locator('#nx-business-generate').click();
  const businessDraft = await page.locator('#nx-business-result').innerText();

  await page.locator('#nx-grid [data-nx="planner"]').click();
  await page.locator('#nx-plan-topic').fill('coffee shop');
  await page.locator('#nx-plan').click();

  await page.locator('#nx-grid [data-nx="resume"]').click();
  await page.locator('#nx-cv-name').fill('Ayesha Khan');
  await page.locator('#nx-cv-role').fill('Shop assistant');
  await page.locator('#nx-cv-skills').fill('customer service');
  await page.locator('#nx-cv-experience').fill('Retail assistant, 2024–2025');
  await page.locator('#nx-cv-build').click();

  await openBusiness(page);
  await page.locator('#nx-business-copy').click();
  await expect(page.locator('#nx-business-copy-status')).toHaveText('Draft copied.');
  if (browserName !== 'firefox') await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(businessDraft);
  expect(businessDraft).toContain('Local craft candles');
  expect(businessDraft).not.toContain('coffee shop');
  expect(businessDraft).not.toContain('Ayesha Khan');
});

test('Business Writer stays within the mobile viewport and enforces input length limits', async ({ page }) => {
  await openBusiness(page);
  await expect(page.locator('#nx-product')).toHaveAttribute('maxlength', '180');
  await expect(page.locator('#nx-benefit')).toHaveAttribute('maxlength', '240');
  await page.locator('#nx-product').fill('Mobile flower shop');
  await page.locator('#nx-benefit').fill('quick local delivery');
  await page.locator('#nx-business-generate').click();
  await expect(page.locator('#nx-business-result')).toContainText('Mobile flower shop');
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    page: document.documentElement.scrollWidth
  }));
  expect(dimensions.page).toBeLessThanOrEqual(dimensions.viewport + 2);
});
