const {test,expect}=require('@playwright/test');
test.use({ serviceWorkers: 'block' });
const langs=[
{c:'ur',d:'rtl',h:'تمام ٹولز',tag:'دس ضروری ٹولز، ایک ہی جگہ',count:'10 ٹولز',back:'ڈیش بورڈ پر واپس جائیں',stage:'ایپ کے بنیادی فیچرز مکمل ہونے کے بعد یہ حصہ تیار کیا جائے گا۔',aria:'زبان',t:['امیج ٹولز','پی ڈی ایف ٹولز','کیو آر ٹولز','زراعت اور کسان','خبریں اور معلومات','کریئیٹر اسٹوڈیو','7 دن کا پلانر','بزنس رائٹر','ریزیومے بلڈر','آئیڈیا جنریٹر']},
{c:'en',d:'ltr',h:'All Tools',tag:'Ten essential tools, one place',count:'10 TOOLS',back:'Back to dashboard',stage:'This section will be completed after the core app features are ready.',aria:'Language',t:['Image Tools','PDF Tools','QR Tools','Agriculture & Farmers','News & Information','Creator Studio','7-Day Planner','Business Writer','Resume Builder','Idea Generator']},
{c:'zh',d:'ltr',h:'全部工具',tag:'十项实用工具，尽在一处',count:'10 个工具',back:'返回主面板',stage:'核心应用功能完成后，将继续完善此部分。',aria:'语言',t:['图片工具','PDF 工具','二维码工具','农业与农民','新闻与资讯','创作工作室','七日计划','商业写作','简历制作','创意生成器']},
{c:'hi',d:'ltr',h:'सभी टूल',tag:'दस ज़रूरी टूल, एक ही जगह',count:'10 टूल',back:'डैशबोर्ड पर वापस जाएँ',stage:'मुख्य ऐप की सुविधाएँ पूरी होने के बाद यह हिस्सा तैयार किया जाएगा।',aria:'भाषा',t:['इमेज टूल','पीडीएफ टूल','क्यूआर टूल','कृषि और किसान','समाचार और जानकारी','क्रिएटर स्टूडियो','7-दिन प्लानर','बिज़नेस राइटर','रिज़्यूमे बिल्डर','आइडिया जनरेटर']},
{c:'es',d:'ltr',h:'Todas las herramientas',tag:'Diez herramientas esenciales en un solo lugar',count:'10 HERRAMIENTAS',back:'Volver al panel',stage:'Esta sección se completará cuando estén listas las funciones principales de la aplicación.',aria:'Idioma',t:['Herramientas de imagen','Herramientas PDF','Herramientas QR','Agricultura y agricultores','Noticias e información','Estudio creativo','Planificador de 7 días','Redactor empresarial','Creador de currículums','Generador de ideas']},
{c:'ar',d:'rtl',h:'كل الأدوات',tag:'عشر أدوات أساسية في مكان واحد',count:'١٠ أدوات',back:'العودة إلى لوحة التحكم',stage:'سيتم إكمال هذا القسم بعد الانتهاء من الميزات الأساسية للتطبيق.',aria:'اللغة',t:['أدوات الصور','أدوات PDF','أدوات QR','الزراعة والمزارعون','الأخبار والمعلومات','استوديو الإبداع','مخطط ٧ أيام','كاتب الأعمال','منشئ السيرة الذاتية','مولّد الأفكار']},
{c:'fr',d:'ltr',h:'Tous les outils',tag:'Dix outils essentiels au même endroit',count:'10 OUTILS',back:'Retour au tableau de bord',stage:'Cette section sera finalisée après les fonctionnalités principales de l’application.',aria:'Langue',t:['Outils image','Outils PDF','Outils QR','Agriculture et agriculteurs','Actualités et informations','Studio créatif','Planificateur sur 7 jours','Rédacteur commercial','Créateur de CV','Générateur d’idées']},
{c:'bn',d:'ltr',h:'সব টুল',tag:'দশটি প্রয়োজনীয় টুল, এক জায়গায়',count:'১০টি টুল',back:'ড্যাশবোর্ডে ফিরে যান',stage:'অ্যাপের মূল ফিচারগুলো সম্পন্ন হলে এই অংশটি তৈরি করা হবে।',aria:'ভাষা',t:['ছবির টুল','পিডিএফ টুল','কিউআর টুল','কৃষি ও কৃষক','খবর ও তথ্য','ক্রিয়েটর স্টুডিও','৭ দিনের পরিকল্পক','ব্যবসায়িক লেখক','জীবনবৃত্তান্ত নির্মাতা','আইডিয়া জেনারেটর']},
{c:'pt',d:'ltr',h:'Todas as ferramentas',tag:'Dez ferramentas essenciais num só lugar',count:'10 FERRAMENTAS',back:'Voltar ao painel',stage:'Esta seção será concluída depois dos recursos principais do aplicativo.',aria:'Idioma',t:['Ferramentas de imagem','Ferramentas PDF','Ferramentas QR','Agricultura e agricultores','Notícias e informações','Estúdio criativo','Planejador de 7 dias','Redator empresarial','Criador de currículos','Gerador de ideias']},
{c:'id',d:'ltr',h:'Semua Alat',tag:'Sepuluh alat penting dalam satu tempat',count:'10 ALAT',back:'Kembali ke dasbor',stage:'Bagian ini akan diselesaikan setelah fitur utama aplikasi siap.',aria:'Bahasa',t:['Alat Gambar','Alat PDF','Alat QR','Pertanian & Petani','Berita & Informasi','Studio Kreator','Perencana 7 Hari','Penulis Bisnis','Pembuat Resume','Generator Ide']}
];
test.beforeEach(async({page})=>{await page.setViewportSize({width:393,height:852});await page.route('**/-ssg-smart-hub/**',route=>route.continue({url:route.request().url().replace('/-ssg-smart-hub/','/')}));await page.goto('/')});
async function chooseLanguage(page,code){
  await page.locator('#menu-toggle').click();
  await page.locator('#language-picker').selectOption(code);
  await page.locator('#menu-close').click();
}
test('dashboard CSP does not upgrade local WebKit navigation away from the HTTP test origin',async({page})=>{const csp=await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');expect(csp).not.toContain('upgrade-insecure-requests');await expect(page.locator('[data-tool-card="business"]')).toHaveAttribute('href','./business-writer.html')});
test('renders exactly ten approved tools and ten language choices',async({page})=>{await expect(page.locator('[data-tool-card]')).toHaveCount(10);await expect(page.locator('#language-picker option')).toHaveCount(10);await expect(page.locator('body')).not.toContainText(/NEXORA|Text Tools|Owner Wallet/i)});
test('mobile layout fits narrow phones without horizontal overflow',async({page})=>{for(const width of [320,360,375,390,412,430]){await page.setViewportSize({width,height:852});const m=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth,c:[...document.querySelectorAll('[data-tool-card]')].slice(0,2).map(x=>x.getBoundingClientRect().toJSON())}));expect(m.scroll).toBeLessThanOrEqual(m.client+1);expect(Math.abs(m.c[0].top-m.c[1].top)).toBeLessThan(3)}});
test('all dashboard cards open their actual destination',async({page})=>{for(let i=0;i<10;i++){const card=page.locator('[data-tool-card]').nth(i);const key=await card.getAttribute('data-tool-card');const name=(await card.locator('.tool-name').textContent()).trim();await card.click();if(key==='image'){await expect(page).toHaveURL(/\/image-creator\/$/);await expect(page).toHaveTitle(/SSG Smart Hub — Image Creator/);await expect(page.locator('#root')).toBeVisible();await page.goto('/');}else if(key==='pdf'){await expect(page).toHaveURL(/\/pdf-studio\.html$/);await expect(page.getByRole('heading',{name:'Everything you need for PDF.'})).toBeVisible();await page.locator('a.back').click();await expect(page.locator('#dashboard')).toBeVisible();}else if(key==='qr'){await expect(page).toHaveURL(/\/qr-studio\.html$/);await expect(page.getByRole('heading',{name:'QR Code Studio'})).toBeVisible();await page.locator('.home-link').click();await expect(page.locator('#dashboard')).toBeVisible();}else if(key==='agriculture'){await expect(page).toHaveURL(/\/agriculture-farmers\.html$/);await expect(page.getByRole('heading',{name:'Grow smarter. Protect your field.'})).toBeVisible();await page.locator('#back').click();await expect(page.locator('#dashboard')).toBeVisible();}else if(key==='news'){await expect(page).toHaveURL(/news-studio\.html$/);await expect(page.getByRole('heading',{name:'خبریں اور معلومات'})).toBeVisible();await page.locator('#back-home').click();await expect(page.locator('#dashboard')).toBeVisible();}else if(key==='creator'){await expect(page).toHaveURL(/creator-studio\.html$/);await expect(page.locator('#creator-topic')).toBeVisible();await page.locator('.back-link').click();await expect(page.locator('#dashboard')).toBeVisible()}else if(key==='planner'){await expect(page).toHaveURL(/planner-studio\.html$/);await expect(page.locator('#planner-topic')).toBeVisible();await page.locator('.back-link').click();await expect(page.locator('#dashboard')).toBeVisible()}else if(key==='business'){await expect(page).toHaveURL(/business-writer\.html$/);await expect(page.locator('#business-product')).toBeVisible();await page.locator('.back-link').click();await expect(page.locator('#dashboard')).toBeVisible()}else if(key==='resume'){await expect(page).toHaveURL(/resume-builder\.html$/);await expect(page.locator('#resume-name')).toBeVisible();await page.locator('.back-link').click();await expect(page.locator('#dashboard')).toBeVisible()}else if(key==='ideas'){await expect(page).toHaveURL(/idea-generator\.html$/);await expect(page.locator('#idea-topic')).toBeVisible();await page.locator('.back-link').click();await expect(page.locator('#dashboard')).toBeVisible()}else{await expect(page.locator('#tool-stage-title')).toHaveText(name);await page.locator('#back-to-dashboard').click();await expect(page.locator('#tool-stage')).toBeHidden()}}});
test('only the approved language selector and shared tool search are present',async({page})=>{await page.locator('#menu-toggle').click();await expect(page.locator('select')).toHaveCount(1);await expect(page.locator('#language-picker')).toBeVisible();await expect(page.locator('#tool-search')).toBeVisible();await expect(page.locator('input,textarea')).toHaveCount(1);await expect(page.locator('.tool-card[href]')).toHaveCount(10);await expect(page.locator('footer,.hero,.social,.all-tools')).toHaveCount(0)});
test('all ten languages translate all dashboard text and all ten cards',async({page})=>{for(const x of langs){await chooseLanguage(page,x.c);await expect(page.locator('html')).toHaveAttribute('lang',x.c);await expect(page.locator('html')).toHaveAttribute('dir',x.d);await expect(page.locator('[data-i18n="language"]')).toHaveText(x.aria);await expect(page.locator('#language-picker')).toHaveAttribute('aria-label',x.aria);await expect(page.locator('[data-i18n="tagline"]')).toHaveText(x.tag);await expect(page.locator('#tools-heading')).toHaveText(x.h);await expect(page.locator('.count')).toHaveText(x.count);for(let i=0;i<10;i++)await expect(page.locator('[data-tool-card]').nth(i).locator('.tool-name')).toHaveText(x.t[i]);await page.locator('[data-tool-card="pdf"]').click();await expect(page).toHaveURL(/\/pdf-studio\.html$/);await expect(page.getByRole('heading',{name:'Everything you need for PDF.'})).toBeVisible();await page.locator('a.back').click();await expect(page.locator('#dashboard')).toBeVisible()}});
test('language selection persists after reload',async({page})=>{for(const c of ['zh','ar','ur','id']){await chooseLanguage(page,c);await page.reload();await expect(page.locator('#language-picker')).toHaveValue(c);await expect(page.locator('html')).toHaveAttribute('lang',c);await expect(page.locator('html')).toHaveAttribute('dir',['ar','ur'].includes(c)?'rtl':'ltr')}});

