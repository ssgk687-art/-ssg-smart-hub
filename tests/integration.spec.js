const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
});

test('simple home dashboard shows five clear benefit-led sections', async ({ page }) => {
  await expect(page.locator('#ssgHub-dashboard .ssgHub-feature')).toHaveCount(5);
  await expect(page.locator('#nx-grid [data-nx]')).toHaveCount(6);
  for (const label of ['CREATE & SHARE','WORK & BUSINESS','LEARN & GROW','WORLD & EVERYDAY LIFE','ESSENTIAL TOOLS'])
    await expect(page.locator('#ssgHub-dashboard')).toContainText(label);
  await expect(page.locator('#ssgHub-dashboard .ssgHub-quick-grid')).toHaveCount(0);
  await page.locator('#ssgHub-dashboard [data-open-tools="true"]').click();
  await expect(page.locator('.ssgHub-tools-details')).toHaveAttribute('open', '');
});

test('Social Creator Studio generates, copies/downloads template output', async ({ page }) => {
  await page.locator('[data-open-nx="creator"]').first().click();
  await page.locator('#nx-topic').fill('home bakery');
  await page.locator('#nx-generate').click();
  await expect(page.locator('#nx-result')).toContainText('home bakery');
  await expect(page.locator('#nx-result')).toContainText('Hashtags');
  await page.locator('#nx-name').fill('Sweet Oven');
  await page.locator('#nx-niche').fill('custom cakes');
  await page.locator('#nx-bio').click();
  await expect(page.locator('#nx-bio-result')).toContainText('Sweet Oven');
  const download = page.waitForEvent('download');
  await page.locator('#nx-download').click();
  expect((await download).suggestedFilename()).toBe('social-content-drafts.txt');
});

test('7-day planner produces seven scheduled ideas and downloadable plan', async ({ page }) => {
  await page.locator('#nx-grid [data-nx="planner"]').click();
  await page.locator('#nx-plan-topic').fill('coffee shop');
  await page.locator('#nx-plan').click();
  await expect(page.locator('#nx-plan-result')).toContainText('Monday');
  await expect(page.locator('#nx-plan-result')).toContainText('Sunday');
  const download = page.waitForEvent('download');
  await page.locator('#nx-plan-download').click();
  expect((await download).suggestedFilename()).toBe('7-day-content-plan.txt');
});

test('Small Business Writer validates inputs and creates a draft', async ({ page }) => {
  await page.locator('#nx-grid [data-nx="business"]').click();
  await page.locator('#nx-business-generate').click();
  await expect(page.locator('#nx-business-result')).toContainText('Enter the product');
  await page.locator('#nx-product').fill('handmade candles');
  await page.locator('#nx-benefit').fill('a relaxing atmosphere');
  await page.locator('#nx-business-generate').click();
  await expect(page.locator('#nx-business-result')).toContainText('handmade candles');
  await expect(page.locator('#nx-business-result')).toContainText('relaxing atmosphere');
});

test('Resume builder requires real details and creates downloadable draft', async ({ page }) => {
  await page.locator('#nx-grid [data-nx="resume"]').click();
  await page.locator('#nx-cv-build').click();
  await expect(page.locator('#nx-cv-result')).toContainText('Complete all fields');
  await page.locator('#nx-cv-name').fill('Test Applicant');
  await page.locator('#nx-cv-role').fill('Office Assistant');
  await page.locator('#nx-cv-skills').fill('Excel, communication');
  await page.locator('#nx-cv-experience').fill('Two years administrative experience');
  await page.locator('#nx-cv-build').click();
  await expect(page.locator('#nx-cv-result')).toContainText('Test Applicant');
  await expect(page.locator('#nx-cv-result')).toContainText('Two years administrative experience');
  const download = page.waitForEvent('download');
  await page.locator('#nx-cv-download').click();
  expect((await download).suggestedFilename()).toBe('resume-draft.txt');
});

test('Idea Generator returns ideas and Explore labels resources honestly', async ({ page }) => {
  await page.locator('#nx-grid [data-nx="ideas"]').click();
  await page.locator('#nx-ideas-generate').click();
  await expect(page.locator('#nx-ideas-result')).toContainText('Enter a topic');
  await page.locator('#nx-idea-topic').fill('gardening');
  await page.locator('#nx-ideas-generate').click();
  await expect(page.locator('#nx-ideas-result')).toContainText('gardening');
  await page.locator('[data-open-nx="explore"]').first().click();
  await expect(page.locator('#nx-explore')).toContainText('No live prices are claimed');
  await expect(page.locator('#nx-explore')).toContainText('no vacancies or job placement');
});

