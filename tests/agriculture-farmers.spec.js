const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
});

test('Agriculture & Farmers opens from the workspace and shows core learning topics', async ({ page }) => {
  await page.locator('#ssgHub-dashboard [data-open-nx="agriculture"]').click();
  await expect(page.locator('#nx-agriculture')).toBeVisible();
  await expect(page.locator('#nx-agriculture')).toContainText('Agriculture & Farmers');
  await expect(page.locator('#nx-agriculture [data-agri-topic]')).toHaveCount(7);
  await expect(page.locator('#agri-lesson-title')).toHaveText('Soil health');
});

test('agriculture topic tabs update lesson content and selected state', async ({ page }) => {
  await page.locator('#ssgHub-dashboard [data-open-nx="agriculture"]').click();
  for (const [topic,title,phrase] of [
    ['water','Water & irrigation','root zone'],
    ['seeds','Seeds & planting','certified seed'],
    ['nutrients','Plant nutrition','soil or plant analysis'],
    ['pests','Pests & diseases','field scouting'],
    ['calendar','Crop planning','Crop calendars'],
    ['harvest','Harvest & storage','post-harvest losses']
  ]) {
    await page.locator('[data-agri-topic="'+topic+'"]').click();
    await expect(page.locator('#agri-lesson-title')).toHaveText(title);
    await expect(page.locator('#agri-lesson')).toContainText(phrase,{ignoreCase:true});
    await expect(page.locator('[data-agri-topic="'+topic+'"]')).toHaveAttribute('aria-pressed','true');
  }
});

test('country selection changes the official resource links', async ({ page }) => {
  await page.locator('#ssgHub-dashboard [data-open-nx="agriculture"]').click();
  await page.locator('#agri-country').selectOption('India');
  await expect(page.locator('#agri-resource-caption')).toContainText('India');
  await expect(page.locator('#agri-resource-list')).toContainText('Indian Council of Agricultural Research');
  await page.locator('#agri-country').selectOption('United Arab Emirates');
  await expect(page.locator('#agri-resource-list')).toContainText('ADAFSA');
});

test('field notes require no account, reflect selected checks and download exact text', async ({ page }) => {
  await page.locator('#ssgHub-dashboard [data-open-nx="agriculture"]').click();
  await page.locator('#agri-country').selectOption('Pakistan');
  await page.locator('#agri-crop').fill('Wheat');
  await page.locator('#nx-agriculture input[type="checkbox"]').nth(0).check();
  await page.locator('#nx-agriculture input[type="checkbox"]').nth(2).check();
  await page.locator('#agri-build-notes').click();
  await expect(page.locator('#agri-notes-result')).toContainText('Crop / activity: Wheat');
  await expect(page.locator('#agri-notes-result')).toContainText('[x] Soil condition and drainage checked');
  await expect(page.locator('#agri-download-notes')).toBeEnabled();
  const downloadPromise=page.waitForEvent('download');
  await page.locator('#agri-download-notes').click();
  const file=await downloadPromise;
  expect(file.suggestedFilename()).toBe('ssg-farmer-field-notes.txt');
  const stream=await file.createReadStream(); const chunks=[];
  for await (const chunk of stream) chunks.push(chunk);
  const contents=Buffer.concat(chunks).toString('utf8');
  expect(contents).toContain('Crop / activity: Wheat');
  expect(contents).toContain('[x] Irrigation source and water quality reviewed');
  expect(contents).not.toContain('[x] Seed label');
});

test('agriculture inputs enforce safe text limits and mobile layout has no horizontal overflow', async ({ page }) => {
  await page.locator('#ssgHub-dashboard [data-open-nx="agriculture"]').click();
  await expect(page.locator('#agri-crop')).toHaveAttribute('maxlength','80');
  await page.setViewportSize({width:390,height:844});
  const metrics=await page.locator('#nx-agriculture').evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth,buttons:[...el.querySelectorAll('[data-agri-topic]')].every(b=>b.getBoundingClientRect().width>0)}));
  expect(metrics.scroll).toBeLessThanOrEqual(metrics.client+1);
  expect(metrics.buttons).toBe(true);
});

test('all eight country choices show their matching official regional resources', async ({ page }) => {
  await page.locator('#ssgHub-dashboard [data-open-nx="agriculture"]').click();
  const country = page.locator('#agri-country');
  const cases = [
    ['Pakistan','Pakistan Agricultural Research Council (PARC)'],
    ['India','Indian Council of Agricultural Research (ICAR)'],
    ['United Arab Emirates','Abu Dhabi Agriculture and Food Safety Authority (ADAFSA)'],
    ['Saudi Arabia','Ministry of Environment, Water and Agriculture'],
    ['United Kingdom','Department for Environment, Food & Rural Affairs'],
    ['United States','US Department of Agriculture (USDA)'],
    ['Canada','Agriculture and Agri-Food Canada'],
    ['Australia','Australian Department of Agriculture, Fisheries and Forestry']
  ];
  for (const [value,label] of cases) {
    await country.selectOption(value);
    await expect(page.locator('#agri-resource-caption')).toContainText(value);
    await expect(page.locator('#agri-resource-list')).toContainText(label);
    await expect(page.locator('#agri-resource-list a').first()).toHaveAttribute('href', /^https:\/\//);
  }
});
