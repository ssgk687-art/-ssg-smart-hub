const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
  await page.locator('#ssgHub-dashboard [data-open-nx="news"]').click();
  await expect(page.locator('#nx-news')).toBeVisible();
});

test('News & Information opens with clear source and live-feed disclosure', async ({ page }) => {
  await expect(page.locator('#nx-news')).toContainText('does not invent or present an unverified live news feed');
  await expect(page.locator('#news-category-title')).toHaveText('World news');
  await expect(page.locator('#news-source-list a')).toHaveCount(2);
  await expect(page.locator('#news-opened-date')).toContainText('Opened:');
  await expect(page.locator('#nx-news [data-news-category]')).toHaveCount(8);
});

test('all news categories load the expected trusted publishers', async ({ page }) => {
  for (const [category,title,source] of [
    ['science','Science','NASA Science'],
    ['technology','Technology','MIT Technology Review'],
    ['business','Business & economy','World Bank News'],
    ['environment','Environment & climate','UN Environment Programme'],
    ['education','Education & learning','UNESCO News'],
    ['sports','Sports','Olympics News'],
    ['daily','Health & daily life','World Health Organization'],
    ['world','World news','UN News']
  ]) {
    await page.locator('[data-news-category="'+category+'"]').click();
    await expect(page.locator('#news-category-title')).toHaveText(title);
    await expect(page.locator('#news-source-list')).toContainText(source);
    await expect(page.locator('[data-news-category="'+category+'"]')).toHaveAttribute('aria-pressed','true');
  }
});

test('news publisher links use HTTPS and safe new-tab attributes', async ({ page }) => {
  const links=page.locator('#news-source-list a');
  for(let i=0;i<await links.count();i++){
    const link=links.nth(i);
    await expect(link).toHaveAttribute('href',/^https:\/\//);
    await expect(link).toHaveAttribute('target','_blank');
    await expect(link).toHaveAttribute('rel',/noopener/);
    await expect(link).toHaveAttribute('rel',/noreferrer/);
  }
});

test('mini quiz gives correct feedback for right and wrong answers', async ({ page }) => {
  await page.locator('[data-news-answer="oxygen"]').click();
  await expect(page.locator('#news-quiz-feedback')).toContainText('correct answer is nitrogen');
  await page.locator('[data-news-answer="nitrogen"]').click();
  await expect(page.locator('#news-quiz-feedback')).toContainText('about 78%');
});

test('news desk fits mobile viewport without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  const metrics=await page.locator('#nx-news').evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth,visible:[...el.querySelectorAll('[data-news-category]')].every(b=>b.getBoundingClientRect().width>0)}));
  expect(metrics.scroll).toBeLessThanOrEqual(metrics.client+1);
  expect(metrics.visible).toBe(true);
});
