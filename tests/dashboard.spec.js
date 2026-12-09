const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
  await expect(page.locator('#ssgHub-tool-search')).toBeVisible();
});

test('primary dashboard buttons open Image Tools and PDF Tools', async ({ page }) => {
  await page.locator('#ssgHub-dashboard [data-open-tool="image"]').click();
  await expect(page.locator('#tool-image')).toBeVisible();
  await page.goto('/');
  await page.locator('#ssgHub-dashboard [data-open-tool="pdf"]').click();
  await expect(page.locator('#tool-pdf')).toBeVisible();
});

test('quick access opens all eight dashboard tools', async ({ page }) => {
  await page.locator('#ssgHub-dashboard [data-open-tool="qr"]').click();
  await expect(page.locator('#tool-qr')).toBeVisible();
  await page.goto('/');
  await page.locator('#ssgHub-dashboard [data-open-nx="agriculture"]').click();
  await expect(page.locator('#nx-agriculture')).toBeVisible();
  for (const [key,id] of [['agriculture','nx-agriculture'],['news','nx-news'],['creator','nx-creator'],['planner','nx-planner'],['business','nx-business'],['resume','nx-resume'],['ideas','nx-ideas']]) {
    await page.goto('/');
    await page.locator('#ssgHub-dashboard [data-open-nx="'+key+'"]').click();
    await expect(page.locator('#'+id)).toBeVisible();
  }
});

test('All Tools shortcut points to the complete tools directory', async ({ page }) => {
  await page.locator('#ssgHub-dashboard [data-open-all-tools]').click();
  await expect(page.locator('#ssgHub-all-tools')).toBeVisible();
  await expect(page.locator('#toolGrid .tool-card')).toHaveCount(7);
  await expect(page.locator('#nx-grid .tool-card')).toHaveCount(8);
  await expect(page.locator('#ssgHub-all-tools')).toContainText('All Tools & Categories');
});

test('dashboard omits unverified social-link placeholders', async ({ page }) => {
  await expect(page.locator('#ssgHub-dashboard .ssgHub-connect')).toHaveCount(0);
  await expect(page.locator('#ssgHub-dashboard')).not.toContainText('Official link coming soon');
});

test('desktop and mobile dashboards use distinct responsive layouts without overflow', async ({ page }) => {
  const primary=page.locator('#ssgHub-dashboard .ssgHub-primary-grid');
  const quick=page.locator('#ssgHub-dashboard .ssgHub-quick-grid');
  await page.setViewportSize({width:1440,height:900});
  const desktop=await page.evaluate(()=>{
    const p=getComputedStyle(document.querySelector('.ssgHub-primary-grid')).gridTemplateColumns.split(' ').length;
    const q=getComputedStyle(document.querySelector('.ssgHub-quick-grid')).gridTemplateColumns.split(' ').length;
    return {p,q,scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth};
  });
  expect(desktop.p).toBe(2);
  expect(desktop.q).toBe(4);
  expect(desktop.scroll).toBeLessThanOrEqual(desktop.client+1);

  await page.setViewportSize({width:390,height:844});
  const mobile=await page.evaluate(()=>{
    const p=getComputedStyle(document.querySelector('.ssgHub-primary-grid')).gridTemplateColumns.split(' ').length;
    const q=getComputedStyle(document.querySelector('.ssgHub-quick-grid')).gridTemplateColumns.split(' ').length;
    return {p,q,scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth};
  });
  expect(mobile.p).toBe(1);
  expect(mobile.q).toBe(2);
  expect(mobile.scroll).toBeLessThanOrEqual(mobile.client+1);
  await expect(primary).toBeVisible();
  await expect(quick).toBeVisible();
});

test('dashboard controls are keyboard-focusable and old NEXORA branding is absent', async ({ page }) => {
  await expect(page.locator('#ssgHub-dashboard button')).toHaveCount(12);
  await expect(page.locator('#ssgHub-dashboard')).not.toContainText('NEXORA');
  await page.locator('#ssgHub-dashboard [data-open-tool="image"]').focus();
  await expect(page.locator('#ssgHub-dashboard [data-open-tool="image"]')).toBeFocused();
});


test('dedicated dashboard search filters the eight colored quick tools by name', async ({ page }) => {
  const search=page.locator('#ssgHub-tool-search');
  const cards=page.locator('#ssgHub-dashboard .ssgHub-quick-grid button');
  await expect(cards).toHaveCount(8);
  await search.fill('agriculture');
  await expect(page.locator('#ssgHub-dashboard .ssgHub-quick-grid button:visible')).toHaveCount(1);
  await expect(page.locator('#ssgHub-dashboard .ssgHub-quick-grid button:visible')).toContainText('Agriculture & Farmers');
  await search.fill('');
  await expect(cards).toHaveCount(8);
});

