const {test,expect}=require('@playwright/test');

test('Image Creator follows the saved ten-language preference and direction',async({page})=>{
  await page.goto('/v2/index.html');
  const samples={en:'Choose image',zh:'选择图片',hi:'इमेज चुनें',es:'Elegir imagen',ar:'اختر صورة',fr:'Choisir une image',bn:'ছবি বেছে নিন',pt:'Escolher imagem',id:'Pilih gambar',ur:'تصویر منتخب کریں'};
  for(const [language,label] of Object.entries(samples)){
    await page.evaluate(code=>{localStorage.setItem('ssg-language',code);document.dispatchEvent(new CustomEvent('ssg:languagechange',{detail:{language:code}}));},language);
    await expect(page.locator('#choose-image')).toHaveText(label);
    await expect(page.locator('html')).toHaveAttribute('lang',language);
    await expect(page.locator('html')).toHaveAttribute('dir',['ar','ur'].includes(language)?'rtl':'ltr');
  }
});
test('Image Creator restores the previously selected language after reload',async({page})=>{
  await page.goto('/v2/index.html');
  await page.evaluate(()=>{localStorage.setItem('ssg-language','ur');document.dispatchEvent(new CustomEvent('ssg:languagechange',{detail:{language:'ur'}}));});
  await page.reload();
  await expect(page.locator('#choose-image')).toHaveText('تصویر منتخب کریں');
  await expect(page.locator('html')).toHaveAttribute('dir','rtl');
});


test('design templates and the new Designs panel are translated in all ten languages',async({page})=>{
 await page.goto('/v2/index.html');
 const samples={
  en:['Designs','Social Post'],zh:['设计','社交帖子'],hi:['डिज़ाइन','सोशल पोस्ट'],es:['Diseños','Publicación social'],
  ar:['التصاميم','منشور اجتماعي'],fr:['Modèles','Publication sociale'],bn:['ডিজাইন','সোশ্যাল পোস্ট'],
  pt:['Designs','Publicação social'],id:['Desain','Posting sosial'],ur:['ڈیزائن','سوشل میڈیا پوسٹ']
 };
 const extraSamples={
  en:['Facebook Cover','Pinterest Pin','LinkedIn Banner','Product Card','Event Poster'],
  zh:['Facebook 封面','Pinterest 图片','LinkedIn 横幅','产品卡片','活动海报'],
  hi:['Facebook कवर','Pinterest पिन','LinkedIn बैनर','प्रोडक्ट कार्ड','इवेंट पोस्टर'],
  es:['Portada de Facebook','Pin de Pinterest','Banner de LinkedIn','Tarjeta de producto','Póster de evento'],
  ar:['غلاف فيسبوك','منشور بنترست','بانر لينكدإن','بطاقة منتج','ملصق فعالية'],
  fr:['Couverture Facebook','Épingle Pinterest','Bannière LinkedIn','Fiche produit','Affiche événement'],
  bn:['ফেসবুক কভার','পিন্টারেস্ট পিন','লিংকডইন ব্যানার','পণ্যের কার্ড','ইভেন্ট পোস্টার'],
  pt:['Capa do Facebook','Pin do Pinterest','Banner do LinkedIn','Cartão de produto','Cartaz de evento'],
  id:['Sampul Facebook','Pin Pinterest','Banner LinkedIn','Kartu Produk','Poster Acara'],
  ur:['فیس بک کور','پنٹرسٹ پن','لنکڈ اِن بینر','پروڈکٹ کارڈ','تقریب کا پوسٹر']
 };
 const brandLayoutSamples={
  en:['Your brand kit','Layout grids','Two columns'],
  zh:['品牌工具包','版式网格','双栏布局'],
  hi:['आपका ब्रांड किट','लेआउट ग्रिड','दो कॉलम'],
  es:['Tu kit de marca','Cuadrículas de diseño','Dos columnas'],
  ar:['مجموعة علامتك التجارية','شبكات التخطيط','عمودان'],
  fr:['Votre kit de marque','Grilles de mise en page','Deux colonnes'],
  bn:['আপনার ব্র্যান্ড কিট','লেআউট গ্রিড','দুই কলাম'],
  pt:['Seu kit de marca','Grades de layout','Duas colunas'],
  id:['Kit merek Anda','Grid tata letak','Dua kolom'],
  ur:['آپ کی برانڈ کٹ','لے آؤٹ گرڈز','دو کالم']
 };
 const brandLayoutKeys=['brandKitTitle','layoutGridTitle','layoutSplit'];
 const extraKeys=['facebookTemplate','pinterestTemplate','linkedinTemplate','productTemplate','eventTemplate'];
 for(const [language,labels] of Object.entries(samples)){
  await page.evaluate(code=>{localStorage.setItem('ssg-language',code);document.dispatchEvent(new CustomEvent('ssg:languagechange',{detail:{language:code}}));},language);
  await page.locator('[data-panel-open="designs"]').click();
  await expect(page.locator('#panel-title')).toHaveText(labels[0]);
  await expect(page.locator('[data-i18n="socialTemplate"]')).toHaveText(labels[1]);
  await expect(page.locator('[data-i18n="templateHint"]')).not.toBeEmpty();
  for(let i=0;i<extraKeys.length;i++)await expect(page.locator('[data-i18n="'+extraKeys[i]+'"]')).toHaveText(extraSamples[language][i]);
  for(let i=0;i<brandLayoutKeys.length;i++)await expect(page.locator('[data-i18n="'+brandLayoutKeys[i]+'"]')).toHaveText(brandLayoutSamples[language][i]);
 }
});


