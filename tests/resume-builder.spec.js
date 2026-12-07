const { test, expect } = require('@playwright/test');
const fs = require('fs');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
});

async function openResume(page) {
  await page.locator('#ssgHub-dashboard [data-open-all-tools]').click();
  await page.locator('#nx-grid [data-nx="resume"]').click();
  await expect(page.locator('#nx-resume')).toBeVisible();
}

async function fillResume(page, data = {}) {
  await page.locator('#nx-cv-name').fill(data.name ?? 'Ayesha Khan');
  await page.locator('#nx-cv-role').fill(data.role ?? 'Customer service assistant');
  await page.locator('#nx-cv-skills').fill(data.skills ?? 'Communication, teamwork, customer support');
  await page.locator('#nx-cv-experience').fill(data.experience ?? 'Retail assistant, 2024–2025. Completed customer service training.');
}

test('Resume Builder rejects missing and whitespace-only fields and clears stale drafts', async ({ page }) => {
  await openResume(page);
  const result = page.locator('#nx-cv-result');

  await page.locator('#nx-cv-build').click();
  await expect(result).toContainText('Complete all four fields');
  await expect(page.locator('#nx-cv-download-status')).toHaveText('');
  await page.locator('#nx-cv-download').click();
  await expect(page.locator('#nx-cv-download-status')).toHaveText('Build a valid resume draft first.');

  await fillResume(page);
  await page.locator('#nx-cv-build').click();
  await expect(result).toContainText('Ayesha Khan');

  await page.locator('#nx-cv-experience').fill('   ');
  await page.locator('#nx-cv-build').click();
  await expect(result).toContainText('Complete all four fields');
  const noDownload = page.waitForEvent('download', { timeout: 1000 }).catch(() => null);
  await page.locator('#nx-cv-download').click();
  expect(await noDownload).toBeNull();
  await expect(page.locator('#nx-cv-download-status')).toHaveText('Build a valid resume draft first.');
});

test('Resume Builder creates an accurate structured draft without inventing qualifications', async ({ page }) => {
  await openResume(page);
  await fillResume(page);
  await page.locator('#nx-cv-build').click();

  const expected = 'Ayesha Khan\nTarget role: Customer service assistant\n\nPROFESSIONAL SUMMARY\nApplicant seeking a Customer service assistant opportunity. Add a short summary based only on your real experience and strengths.\n\nKEY SKILLS\nCommunication, teamwork, customer support\n\nEXPERIENCE / EDUCATION\nRetail assistant, 2024–2025. Completed customer service training.\n\nREFERENCES\nAvailable upon request.';
  await expect(page.locator('#nx-cv-result')).toHaveText(expected);
  expect(await page.locator('#nx-cv-result').innerText()).toBe(expected);
  expect(expected).not.toContain('Bachelor');
  expect(expected).not.toContain('10 years');
});

test('Resume Builder safely renders Urdu, Unicode and HTML-like input as plain text', async ({ page }) => {
  await openResume(page);
  const data = {
    name: 'عائشہ خان <img src=x onerror=alert(1)>',
    role: 'ڈیجیٹل مارکیٹنگ ماہر 🌱',
    skills: 'اردو، انگریزی، تحقیق & teamwork',
    experience: 'پاکستانی کاروبار کے لیے کام کیا۔ <script>alert(1)</script>'
  };
  await fillResume(page, data);
  await page.locator('#nx-cv-build').click();

  const result = page.locator('#nx-cv-result');
  await expect(result).toContainText(data.name);
  await expect(result).toContainText(data.role);
  await expect(result).toContainText(data.skills);
  await expect(result).toContainText(data.experience);
  await expect(result.locator('img, script')).toHaveCount(0);
});

test('Resume Builder download contains the exact generated draft and filename', async ({ page }) => {
  await openResume(page);
  await fillResume(page, { name: 'Bilal Ahmed', role: 'Warehouse assistant', skills: 'Inventory, packing, punctuality', experience: 'Training in warehouse safety, 2025.' });
  await page.locator('#nx-cv-build').click();
  const expected = await page.locator('#nx-cv-result').innerText();

  const downloadPromise = page.waitForEvent('download');
  await page.locator('#nx-cv-download').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('resume-draft.txt');
  expect(fs.readFileSync(await download.path(), 'utf8')).toBe(expected);
  await expect(page.locator('#nx-cv-download-status')).toHaveText('Resume draft downloaded.');
});

test('Resume Builder keeps its draft isolated after Planner and Idea Generator create other output', async ({ page }) => {
  await openResume(page);
  await fillResume(page, { name: 'Sara Malik', role: 'Office assistant', skills: 'Organisation, typing', experience: 'Office internship, 2025.' });
  await page.locator('#nx-cv-build').click();
  const resumeText = await page.locator('#nx-cv-result').innerText();

  await page.locator('#nx-grid [data-nx="planner"]').click();
  await page.locator('#nx-plan-topic').fill('home gardening');
  await page.locator('#nx-plan').click();

  await page.locator('#nx-grid [data-nx="ideas"]').click();
  await page.locator('#nx-idea-topic').fill('healthy cooking');
  await page.locator('#nx-ideas-generate').click();

  await openResume(page);
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#nx-cv-download').click();
  const download = await downloadPromise;
  expect(fs.readFileSync(await download.path(), 'utf8')).toBe(resumeText);
  expect(resumeText).toContain('Sara Malik');
  expect(resumeText).not.toContain('home gardening');
  expect(resumeText).not.toContain('healthy cooking');
});

test('Resume Builder enforces input limits and fits the mobile viewport', async ({ page }) => {
  await openResume(page);
  await expect(page.locator('#nx-cv-name')).toHaveAttribute('maxlength', '100');
  await expect(page.locator('#nx-cv-role')).toHaveAttribute('maxlength', '120');
  await expect(page.locator('#nx-cv-skills')).toHaveAttribute('maxlength', '500');
  await expect(page.locator('#nx-cv-experience')).toHaveAttribute('maxlength', '2000');
  await fillResume(page, { name: 'Mobile test user', role: 'Retail assistant', skills: 'Communication', experience: 'Volunteer shop assistant.' });
  await page.locator('#nx-cv-build').click();
  await expect(page.locator('#nx-cv-result')).toContainText('Mobile test user');

  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    page: document.documentElement.scrollWidth
  }));
  expect(dimensions.page).toBeLessThanOrEqual(dimensions.viewport + 2);
});
