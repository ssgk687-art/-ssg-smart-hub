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

test('all ten tool workspaces use compact responsive layouts without empty side gutters', async ({ page, isMobile }) => {
  const cases = [
    ['#ssgHub-dashboard [data-open-tool="image"]', '#tool-image', '[data-close]'],
    ['#ssgHub-dashboard [data-open-tool="pdf"]', '#tool-pdf', '[data-close]'],
    ['#ssgHub-dashboard [data-open-tool="qr"]', '#tool-qr', '[data-close]'],
    ['#ssgHub-dashboard [data-open-nx="agriculture"]', '#nx-agriculture', '[data-nx-close]'],
    ['#ssgHub-dashboard [data-open-nx="news"]', '#nx-news', '[data-nx-close]'],
    ['#ssgHub-dashboard [data-open-nx="creator"]', '#nx-creator', '[data-nx-close]'],
    ['#ssgHub-dashboard [data-open-nx="planner"]', '#nx-planner', '[data-nx-close]'],
    ['#ssgHub-dashboard [data-open-nx="business"]', '#nx-business', '[data-nx-close]'],
    ['#ssgHub-dashboard [data-open-nx="resume"]', '#nx-resume', '[data-nx-close]'],
    ['#ssgHub-dashboard [data-open-nx="ideas"]', '#nx-ideas', '[data-nx-close]']
  ];
  await page.goto('/');
  for (const [open, selector, close] of cases) {
    await page.locator(open).click();
    const metrics = await page.locator(selector).evaluate(el => {
      const rect = el.getBoundingClientRect();
      const title = el.querySelector(':scope > .tool-title');
      const titleHeight = title?.getBoundingClientRect().height || 0;
      const panel = el.querySelector('.panel');
      return {
        viewport: document.documentElement.clientWidth,
        width: rect.width,
        left: rect.left,
        position: getComputedStyle(el).position,
        padding: parseFloat(getComputedStyle(el).paddingLeft),
        titleHeight,
        horizontalOverflow: el.scrollWidth > el.clientWidth + 1,
        panelPadding: panel ? parseFloat(getComputedStyle(panel).paddingLeft) : 0
      };
    });
    expect(metrics.width, selector + ' should use the available width').toBeGreaterThan(metrics.viewport * (isMobile ? 0.94 : 0.65));
    expect(metrics.width).toBeLessThanOrEqual(metrics.viewport + 1);
    expect(metrics.left).toBeLessThan(metrics.viewport * 0.04);
    expect(metrics.position).toBe('relative');
    expect(metrics.padding).toBeLessThanOrEqual(14);
    expect(metrics.titleHeight).toBeLessThan(64);
    expect(metrics.panelPadding).toBeLessThanOrEqual(14);
    expect(metrics.horizontalOverflow).toBe(false);
    if (selector.startsWith('#nx-')) {
      await expect(page.locator('#ssgHub-workspace #nx-grid')).toBeHidden();
    } else {
      await expect(page.locator('#ssgHub-all-tools')).toBeHidden();
    }
    await page.locator(selector).locator(close).click();
    await expect(page.locator(selector)).toBeHidden();
  }
});

test('PDF workspace uses two compact columns on desktop and one on mobile', async ({ page, isMobile }) => {
  await page.goto('/');
  await page.locator('#ssgHub-dashboard [data-open-tool="pdf"]').click();
  const columns = await page.locator('#tool-pdf .panels').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  expect(columns).toBe(isMobile ? 1 : 2);
});

test('home screen and navigation are mobile-first and desktop expands the same compact menu', async ({ page, isMobile }) => {
  await page.goto('/');
  const dashboard = page.locator('#ssgHub-dashboard');
  await expect(dashboard).toBeVisible();
  const layout = await dashboard.evaluate(el => {
    const rect = el.getBoundingClientRect();
    const primary = el.querySelector('.ssgHub-primary-grid');
    const quick = el.querySelector('.ssgHub-quick-grid');
    return {
      viewport: document.documentElement.clientWidth,
      width: rect.width,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      primaryColumns: getComputedStyle(primary).gridTemplateColumns.split(' ').length,
      quickColumns: getComputedStyle(quick).gridTemplateColumns.split(' ').length
    };
  });
  expect(layout.width).toBeGreaterThan(layout.viewport * (isMobile ? 0.95 : 0.75));
  expect(layout.width).toBeLessThanOrEqual(layout.viewport + 1);
  expect(layout.overflow).toBe(false);
  expect(layout.primaryColumns).toBe(isMobile ? 2 : 3);
  expect(layout.quickColumns).toBe(isMobile ? 2 : 4);

  const toggle = page.locator('#menuToggle');
  const nav = page.locator('#navlinks');
  if (isMobile) {
    await expect(toggle).toBeVisible();
    await expect(nav).toBeHidden();
    await toggle.click();
    await expect(nav).toBeVisible();
    const menuHeight = await nav.evaluate(el => ({
      height: el.getBoundingClientRect().height,
      maxHeight: parseFloat(getComputedStyle(el).maxHeight),
      viewport: window.innerHeight
    }));
    expect(menuHeight.height).toBeLessThanOrEqual(menuHeight.viewport);
    await nav.locator('[data-page="about"]').click();
    await expect(nav).toBeHidden();
  } else {
    await expect(toggle).toBeHidden();
    await expect(nav).toBeVisible();
  }
});