test('all nineteen design template names and formats are localized in all ten languages',async({page})=>{
 await page.goto('/v2/index.html');
 const samples={
  en:['Business Flyer','Food Menu','Quote Card','Invitation','Sale Poster','Business Card','Certificate','Book Cover'],
  zh:['商业传单','餐厅菜单','语录卡片','邀请函','促销海报','名片','证书','书籍封面'],
  hi:['बिज़नेस फ्लायर','फूड मेन्यू','कोट कार्ड','निमंत्रण','सेल पोस्टर','बिज़नेस कार्ड','प्रमाणपत्र','बुक कवर'],
  es:['Folleto comercial','Menú','Tarjeta de cita','Invitación','Póster de ofertas','Tarjeta de visita','Certificado','Portada de libro'],
  ar:['منشور تجاري','قائمة الطعام','بطاقة اقتباس','دعوة','ملصق تخفيضات','بطاقة أعمال','شهادة','غلاف كتاب'],
  fr:['Flyer commercial','Menu','Carte citation','Invitation','Affiche promotionnelle','Carte de visite','Certificat','Couverture de livre'],
  bn:['ব্যবসায়িক ফ্লায়ার','খাবারের মেনু','উক্তির কার্ড','আমন্ত্রণপত্র','সেলের পোস্টার','বিজনেস কার্ড','সনদপত্র','বইয়ের প্রচ্ছদ'],
  pt:['Folheto comercial','Cardápio','Cartão de citação','Convite','Cartaz de promoção','Cartão de visita','Certificado','Capa de livro'],
  id:['Selebaran bisnis','Menu makanan','Kartu kutipan','Undangan','Poster diskon','Kartu nama','Sertifikat','Sampul buku'],
  ur:['کاروباری فلائر','کھانے کا مینو','اقتباس کارڈ','دعوت نامہ','سیل پوسٹر','بزنس کارڈ','سرٹیفکیٹ','کتاب کا سرورق']
 };
 const keys=['flyerTemplate','menuTemplate','quoteTemplate','invitationTemplate','saleTemplate','businessTemplate','certificateTemplate','coverTemplate'];
 for(const [language,labels] of Object.entries(samples)){
  await page.evaluate(code=>{localStorage.setItem('ssg-language',code);document.dispatchEvent(new CustomEvent('ssg:languagechange',{detail:{language:code}}));},language);
  await page.locator('[data-panel-open="designs"]').click();
  for(let i=0;i<keys.length;i++)await expect(page.locator('[data-i18n="'+keys[i]+'"]')).toHaveText(labels[i]);
 }
});
