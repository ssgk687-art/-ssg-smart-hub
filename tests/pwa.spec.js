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
    const shellKey=keys.find(key=>/^ssg-smart-hub-shell-v[0-9]+$/.test(key));
    if(!shellKey) return {keys,urls:[]};
    const cache=await caches.open(shellKey);
    const urls=(await cache.keys()).map(request=>new URL(request.url).pathname);
    return {keys,shellKey,urls};
  });
  expect(state.shellKey).toBeTruthy();
  expect(state.keys.filter(key=>/^ssg-smart-hub-shell-v[0-9]+$/.test(key))).toEqual([state.shellKey]);
  expect(state.urls.some(url=>url.endsWith('/index.html'))).toBeTruthy();
  expect(state.urls.some(url=>url.endsWith('/assets/pwa.js'))).toBeTruthy();
});

test('offline notice follows real network state and current language',async({page,context})=>{
  await page.locator('#language-picker').selectOption('en');
  await context.setOffline(true);
  await expect(page.locator('#offline-notice')).toBeVisible();
  await expect(page.locator('#offline-notice')).toHaveText('You are offline. Use the saved app shell when available.');
  await context.setOffline(false);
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

test('all ten language choices apply locale, direction and complete shared copy',async({page})=>{
  const languages=['en','zh','hi','es','ar','fr','bn','pt','id','ur'];
  const keys=['tagline','toolsHeading','count','image','pdf','qr','agriculture','news','creator','planner','business','resume','ideas','stageMessage','back','offline','update','install','language'];
  const supported=await page.evaluate(()=>window.SSGI18N.supported());
  expect(supported).toEqual(languages);
  for(const language of languages){
    await page.locator('#language-picker').selectOption(language);
    const state=await page.evaluate(keys=>({
      lang:document.documentElement.lang,
      dir:document.documentElement.dir,
      values:keys.map(key=>window.SSGI18N.t(key))
    }),keys);
    expect(state.lang).toBe(language);
    expect(state.dir).toBe(['ar','ur'].includes(language)?'rtl':'ltr');
    expect(state.values).toHaveLength(keys.length);
    for(const value of state.values) expect(value.trim().length).toBeGreaterThan(0);
  }
  await page.locator('#language-picker').selectOption('es');
  await expect(page.locator('#offline-notice')).toHaveText('Estás sin conexión. Usa la aplicación guardada cuando esté disponible.');
  await page.locator('#language-picker').selectOption('pt');
  await expect(page.locator('#offline-notice')).toHaveText('Você está offline. Use o aplicativo salvo quando estiver disponível.');
});

test('update action remains hidden until a new worker is available',async({page})=>{
  await expect(page.locator('#update-app')).toBeHidden();
});
