const {test,expect}=require('@playwright/test');

test.beforeEach(async({page})=>{
  await page.setViewportSize({width:393,height:852});
  await page.goto('/');
});
async function chooseLanguage(page,code){
  await page.locator('#menu-toggle').click();
  await page.locator('#language-picker').selectOption(code);
  await page.locator('#menu-close').click();
}

test('registers the app service worker and caches the complete app shell',async({page})=>{
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  const state=await page.evaluate(async()=>{
    const keys=await caches.keys();
    const shellCaches=keys.filter(key=>/^ssg-smart-hub-shell-v\d+$/.test(key));
    const activeShell=shellCaches.at(-1);
    const urls=activeShell ? (await (await caches.open(activeShell)).keys()).map(request=>new URL(request.url).pathname) : [];
    return {keys,shellCaches,activeShell,urls};
  });
  expect(state.shellCaches).toHaveLength(1);
  expect(state.activeShell).toMatch(/^ssg-smart-hub-shell-v\d+$/);
  expect(state.urls.some(url=>url.endsWith('/index.html'))).toBeTruthy();
  expect(state.urls.some(url=>url.endsWith('/assets/pwa.js'))).toBeTruthy();
  expect(state.urls.some(url=>url.endsWith('/icons/ssg-app-icon-v5.svg'))).toBeTruthy();
  expect(state.urls.some(url=>url.endsWith('/v2/index.html'))).toBeTruthy();
  expect(state.urls.some(url=>url.endsWith('/v2/studio.css'))).toBeTruthy();
  expect(state.urls.some(url=>url.endsWith('/v2/image-creator.js'))).toBeTruthy();
  expect(state.urls.some(url=>url.endsWith('/creator-studio.html'))).toBeTruthy();
  expect(state.urls.some(url=>url.endsWith('/assets/creator-studio.js'))).toBeTruthy();
  expect(state.urls.some(url=>url.endsWith('/planner-studio.html'))).toBeTruthy();
  expect(state.urls.some(url=>url.endsWith('/assets/planner-studio.js'))).toBeTruthy();
});

test('offline navigation opens the cached Image Creator page instead of falling back to the dashboard',async({page,context})=>{
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  await context.setOffline(true);
  await page.goto('/v2/index.html');
  await expect(page.locator('#canvas-wrap')).toBeVisible();
  await expect(page.locator('#choose-image')).toBeVisible();
  await context.setOffline(false);
});

test('offline notice follows real network state and current language',async({page,context})=>{
  await chooseLanguage(page,'en');
  await context.setOffline(true);
  await expect(page.locator('#offline-notice')).toBeVisible();
  await expect(page.locator('#offline-notice')).toHaveText('You are offline. Use the saved app shell when available.');
  await context.setOffline(false);
  await expect(page.locator('#offline-notice')).toBeHidden();
});

test('install button uses the native prompt on supported browsers and guidance on iOS Safari',async({page})=>{
  const install=page.locator('#install-app');
  const isIOS=await page.evaluate(()=>/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1));
  if(isIOS){
    await expect(install).toBeVisible();
    await expect(install).toHaveText(/\S+/);
    await install.click();
    await expect(page.locator('#ios-install-help')).toBeVisible();
    await expect(page.locator('#ios-install-help')).toContainText('Safari');
    return;
  }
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
    await chooseLanguage(page,language);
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
  await chooseLanguage(page,'es');
  await expect(page.locator('#offline-notice')).toHaveText('Estás sin conexión. Usa la aplicación guardada cuando esté disponible.');
  await chooseLanguage(page,'pt');
  await expect(page.locator('#offline-notice')).toHaveText('Você está offline. Use o aplicativo salvo quando estiver disponível.');
});

test('iOS install instructions follow the selected app language',async({page})=>{
  const isIOS=await page.evaluate(()=>/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1));
  if(!isIOS){
    await expect(page.locator('#install-app')).toBeHidden();
    await expect(page.locator('#ios-install-help')).toBeHidden();
    return;
  }
  const labels={en:'Add to Home Screen',zh:'添加到主屏幕',hi:'होम स्क्रीन पर जोड़ें',es:'Añadir a pantalla de inicio',ar:'إضافة إلى الشاشة الرئيسية',fr:"Ajouter à l’écran d’accueil",bn:'হোম স্ক্রিনে যোগ করুন',pt:'Adicionar à Tela de Início',id:'Tambahkan ke Layar Utama',ur:'ہوم اسکرین پر شامل کریں'};
  for(const language of Object.keys(labels)){
    await chooseLanguage(page,language);
    await expect(page.locator('#install-app')).toHaveText(labels[language]);
  }
  await page.locator('#install-app').click();
  await expect(page.locator('#ios-install-help')).toBeVisible();
  await expect(page.locator('#ios-install-help')).not.toBeEmpty();
});

test('update action remains hidden until a new worker is available',async({page})=>{
  await expect(page.locator('#update-app')).toBeHidden();
});


test('offline navigation opens cached Creator Studio and 7-Day Planner',async({page,context})=>{
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  await context.setOffline(true);

  await page.goto('/creator-studio.html');
  await expect(page.locator('#creator-topic')).toBeVisible();
  await page.locator('#creator-topic').fill('offline local bakery');
  await page.locator('#generate-post').click();
  await expect(page.locator('#creator-result')).toContainText('offline local bakery');

  await page.goto('/planner-studio.html');
  await expect(page.locator('#planner-topic')).toBeVisible();
  await page.evaluate(() => window.SSGI18N.setLanguage('en'));
  await page.locator('#planner-language').selectOption('en');
  await page.locator('#planner-topic').fill('offline gardening');
  await page.locator('#generate-plan').click();
  await expect(page.locator('#planner-result')).toContainText('offline gardening');
  await expect(page.locator('#planner-result')).toContainText('Sunday');

  await page.goto('/business-writer.html');
  await expect(page.locator('#business-product')).toBeVisible();
  await page.evaluate(() => window.SSGI18N.setLanguage('en'));
  await page.locator('#business-type').selectOption('delay');
  await page.locator('#generate-business').click();
  await expect(page.locator('#business-result')).toContainText('Thank you for your patience.');

  await page.goto('/resume-builder.html');
  await expect(page.locator('#resume-name')).toBeVisible();
  await page.evaluate(() => window.SSGI18N.setLanguage('en'));
  await page.locator('#resume-name').fill('Offline User');
  await page.locator('#resume-role').fill('Support assistant');
  await page.locator('#resume-skills').fill('Customer care');
  await page.locator('#resume-experience').fill('Retail assistant, 2025.');
  await page.locator('#generate-resume').click();
  await expect(page.locator('#resume-result')).toContainText('Offline User');

  await page.goto('/idea-generator.html');
  await expect(page.locator('#idea-topic')).toBeVisible();
  await page.evaluate(() => window.SSGI18N.setLanguage('en'));
  await page.locator('#idea-language').selectOption('en');
  await page.locator('#idea-topic').fill('offline healthy cooking');
  await page.locator('#generate-ideas').click();
  await expect(page.locator('#ideas-result')).toContainText('Answer a frequently asked question about offline healthy cooking');

  await context.setOffline(false);
});