test('existing Smart Hub tool buttons still open their original tools', async ({ page }) => {
  for (const tool of ['image','pdf','qr','text','color','web']) {
    await page.locator('#ssgHub-dashboard [data-open-tool="' + tool + '"]').first().click();
    await expect(page.locator('#tool-' + tool)).toBeVisible();
  }
  await page.locator('#ssgHub-dashboard [data-open-nx="skills"]').click();
  await expect(page.locator('#nx-skills')).toBeVisible();
  await page.locator('#nx-skills [data-nx-close]').click();
  await page.locator('#toolGrid [data-tool="learning"]').click();
  await expect(page.locator('#tool-learning')).toBeVisible();
});

test('original category cards and navigation remain functional', async ({ page }) => {
  await page.locator('#toolGrid [data-tool="qr"]').click();
  await expect(page.locator('#tool-qr')).toBeVisible();
  const mobileMenu = page.locator('#menuToggle');
  if (await mobileMenu.isVisible()) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await mobileMenu.click();
    await expect(page.locator('#navlinks')).toBeVisible();
  }
  await page.locator('[data-page="privacy"]').click();
  await expect(page.locator('#page-privacy')).toBeVisible();
  if (await mobileMenu.isVisible()) {
    await mobileMenu.click();
    await expect(page.locator('#navlinks')).toBeVisible();
  }
  await page.locator('[data-page="home"]').click();
  await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
});

test('QR tool creates a canvas and downloadable PNG', async ({ page }) => {
  await page.locator('#ssgHub-dashboard [data-open-tool="qr"]').click();
  await page.locator('#qrText').fill('https://example.com');
  await page.locator('#makeQR').click();
  await expect(page.locator('#qrStatus')).toContainText('QR code generated');
  await expect(page.locator('#qrResult canvas')).toHaveAttribute('width', /\d+/);
  const download = page.waitForEvent('download');
  await page.locator('#downloadQR').click();
  expect((await download).suggestedFilename()).toBe('ssg-qr-code.png');
});

test('language switching and responsive dashboard do not overflow horizontally', async ({ page }) => {
  if (await page.locator('#menuToggle').isVisible()) await page.locator('#menuToggle').click();
  await page.locator('#language').selectOption('ur');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  const sizes = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
  expect(sizes.scroll).toBeLessThanOrEqual(sizes.width + 2);
  await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
});

test('service worker is registered and expansion asset is in the shell cache', async ({ page, context }) => {
  await page.reload();
  await page.waitForFunction(async () => {
    if (!('serviceWorker' in navigator)) return true;
    const registration = await navigator.serviceWorker.getRegistration('/');
    if (!registration) return false;
    const names = await caches.keys();
    for (const name of names) { const cache = await caches.open(name); if (await cache.match('/assets/ssg-expansion.js')) return true; }
    return false;
  }, { timeout: 12000 });
  const result = await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return { supported: false };
    const registration = await navigator.serviceWorker.getRegistration('/');
    const names = await caches.keys();
    let cached = false;
    for (const name of names) { const cache = await caches.open(name); if (await cache.match('/assets/ssg-expansion.js')) cached = true; }
    return { supported: true, registered: !!registration, cached };
  });
  expect(result.supported).toBeTruthy();
  expect(result.registered).toBeTruthy();
  expect(result.cached).toBeTruthy();
});


test('image resize validates dimensions and exports a local image', async ({ page }) => {
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lXcAAAAASUVORK5CYII=', 'base64');
  await page.locator('#ssgHub-dashboard [data-open-tool="image"]').first().click();
  await page.locator('#imgFile').setInputFiles({ name: 'pixel.png', mimeType: 'image/png', buffer: png });
  await expect(page.locator('#imgPreview img')).toBeVisible();
  await page.locator('#imgLock').uncheck();
  await page.locator('#imgWidth').fill('0');
  await page.locator('#imgHeight').fill('1');
  await page.locator('#processImage').click();
  await expect(page.locator('#imgStatus')).toContainText('between 1 and 6000');
  await page.locator('#imgWidth').fill('1');
  await page.locator('#imgHeight').fill('1');
  await page.locator('#processImage').click();
  await expect(page.locator('#imgResult img')).toBeVisible();
  await expect(page.locator('#imgResult a[download]')).toHaveAttribute('download', /pixel-resize/);
});