test('shared dashboard search filters the ten tools, clears, and handles no matches',async({page})=>{
  await chooseLanguage(page,'en');
  const search=page.locator('#tool-search');
  const cards=page.locator('[data-tool-card]');
  await search.fill('pdf');
  await expect(cards).toHaveCount(10);
  await expect(page.locator('[data-tool-card]:visible')).toHaveCount(1);
  await expect(page.locator('[data-tool-card="pdf"]:visible')).toHaveCount(1);
  await expect(page.locator('#clear-search')).toBeVisible();
  await search.fill('nothing-matches-this');
  await expect(page.locator('#search-feedback')).toHaveText('No matching tools');
  await expect(page.locator('[data-tool-card]:visible')).toHaveCount(0);
  await page.locator('#clear-search').click();
  await expect(page.locator('[data-tool-card]:visible')).toHaveCount(10);
  await expect(page.locator('#clear-search')).toBeHidden();
});

test('dashboard search label, placeholder and no-results feedback translate in all ten languages',async({page})=>{
  const expected={
    en:['Find a tool','Search the ten tools','No matching tools'],
    zh:['查找工具','搜索这十项工具','没有找到匹配的工具'],
    hi:['टूल खोजें','दस टूल में खोजें','कोई मिलता-जुलता टूल नहीं मिला'],
    es:['Buscar una herramienta','Buscar entre las diez herramientas','No se encontraron herramientas'],
    ar:['ابحث عن أداة','ابحث ضمن الأدوات العشر','لم يتم العثور على أدوات مطابقة'],
    fr:['Rechercher un outil','Rechercher parmi les dix outils','Aucun outil correspondant'],
    bn:['টুল খুঁজুন','দশটি টুলে খুঁজুন','মিলে যাওয়া কোনো টুল পাওয়া যায়নি'],
    pt:['Encontrar uma ferramenta','Pesquisar nas dez ferramentas','Nenhuma ferramenta correspondente'],
    id:['Cari alat','Cari di antara sepuluh alat','Tidak ada alat yang cocok'],
    ur:['ٹول تلاش کریں','دس ٹولز میں تلاش کریں','کوئی متعلقہ ٹول نہیں ملا']
  };
  for(const [language,copy] of Object.entries(expected)){
    await chooseLanguage(page,language);
    await expect(page.locator('#tool-search')).toHaveAttribute('aria-label',copy[0]);
    await expect(page.locator('#tool-search')).toHaveAttribute('placeholder',copy[1]);
    await page.locator('#tool-search').fill('no-such-tool');
    await expect(page.locator('#search-feedback')).toHaveText(copy[2]);
    await page.locator('#clear-search').click();
  }
});

