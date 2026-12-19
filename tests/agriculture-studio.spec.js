const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/agriculture-farmers.html');
});

test('Agriculture Studio loads a mobile-first learning workspace', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Grow smarter. Protect your field.' })).toBeVisible();
  await expect(page.locator('[data-topic]')).toHaveCount(8);
  await expect(page.locator('#lesson-title')).toHaveText('Soil health');
  const overflow = await page.locator('body').evaluate(el => el.scrollWidth > document.documentElement.clientWidth);
  expect(overflow).toBe(false);
});

test('topic tabs change the learning content and selected state', async ({ page }) => {
  const topics = [
    ['water', 'Water & irrigation', 'root zone'],
    ['seeds', 'Seeds & planting', 'certified seed'],
    ['nutrients', 'Plant nutrition', 'soil or plant analysis'],
    ['pests', 'Pests & diseases', 'field scouting'],
    ['calendar', 'Crop planning', 'sowing window'],
    ['harvest', 'Harvest & storage', 'maturity'],
    ['notes', 'My field notes', 'download a text report']
  ];
  for (const [key, title, phrase] of topics) {
    const tab = page.locator('[data-topic="' + key + '"]');
    await tab.click();
    await expect(page.locator('#lesson-title')).toHaveText(title);
    await expect(page.locator('#lesson')).toContainText(phrase, { ignoreCase: true });
    await expect(tab).toHaveAttribute('aria-pressed', 'true');
  }
});

test('country selector updates official resource links for all supported regions', async ({ page }) => {
  const cases = [
    ['Pakistan', 'Pakistan Agricultural Research Council (PARC)', 'https://parc.gov.pk/'],
    ['India', 'Indian Council of Agricultural Research (ICAR)', 'https://icar.gov.in/'],
    ['United Arab Emirates', 'Abu Dhabi Agriculture and Food Safety Authority (ADAFSA)', 'https://www.adafsa.gov.ae/'],
    ['Saudi Arabia', 'Ministry of Environment, Water and Agriculture', 'https://www.mewa.gov.sa/'],
    ['United Kingdom', 'Department for Environment, Food & Rural Affairs', 'https://www.gov.uk/government/organisations/department-for-environment-food-rural-affairs'],
    ['United States', 'US Department of Agriculture (USDA)', 'https://www.usda.gov/'],
    ['Canada', 'Agriculture and Agri-Food Canada', 'https://agriculture.canada.ca/'],
    ['Australia', 'Australian Department of Agriculture, Fisheries and Forestry', 'https://www.agriculture.gov.au/']
  ];
  for (const [country, label, href] of cases) {
    await page.locator('#country').selectOption(country);
    await expect(page.locator('#resource-caption')).toContainText(country);
    await expect(page.locator('#resource-list')).toContainText(label);
    await expect(page.locator('#resource-list a')).toHaveAttribute('href', href);
    await expect(page.locator('#resource-list a')).toHaveAttribute('rel', 'noopener noreferrer');
  }
});

test('field report validates required crop and downloads exact local notes', async ({ page }) => {
  await page.locator('#build').click();
  await expect(page.locator('#report')).toContainText('Please enter a crop or activity first.');
  await expect(page.locator('#download')).toBeDisabled();

  await page.locator('#country').selectOption('India');
  await page.locator('#crop').fill('Wheat');
  await page.locator('#stage').selectOption('Vegetative growth');
  await page.locator('#area').fill('2 acres');
  await page.locator('#date').fill('2026-12-18');
  await page.locator('#checks input').nth(0).check();
  await page.locator('#checks input').nth(2).check();
  await page.locator('#observations').fill('Leaves checked after irrigation.');
  await page.locator('#build').click();

  await expect(page.locator('#report')).toContainText('Crop / activity: Wheat');
  await expect(page.locator('#report')).toContainText('[x] Soil condition and drainage checked');
  await expect(page.locator('#report')).toContainText('[ ] Irrigation source and water quality reviewed');
  await expect(page.locator('#download')).toBeEnabled();

  const downloadPromise = page.waitForEvent('download');
  await page.locator('#download').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('ssg-farmer-field-notes.txt');
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  const text = Buffer.concat(chunks).toString('utf8');
  expect(text).toContain('Crop / activity: Wheat');
  expect(text).toContain('Leaves checked after irrigation.');
  expect(text).not.toContain('[x] Irrigation source and water quality reviewed');
});

test('editing field data invalidates the old report and prevents stale downloads', async ({ page }) => {
  await page.locator('#crop').fill('Wheat');
  await page.locator('#observations').fill('First observation');
  await page.locator('#build').click();
  await expect(page.locator('#download')).toBeEnabled();
  await page.locator('#observations').fill('Updated observation');
  await expect(page.locator('#download')).toBeDisabled();
  await expect(page.locator('#report')).toContainText('Changes detected.');
  await page.locator('#build').click();
  await expect(page.locator('#report')).toContainText('Updated observation');
  await expect(page.locator('#download')).toBeEnabled();
});

test('inputs are bounded and all core actions are accessible', async ({ page }) => {
  await expect(page.locator('#crop')).toHaveAttribute('maxlength', '80');
  await expect(page.locator('#observations')).toHaveAttribute('maxlength', '1200');
  await expect(page.getByRole('button', { name: 'Print' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Dashboard/ })).toBeVisible();
  await page.setViewportSize({ width: 320, height: 740 });
  const metrics = await page.locator('.app').evaluate(el => ({
    width: el.clientWidth,
    scroll: el.scrollWidth,
    tabs: [...el.querySelectorAll('[data-topic]')].every(x => x.getBoundingClientRect().width > 0)
  }));
  expect(metrics.scroll).toBeLessThanOrEqual(metrics.width + 1);
  expect(metrics.tabs).toBe(true);
});
