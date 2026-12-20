const { test, expect } = require('@playwright/test');
const fs = require('fs');

async function openBusiness(page) {
  await page.goto('/');
  await page.locator('[data-tool-card="business"]').click();
  await expect(page).toHaveURL(/business-writer\.html$/);
  await expect(page.locator('#business-product')).toBeVisible();
  await page.evaluate(() => window.SSGI18N.setLanguage('en'));
}

async function fillBusiness(page, product='Handmade soap', benefit='gentle everyday cleansing') {
  await page.locator('#business-product').fill(product);
  await page.locator('#business-benefit').fill(benefit);
}

test('dashboard opens the dedicated Business Writer workspace', async ({ page }) => {
  await openBusiness(page);
  await expect(page.locator('h1')).toContainText('Business Writer');
  await expect(page.locator('#generate-business')).toBeVisible();
});

test('Business Writer validates required fields and clears stale drafts', async ({ page }) => {
  await openBusiness(page);
  const result=page.locator('#business-result');
  await page.locator('#generate-business').click();
  await expect(page.locator('#business-status')).toHaveText('Enter the product or service and its main customer benefit.');
  await fillBusiness(page,'   ','   ');
  await page.locator('#generate-business').click();
  await expect(page.locator('#business-status')).toHaveText('Enter the product or service and its main customer benefit.');
  await expect(result).toHaveText('Your draft will appear here.');
  await expect(page.locator('#copy-business')).toBeDisabled();
  await expect(page.locator('#download-business')).toBeDisabled();

  await fillBusiness(page);
  await page.locator('#generate-business').click();
  await expect(result).toContainText('Handmade soap');
  await page.locator('#business-product').fill('   ');
  await page.locator('#business-type').selectOption('thanks');
  await page.locator('#generate-business').click();
  await expect(page.locator('#business-status')).toHaveText('Enter the product or service to thank your customer.');
  await expect(result).toHaveText('Your draft will appear here.');
  await expect(page.locator('#copy-business')).toBeDisabled();
});

test('Business Writer creates the exact text for all four draft types', async ({ page }) => {
  await openBusiness(page);
  await fillBusiness(page);
  const result=page.locator('#business-result');

  await page.locator('#business-type').selectOption('product');
  await page.locator('#generate-business').click();
  await expect(result).toHaveText('Handmade soap\n\nDesigned for people who want gentle everyday cleansing. Contact us for details, availability and current pricing.');

  await page.locator('#business-type').selectOption('promotion');
  await page.locator('#generate-business').click();
  await expect(result).toHaveText('Discover Handmade soap.\n\nThe key benefit: gentle everyday cleansing.\n\nMessage us to learn more. Availability and terms may apply.');

  await page.locator('#business-type').selectOption('thanks');
  await page.locator('#generate-business').click();
  await expect(result).toHaveText('Thank you for choosing Handmade soap. We are glad it helps with gentle everyday cleansing.');

  await page.locator('#business-type').selectOption('delay');
  await page.locator('#business-product').fill('');
  await page.locator('#business-benefit').fill('');
  await page.locator('#generate-business').click();
  await expect(result).toHaveText('Thank you for your patience. We are checking the details and will share an update as soon as possible.');
});

test('Business Writer safely renders Urdu, Unicode and HTML-like input as plain text', async ({ page }) => {
  await openBusiness(page);
  const product='پاکستانی دستکاری <img src=x onerror=alert(1)> ☕';
  const benefit='بہترین معیار & مناسب قیمت';
  await fillBusiness(page,product,benefit);
  await page.locator('#generate-business').click();
  const result=page.locator('#business-result');
  await expect(result).toContainText(product);
  await expect(result).toContainText(benefit);
  await expect(result.locator('img')).toHaveCount(0);
});

test('Business Writer copies and downloads the exact draft', async ({ page, context }) => {
  await openBusiness(page);
  await fillBusiness(page,'Organic dates','naturally sweet energy');
  await page.locator('#generate-business').click();
  const expected=await page.locator('#business-result').innerText();
  await page.evaluate(() => {
    window.__ssgClipboardText = '';
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async text => { window.__ssgClipboardText = text; },
        readText: async () => window.__ssgClipboardText
      }
    });
  });
  await page.locator('#copy-business').click();
  await expect(page.locator('#business-status')).toHaveText('Draft copied.');
  await expect.poll(()=>page.evaluate(()=>window.__ssgClipboardText)).toBe(expected);
  const downloadPromise=page.waitForEvent('download');
  await page.locator('#download-business').click();
  const download=await downloadPromise;
  expect(download.suggestedFilename()).toBe('business-writer-draft.txt');
  expect(fs.readFileSync(await download.path(),'utf8')).toBe(expected);
});

test('Business Writer keeps its draft when the app language changes', async ({ page }) => {
  await openBusiness(page);
  await fillBusiness(page,'Local craft candles','a relaxing home atmosphere');
  await page.locator('#generate-business').click();
  const expected=await page.locator('#business-result').innerText();
  await page.evaluate(()=>window.SSGI18N.setLanguage('ur'));
  await expect(page.locator('#business-result')).toHaveText(expected);
  await expect(page.locator('#generate-business')).toHaveText('بزنس ڈرافٹ بنائیں');
});

test('Business Writer localizes all ten languages and RTL direction', async ({ page }) => {
  await openBusiness(page);
  for(const language of ['en','zh','hi','es','ar','fr','bn','pt','id','ur']){
    await page.evaluate(lang=>window.SSGI18N.setLanguage(lang),language);
    await expect(page.locator('#generate-business')).not.toBeEmpty();
    await expect(page.locator('html')).toHaveAttribute('dir',['ar','ur'].includes(language)?'rtl':'ltr');
  }
});

test('Business Writer clears drafts and fits a narrow mobile screen', async ({ page }) => {
  await page.setViewportSize({width:320,height:740});
  await openBusiness(page);
  await expect(page.locator('#business-product')).toHaveAttribute('maxlength','180');
  await expect(page.locator('#business-benefit')).toHaveAttribute('maxlength','240');
  await fillBusiness(page,'Mobile flower shop','quick local delivery');
  await page.locator('#generate-business').click();
  await expect(page.locator('#business-result')).toContainText('Mobile flower shop');
  await page.locator('#clear-business').click();
  await expect(page.locator('#business-result')).toHaveText('Your draft will appear here.');
  await expect(page.locator('#copy-business')).toBeDisabled();
  const dimensions=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,page:document.documentElement.scrollWidth}));
  expect(dimensions.page).toBeLessThanOrEqual(dimensions.viewport+2);
});
