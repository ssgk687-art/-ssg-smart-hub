const { test, expect } = require('@playwright/test');

async function selectLanguage(page, value) {
  const language = page.locator('#language');
  await expect(language).toBeVisible();
  await language.selectOption(value);
}

test('language selection translates the dashboard and expansion workspaces', async ({ page }) => {
  await page.goto('/');
  await selectLanguage(page, 'ur');
  await expect(page.locator('#ssgHub-dashboard')).toContainText('مزید مفید ٹولز');
  await expect(page.locator('#ssgHub-dashboard')).toContainText('زراعت اور کسان');
  await page.locator('#ssgHub-dashboard [data-open-nx="news"]').click();
  await expect(page.locator('#nx-news h2')).toContainText('خبریں اور معلومات');
  await expect(page.locator('#nx-news .news-intro')).toContainText('اس نیوز ڈیسک کو کیسے استعمال کریں');
  await selectLanguage(page, 'hi');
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

test('mobile dashboard shows all ten main tools in a compact grid', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#ssgHub-dashboard .ssgHub-primary-card')).toHaveCount(2);
  await expect(page.locator('#ssgHub-dashboard .ssgHub-quick-grid button')).toHaveCount(8);
  const columns = await page.locator('#ssgHub-dashboard .ssgHub-quick-grid').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  expect(columns).toBe(2);
  const primaryHeight = await page.locator('#ssgHub-dashboard .ssgHub-primary-card').first().evaluate(el => el.getBoundingClientRect().height);
  expect(primaryHeight).toBeLessThan(100);
});

test('QR code stays inside its compact output area and verification gives a real result', async ({ page }) => {
  await page.goto('/');
  await page.locator('#ssgHub-dashboard [data-open-tool="qr"]').click();
  await page.locator('#qrText').fill('https://example.com/ssg-smart-hub-check');
  await page.locator('#makeQR').click();
  await expect(page.locator('#qrResult canvas, #qrResult img').first()).toBeVisible();
  const sizes = await page.locator('#qrResult').evaluate(el => {
    const code = el.querySelector('canvas, img');
    return {container:el.getBoundingClientRect().width,code:code.getBoundingClientRect().width};
  });
  expect(sizes.code).toBeLessThanOrEqual(sizes.container);
  await page.locator('#verifyQR').click();
  await expect(page.locator('#qrVerifyStatus')).toContainText('Verified: the QR code contains exactly the text or URL you entered.');
  const qrImage = await page.locator('#qrResult canvas').evaluate(canvas => canvas.toDataURL('image/png'));
  await page.locator('#tool-qr .ssgHub-qr-tabs button').nth(1).click();
  await page.locator('#qrScanFile').setInputFiles({name:'qr-check.png',mimeType:'image/png',buffer:Buffer.from(qrImage.split(',')[1],'base64')});
  await page.locator('#scanQRFileBtn').click();
  await expect(page.locator('#qrScanStatus')).toContainText('Decoded QR content: https://example.com/ssg-smart-hub-check');
});

test('two uploaded photos combine into one valid PDF download', async ({ page }) => {
  await page.goto('/');
  await page.locator('#ssgHub-dashboard [data-open-tool="pdf"]').click();
  const images = await page.evaluate(() => [0,1].map(index => {
    const canvas=document.createElement('canvas');canvas.width=24+index*8;canvas.height=18+index*6;
    const ctx=canvas.getContext('2d');ctx.fillStyle=index?'#16a085':'#3155cc';ctx.fillRect(0,0,canvas.width,canvas.height);
    return canvas.toDataURL('image/png');
  }));
  await page.locator('#tool-pdf .ssgHub-pdf-tabs button').nth(4).click();
  await page.locator('#pdfImagesFiles').setInputFiles(images.map((dataUrl,index)=>({
    name:'photo-'+index+'.png',mimeType:'image/png',buffer:Buffer.from(dataUrl.split(',')[1],'base64')
  })));
  const downloadPromise=page.waitForEvent('download');
  await page.locator('#imagesToPdfBtn').click();
  const download=await downloadPromise;
  expect(download.suggestedFilename()).toBe('ssg-photos-combined.pdf');
  await expect(page.locator('#imagesToPdfStatus')).toContainText('2 photos combined into one PDF');
});

test('planner and idea generator create output in the selected language', async ({ page }) => {
  await page.goto('/');
  await selectLanguage(page, 'ur');
  await page.locator('#ssgHub-dashboard [data-open-nx="planner"]').click();
  await page.locator('#nx-plan-topic').fill('تعلیم');
  await page.locator('#nx-plan').click();
  await expect(page.locator('#nx-plan-result')).toContainText('پیر');
  await expect(page.locator('#nx-plan-result')).not.toContainText('Monday');
  await page.locator('#nx-planner [data-nx-close]').click();
  await selectLanguage(page, 'hi');
  await page.locator('#ssgHub-dashboard [data-open-nx="ideas"]').click();
  await page.locator('#nx-idea-topic').fill('शिक्षा');
  await page.locator('#nx-ideas-generate').click();
  await expect(page.locator('#nx-ideas-result')).toContainText('शुरू करने');
});

test('business writer keeps option values stable and produces Urdu output', async ({ page }) => {
  await page.goto('/');
  await selectLanguage(page, 'ur');
  await page.locator('#ssgHub-dashboard [data-open-nx="business"]').click();
  await page.locator('#nx-product').fill('کپڑوں کی دکان');
  await page.locator('#nx-benefit').fill('اچھی کوالٹی اور مناسب قیمت');
  await page.locator('#nx-business-type').selectOption('Product description');
  await page.locator('#nx-business-generate').click();
  await expect(page.locator('#nx-business-result')).toContainText('ان لوگوں کے لیے موزوں');
  await expect(page.locator('#nx-business-result')).not.toContainText('Designed for people');
});

test('news and agriculture category controls translate when language changes', async ({ page }) => {
  await page.goto('/');
  await selectLanguage(page, 'ur');
  await page.locator('#ssgHub-dashboard [data-open-nx="news"]').click();
  await page.locator('#nx-news [data-news-category="science"]').click();
  await expect(page.locator('#news-category-title')).toHaveText('سائنس');
  await page.locator('#nx-news [data-nx-close]').click();
  await page.locator('#ssgHub-dashboard [data-open-nx="agriculture"]').click();
  await page.locator('#nx-agriculture [data-agri-topic="water"]').click();
  await expect(page.locator('#agri-lesson-title')).toHaveText('پانی اور آبپاشی');
});

test('Idea Generator business and hashtag modes produce useful localized output', async ({ page }) => {
  await page.goto('/');
  await selectLanguage(page, 'ur');
  await page.locator('#ssgHub-dashboard [data-open-nx="ideas"]').click();
  await page.locator('#nx-idea-mode').selectOption('business');
  await page.locator('#nx-idea-topic').fill('گھریلو کھانے');
  await page.locator('#nx-ideas-generate').click();
  await expect(page.locator('#nx-ideas-result')).toContainText('چھوٹی آرڈر پر تیار ہونے والی سروس');
  await page.locator('#nx-idea-mode').selectOption('hashtags');
  await page.locator('#nx-ideas-generate').click();
  await expect(page.locator('#nx-ideas-result')).toContainText('ہیش ٹیگ تجاویز');
  await expect(page.locator('#nx-ideas-result')).toContainText('#');
});


test('mobile Image, PDF and QR workspaces use the available screen width', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile viewport layout check');
  await page.goto('/');
  // Main tools must be outside the legacy four-column category grid.
  await expect(page.locator('#ssgHub-main-workspace #toolViews')).toHaveCount(1);
  await expect(page.locator('#toolGrid #toolViews')).toHaveCount(0);
  const cases = [
    ['image', '#ssgHub-dashboard [data-open-tool="image"]', '#tool-image'],
    ['pdf', '#ssgHub-dashboard [data-open-tool="pdf"]', '#tool-pdf'],
    ['qr', '#ssgHub-dashboard [data-open-tool="qr"]', '#tool-qr']
  ];
  for (const [name, open, selector] of cases) {
    await page.locator(open).click();
    const metrics = await page.locator(selector).evaluate(el => {
      const rect = el.getBoundingClientRect();
      const panel = [...el.querySelectorAll('.panel')].find(item => getComputedStyle(item).display !== 'none');
      const panelRect = panel?.getBoundingClientRect();
      return {
        viewport: document.documentElement.clientWidth,
        width: rect.width,
        left: rect.left,
        panelWidth: panelRect?.width || 0,
        panelLeft: panelRect?.left || 0
      };
    });
    expect(metrics.width, name + ' workspace should fill mobile width').toBeGreaterThan(metrics.viewport * 0.9);
    expect(metrics.left, name + ' workspace should not be pushed to the right').toBeLessThan(metrics.viewport * 0.05);
    expect(metrics.panelWidth, name + ' panel should be wide enough to use').toBeGreaterThan(metrics.viewport * 0.8);
    await page.locator(selector).locator('[data-close]').click();
  }
  await page.locator('#ssgHub-dashboard [data-open-tool="image"]').click();
  await page.locator('#imageTabs [data-image-tab="background"]').click();
  const editorWidth = await page.locator('#backgroundControls').evaluate(el => ({
    viewport: document.documentElement.clientWidth,
    width: el.getBoundingClientRect().width,
    left: el.getBoundingClientRect().left
  }));
  expect(editorWidth.width).toBeGreaterThan(editorWidth.viewport * 0.8);
  expect(editorWidth.left).toBeLessThan(editorWidth.viewport * 0.1);
});