test('active search re-filters translated tool names and refreshes feedback after language changes',async({page})=>{
  const search=page.locator('#tool-search');
  await chooseLanguage(page,'en');
  await search.fill('Image Tools');
  await expect(page.locator('[data-tool-card]:visible')).toHaveCount(1);
  await chooseLanguage(page,'ur');
  await expect(page.locator('[data-tool-card]:visible')).toHaveCount(0);
  await expect(page.locator('#search-feedback')).toHaveText('کوئی متعلقہ ٹول نہیں ملا');
  await search.fill('امیج');
  await expect(page.locator('[data-tool-card="image"]:visible')).toHaveCount(1);
  await page.locator('#clear-search').click();
  await expect(page.locator('[data-tool-card]:visible')).toHaveCount(10);
  await expect(page.locator('#search-feedback')).toHaveText('ٹول کے نام سے تلاش کریں');
});


test('QR Tools opens QR Studio from the dashboard',async({page})=>{
  await chooseLanguage(page,'en');
  await page.locator('[data-tool-card="qr"]').click();
  await expect(page).toHaveURL(/\/qr-studio\.html$/);
  await expect(page.getByRole('heading',{name:'QR Code Studio'})).toBeVisible();
  await page.locator('.home-link').click();
  await expect(page.locator('#dashboard')).toBeVisible();
});