test('text tools count words, transform text and clear the editor', async ({ page }) => {
  await page.locator('#ssgHub-dashboard [data-open-tool="text"]').click();
  await page.locator('#textInput').fill('hello world');
  await expect(page.locator('#textStats')).toContainText('Words: 2');
  await page.locator('[data-case="upper"]').click();
  await expect(page.locator('#textInput')).toHaveValue('HELLO WORLD');
  await page.locator('#cleanText').click();
  await expect(page.locator('#textInput')).toHaveValue('HELLO WORLD');
  await page.locator('#clearText').click();
  await expect(page.locator('#textInput')).toHaveValue('');
  await expect(page.locator('#textStats')).toContainText('Words: 0');
});

test('unit and date calculators validate and calculate correctly', async ({ page }) => {
  await page.locator('#ssgHub-dashboard [data-open-tool="web"]').click();
  await page.locator('#unitValue').fill('1');
  await page.locator('#unitFrom').selectOption('km');
  await page.locator('#unitTo').selectOption('m');
  await page.locator('#convertUnit').click();
  await expect(page.locator('#unitResult')).toContainText('1000 M');
  await page.locator('#unitTo').selectOption('kg');
  await page.locator('#convertUnit').click();
  await expect(page.locator('#unitResult')).toContainText('same measurement group');
  await page.locator('[data-web-tab="date"]').click();
  await page.locator('#dateStart').fill('2026-01-01');
  await page.locator('#dateEnd').fill('2026-01-11');
  await page.locator('#dateDiff').click();
  await expect(page.locator('#dateResult')).toContainText('10 day(s)');
  await page.locator('#addDate').fill('2026-12-01');
  await page.locator('#addDays').fill('30');
  await page.locator('#addDateBtn').click();
  await expect(page.locator('#addDateResult')).toHaveText('2026-12-31');
});

test('color picker synchronizes HEX, RGB and HSL values', async ({ page }) => {
  await page.locator('#ssgHub-dashboard [data-open-tool="color"]').click();
  await page.locator('#hexColor').fill('#ff0000');
  await expect(page.locator('#colorPicker')).toHaveValue('#ff0000');
  await expect(page.locator('#colorValues')).toContainText('RGB: 255, 0, 0');
  await expect(page.locator('#colorValues')).toContainText('HSL: 0°, 100%, 50%');
  await expect(page.locator('#colorSwatch')).toHaveCSS('background-color', 'rgb(255, 0, 0)');
});

test('PDF tools reject invalid files safely without a false success', async ({ page }) => {
  await page.locator('#ssgHub-dashboard [data-open-tool="pdf"]').click();
  await page.locator('#pdfInfoFile').setInputFiles({ name: 'not-a-pdf.pdf', mimeType: 'application/pdf', buffer: Buffer.from('not a PDF document') });
  await page.locator('#pdfInfoBtn').click();
  await expect(page.locator('#pdfInfoResult')).toContainText('valid PDF header');
  await page.locator('#pdfMergeFiles').setInputFiles([]);
  await page.locator('#mergeBtn').click();
  await expect(page.locator('#pdfMergeStatus')).toContainText('Select at least two PDF files');
});

test('all eight original tool categories remain discoverable and keyboard accessible', async ({ page }) => {
  await expect(page.locator('#toolGrid .tool-card')).toHaveCount(8);
  for (const tool of ['image','pdf','text','qr','color','creator','web','learning']) {
    const card = page.locator('#toolGrid [data-tool="' + tool + '"]');
    await expect(card).toHaveAttribute('tabindex', '0');
    await expect(card).toBeVisible();
  }
  await page.locator('#toolSearch').fill('color');
  await expect(page.locator('#toolGrid [data-tool="color"]')).toBeVisible();
  await expect(page.locator('#toolGrid [data-tool="pdf"]')).toHaveClass(/hidden/);
  await page.locator('#toolSearch').fill('');
  await expect(page.locator('#toolGrid .tool-card')).toHaveCount(8);
});


