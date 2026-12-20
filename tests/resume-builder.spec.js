const { test, expect } = require('@playwright/test');
const fs = require('fs');

async function openResume(page) {
  await page.goto('/');
  await page.locator('[data-tool-card="resume"]').click();
  await expect(page).toHaveURL(/resume-builder\.html$/);
  await expect(page.locator('#resume-name')).toBeVisible();
  await page.evaluate(() => window.SSGI18N.setLanguage('en'));
}
async function fillResume(page,data={}) {
  await page.locator('#resume-name').fill(data.name??'Ayesha Khan');
  await page.locator('#resume-role').fill(data.role??'Customer service assistant');
  await page.locator('#resume-skills').fill(data.skills??'Communication, teamwork, customer support');
  await page.locator('#resume-experience').fill(data.experience??'Retail assistant, 2024–2025. Completed customer service training.');
}

test('dashboard opens the dedicated Resume Builder workspace',async({page})=>{
  await openResume(page);
  await expect(page.locator('h1')).toContainText('Resume Builder');
  await expect(page.locator('#generate-resume')).toBeVisible();
});

test('Resume Builder rejects missing and whitespace-only fields and clears stale drafts',async({page})=>{
  await openResume(page);
  const result=page.locator('#resume-result');
  await page.locator('#generate-resume').click();
  await expect(page.locator('#resume-status')).toContainText('Complete all four fields');
  await expect(result).toHaveText('Your resume draft will appear here.');
  await fillResume(page);
  await page.locator('#generate-resume').click();
  await expect(result).toContainText('Ayesha Khan');
  await page.locator('#resume-experience').fill('   ');
  await page.locator('#generate-resume').click();
  await expect(page.locator('#resume-status')).toContainText('Complete all four fields');
  await expect(result).toHaveText('Your resume draft will appear here.');
  await expect(page.locator('#copy-resume')).toBeDisabled();
  await expect(page.locator('#download-resume')).toBeDisabled();
});

test('Resume Builder creates an accurate structured draft without inventing qualifications',async({page})=>{
  await openResume(page);
  await fillResume(page);
  await page.locator('#generate-resume').click();
  const expected='Ayesha Khan\nTarget role: Customer service assistant\n\nPROFESSIONAL SUMMARY\nApplicant seeking a Customer service assistant opportunity. Add a short summary based only on your real experience and strengths.\n\nKEY SKILLS\nCommunication, teamwork, customer support\n\nEXPERIENCE / EDUCATION\nRetail assistant, 2024–2025. Completed customer service training.\n\nREFERENCES\nAvailable upon request.';
  await expect(page.locator('#resume-result')).toHaveText(expected);
  expect(await page.locator('#resume-result').innerText()).toBe(expected);
  expect(expected).not.toContain('Bachelor');
  expect(expected).not.toContain('10 years');
});

test('Resume Builder safely renders Urdu, Unicode and HTML-like input as plain text',async({page})=>{
  await openResume(page);
  const data={name:'عائشہ خان <img src=x onerror=alert(1)>',role:'ڈیجیٹل مارکیٹنگ ماہر 🌱',skills:'اردو، انگریزی، تحقیق & teamwork',experience:'پاکستانی کاروبار کے لیے کام کیا۔ <script>alert(1)</script>'};
  await fillResume(page,data);
  await page.locator('#generate-resume').click();
  const result=page.locator('#resume-result');
  await expect(result).toContainText(data.name);
  await expect(result).toContainText(data.role);
  await expect(result).toContainText(data.skills);
  await expect(result).toContainText(data.experience);
  await expect(result.locator('img, script')).toHaveCount(0);
});

test('Resume Builder copies and downloads the exact generated draft',async({page,context})=>{
  await openResume(page);
  await fillResume(page,{name:'Bilal Ahmed',role:'Warehouse assistant',skills:'Inventory, packing, punctuality',experience:'Training in warehouse safety, 2025.'});
  await page.locator('#generate-resume').click();
  const expected=await page.locator('#resume-result').innerText();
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
  await page.locator('#copy-resume').click();
  await expect(page.locator('#resume-status')).toHaveText('Resume draft copied.');
  await expect.poll(()=>page.evaluate(()=>window.__ssgClipboardText)).toBe(expected);
  const downloadPromise=page.waitForEvent('download');
  await page.locator('#download-resume').click();
  const download=await downloadPromise;
  expect(download.suggestedFilename()).toBe('resume-draft.txt');
  expect(fs.readFileSync(await download.path(),'utf8')).toBe(expected);
  await expect(page.locator('#resume-status')).toHaveText('Resume draft downloaded.');
});

test('Resume Builder keeps its draft when the app language changes',async({page})=>{
  await openResume(page);
  await fillResume(page);
  await page.locator('#generate-resume').click();
  const expected=await page.locator('#resume-result').innerText();
  await page.evaluate(()=>window.SSGI18N.setLanguage('ur'));
  await expect(page.locator('#resume-result')).toHaveText(expected);
  await expect(page.locator('#generate-resume')).toHaveText('ریزیومے ڈرافٹ بنائیں');
});

test('Resume Builder localizes all ten languages and RTL direction',async({page})=>{
  await openResume(page);
  for(const language of ['en','zh','hi','es','ar','fr','bn','pt','id','ur']){
    await page.evaluate(lang=>window.SSGI18N.setLanguage(lang),language);
    await expect(page.locator('#generate-resume')).not.toBeEmpty();
    await expect(page.locator('html')).toHaveAttribute('dir',['ar','ur'].includes(language)?'rtl':'ltr');
  }
});

test('Resume Builder enforces input limits, Clear and mobile layout',async({page})=>{
  await page.setViewportSize({width:320,height:740});
  await openResume(page);
  await expect(page.locator('#resume-name')).toHaveAttribute('maxlength','100');
  await expect(page.locator('#resume-role')).toHaveAttribute('maxlength','120');
  await expect(page.locator('#resume-skills')).toHaveAttribute('maxlength','500');
  await expect(page.locator('#resume-experience')).toHaveAttribute('maxlength','2000');
  await fillResume(page,{name:'Mobile test user',role:'Retail assistant',skills:'Communication',experience:'Volunteer shop assistant.'});
  await page.locator('#generate-resume').click();
  await expect(page.locator('#resume-result')).toContainText('Mobile test user');
  await page.locator('#clear-resume').click();
  await expect(page.locator('#resume-result')).toHaveText('Your resume draft will appear here.');
  await expect(page.locator('#copy-resume')).toBeDisabled();
  const dimensions=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,page:document.documentElement.scrollWidth}));
  expect(dimensions.page).toBeLessThanOrEqual(dimensions.viewport+2);
});
