const { test, expect } = require('@playwright/test');

const tools = [
  { name: 'Image Tools', open: '#ssgHub-dashboard [data-open-tool="image"]', panel: '#tool-image', close: '[data-close]' },
  { name: 'PDF Tools', open: '#ssgHub-dashboard [data-open-tool="pdf"]', panel: '#tool-pdf', close: '[data-close]' },
  { name: 'QR Tools', open: '#ssgHub-dashboard [data-open-tool="qr"]', panel: '#tool-qr', close: '[data-close]' },
  { name: 'Agriculture & Farmers', open: '#ssgHub-dashboard [data-open-nx="agriculture"]', panel: '#nx-agriculture', close: '[data-nx-close]' },
  { name: 'News & Information', open: '#ssgHub-dashboard [data-open-nx="news"]', panel: '#nx-news', close: '[data-nx-close]' },
  { name: 'Creator Studio', open: '#ssgHub-dashboard [data-open-nx="creator"]', panel: '#nx-creator', close: '[data-nx-close]' },
  { name: '7-Day Planner', open: '#ssgHub-dashboard [data-open-nx="planner"]', panel: '#nx-planner', close: '[data-nx-close]' },
  { name: 'Business Writer', open: '#ssgHub-dashboard [data-open-nx="business"]', panel: '#nx-business', close: '[data-nx-close]' },
  { name: 'Resume Builder', open: '#ssgHub-dashboard [data-open-nx="resume"]', panel: '#nx-resume', close: '[data-nx-close]' },
  { name: 'Idea Generator', open: '#ssgHub-dashboard [data-open-nx="ideas"]', panel: '#nx-ideas', close: '[data-nx-close]' }
];

test('all ten tool screens share one workspace and have no duplicate launcher directory', async ({ page }) => {
  await page.goto('/');
  const structure = await page.evaluate(() => {
    const workspace = document.querySelector('#ssgHub-main-workspace');
    return {
      workspaceExists: Boolean(workspace),
      mainToolsInside: Boolean(workspace?.contains(document.querySelector('#toolViews'))),
      secondaryToolsInside: Boolean(workspace?.contains(document.querySelector('#nx-creator')) && workspace.contains(document.querySelector('#nx-news'))),
      toolViewCount: document.querySelectorAll('.tool-view').length,
      duplicateCards: document.querySelectorAll('#ssgHub-dashboard .tool-card, #ssgHub-workspace .tool-card, #ssgHub-all-tools .tool-card').length,
      legacyToolViews: ['tool-color','tool-creator','tool-web','tool-learning','nx-explore'].filter(id => document.getElementById(id)).length
    };
  });
  expect(structure.workspaceExists).toBe(true);
  expect(structure.mainToolsInside).toBe(true);
  expect(structure.secondaryToolsInside).toBe(true);
  expect(structure.toolViewCount).toBe(10);
  expect(structure.duplicateCards).toBe(0);
  expect(structure.legacyToolViews).toBe(0);
});

test('all ten approved dashboard tools open and close without leaving a stuck active panel', async ({ page }) => {
  for (const tool of tools) {
    await page.goto('/');
    await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
    await page.locator(tool.open).click();
    await expect(page.locator(tool.panel), tool.name + ' should open').toBeVisible();
    await page.locator(tool.panel).locator(tool.close).click();
    await expect(page.locator(tool.panel), tool.name + ' should close').toBeHidden();
    await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
  }
});