test('all ten mobile tool workspaces stay below navigation, fit the phone and expose a reachable close control', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile-only workspace gate');
  await page.goto('/');
  const cases = [
    ['Image Tools', '#ssgHub-dashboard [data-open-tool="image"]', '#tool-image', '[data-close]'],
    ['PDF Tools', '#ssgHub-dashboard [data-open-tool="pdf"]', '#tool-pdf', '[data-close]'],
    ['QR Tools', '#ssgHub-dashboard [data-open-tool="qr"]', '#tool-qr', '[data-close]'],
    ['Agriculture & Farmers', '#ssgHub-dashboard [data-open-nx="agriculture"]', '#nx-agriculture', '[data-nx-close]'],
    ['News & Information', '#ssgHub-dashboard [data-open-nx="news"]', '#nx-news', '[data-nx-close]'],
    ['Creator Studio', '#ssgHub-dashboard [data-open-nx="creator"]', '#nx-creator', '[data-nx-close]'],
    ['7-Day Planner', '#ssgHub-dashboard [data-open-nx="planner"]', '#nx-planner', '[data-nx-close]'],
    ['Business Writer', '#ssgHub-dashboard [data-open-nx="business"]', '#nx-business', '[data-nx-close]'],
    ['Resume Builder', '#ssgHub-dashboard [data-open-nx="resume"]', '#nx-resume', '[data-nx-close]'],
    ['Idea Generator', '#ssgHub-dashboard [data-open-nx="ideas"]', '#nx-ideas', '[data-nx-close]']
  ];
  for (const [name, openSelector, viewSelector, closeSelector] of cases) {
    await page.locator(openSelector).click();
    const view = page.locator(viewSelector);
    await expect(view, name + ' should open').toBeVisible();
    await expect(page.locator('.tool-view.active'), name + ' should be the only active tool').toHaveCount(1);
    const layout = await view.evaluate(el => {
      const r = el.getBoundingClientRect();
      const nav = document.querySelector('.topbar')?.getBoundingClientRect();
      return {
        left: r.left, right: r.right, top: r.top, width: r.width,
        viewport: document.documentElement.clientWidth,
        navBottom: nav?.bottom || 0,
        scroll: document.documentElement.scrollWidth
      };
    });
    expect(layout.left, name + ' must not start off-screen').toBeGreaterThanOrEqual(-1);
    expect(layout.right, name + ' must not exceed phone width').toBeLessThanOrEqual(layout.viewport + 1);
    expect(layout.width, name + ' must use the phone width').toBeGreaterThan(layout.viewport * 0.9);
    expect(layout.top, name + ' must start below the navigation bar').toBeGreaterThanOrEqual(layout.navBottom - 1);
    expect(layout.scroll, name + ' must not create horizontal overflow').toBeLessThanOrEqual(layout.viewport + 1);
    const close = view.locator(closeSelector).first();
    await expect(close, name + ' close control must be visible').toBeVisible();
    await close.click();
    await expect(view, name + ' should close cleanly').toBeHidden();
    await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
  }
});