test('free skills library searches and filters practical lessons', async ({ page }) => {
  await page.locator('#ssgHub-dashboard [data-open-nx="skills"]').click();
  await expect(page.locator('#nx-skills')).toBeVisible();
  await expect(page.locator('#nx-skills [data-skill-category]')).toHaveCount(12);
  await page.locator('#nx-skill-search').fill('agriculture');
  await expect(page.locator('#nx-skills [data-skill-category]:visible')).toHaveCount(1);
  await expect(page.locator('#nx-skills')).toContainText('Agriculture Starter Guide');
  await page.locator('#nx-skill-search').fill('');
  await page.locator('#nx-skill-filters [data-skill-filter="work"]').click();
  await expect(page.locator('#nx-skills [data-skill-category]:visible').first()).toBeVisible();
});

test('invoice maker validates details, calculates totals and downloads a local draft', async ({ page }) => {
  await page.locator('[data-open-nx="explore"]').first().click();
  await page.locator('#nx-invoice-business').fill('Test Studio');
  await page.locator('#nx-invoice-customer').fill('Sample Customer');
  await page.locator('#nx-invoice-number').fill('INV-100');
  await page.locator('#nx-invoice-date').fill('2026-12-07');
  await page.locator('#nx-invoice-item').fill('Design service');
  await page.locator('#nx-invoice-qty').fill('3');
  await page.locator('#nx-invoice-price').fill('25');
  await page.locator('#nx-invoice-currency').fill('USD');
  await page.locator('#nx-invoice-create').click();
  await expect(page.locator('#nx-invoice-result')).toContainText('TOTAL: USD 75.00');
  await expect(page.locator('#nx-invoice-download')).toBeEnabled();
  await page.locator('#nx-invoice-qty').fill('0');
  await page.locator('#nx-invoice-create').click();
  await expect(page.locator('#nx-invoice-result')).toContainText('Please complete all invoice fields');
  await expect(page.locator('#nx-invoice-download')).toBeDisabled();
});

test('free business calculator estimates price and break-even quantity', async ({ page }) => {
  await page.locator('[data-open-nx="explore"]').first().click();
  await page.locator('#nx-biz-cost').fill('70');
  await page.locator('#nx-biz-margin').fill('30');
  await page.locator('#nx-biz-fixed').fill('600');
  await page.locator('#nx-biz-units').fill('100');
  await page.locator('#nx-biz-calculate').click();
  await expect(page.locator('#nx-biz-result')).toContainText('100.00');
  await expect(page.locator('#nx-biz-result')).toContainText('30.00');
  await expect(page.locator('#nx-biz-result')).toContainText('20 units');
  await page.locator('#nx-biz-margin').fill('95');
  await page.locator('#nx-biz-calculate').click();
  await expect(page.locator('#nx-biz-result')).toContainText('margin from 0 to 90%');
});


test('discount and user-entered tax calculator validates and estimates final price', async ({ page }) => {
  await page.locator('[data-open-nx="explore"]').first().click();
  await page.locator('#nx-math-price').fill('100');
  await page.locator('#nx-math-discount').fill('10');
  await page.locator('#nx-math-tax').fill('5');
  await page.locator('#nx-math-calculate').click();
  await expect(page.locator('#nx-math-result')).toContainText('After discount: 90.00');
  await expect(page.locator('#nx-math-result')).toContainText('Tax amount (your entered rate): 4.50');
  await expect(page.locator('#nx-math-result')).toContainText('Estimated total: 94.50');
  await page.locator('#nx-math-discount').fill('101');
  await page.locator('#nx-math-calculate').click();
  await expect(page.locator('#nx-math-result')).toContainText('rates from 0 to 100%');
});

test('monthly cash flow calculator calculates net balance and rejects negatives', async ({ page }) => {
  await page.locator('[data-open-nx="explore"]').first().click();
  await page.locator('#nx-cash-income').fill('1500');
  await page.locator('#nx-cash-operating').fill('800');
  await page.locator('#nx-cash-other').fill('200');
  await page.locator('#nx-cash-calculate').click();
  await expect(page.locator('#nx-cash-result')).toContainText('Total expenses: 1000.00');
  await expect(page.locator('#nx-cash-result')).toContainText('Estimated monthly balance: 500.00');
  await page.locator('#nx-cash-other').fill('-1');
  await page.locator('#nx-cash-calculate').click();
  await expect(page.locator('#nx-cash-result')).toContainText('Enter all three amounts as zero or more');
});

