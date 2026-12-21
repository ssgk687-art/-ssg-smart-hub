const { test, expect } = require('@playwright/test');
const fs = require('fs');

async function openPlanner(page) {
  await page.goto('/');
  await page.locator('[data-tool-card="planner"]').click();
  await expect(page).toHaveURL(/planner-studio\.html$/);
  await expect(page.locator('#planner-topic')).toBeVisible();
  await page.evaluate(() => window.SSGI18N.setLanguage('en'));
}

test('dashboard opens the dedicated 7-Day Planner workspace', async ({ page }) => {
  await openPlanner(page);
  await expect(page.locator('h1')).toContainText('7-Day Planner');
  await expect(page.locator('#generate-plan')).toBeVisible();
});

test('Planner rejects empty and whitespace-only topics and clears stale output', async ({ page }) => {
  await openPlanner(page);
  const topic = page.locator('#planner-topic');
  const result = page.locator('#planner-result');
  await page.locator('#generate-plan').click();
  await expect(result).toHaveText('Your seven-day plan will appear here.');
  await expect(page.locator('#planner-status')).toHaveText('Enter a topic first.');
  await topic.fill('   ');
  await page.locator('#generate-plan').click();
  await expect(result).toHaveText('Your seven-day plan will appear here.');
  await topic.fill('coffee shop');
  await page.locator('#generate-plan').click();
  await expect(result).toContainText('Topic: coffee shop');
  await topic.fill('   ');
  await page.locator('#generate-plan').click();
  await expect(result).toHaveText('Your seven-day plan will appear here.');
  await expect(page.locator('#copy-plan')).toBeDisabled();
  await expect(page.locator('#download-plan')).toBeDisabled();
});

test('Planner creates seven ordered days with a topic and practical format for each day', async ({ page }) => {
  await openPlanner(page);
  await page.locator('#planner-topic').fill('coffee shop');
  await page.locator('#planner-language').selectOption('en');
  await page.locator('#generate-plan').click();
  const expected = [
    'Monday — Helpful tip\nTopic: coffee shop\nFormat: Carousel or text post',
    'Tuesday — Behind the scenes\nTopic: coffee shop\nFormat: Photo or short clip',
    'Wednesday — Answer a common question\nTopic: coffee shop\nFormat: FAQ post',
    'Thursday — Product or service spotlight\nTopic: coffee shop\nFormat: Product photo or demo',
    'Friday — Short video demonstration\nTopic: coffee shop\nFormat: Short-form video',
    'Saturday — Community question\nTopic: coffee shop\nFormat: Question or testimonial with permission',
    'Sunday — Weekly recap\nTopic: coffee shop\nFormat: Story or recap'
  ].join('\n\n');
  await expect(page.locator('#planner-result')).toHaveText(expected);
  expect(await page.locator('#planner-result').innerText()).toBe(expected);
});

test('Planner localizes topic and format labels in all ten content languages', async ({ page }) => {
  await openPlanner(page);
  const labels = {en:['Topic','Format'],ur:['موضوع','فارمیٹ'],hi:['विषय','प्रारूप'],zh:['主题','格式'],es:['Tema','Formato'],ar:['الموضوع','التنسيق'],fr:['Sujet','Format'],bn:['বিষয়','ফরম্যাট'],pt:['Tema','Formato'],id:['Topik','Format']};
  for (const [language, expected] of Object.entries(labels)) {
    await page.locator('#planner-language').selectOption(language);
    await page.locator('#planner-topic').fill('local shop');
    await page.locator('#generate-plan').click();
    const output = await page.locator('#planner-result').innerText();
    expect(output).toContain(expected[0] + ': local shop');
    expect(output).toContain(expected[1] + ':');
  }
});

test('Planner safely displays Urdu, Unicode and HTML-like input as plain text', async ({ page }) => {
  await openPlanner(page);
  const topic = 'پاکستانی کافی ☕ <img src=x onerror=alert(1)>';
  await page.locator('#planner-topic').fill(topic);
  await page.locator('#generate-plan').click();
  const result = page.locator('#planner-result');
  await expect(result).toContainText('Topic: ' + topic);
  await expect(result.locator('img')).toHaveCount(0);
  expect(await result.innerText()).toContain(topic);
});

test('Planner download contains the exact seven-day plan and correct filename', async ({ page }) => {
  await openPlanner(page);
  await page.locator('#planner-topic').fill('handmade home bakery');
  await page.locator('#generate-plan').click();
  const expected = await page.locator('#planner-result').innerText();
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#download-plan').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('7-day-content-plan.txt');
  expect(fs.readFileSync(await download.path(), 'utf8')).toBe(expected);
});

test('Planner keeps the generated plan when the UI language changes', async ({ page }) => {
  await openPlanner(page);
  await page.locator('#planner-topic').fill('local flower shop');
  await page.locator('#generate-plan').click();
  const expected = await page.locator('#planner-result').innerText();
  await page.evaluate(() => window.SSGI18N.setLanguage('ur'));
  await expect(page.locator('#planner-result')).toHaveText(expected);
  await expect(page.locator('#generate-plan')).toHaveText('میرا 7 دن کا پلان بنائیں');
});

test('Planner localizes all ten languages and RTL direction', async ({ page }) => {
  await openPlanner(page);
  for (const language of ['en','zh','hi','es','ar','fr','bn','pt','id','ur']) {
    await page.evaluate(lang => window.SSGI18N.setLanguage(lang), language);
    await expect(page.locator('#generate-plan')).not.toBeEmpty();
    await expect(page.locator('html')).toHaveAttribute('dir', ['ar','ur'].includes(language) ? 'rtl' : 'ltr');
  }
});

test('Planner fits a narrow mobile screen without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await openPlanner(page);
  await page.locator('#planner-topic').fill('small local craft business');
  await page.locator('#generate-plan').click();
  await expect(page.locator('#planner-result')).toContainText('Sunday');
  const dimensions = await page.evaluate(() => ({viewport:document.documentElement.clientWidth,page:document.documentElement.scrollWidth}));
  expect(dimensions.page).toBeLessThanOrEqual(dimensions.viewport + 1);
});


test('Planner copies the exact plan and Clear resets the workspace', async ({ page, context }) => {
  await openPlanner(page);
  await page.locator('#planner-topic').fill('local flower shop');
  await page.locator('#generate-plan').click();
  const expected = await page.locator('#planner-result').innerText();
  await page.addInitScript(() => {
    let copiedText = '';
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async (value) => { copiedText = String(value); },
      readText: async () => copiedText
    }});
  });
  await page.locator('#copy-plan').click();
  await expect(page.locator('#planner-status')).toHaveText('Plan copied.');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(expected);

  await page.locator('#clear-plan').click();
  await expect(page.locator('#planner-result')).toHaveText('Your seven-day plan will appear here.');
  await expect(page.locator('#copy-plan')).toBeDisabled();
  await expect(page.locator('#download-plan')).toBeDisabled();
  await expect(page.locator('#planner-status')).toHaveText('Plan cleared.');
});
