const { test, expect } = require('@playwright/test');
const fs = require('fs');

async function openIdeas(page){
  await page.goto('/');
  await page.locator('[data-tool-card="ideas"]').click();
  await expect(page).toHaveURL(/idea-generator\.html$/);
  await expect(page.locator('#idea-topic')).toBeVisible();
  await page.evaluate(()=>window.SSGI18N.setLanguage('en'));
}
test('dashboard opens the dedicated Idea Generator workspace',async({page})=>{
  await openIdeas(page);
  await expect(page.locator('h1')).toContainText('Idea Generator');
  await expect(page.locator('#generate-ideas')).toBeVisible();
});
test('Idea Generator rejects empty and whitespace topics and clears stale output',async({page})=>{
  await openIdeas(page);
  const result=page.locator('#ideas-result');
  await page.locator('#generate-ideas').click();
  await expect(page.locator('#ideas-status')).toHaveText('Enter a topic first.');
  await expect(result).toHaveText('Your eight ideas will appear here.');
  await page.locator('#idea-topic').fill('   ');
  await page.locator('#generate-ideas').click();
  await expect(result).toHaveText('Your eight ideas will appear here.');
  await page.locator('#idea-topic').fill('home bakery');
  await page.locator('#generate-ideas').click();
  await expect(result).toContainText('home bakery');
  await page.locator('#idea-topic').fill('   ');
  await page.locator('#generate-ideas').click();
  await expect(result).toHaveText('Your eight ideas will appear here.');
  await expect(page.locator('#copy-ideas')).toBeDisabled();
  await expect(page.locator('#download-ideas')).toBeDisabled();
});
test('Idea Generator creates eight distinct practical prompts for the supplied topic',async({page})=>{
  await openIdeas(page);
  await page.locator('#idea-topic').fill('home bakery');
  await page.locator('#idea-language').selectOption('en');
  await page.locator('#generate-ideas').click();
  const expected=[
    '1. 5 beginner mistakes about home bakery',
    '2. A simple checklist for getting started with home bakery',
    '3. Myth vs fact: one common misconception about home bakery',
    '4. A step-by-step guide to home bakery',
    '5. Before and after: show a real process or result related to home bakery',
    '6. Behind the scenes: how you approach home bakery',
    '7. A short list of tools or resources that help with home bakery',
    '8. Answer a frequently asked question about home bakery'
  ].join('\n');
  await expect(page.locator('#ideas-result')).toHaveText(expected);
  const lines=(await page.locator('#ideas-result').innerText()).split('\n');
  expect(lines).toHaveLength(8);
  expect(new Set(lines).size).toBe(8);
});
test('Idea Generator safely displays Urdu, Unicode and HTML-like input as plain text',async({page})=>{
  await openIdeas(page);
  const topic='پاکستانی دستکاری <img src=x onerror=alert(1)> ☕';
  await page.locator('#idea-topic').fill(topic);
  await page.locator('#generate-ideas').click();
  const result=page.locator('#ideas-result');
  await expect(result).toContainText(topic);
  await expect(result.locator('img')).toHaveCount(0);
  await expect(result).toContainText('پاکستانی دستکاری');
});
test('Idea Generator copies and downloads the exact generated text',async({page,context})=>{
  await openIdeas(page);
  await page.locator('#idea-topic').fill('learning English');
  await page.locator('#generate-ideas').click();
  const expected=await page.locator('#ideas-result').innerText();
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
  await page.locator('#copy-ideas').click();
  await expect(page.locator('#ideas-status')).toHaveText('Ideas copied.');
  await expect.poll(()=>page.evaluate(()=>window.__ssgClipboardText)).toBe(expected);
  const downloadPromise=page.waitForEvent('download');
  await page.locator('#download-ideas').click();
  const download=await downloadPromise;
  expect(download.suggestedFilename()).toBe('idea-generator-drafts.txt');
  const stream=await download.createReadStream(),chunks=[];
  for await(const chunk of stream)chunks.push(chunk);
  expect(Buffer.concat(chunks).toString('utf8')).toBe(expected);
});
test('Idea Generator keeps its draft when the app language changes',async({page})=>{
  await openIdeas(page);
  await page.locator('#idea-topic').fill('urban gardening');
  await page.locator('#generate-ideas').click();
  const expected=await page.locator('#ideas-result').innerText();
  await page.evaluate(()=>window.SSGI18N.setLanguage('ur'));
  await expect(page.locator('#ideas-result')).toHaveText(expected);
  await expect(page.locator('#generate-ideas')).toHaveText('8 آئیڈیاز بنائیں');
});
test('Idea Generator localizes all ten languages and RTL direction',async({page})=>{
  await openIdeas(page);
  for(const language of ['en','zh','hi','es','ar','fr','bn','pt','id','ur']){
    await page.evaluate(lang=>window.SSGI18N.setLanguage(lang),language);
    await expect(page.locator('#generate-ideas')).not.toBeEmpty();
    await expect(page.locator('html')).toHaveAttribute('dir',['ar','ur'].includes(language)?'rtl':'ltr');
  }
});
test('Idea Generator enforces topic length, Clear and mobile layout',async({page})=>{
  await page.setViewportSize({width:320,height:740});
  await openIdeas(page);
  await expect(page.locator('#idea-topic')).toHaveAttribute('maxlength','180');
  await page.locator('#idea-topic').fill('small local business');
  await page.locator('#generate-ideas').click();
  await expect(page.locator('#ideas-result')).toContainText('small local business');
  await page.locator('#clear-ideas').click();
  await expect(page.locator('#ideas-result')).toHaveText('Your eight ideas will appear here.');
  await expect(page.locator('#copy-ideas')).toBeDisabled();
  const dimensions=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,page:document.documentElement.scrollWidth}));
  expect(dimensions.page).toBeLessThanOrEqual(dimensions.viewport+2);
});
