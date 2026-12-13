const {test,expect}=require('@playwright/test');

test.beforeEach(async({page})=>{
  await page.setViewportSize({width:393,height:852});
  await page.goto('/');
});

test('registers the app service worker and caches the complete app shell',async({page})=>{
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  const state=await page.evaluate(async()=>{
    const keys=await caches.keys();
    const cache=await caches.open('ssg-smart-hub-shell-v25');
    const urls=(await cache.keys()).map(request=>new URL(request.url).pathname);
    return {keys,urls};
  });
  expect(state.keys).toContain('ssg-smart-hub-shell-v25');
  expect(state.urls.some(url=>url.endsWith('/index.html'))).toBeTruthy();
  expect(state.urls.some(url=>url.endsWith('/assets/pwa.js'))).toBeTruthy();
});

test('offline notice follows network state and current language',async({page})=>{
  await page.locator('#language-picker').selectOption('en');
  await page.evaluate(()=>window.dispatchEvent(new Event('offline')));
  await expect(page.locator('#offline-notice')).toBeVisible();
  await expect(page.locator('#offline-notice')).toHaveText('You are offline. Use the saved app shell when available.');
  await page.evaluate(()=>window.dispatchEvent(new Event('online')));
  await expect(page.locator('#offline-notice')).toBeHidden();
});

test('install button appears only after an install prompt and is consumed once',async({page})=>{
  const install=page.locator('#install-app');
  await expect(install).toBeHidden();
  await page.evaluate(()=>{
    const prompt=new Event('beforeinstallprompt',{cancelable:true});
    prompt.prompt=async()=>{window.__installPromptCalled=true};
    prompt.userChoice=Promise.resolve({outcome:'accepted'});
    window.dispatchEvent(prompt);
  });
  await expect(install).toBeVisible();
  await install.click();
  await expect(install).toBeHidden();
  expect(await page.evaluate(()=>window.__installPromptCalled)).toBeTruthy();
});

test('update action remains hidden until a new worker is available',async({page})=>{
  await expect(page.locator('#update-app')).toBeHidden();
});