test('dashboard search returns relevant tool cards and clears cleanly', async ({ page }) => {
  const search = page.locator('#ssgHub-tool-search');
  const feedback = page.locator('#ssgHub-search-feedback');
  const clear = page.locator('#ssgHub-search-clear');
  const results = page.locator('#ssgHub-search-results');

  await search.fill('background');
  await expect(page.locator('#ssgHub-dashboard .ssgHub-primary-card.image')).toBeVisible();
  await expect(page.locator('#ssgHub-dashboard .ssgHub-primary-card.pdf')).toBeHidden();
  await expect(feedback).toContainText('matching tool');
  await expect(results).toBeVisible();
  await expect(results.locator('[data-search-result="tool:image"]')).toHaveCount(1);
  await expect(clear).toBeVisible();

  await search.fill('agriculture');
  await expect(results.locator('[data-search-result="nx:agriculture"]')).toHaveCount(1);
  await expect(feedback).toContainText('matching tool');

  await search.fill('not-a-real-tool-query');
  await expect(feedback).toContainText('No matching tools');
  await expect(results).toContainText('No matching tool found');
  await clear.click();
  await expect(search).toHaveValue('');
  await expect(results).toBeHidden();
  await expect(page.locator('#ssgHub-dashboard .ssgHub-primary-card')).toHaveCount(2);
  await expect(page.locator('#ssgHub-dashboard .ssgHub-quick-grid button:visible')).toHaveCount(8);
});

test('dashboard search opens supported tools and does not offer the removed Text Tools', async ({ page }) => {
  const search = page.locator('#ssgHub-tool-search');
  const results = page.locator('#ssgHub-search-results');
  const feedback = page.locator('#ssgHub-search-feedback');

  await search.fill('word count');
  await expect(feedback).toContainText('No matching tools');
  await expect(results.locator('[data-search-result="tool:text"]')).toHaveCount(0);

  await search.fill('QR code');
  await results.locator('[data-search-result="tool:qr"]').click();
  await expect(page.locator('#tool-qr')).toBeVisible();

  await page.goto('/');
  await search.fill('soil');
  await page.locator('#ssgHub-search-results [data-search-result="nx:agriculture"]').click();
  await expect(page.locator('#nx-agriculture')).toBeVisible();
});

test('dashboard hides unlinked social placeholders and decorative quick-tip filler', async ({ page }) => {
  await expect(page.locator('#ssgHub-dashboard .ssgHub-connect')).toHaveCount(0);
  await expect(page.locator('#ssgHub-dashboard .ssgHub-quick-tips')).toHaveCount(0);
});

test('public app does not include the private Owner Control Center or owner wallet', async ({ page }) => {
  await expect(page.locator('#ssgHub-owner-control-center')).toHaveCount(0);
  await expect(page.locator('[data-owner-tab]')).toHaveCount(0);
  await expect(page.locator('#ssgHub-dashboard')).not.toContainText('Owner Wallet');
});

test('Urdu and Hindi language changes also translate the dynamically inserted main dashboard', async ({ page }) => {
  const featuredImage = page.locator('#ssgHub-dashboard [data-open-tool="image"] strong');
  if (await page.locator('#menuToggle').isVisible()) await page.locator('#menuToggle').click();
  await page.locator('#language').selectOption('ur');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(featuredImage).toHaveText('تصویر کے ٹولز');
  await expect(page.locator('#ssgHub-dashboard .ssgHub-intro h2')).toHaveText('آپ کے تمام ٹولز ایک ہی جگہ پر۔');
  await expect(page.locator('#ssgHub-dashboard .ssgHub-welcome-banner h2')).toHaveText('👋 SSG SMART HUB میں خوش آمدید!');
  await expect(page.locator('#ssgHub-dashboard .ssgHub-search-row label')).toHaveText('ٹول یا سہولت تلاش کریں');
  await expect(page.locator('#ssgHub-dashboard .ssgHub-primary-card.image small')).toHaveText('تصویر کا سائز بدلیں، فائل چھوٹی کریں، فارمیٹ تبدیل کریں، کاٹیں اور خود ترمیم کریں۔');
  await expect(page.locator('#ssgHub-dashboard .ssgHub-quick-grid button.agri strong')).toHaveText('زراعت اور کسان');
  await expect(page.locator('html')).toHaveAttribute('lang','ur');
  await expect(page.locator('#language')).toHaveValue('ur');
  await page.locator('#language').selectOption('hi');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(featuredImage).toHaveText('इमेज टूल');
});

test('public header and footer navigation open every information page', async ({ page }) => {
  for (const name of ['tools','about','contact','privacy','terms']) {
    if (await page.locator('#menuToggle').isVisible()) {
      await page.locator('#menuToggle').click();
      await expect(page.locator('#navlinks')).toBeVisible();
    }
    await page.locator('[data-page="' + name + '"]').click();
    await expect(page.locator('#page-' + name)).toHaveClass(/active/);
  }
  for (const name of ['about','contact','privacy','terms','disclaimer','cookies']) {
    await page.locator('[data-footer-page="' + name + '"]').click();
    await expect(page.locator('#page-' + name)).toHaveClass(/active/);
  }
});