test('unit-price comparison identifies the better value and validates inputs', async ({ page }) => {
  await page.locator('[data-open-nx="explore"]').first().click();
  await page.locator('#nx-unit-a-price').fill('8.5');
  await page.locator('#nx-unit-a-qty').fill('500');
  await page.locator('#nx-unit-b-price').fill('12');
  await page.locator('#nx-unit-b-qty').fill('800');
  await page.locator('#nx-unit-label').fill('g');
  await page.locator('#nx-unit-compare').click();
  await expect(page.locator('#nx-unit-result')).toContainText('Option A: 0.0170 per g');
  await expect(page.locator('#nx-unit-result')).toContainText('Option B is cheaper per g');
  await page.locator('#nx-unit-b-qty').fill('0');
  await page.locator('#nx-unit-compare').click();
  await expect(page.locator('#nx-unit-result')).toContainText('positive quantities');
});

test('electricity estimator and grocery budget planner calculate and validate', async ({ page }) => {
  await page.locator('[data-open-nx="explore"]').first().click();
  await page.locator('#nx-energy-units').fill('250');
  await page.locator('#nx-energy-rate').fill('0.3');
  await page.locator('#nx-energy-fixed').fill('10');
  await page.locator('#nx-energy-calculate').click();
  await expect(page.locator('#nx-energy-result')).toContainText('Estimated total: AED 85.00');
  await page.locator('#nx-energy-rate').fill('-1');
  await page.locator('#nx-energy-calculate').click();
  await expect(page.locator('#nx-energy-result')).toContainText('Enter non-negative units');
  await page.locator('#nx-grocery-budget').fill('500');
  await page.locator('#nx-grocery-fresh').fill('150');
  await page.locator('#nx-grocery-pantry').fill('100');
  await page.locator('#nx-grocery-home').fill('80');
  await page.locator('#nx-grocery-other').fill('20');
  await page.locator('#nx-grocery-calculate').click();
  await expect(page.locator('#nx-grocery-result')).toContainText('Budget remaining: 150.00');
});

test('quotation maker creates a downloadable draft and validates required details', async ({ page }) => {
  await page.locator('[data-open-nx="explore"]').first().click();
  await page.locator('#nx-quote-business').fill('Demo Studio');
  await page.locator('#nx-quote-customer').fill('Sample Client');
  await page.locator('#nx-quote-ref').fill('Q-101');
  await page.locator('#nx-quote-valid').fill('2027-01-31');
  await page.locator('#nx-quote-item').fill('Website design');
  await page.locator('#nx-quote-qty').fill('2');
  await page.locator('#nx-quote-price').fill('150');
  await page.locator('#nx-quote-create').click();
  await expect(page.locator('#nx-quote-result')).toContainText('Estimated total: AED 300.00');
  await expect(page.locator('#nx-quote-download')).toBeEnabled();
  await page.locator('#nx-quote-qty').fill('0');
  await page.locator('#nx-quote-create').click();
  await expect(page.locator('#nx-quote-result')).toContainText('Complete all fields');
  await expect(page.locator('#nx-quote-download')).toBeDisabled();
});

test('Explore provides weather, sports and news links to external publishers', async ({ page }) => {
  await page.locator('[data-open-nx="explore"]').first().click();
  await expect(page.locator('#nx-weather-links a[href="https://worldweather.wmo.int/en/home.html"]')).toBeVisible();
  await expect(page.locator('#nx-weather-links a[href="https://www.weather.gov.pk/"]')).toBeVisible();
  await expect(page.locator('#nx-sports-links a[href="https://www.icc-cricket.com/"]')).toBeVisible();
  await expect(page.locator('#nx-sports-links a[href="https://www.fifa.com/"]')).toBeVisible();
  await expect(page.locator('#nx-news-links a[href="https://www.reuters.com/world/"]')).toBeVisible();
  await expect(page.locator('#nx-news-links a[href="https://apnews.com/"]')).toBeVisible();
});