test('tool card text alignment follows the active writing direction',async({page})=>{
  const card=page.locator('[data-tool-card="image"]');
  await chooseLanguage(page,'en');
  await expect.poll(()=>card.evaluate(node=>getComputedStyle(node).textAlign)).toBe('start');
  await chooseLanguage(page,'ur');
  await expect(page.locator('html')).toHaveAttribute('dir','rtl');
  await expect.poll(()=>card.evaluate(node=>getComputedStyle(node).textAlign)).toBe('start');
});


test('tablet and desktop dashboard use a distinct wide layout while preserving mobile layout',async({page})=>{
  for(const width of [768,1024,1280]){
    await page.setViewportSize({width,height:900});
    const wide=await page.evaluate(()=>({
      appWidth:document.querySelector('.app').getBoundingClientRect().width,
      columns:getComputedStyle(document.querySelector('.tool-grid')).gridTemplateColumns.split(' ').length
    }));
    expect(wide.appWidth).toBeGreaterThan(480);
    expect(wide.appWidth).toBeLessThanOrEqual(1120);
    expect(wide.columns).toBe(5);
  }
  await page.setViewportSize({width:393,height:852});
  const mobile=await page.evaluate(()=>({
    appWidth:document.querySelector('.app').getBoundingClientRect().width,
    columns:getComputedStyle(document.querySelector('.tool-grid')).gridTemplateColumns.split(' ').length
  }));
  expect(mobile.appWidth).toBeLessThanOrEqual(480);
  expect(mobile.columns).toBe(2);
});

test('Image Tools opens the integrated Image Creator and returns to the dashboard',async({page})=>{
  await chooseLanguage(page,'en');
  await page.locator('[data-tool-card="image"]').click();
  await expect(page).toHaveURL(/\/image-creator\/$/);
  await expect(page).toHaveTitle(/SSG Smart Hub — Image Creator/);
  await expect(page.locator('#root')).toBeVisible();
  await page.goto('/');
  await expect(page.locator('#dashboard')).toBeVisible();
});