test('dashboard search finds and opens every approved tool by a natural keyword', async ({ page }) => {
  await page.goto('/');
  const cases = [
    ['background', 'tool:image', '#tool-image', '[data-close]'],
    ['merge pdf', 'tool:pdf', '#tool-pdf', '[data-close]'],
    ['qr code', 'tool:qr', '#tool-qr', '[data-close]'],
    ['farming', 'nx:agriculture', '#nx-agriculture', '[data-nx-close]'],
    ['news', 'nx:news', '#nx-news', '[data-nx-close]'],
    ['creator', 'nx:creator', '#nx-creator', '[data-nx-close]'],
    ['planner', 'nx:planner', '#nx-planner', '[data-nx-close]'],
    ['business', 'nx:business', '#nx-business', '[data-nx-close]'],
    ['resume', 'nx:resume', '#nx-resume', '[data-nx-close]'],
    ['ideas', 'nx:ideas', '#nx-ideas', '[data-nx-close]']
  ];
  const dashboard = page.locator('#ssgHub-dashboard');
  const search = dashboard.locator('#ssgHub-tool-search');
  const results = dashboard.locator('#ssgHub-search-results');
  for (const [query, resultKey, panel, close] of cases) {
    await search.fill(query);
    const result = results.locator('[data-search-result="' + resultKey + '"]');
    await expect(result, 'Search should find ' + resultKey + ' for "' + query + '"').toBeVisible();
    await result.click();
    await expect(page.locator(panel)).toBeVisible();
    await page.locator(panel).locator(close).click();
    await expect(page.locator(panel)).toBeHidden();
  }
});

test('main dashboard contains exactly the ten approved entry points and no legacy Text Tools', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#ssgHub-dashboard [data-open-tool]')).toHaveCount(3);
  await expect(page.locator('#ssgHub-dashboard [data-open-nx]')).toHaveCount(7);
  await expect(page.locator('#ssgHub-dashboard')).not.toContainText('Text Tools');
  await expect(page.locator('#ssgHub-dashboard')).not.toContainText('Word Count');
});

test('mobile tool screens open in the current viewport without a second lower dashboard', async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
  await expect(page.locator('#ssgHub-all-tools')).toBeHidden();
  await expect(page.locator('#nx-grid')).toBeHidden();
  for (const tool of tools) {
    await page.locator(tool.open).click();
    const panel=page.locator(tool.panel);
    await expect(panel, tool.name+' should open as the active mobile screen').toBeVisible();
    const box=await panel.boundingBox();
    expect(box,tool.name+' should occupy the mobile viewport').not.toBeNull();
    expect(box.x).toBe(0);
    expect(box.y).toBe(0);
    expect(Math.round(box.width)).toBe(390);
    expect(Math.round(box.height)).toBe(844);
    await page.locator(tool.panel).locator(tool.close).click();
    await expect(panel).toBeHidden();
    await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
  }
});

test('selected tool workspace keeps the same phone-first width on phone and desktop', async ({ page }) => {
  for (const viewport of [{width:390,height:844},{width:1280,height:900}]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await page.locator('#ssgHub-dashboard [data-open-nx="creator"]').click();
    const box=await page.locator('#nx-creator').boundingBox();
    const expectedWidth=Math.min(640,viewport.width);
    expect(box).not.toBeNull();
    expect(Math.round(box.x)).toBe(Math.round((viewport.width-expectedWidth)/2));
    expect(Math.round(box.y)).toBe(0);
    expect(Math.round(box.width)).toBe(expectedWidth);
    expect(Math.round(box.height)).toBe(viewport.height);
    await page.locator('#nx-creator [data-nx-close]').click();
    await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
  }
});

test('PDF and QR tools show compact task tabs instead of long stacked menus', async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await page.locator('#ssgHub-dashboard [data-open-tool="pdf"]').click();
  const pdf=page.locator('#tool-pdf');
  await expect(pdf.locator('.ssgHub-pdf-tabs button')).toHaveCount(5);
  await expect(pdf.locator('.panels > .panel:visible')).toHaveCount(1);
  await pdf.locator('.ssgHub-pdf-tabs button').nth(2).click();
  await expect(pdf.locator('#pdfExtractFile')).toBeVisible();
  await expect(pdf.locator('.panels > .panel:visible')).toHaveCount(1);
  await pdf.locator('[data-close]').click();
  await page.locator('#ssgHub-dashboard [data-open-tool="qr"]').click();
  const qr=page.locator('#tool-qr');
  await expect(qr.locator('.ssgHub-qr-tabs button')).toHaveCount(2);
  await expect(qr.locator('.qr-scan-panel')).toBeHidden();
  await qr.locator('.ssgHub-qr-tabs button').nth(1).click();
  await expect(qr.locator('.qr-scan-panel')).toBeVisible();
  await expect(qr.locator('.qr-input-panel')).toBeHidden();
});