test('Explore includes practical business ideas and verified free learning/data portals', async ({ page }) => {
  await page.locator('[data-open-nx="explore"]').first().click();
  await expect(page.locator('#nx-business-ideas-library')).toContainText('Digital help');
  await expect(page.locator('#nx-business-ideas-library')).toContainText('validate before investing');
  await expect(page.locator('#nx-free-learning-portals a[href="https://ocw.mit.edu/"]')).toBeVisible();
  await expect(page.locator('#nx-free-learning-portals a[href="https://www.open.edu/openlearn/free-courses"]')).toBeVisible();
  await expect(page.locator('#nx-open-data-sources a[href="https://data.worldbank.org/"]')).toBeVisible();
});

test('plot layout estimator and study planner calculate and validate inputs', async ({ page }) => {
  await page.locator('[data-open-nx="explore"]').first().click();
  for (const [id,val] of Object.entries({'#nx-plot-length':'10','#nx-plot-width':'5','#nx-plot-row-gap':'1','#nx-plot-plant-gap':'0.5','#nx-plot-margin':'0'})) await page.locator(id).fill(val);
  await page.locator('#nx-plot-calculate').click();
  await expect(page.locator('#nx-plot-result')).toContainText('Estimated total positions: 66');
  await page.locator('#nx-plot-row-gap').fill('0');
  await page.locator('#nx-plot-calculate').click();
  await expect(page.locator('#nx-plot-result')).toContainText('Enter positive plot dimensions');
  await page.locator('#nx-study-hours').fill('12');
  await page.locator('#nx-study-days').fill('6');
  await page.locator('#nx-study-subjects').fill('3');
  await page.locator('#nx-study-calculate').click();
  await expect(page.locator('#nx-study-result')).toContainText('Time per study day: 2.00 hours');
  await expect(page.locator('#nx-study-result')).toContainText('Suggested time per topic: 40 minutes');
});

test('travel budget planner totals costs and rejects missing values', async ({ page }) => {
  await page.locator('[data-open-nx="explore"]').first().click();
  for (const [id,val] of Object.entries({'#nx-trip-transport':'100','#nx-trip-night':'50','#nx-trip-nights':'2','#nx-trip-food':'20','#nx-trip-days':'3','#nx-trip-other':'10'})) await page.locator(id).fill(val);
  await page.locator('#nx-trip-calculate').click();
  await expect(page.locator('#nx-trip-result')).toContainText('Estimated trip total: 270.00');
  await page.locator('#nx-trip-days').fill('');
  await page.locator('#nx-trip-calculate').click();
  await expect(page.locator('#nx-trip-result')).toContainText('Enter non-negative costs');
});

test('recipe scaler and water estimator calculate independent daily-life estimates', async ({ page }) => {
  await page.locator('[data-open-nx="explore"]').first().click();
  await page.locator('#nx-recipe-from').fill('4');
  await page.locator('#nx-recipe-to').fill('6');
  await page.locator('#nx-recipe-qty').fill('200');
  await page.locator('#nx-recipe-calculate').click();
  await expect(page.locator('#nx-recipe-result')).toContainText('300.00 g');
  await page.locator('#nx-water-people').fill('3');
  await page.locator('#nx-water-litres').fill('80');
  await page.locator('#nx-water-days').fill('10');
  await page.locator('#nx-water-calculate').click();
  await expect(page.locator('#nx-water-result')).toContainText('2400.0 litres');
});

test('stock calculator reports remaining inventory and validates impossible sales', async ({ page }) => {
  await page.locator('[data-open-nx="explore"]').first().click();
  await page.locator('#nx-stock-name').fill('Notebook');
  await page.locator('#nx-stock-opening').fill('20');
  await page.locator('#nx-stock-received').fill('10');
  await page.locator('#nx-stock-sold').fill('24');
  await page.locator('#nx-stock-reorder').fill('6');
  await page.locator('#nx-stock-calculate').click();
  await expect(page.locator('#nx-stock-result')).toContainText('Remaining stock: 6');
  await expect(page.locator('#nx-stock-result')).toContainText('Reorder alert');
  await page.locator('#nx-stock-sold').fill('31');
  await page.locator('#nx-stock-calculate').click();
  await expect(page.locator('#nx-stock-result')).toContainText('cannot exceed available stock');
});