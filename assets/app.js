(() => {
'use strict';

const $ = (id) => document.getElementById(id);
const on = (id, event, fn) => { const el=$(id); if(el) el.addEventListener(event, fn); };
const status = (id, message, error=false) => {
  const el=$(id); if(!el) return;
  el.dataset.originalMessage=message;
  el.textContent=typeof translateValue==='function'?translateValue(message,$('language')?.value||'en'):message;
  el.classList.toggle('error', !!error);
};
const bytes = (n) => n < 1024 ? `${n} B` : n < 1048576 ? `${(n/1024).toFixed(1)} KB` : `${(n/1048576).toFixed(2)} MB`;
const downloadBlob = (blob, name) => {
  if(!(blob instanceof Blob)||!blob.size)return false;
  const url=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url), 60000);
};
const safeName = (name, suffix) => `${(name||'ssg-file').replace(/\.[^.]+$/,'').replace(/[^a-z0-9_-]/gi,'-').slice(0,60)||'ssg-file'}-${suffix}`;
const readImage = (file) => new Promise((resolve,reject)=>{
  if(!file || !/^image\/(jpeg|png|webp)$/.test(file.type)) return reject(new Error('Please choose a JPG, PNG or WebP image.'));
  if(file.size>25*1024*1024) return reject(new Error('Image is larger than the 25 MB limit.'));
  const url=URL.createObjectURL(file), img=new Image();
  img.onload=()=>{ URL.revokeObjectURL(url); if(img.naturalWidth>6000||img.naturalHeight>6000||img.naturalWidth*img.naturalHeight>24000000){reject(new Error('Image dimensions exceed the safe 6000 px / 24 MP processing limit.'));return;} resolve(img); };
  img.onerror=()=>{ URL.revokeObjectURL(url); reject(new Error('The image could not be opened.')); };
  img.src=url;
});
const canvasBlob=(canvas,type='image/png',quality=.9)=>new Promise((resolve,reject)=>{
  canvas.toBlob(b=>b?resolve(b):reject(new Error('Could not export this image format.')),type,quality);
});


const themeToggle=$('themeToggle');
const savedTheme=(()=>{try{return localStorage.getItem('ssg-theme');}catch(_){return null;}})();
function setTheme(mode){
 const light=mode==='light';document.documentElement.dataset.theme=light?'light':'dark';
 if(themeToggle){themeToggle.setAttribute('aria-pressed',String(light));themeToggle.setAttribute('aria-label',light?'Switch to dark mode':'Switch to light mode');themeToggle.textContent=light?'🌙 Dark':'☀️ Light';}
 try{localStorage.setItem('ssg-theme',light?'light':'dark');}catch(_){}
}
setTheme(savedTheme==='light'?'light':'dark');
themeToggle?.addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='light'?'dark':'light'));

// Navigation and tool directory
const cards=[...document.querySelectorAll('#toolGrid .tool-card')];
const allGrid=$('allToolGrid');
if(allGrid){
  cards.forEach(card=>{
    const clone=card.cloneNode(true);
    clone.addEventListener('click',()=>openTool(clone.dataset.tool));
    clone.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openTool(clone.dataset.tool);}});
    allGrid.appendChild(clone);
  });
}
function showPage(name,options={}){
  if(!options.fromPopstate){
    if(history.state?.ssgHubMenu)history.replaceState(history.state.returnState??null,'',location.pathname+location.search);
    history.pushState({ssgHubPage:name},'',`#${name}`);
  }
  document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id===`page-${name}`));
  document.querySelectorAll('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===name));
  document.querySelectorAll('.tool-view').forEach(v=>v.classList.remove('active'));
  $('navlinks')?.classList.remove('open'); $('menuToggle')?.setAttribute('aria-expanded','false');
  window.scrollTo({top:0,behavior:'smooth'});
}
function openTool(name,options={}){
  showPage('home',{fromPopstate:true});
  document.querySelectorAll('.tool-view').forEach(v=>v.classList.toggle('active',v.id===`tool-${name}`));
  if(!options.fromPopstate)history.pushState({ssgHubView:'tool',name},'',`#tool-${name}`);
  const v=$(`tool-${name}`);
  if(v){
    // Switch the tool workspace synchronously before browser automation or keyboard
    // interaction can target its controls. Avoid smooth-scroll races in Firefox.
    // The active tool is presented as a fixed, full-screen mobile workspace.
    // Keep the dashboard position stable; do not scroll to a second menu below it.
  }
}
window.SSGHubOpenTool=(name,options={})=>openTool(name,options);
window.SSGHubOpenWorkspace=(name,options={})=>{
  showPage('home',{fromPopstate:true});
  document.querySelectorAll('.tool-view').forEach(view=>view.classList.toggle('active',view.id==='nx-'+name));
  if(!options.fromPopstate)history.pushState({ssgHubView:'nx',name},'',`#${name}`);
  // The selected workspace is displayed in-place; no lower-page jump.
};
window.addEventListener('popstate',event=>{
  if($('navlinks')?.classList.contains('open')){
    $('navlinks').classList.remove('open');$('menuToggle')?.setAttribute('aria-expanded','false');return;
  }
  const state=event.state;
  if(state?.ssgHubView==='tool')openTool(state.name,{fromPopstate:true});
  else if(state?.ssgHubView==='nx')window.SSGHubOpenWorkspace?.(state.name,{fromPopstate:true});
  else showPage(state?.ssgHubPage||'home',{fromPopstate:true});
});
document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
document.querySelectorAll('[data-footer-page]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.footerPage)));
$('brandHome')?.addEventListener('click',e=>{e.preventDefault();showPage('home');});
$('exploreBtn')?.addEventListener('click',()=>showPage('tools'));
$('imageBtn')?.addEventListener('click',()=>openTool('image'));
$('menuToggle')?.addEventListener('click',()=>{
  const nav=$('navlinks'), open=nav.classList.toggle('open');
  $('menuToggle').setAttribute('aria-expanded',String(open));
  if(open)history.pushState({ssgHubMenu:true,returnState:history.state},'','#menu');
  else if(history.state?.ssgHubMenu)history.back();
});
cards.forEach(card=>{
  card.addEventListener('click',()=>openTool(card.dataset.tool));
  card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openTool(card.dataset.tool);}});
});
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>{
  const v=b.closest('.tool-view');
  if(!v)return;
  if(history.state?.ssgHubView==='tool')history.back();
  else v.classList.remove('active');
}));
$('toolSearch')?.addEventListener('input',e=>{
  const q=e.target.value.trim().toLowerCase();
  cards.forEach(c=>c.classList.toggle('hidden',!(`${c.dataset.search} ${c.textContent}`.toLowerCase().includes(q))));
});
$('year').textContent=new Date().getFullYear();

// Basic UI translations for the main navigation and landing controls.
const translations={
  ur:{home:'صفحۂ اول',allTools:'تمام ٹولز',about:'ہمارے بارے میں',contact:'رابطہ',privacy:'رازداری',terms:'شرائط',
    eyebrow:'آپ کے روزمرہ ڈیجیٹل ٹولز',heroTitle:'ایک مرکز۔<br><span class="gradient">بہت سے اسمارٹ ٹولز۔</span>',
    heroText:'تصاویر، PDF، متن، QR کوڈ، رنگ اور روزمرہ کاموں کے لیے مفت اور آسان ٹولز۔',
    explore:'تمام ٹولز دیکھیں →',tryImage:'تصویر کے ٹولز آزمائیں',exploreLabel:'دریافت کریں',
    saveTime:'وقت بچانے والے ٹولز',chooseCategory:'شروع کرنے کے لیے ایک زمرہ منتخب کریں۔',
    imageTools:'تصویر کے ٹولز',imageDesc:'تصویر کا سائز بدلیں، کمپریس، کنورٹ اور ایڈٹ کریں۔',
    pdfTools:'PDF ٹولز',pdfDesc:'PDF دیکھیں، جوڑیں اور صفحات نکالیں۔',textTools:'متن کے ٹولز',
    textDesc:'الفاظ گنیں، حروف بدلیں اور متن صاف کریں۔',qrTools:'QR کوڈ',qrDesc:'QR کوڈ بنائیں اور ڈاؤن لوڈ کریں۔',
    colorTools:'رنگوں کے ٹولز',colorDesc:'HEX، RGB اور HSL تبدیل کریں۔',creatorTools:'کریئیٹر ٹولز',
    creatorDesc:'کیپشن اور ہیش ٹیگ کے آئیڈیاز بنائیں۔',webTools:'ویب یوٹیلٹیز',
    webDesc:'یونٹ تبدیل کریں، تاریخ اور متن کے ٹولز استعمال کریں۔',learning:'سیکھنے کا مرکز',
    learningDesc:'ٹولز استعمال کرنے کے لیے رہنما ہدایات۔'},
  hi:{home:'होम',allTools:'सभी टूल्स',about:'परिचय',contact:'संपर्क',privacy:'गोपनीयता',terms:'नियम',
    heroTitle:'एक हब।<br><span class="gradient">कई स्मार्ट टूल।</span>',eyebrow:'आपके रोज़मर्रा के डिजिटल टूल',heroText:'इमेज, PDF, टेक्स्ट, QR कोड, रंग और रोज़मर्रा के कामों के लिए मुफ़्त और आसान टूल।',
    explore:'सभी टूल देखें →',tryImage:'इमेज टूल आज़माएँ',exploreLabel:'खोजें',saveTime:'समय बचाने वाले टूल',
    chooseCategory:'शुरू करने के लिए एक श्रेणी चुनें।',imageTools:'इमेज टूल',imageDesc:'इमेज का आकार बदलें, कंप्रेस, कन्वर्ट और एडिट करें।',
    pdfTools:'PDF टूल',pdfDesc:'PDF देखें, जोड़ें और पेज निकालें।',textTools:'टेक्स्ट टूल',
    textDesc:'शब्द गिनें, केस बदलें और टेक्स्ट साफ़ करें।',qrTools:'QR कोड',qrDesc:'QR कोड बनाएँ और डाउनलोड करें.',
    colorTools:'कलर टूल',colorDesc:'HEX, RGB और HSL बदलें।',creatorTools:'क्रिएटर टूल',
    creatorDesc:'कैप्शन और हैशटैग के सुझाव बनाएँ।',webTools:'वेब यूटिलिटी',
    webDesc:'यूनिट, तारीख और टेक्स्ट टूल इस्तेमाल करें।',learning:'लर्निंग सेंटर',
    learningDesc:'टूल इस्तेमाल करने के लिए गाइड।'}
};

// Full interface translation layer for English, Urdu and Hindi.
const uiText = {
  ur: {
    'Menu':'مینو','Close':'بند کریں','Search tools...':'ٹولز تلاش کریں...','All SSG SMART HUB Tools':'SSG SMART HUB کے تمام ٹولز',
    'Select any category to open its tools.':'ٹولز کھولنے کے لیے کوئی زمرہ منتخب کریں۔','Image Tools':'امیج ٹولز','PDF Tools':'پی ڈی ایف ٹولز','Text Tools':'ٹیکسٹ ٹولز','QR Code':'کیو آر کوڈ','Color Tools':'رنگوں کے ٹولز','Creator Tools':'کریئیٹر ٹولز','Web Utilities':'ویب یوٹیلٹیز','Learning Center':'سیکھنے کا مرکز',
    'Resize':'سائز تبدیل کریں','Compress':'کمپریس کریں','Convert':'فارمیٹ تبدیل کریں','Crop':'کراپ کریں','Manual Background Editor':'پس منظر ایڈیٹر','Choose an image':'تصویر منتخب کریں','1. Choose an image':'1۔ تصویر منتخب کریں','2. Adjust and export':'2۔ تبدیلی اور ایکسپورٹ','Upload JPG, PNG or WebP (max 25 MB)':'JPG، PNG یا WebP اپ لوڈ کریں (زیادہ سے زیادہ 25 MB)','Keep aspect ratio':'تناسب برقرار رکھیں','Output format':'آؤٹ پٹ فارمیٹ','Quality (JPG/WebP)':'کوالٹی (JPG/WebP)','Process Image':'تصویر تیار کریں','Download image':'تصویر ڈاؤن لوڈ کریں','Erase Brush':'مٹانے والا برش','Restore Brush':'بحال کرنے والا برش','Brush size':'برش کا سائز','Reset Zoom':'زوم ری سیٹ کریں','Undo':'واپس کریں','Redo':'دوبارہ کریں','Background color':'پس منظر کا رنگ','Apply color':'رنگ لگائیں','Or upload background image':'یا پس منظر کی تصویر اپ لوڈ کریں','Download transparent PNG':'شفاف PNG ڈاؤن لوڈ کریں','Download JPG':'JPG ڈاؤن لوڈ کریں',
    'PDF information':'پی ڈی ایف معلومات','Merge PDFs':'پی ڈی ایف فائلیں جوڑیں','Extract pages':'صفحات نکالیں','Open / Print PDF':'پی ڈی ایف کھولیں / پرنٹ کریں','Choose PDF files':'پی ڈی ایف فائلیں منتخب کریں','Merge selected PDFs':'منتخب پی ڈی ایف جوڑیں','Page numbers':'صفحہ نمبر','Extract selected pages':'منتخب صفحات نکالیں','Choose a PDF':'پی ڈی ایف منتخب کریں',
    'Word counter':'الفاظ گنیں','Uppercase':'بڑے حروف','lowercase':'چھوٹے حروف','Title Case':'ہر لفظ کا پہلا حرف بڑا','Clean text':'متن صاف کریں','Clear':'صاف کریں','Copy':'کاپی کریں','Download text':'متن ڈاؤن لوڈ کریں','Generate QR code':'کیو آر کوڈ بنائیں','Download QR':'کیو آر ڈاؤن لوڈ کریں','Color picker':'رنگ منتخب کریں','Copy HEX':'HEX کاپی کریں','Caption ideas':'کیپشن تجاویز','Hashtag ideas':'ہیش ٹیگ تجاویز','Generate caption':'کیپشن بنائیں','Generate hashtags':'ہیش ٹیگ بنائیں','Topic, product or post idea':'موضوع، پروڈکٹ یا پوسٹ کا خیال','Unit converter':'اکائی تبدیل کریں','Date calculator':'تاریخ کیلکولیٹر','Convert units':'اکائیاں تبدیل کریں','Calculate date difference':'تاریخوں کا فرق معلوم کریں','Add days to date':'تاریخ میں دن شامل کریں','Reverse text':'متن الٹا کریں','Sort lines':'سطریں ترتیب دیں','Remove duplicate lines':'دہرائی گئی سطریں ہٹائیں',
    'About SSG SMART HUB':'SSG SMART HUB کے بارے میں','Simple tools for everyday digital tasks':'روزمرہ ڈیجیٹل کاموں کے لیے آسان ٹولز','Contact SSG SMART HUB':'SSG SMART HUB سے رابطہ','Privacy Policy':'رازداری کی پالیسی','Terms & Conditions':'شرائط و ضوابط','Disclaimer':'وضاحتی نوٹس','Cookie Policy':'کوکی پالیسی','Last updated: 26 November 2026':'آخری تازہ کاری: 26 نومبر 2026',
    'Choose an image first.':'پہلے تصویر منتخب کریں۔','Choose a PDF first.':'پہلے پی ڈی ایف منتخب کریں۔','Copied.':'کاپی ہو گیا۔','Text cleared.':'متن صاف کر دیا گیا۔','QR code generated.':'کیو آر کوڈ بن گیا۔','Image loaded.':'تصویر لوڈ ہو گئی۔','Image is ready.':'تصویر تیار ہے۔','Enter a valid number.':'درست عدد درج کریں۔','Choose both dates.':'دونوں تاریخیں منتخب کریں۔','Nothing more to undo.':'مزید واپس کرنے کے لیے کچھ نہیں۔','Nothing to redo.':'دوبارہ کرنے کے لیے کچھ نہیں۔'
  },
  hi: {
    'Menu':'मेनू','Close':'बंद करें','Search tools...':'टूल खोजें...','All SSG SMART HUB Tools':'SSG SMART HUB के सभी टूल','Select any category to open its tools.':'टूल खोलने के लिए कोई श्रेणी चुनें।','Image Tools':'इमेज टूल','PDF Tools':'PDF टूल','Text Tools':'टेक्स्ट टूल','QR Code':'QR कोड','Color Tools':'कलर टूल','Creator Tools':'क्रिएटर टूल','Web Utilities':'वेब यूटिलिटी','Learning Center':'लर्निंग सेंटर',
    'Resize':'आकार बदलें','Compress':'कंप्रेस करें','Convert':'कन्वर्ट करें','Crop':'क्रॉप करें','Manual Background Editor':'मैनुअल बैकग्राउंड एडिटर','Choose an image':'इमेज चुनें','1. Choose an image':'1. इमेज चुनें','2. Adjust and export':'2. बदलाव करें और एक्सपोर्ट करें','Upload JPG, PNG or WebP (max 25 MB)':'JPG, PNG या WebP अपलोड करें (अधिकतम 25 MB)','Keep aspect ratio':'अनुपात बनाए रखें','Output format':'आउटपुट फॉर्मेट','Quality (JPG/WebP)':'क्वालिटी (JPG/WebP)','Process Image':'इमेज प्रोसेस करें','Download image':'इमेज डाउनलोड करें','Erase Brush':'मिटाने वाला ब्रश','Restore Brush':'वापस लाने वाला ब्रश','Brush size':'ब्रश का आकार','Reset Zoom':'ज़ूम रीसेट करें','Undo':'पूर्ववत करें','Redo':'फिर से करें','Background color':'बैकग्राउंड रंग','Apply color':'रंग लागू करें','Or upload background image':'या बैकग्राउंड इमेज अपलोड करें','Download transparent PNG':'पारदर्शी PNG डाउनलोड करें','Download JPG':'JPG डाउनलोड करें',
    'PDF information':'PDF जानकारी','Merge PDFs':'PDF जोड़ें','Extract pages':'पेज निकालें','Open / Print PDF':'PDF खोलें / प्रिंट करें','Choose PDF files':'PDF फाइलें चुनें','Merge selected PDFs':'चुनी हुई PDF जोड़ें','Page numbers':'पेज नंबर','Extract selected pages':'चुने हुए पेज निकालें','Choose a PDF':'PDF चुनें',
    'Word counter':'शब्द गणना','Uppercase':'बड़े अक्षर','lowercase':'छोटे अक्षर','Title Case':'हर शब्द का पहला अक्षर बड़ा','Clean text':'टेक्स्ट साफ करें','Clear':'साफ करें','Copy':'कॉपी करें','Download text':'टेक्स्ट डाउनलोड करें','Generate QR code':'QR कोड बनाएं','Download QR':'QR डाउनलोड करें','Color picker':'रंग चुनें','Copy HEX':'HEX कॉपी करें','Caption ideas':'कैप्शन सुझाव','Hashtag ideas':'हैशटैग सुझाव','Generate caption':'कैप्शन बनाएं','Generate hashtags':'हैशटैग बनाएं','Topic, product or post idea':'विषय, उत्पाद या पोस्ट का विचार','Unit converter':'यूनिट कन्वर्टर','Date calculator':'तारीख कैलकुलेटर','Convert units':'यूनिट बदलें','Calculate date difference':'तारीखों का अंतर निकालें','Add days to date':'तारीख में दिन जोड़ें','Reverse text':'टेक्स्ट उल्टा करें','Sort lines':'लाइनें क्रम में लगाएं','Remove duplicate lines':'डुप्लिकेट लाइनें हटाएं',
    'About SSG SMART HUB':'SSG SMART HUB के बारे में','Simple tools for everyday digital tasks':'रोज़मर्रा के डिजिटल कामों के आसान टूल','Contact SSG SMART HUB':'SSG SMART HUB से संपर्क','Privacy Policy':'गोपनीयता नीति','Terms & Conditions':'नियम और शर्तें','Disclaimer':'अस्वीकरण','Cookie Policy':'कुकी नीति','Last updated: 26 November 2026':'अंतिम अपडेट: 26 नवंबर 2026',
    'Choose an image first.':'पहले इमेज चुनें।','Choose a PDF first.':'पहले PDF चुनें।','Copied.':'कॉपी हो गया।','Text cleared.':'टेक्स्ट साफ हो गया।','QR code generated.':'QR कोड बन गया।','Image loaded.':'इमेज लोड हो गई।','Image is ready.':'इमेज तैयार है।','Enter a valid number.':'मान्य संख्या दर्ज करें।','Choose both dates.':'दोनों तारीखें चुनें।','Nothing more to undo.':'अब और पूर्ववत करने के लिए कुछ नहीं।','Nothing to redo.':'फिर से करने के लिए कुछ नहीं।'
  }
};
Object.assign(uiText.ur,{'Photo color & filters':'تصویر کے رنگ اور فلٹرز','Brightness':'روشنی','Contrast':'کنٹراسٹ','Saturation':'رنگوں کی شدت','Quick filter':'فوری فلٹر','Original':'اصل','Vivid':'شوخ رنگ','Warm':'گرم رنگ','Cool':'ٹھنڈے رنگ','Black & white':'سیاہ و سفید','Sepia':'سیپیا','Reset color adjustments':'رنگوں کی تبدیلی ری سیٹ کریں','Add name or text to photo':'تصویر پر نام یا تحریر لکھیں','Text / name':'تحریر / نام','Font':'فونٹ','Text size':'تحریر کا سائز','Text color':'تحریر کا رنگ','Outline color':'بارڈر کا رنگ','Horizontal position':'افقی جگہ','Vertical position':'عمودی جگہ','Bold':'موٹا','Shadow':'سایہ','Clear text':'تحریر صاف کریں'});
Object.assign(uiText.hi,{'Photo color & filters':'इमेज के रंग और फ़िल्टर','Brightness':'चमक','Contrast':'कॉन्ट्रास्ट','Saturation':'रंग की तीव्रता','Quick filter':'क्विक फ़िल्टर','Original':'मूल','Vivid':'चटख रंग','Warm':'गर्म रंग','Cool':'ठंडे रंग','Black & white':'काला और सफेद','Sepia':'सेपिया','Reset color adjustments':'रंग बदलाव रीसेट करें','Add name or text to photo':'इमेज पर नाम या टेक्स्ट जोड़ें','Text / name':'टेक्स्ट / नाम','Font':'फ़ॉन्ट','Text size':'टेक्स्ट आकार','Text color':'टेक्स्ट रंग','Outline color':'आउटलाइन रंग','Horizontal position':'क्षैतिज स्थिति','Vertical position':'लंबवत स्थिति','Bold':'बोल्ड','Shadow':'छाया','Clear text':'टेक्स्ट साफ़ करें'});

// Expanded tool-interface dictionaries so the working controls are localized, not only the home screen.
Object.assign(uiText.ur,{
 'Main navigation':'مرکزی نیویگیشن','Language':'زبان','Tool directory':'ٹولز کی فہرست','Your image preview will appear here.':'آپ کی تصویر کا پیش منظر یہاں دکھائی دے گا۔','Processed image will appear here.':'تیار شدہ تصویر یہاں دکھائی دے گی۔','Width (px)':'چوڑائی (پکسل)','Height (px)':'اونچائی (پکسل)','Quality:':'کوالٹی:','Maximum width (optional)':'زیادہ سے زیادہ چوڑائی (اختیاری)','e.g. 1600':'مثلاً 1600','Crop by entering the rectangle position and size in pixels.':'کراپ کرنے کے لیے مستطیل کی جگہ اور سائز پکسل میں درج کریں۔','Choose image for background editing':'پس منظر کی تدوین کے لیے تصویر منتخب کریں','Remove replacement background':'متبادل پس منظر ہٹائیں','Choose an image to begin.':'شروع کرنے کے لیے تصویر منتخب کریں۔','Image dimensions are too large for safe browser processing (maximum 24 megapixels).':'تصویر کے ابعاد براؤزر میں محفوظ عمل کاری کے لیے بہت بڑے ہیں (زیادہ سے زیادہ 24 میگا پکسلز)۔','PDF Tools':'پی ڈی ایف ٹولز','Read PDF Info':'پی ڈی ایف کی معلومات پڑھیں','Choose a PDF to inspect it.':'جائزے کے لیے پی ڈی ایف منتخب کریں۔','Merge PDF files':'پی ڈی ایف فائلیں جوڑیں','Merge & Download':'جوڑیں اور ڈاؤن لوڈ کریں','Extract pages':'صفحات نکالیں','Page numbers (e.g. 1,3,5-7)':'صفحہ نمبر (مثلاً 1,3,5-7)','Extract selected pages':'منتخب صفحات نکالیں','Open / Print PDF':'پی ڈی ایف کھولیں / پرنٹ کریں','Open PDF':'پی ڈی ایف کھولیں','Word counter':'الفاظ کی گنتی','Enter or paste your text here...':'اپنا متن یہاں لکھیں یا پیسٹ کریں...','Uppercase':'بڑے حروف','lowercase':'چھوٹے حروف','Title Case':'ہر لفظ کا پہلا حرف بڑا','Clean text':'متن صاف کریں','Clear':'صاف کریں','Copy':'کاپی کریں','Download text':'متن ڈاؤن لوڈ کریں','Generate QR code':'کیو آر کوڈ بنائیں','Enter text or a URL':'متن یا ویب لنک درج کریں','QR size':'کیو آر سائز','Download QR':'کیو آر ڈاؤن لوڈ کریں','Color picker':'رنگ منتخب کریں','Copy HEX':'HEX کاپی کریں','Caption ideas':'کیپشن تجاویز','Hashtag ideas':'ہیش ٹیگ تجاویز','Topic, product or post idea':'موضوع، پروڈکٹ یا پوسٹ کا خیال','Tone':'انداز','Generate caption':'کیپشن بنائیں','Generate hashtags':'ہیش ٹیگ بنائیں','Caption ideas will appear here.':'کیپشن تجاویز یہاں ظاہر ہوں گی۔','Hashtags will appear here.':'ہیش ٹیگز یہاں ظاہر ہوں گے۔','Unit Converter':'اکائیوں کا مبدل','Value':'قدر','Convert':'تبدیل کریں','to':'کو','Date Calculator':'تاریخ کیلکولیٹر','Start date':'ابتدائی تاریخ','End date':'آخری تاریخ','Calculate difference':'فرق معلوم کریں','Choose two dates.':'دو تاریخیں منتخب کریں۔','Add days to a date':'تاریخ میں دن شامل کریں','Calculate new date':'نئی تاریخ معلوم کریں','Text utilities':'متن کے ٹولز','Enter text':'متن درج کریں','Reverse text':'متن الٹا کریں','Sort lines A–Z':'سطریں الف سے ی تک ترتیب دیں','Remove duplicate lines':'دہرائی گئی سطریں ہٹائیں','Result appears here.':'نتیجہ یہاں ظاہر ہوگا۔','Simple tools for everyday digital tasks':'روزمرہ ڈیجیٹل کاموں کے لیے آسان ٹولز','Our approach':'ہمارا طریقۂ کار','About':'تعارف','Contact':'رابطہ','Privacy':'رازداری','Terms':'شرائط','Disclaimer':'وضاحتی نوٹس','Cookie Policy':'کوکی پالیسی','No user account or profile required.':'صارف اکاؤنٹ یا پروفائل درکار نہیں۔','Some features load open-source libraries from public CDNs and may require an internet connection.':'کچھ خصوصیات عوامی CDN سے اوپن سورس لائبریریاں لوڈ کرتی ہیں اور انٹرنیٹ درکار ہو سکتا ہے۔','Smart Tools. Smarter You!':'اسمارٹ ٹولز، بہتر آپ!','Tool directory':'ٹولز کی فہرست','All SSG SMART HUB Tools':'SSG SMART HUB کے تمام ٹولز'
});
Object.assign(uiText.hi,{
 'Main navigation':'मुख्य नेविगेशन','Language':'भाषा','Tool directory':'टूल निर्देशिका','Your image preview will appear here.':'आपकी इमेज का प्रीव्यू यहां दिखेगा।','Processed image will appear here.':'प्रोसेस की गई इमेज यहां दिखेगी।','Width (px)':'चौड़ाई (पिक्सेल)','Height (px)':'ऊंचाई (पिक्सेल)','Quality:':'क्वालिटी:','Maximum width (optional)':'अधिकतम चौड़ाई (वैकल्पिक)','e.g. 1600':'जैसे 1600','Crop by entering the rectangle position and size in pixels.':'क्रॉप करने के लिए आयत की स्थिति और आकार पिक्सेल में दर्ज करें।','Choose image for background editing':'बैकग्राउंड संपादन के लिए इमेज चुनें','Remove replacement background':'वैकल्पिक बैकग्राउंड हटाएं','Choose an image to begin.':'शुरू करने के लिए इमेज चुनें।','Image dimensions are too large for safe browser processing (maximum 24 megapixels).':'इमेज के आयाम ब्राउज़र में सुरक्षित प्रोसेसिंग के लिए बहुत बड़े हैं (अधिकतम 24 मेगापिक्सेल)।','PDF Tools':'PDF टूल','Read PDF Info':'PDF जानकारी पढ़ें','Choose a PDF to inspect it.':'जांचने के लिए PDF चुनें।','Merge PDF files':'PDF फाइलें जोड़ें','Merge & Download':'जोड़ें और डाउनलोड करें','Extract pages':'पेज निकालें','Page numbers (e.g. 1,3,5-7)':'पेज नंबर (जैसे 1,3,5-7)','Extract selected pages':'चुने हुए पेज निकालें','Open / Print PDF':'PDF खोलें / प्रिंट करें','Open PDF':'PDF खोलें','Word counter':'शब्द गणना','Enter or paste your text here...':'अपना टेक्स्ट यहां लिखें या पेस्ट करें...','Uppercase':'बड़े अक्षर','lowercase':'छोटे अक्षर','Title Case':'हर शब्द का पहला अक्षर बड़ा','Clean text':'टेक्स्ट साफ करें','Clear':'साफ करें','Copy':'कॉपी करें','Download text':'टेक्स्ट डाउनलोड करें','Generate QR code':'QR कोड बनाएं','Enter text or a URL':'टेक्स्ट या URL दर्ज करें','QR size':'QR आकार','Download QR':'QR डाउनलोड करें','Color picker':'रंग चुनें','Copy HEX':'HEX कॉपी करें','Caption ideas':'कैप्शन सुझाव','Hashtag ideas':'हैशटैग सुझाव','Topic, product or post idea':'विषय, उत्पाद या पोस्ट का विचार','Tone':'शैली','Generate caption':'कैप्शन बनाएं','Generate hashtags':'हैशटैग बनाएं','Caption ideas will appear here.':'कैप्शन सुझाव यहां दिखाई देंगे।','Hashtags will appear here.':'हैशटैग यहां दिखाई देंगे।','Unit Converter':'यूनिट कन्वर्टर','Value':'मान','Convert':'कन्वर्ट करें','to':'में','Date Calculator':'तारीख कैलकुलेटर','Start date':'शुरुआती तारीख','End date':'अंतिम तारीख','Calculate difference':'अंतर निकालें','Choose two dates.':'दो तारीखें चुनें।','Add days to a date':'तारीख में दिन जोड़ें','Calculate new date':'नई तारीख निकालें','Text utilities':'टेक्स्ट टूल','Enter text':'टेक्स्ट दर्ज करें','Reverse text':'टेक्स्ट उल्टा करें','Sort lines A–Z':'लाइनें A–Z क्रम में लगाएं','Remove duplicate lines':'दोहराई गई लाइनें हटाएं','Result appears here.':'परिणाम यहां दिखाई देगा।','Simple tools for everyday digital tasks':'रोज़मर्रा के डिजिटल कामों के आसान टूल','Our approach':'हमारा तरीका','About':'परिचय','Contact':'संपर्क','Privacy':'गोपनीयता','Terms':'शर्तें','Disclaimer':'अस्वीकरण','Cookie Policy':'कुकी नीति','No user account or profile required.':'यूज़र अकाउंट या प्रोफाइल की आवश्यकता नहीं।','Some features load open-source libraries from public CDNs and may require an internet connection.':'कुछ सुविधाएं सार्वजनिक CDN से ओपन-सोर्स लाइब्रेरी लोड करती हैं और इंटरनेट की आवश्यकता हो सकती है।','Smart Tools. Smarter You!':'स्मार्ट टूल, बेहतर आप!','Tool directory':'टूल निर्देशिका','All SSG SMART HUB Tools':'SSG SMART HUB के सभी टूल'
});
// Legal pages, learning guide and common validation messages are also localized.
Object.assign(uiText.ur,{
 'Compress an image':'تصویر کمپریس کریں','Open Image Tools → Compress.':'امیج ٹولز کھولیں → کمپریس منتخب کریں۔','Select an image from your device.':'اپنے آلے سے تصویر منتخب کریں۔','Choose quality and optional maximum width.':'کوالٹی اور اختیاری زیادہ سے زیادہ چوڑائی منتخب کریں۔','Process and download the result.':'تصویر تیار کرکے نتیجہ ڈاؤن لوڈ کریں۔','Edit an image background':'تصویر کا پس منظر تبدیل کریں','Open Image Tools → Manual Background Editor.':'امیج ٹولز کھولیں → مینوئل بیک گراؤنڈ ایڈیٹر منتخب کریں۔','Upload an image and choose Erase Brush.':'تصویر اپ لوڈ کریں اور مٹانے والا برش منتخب کریں۔','Paint over areas to make them transparent.':'جن حصوں کو شفاف بنانا ہو ان پر برش چلائیں۔','Use Restore, Undo and Redo to correct edits.':'درستگی کے لیے بحال، واپس اور دوبارہ کے بٹن استعمال کریں۔','Add a color or background image, then download.':'رنگ یا پس منظر کی تصویر شامل کریں، پھر ڈاؤن لوڈ کریں۔','Create a QR code':'QR کوڈ بنائیں','Enter text or a full website address.':'متن یا مکمل ویب سائٹ کا پتہ درج کریں۔','Choose a size and generate the code.':'سائز منتخب کرکے کوڈ بنائیں۔','Download PNG and test it with your phone camera.':'PNG ڈاؤن لوڈ کریں اور فون کیمرے سے اسے چیک کریں۔','Close the tab after using private files, especially on shared devices.':'نجی فائلیں استعمال کرنے کے بعد ٹیب بند کردیں، خاص طور پر مشترکہ ڈیوائس پر۔','Use page numbers such as 1,3,5-7 to extract selected pages. Choose merge files in the desired order. Keep original copies of important documents.':'منتخب صفحات نکالنے کے لیے 1,3,5-7 جیسے نمبر درج کریں۔ فائلیں جوڑتے وقت مطلوبہ ترتیب منتخب کریں۔ اہم دستاویزات کی اصل نقول محفوظ رکھیں۔','SSG SMART HUB brings useful everyday utilities together in one clean, mobile-friendly place. Our goal is to make common tasks easy, fast and accessible without requiring an account.':'SSG SMART HUB روزمرہ کے مفید ٹولز کو ایک صاف اور موبائل دوست جگہ پر یکجا کرتا ہے۔ ہمارا مقصد عام کاموں کو اکاؤنٹ کے بغیر آسان، تیز اور قابلِ رسائی بنانا ہے۔','Browser-based processing wherever practical.':'جہاں ممکن ہو عمل کاری براؤزر کے اندر ہوتی ہے۔','No user account or profile required.':'صارف اکاؤنٹ یا پروفائل درکار نہیں۔','Clear tools with simple controls.':'سادہ کنٹرولز کے ساتھ واضح ٹولز۔','Responsive experience for phones, tablets and computers.':'فون، ٹیبلٹ اور کمپیوٹر کے لیے موزوں تجربہ۔','For support, please use the official contact details published by the site owner. The site owner must add and verify a monitored support email address before public launch. Do not publish placeholder contact details.':'مدد کے لیے ویب سائٹ کے مالک کی شائع کردہ سرکاری رابطہ معلومات استعمال کریں۔ عوامی اجرا سے پہلے مالک کو فعال اور تصدیق شدہ سپورٹ ای میل شامل کرنا ہوگی۔ فرضی رابطہ معلومات شائع نہ کریں۔','This static version does not transmit or store contact messages.':'اس جامد ورژن میں رابطے کے پیغامات نہ بھیجے جاتے ہیں اور نہ محفوظ کیے جاتے ہیں۔','SSG SMART HUB does not require accounts or personal profiles to use its browser tools.':'SSG SMART HUB کے براؤزر ٹولز استعمال کرنے کے لیے اکاؤنٹ یا ذاتی پروفائل درکار نہیں۔','Files and text':'فائلیں اور متن','Image, text and PDF tools are designed to process selected content in your browser. Files are processed locally in your browser by the tools in this build; the site does not send selected file contents to an SSG application server. Do not use a shared device for sensitive documents and close the tab when finished.':'تصویر، متن اور PDF ٹولز منتخب مواد کو آپ کے براؤزر میں پراسیس کرنے کے لیے بنائے گئے ہیں۔ اس ورژن کے ٹولز فائلوں کو مقامی طور پر براؤزر میں پراسیس کرتے ہیں؛ ویب سائٹ منتخب فائلوں کا مواد SSG ایپلیکیشن سرور کو نہیں بھیجتی۔ حساس دستاویزات کے لیے مشترکہ ڈیوائس استعمال نہ کریں اور کام مکمل ہونے پر ٹیب بند کردیں۔','Third-party services':'تھرڈ پارٹی سروسز','Some tools load open-source libraries from public CDN providers. Those providers may receive standard technical request information, such as IP address and browser details, when resources are requested. Their own privacy terms apply.':'کچھ ٹولز عوامی CDN فراہم کنندگان سے اوپن سورس لائبریریاں لوڈ کرتے ہیں۔ وسائل کی درخواست کے وقت ان فراہم کنندگان کو عام تکنیکی معلومات، مثلاً IP ایڈریس اور براؤزر کی تفصیلات موصول ہوسکتی ہیں۔ ان کی اپنی رازداری کی شرائط لاگو ہوں گی۔','Cookies and analytics':'کوکیز اور تجزیات','This build contains no advertising or analytics code and does not intentionally set tracking cookies. If analytics, advertising, forms or other services are introduced, this policy must be reviewed and updated before activation.':'اس ورژن میں اشتہارات یا تجزیاتی کوڈ شامل نہیں اور جان بوجھ کر ٹریکنگ کوکیز استعمال نہیں کی جاتیں۔ اگر تجزیات، اشتہارات، فارم یا دیگر سروسز شامل کی جائیں تو فعال کرنے سے پہلے اس پالیسی کا جائزہ لے کر اسے اپ ڈیٹ کرنا ہوگا۔','The site owner must publish a monitored support contact before launch. This policy is a starter template and must be checked against the actual hosting, analytics, advertising and applicable local legal requirements.':'اجرا سے پہلے ویب سائٹ کے مالک کو فعال سپورٹ رابطہ شائع کرنا ہوگا۔ یہ پالیسی ابتدائی نمونہ ہے؛ اسے اصل ہوسٹنگ، تجزیات، اشتہارات اور مقامی قانونی تقاضوں کے مطابق جانچنا ضروری ہے۔','Use SSG SMART HUB lawfully and responsibly. Tools are provided for general convenience and may change as the site is improved.':'SSG SMART HUB کو قانون کے مطابق اور ذمہ داری سے استعمال کریں۔ ٹولز عمومی سہولت کے لیے فراہم کیے گئے ہیں اور ویب سائٹ بہتر ہونے کے ساتھ تبدیل ہوسکتے ہیں۔','No warranty':'کوئی ضمانت نہیں','The website and tools are provided “as is” and “as available”. Uninterrupted operation, accuracy or suitability for a particular purpose is not guaranteed.':'ویب سائٹ اور ٹولز موجودہ حالت اور دستیابی کے مطابق فراہم کیے جاتے ہیں۔ مسلسل دستیابی، درستگی یا کسی خاص مقصد کے لیے موزونیت کی ضمانت نہیں دی جاتی۔','Your responsibility':'آپ کی ذمہ داری','Keep backups of important files and verify outputs before relying on them. Do not use the website to violate laws or others\' rights. You are responsible for ensuring you have rights to any files you process.':'اہم فائلوں کی نقول محفوظ رکھیں اور نتائج پر انحصار کرنے سے پہلے ان کی تصدیق کریں۔ قوانین یا دوسروں کے حقوق کی خلاف ورزی کے لیے ویب سائٹ استعمال نہ کریں۔ پراسیس کی جانے والی فائلوں کے حقوق کی تصدیق آپ کی ذمہ داری ہے۔','Availability':'دستیابی','Some functions depend on browser support and third-party libraries. Features may not work offline or in every browser.':'کچھ افعال براؤزر کی معاونت اور تھرڈ پارٹی لائبریریوں پر منحصر ہیں۔ تمام خصوصیات آف لائن یا ہر براؤزر میں کام نہیں کرسکتیں۔','Tools are provided for general productivity purposes. Results may vary by browser, device, file format and input. Verify important outputs independently. The website does not provide professional legal, financial, medical or other regulated advice.':'ٹولز عمومی پیداواری کاموں کے لیے فراہم کیے گئے ہیں۔ نتائج براؤزر، ڈیوائس، فائل فارمیٹ اور ان پٹ کے لحاظ سے مختلف ہوسکتے ہیں۔ اہم نتائج کی خود تصدیق کریں۔ ویب سائٹ پیشہ ورانہ قانونی، مالی، طبی یا دیگر ضابطہ بند مشورہ فراہم نہیں کرتی۔','This static build does not intentionally set advertising or analytics cookies. Third-party libraries may make standard network requests. This policy must be reviewed if tracking, advertising, analytics or embedded third-party services are introduced.':'اس جامد ورژن میں جان بوجھ کر اشتہاری یا تجزیاتی کوکیز استعمال نہیں کی جاتیں۔ تھرڈ پارٹی لائبریریاں عام نیٹ ورک درخواستیں کرسکتی ہیں۔ ٹریکنگ، اشتہارات، تجزیات یا ایمبیڈڈ تھرڈ پارٹی سروسز شامل ہونے پر اس پالیسی کا جائزہ لینا ہوگا۔','Unsupported image. Choose JPG, PNG or WebP.':'غیر معاون تصویر۔ JPG، PNG یا WebP منتخب کریں۔','Image exceeds 25 MB. Choose a smaller file.':'تصویر 25 MB سے بڑی ہے۔ چھوٹی فائل منتخب کریں۔','Image could not be decoded. It may be damaged.':'تصویر نہیں کھل سکی۔ ممکن ہے فائل خراب ہو۔','Canvas is unavailable in this browser.':'اس براؤزر میں Canvas دستیاب نہیں۔','Enter dimensions from 1 to 6000 pixels.':'1 سے 6000 پکسل تک ابعاد درج کریں۔','Crop rectangle must be inside the original image.':'کراپ کا مستطیل اصل تصویر کے اندر ہونا چاہیے۔','Enter a valid maximum width (1–6000).':'زیادہ سے زیادہ چوڑائی 1 سے 6000 کے درمیان درج کریں۔','QR library did not load. Check your internet connection.':'QR لائبریری لوڈ نہیں ہوئی۔ انٹرنیٹ کنکشن چیک کریں۔','Enter text or a URL first.':'پہلے متن یا URL درج کریں۔','Please keep QR content under 2,000 characters.':'QR مواد 2,000 حروف سے کم رکھیں۔','Could not generate this QR code.':'یہ QR کوڈ نہیں بن سکا۔','The selected PDFs exceed the 80 MB combined processing limit. Choose fewer or smaller files.':'منتخب PDF فائلیں 80 MB کی مجموعی حد سے زیادہ ہیں۔ کم یا چھوٹی فائلیں منتخب کریں۔','Could not merge PDFs. Check files, encryption, available memory and internet connection.':'PDF فائلیں نہیں جڑ سکیں۔ فائلیں، انکرپشن، دستیاب میموری اور انٹرنیٹ چیک کریں۔','Enter two real calendar dates.':'دو درست کیلنڈر تاریخیں درج کریں۔','Choose a real calendar date and enter a whole number of days (within ±100,000).':'درست کیلنڈر تاریخ اور دنوں کی مکمل تعداد درج کریں (±100,000 کے اندر)۔'
});
Object.assign(uiText.hi,{
 'Compress an image':'इमेज कंप्रेस करें','Open Image Tools → Compress.':'इमेज टूल खोलें → कंप्रेस चुनें।','Select an image from your device.':'अपने डिवाइस से इमेज चुनें।','Choose quality and optional maximum width.':'क्वालिटी और वैकल्पिक अधिकतम चौड़ाई चुनें।','Process and download the result.':'इमेज प्रोसेस करके परिणाम डाउनलोड करें।','Edit an image background':'इमेज का बैकग्राउंड संपादित करें','Open Image Tools → Manual Background Editor.':'इमेज टूल खोलें → मैनुअल बैकग्राउंड एडिटर चुनें।','Upload an image and choose Erase Brush.':'इमेज अपलोड करें और इरेज़ ब्रश चुनें।','Paint over areas to make them transparent.':'जिन हिस्सों को पारदर्शी बनाना है उन पर ब्रश चलाएं।','Use Restore, Undo and Redo to correct edits.':'सुधार के लिए रिस्टोर, अनडू और रीडू का उपयोग करें।','Add a color or background image, then download.':'रंग या बैकग्राउंड इमेज जोड़ें, फिर डाउनलोड करें।','Create a QR code':'QR कोड बनाएं','Enter text or a full website address.':'टेक्स्ट या वेबसाइट का पूरा पता दर्ज करें।','Choose a size and generate the code.':'आकार चुनें और कोड बनाएं।','Download PNG and test it with your phone camera.':'PNG डाउनलोड करें और फोन कैमरे से जांचें।','Close the tab after using private files, especially on shared devices.':'निजी फाइलें उपयोग करने के बाद टैब बंद करें, खासकर साझा डिवाइस पर।','Use page numbers such as 1,3,5-7 to extract selected pages. Choose merge files in the desired order. Keep original copies of important documents.':'चुने हुए पेज निकालने के लिए 1,3,5-7 जैसे नंबर दर्ज करें। PDF जोड़ते समय फाइलों का क्रम चुनें। महत्वपूर्ण दस्तावेज़ों की मूल प्रतियां सुरक्षित रखें।','SSG SMART HUB brings useful everyday utilities together in one clean, mobile-friendly place. Our goal is to make common tasks easy, fast and accessible without requiring an account.':'SSG SMART HUB रोज़मर्रा के उपयोगी टूल को एक साफ और मोबाइल-फ्रेंडली जगह पर लाता है। हमारा लक्ष्य बिना अकाउंट के सामान्य कामों को आसान, तेज़ और सुलभ बनाना है।','Browser-based processing wherever practical.':'जहां संभव हो, प्रोसेसिंग ब्राउज़र में होती है।','No user account or profile required.':'यूज़र अकाउंट या प्रोफाइल की आवश्यकता नहीं।','Clear tools with simple controls.':'सरल कंट्रोल वाले स्पष्ट टूल।','Responsive experience for phones, tablets and computers.':'फोन, टैबलेट और कंप्यूटर के लिए अनुकूल अनुभव।','For support, please use the official contact details published by the site owner. The site owner must add and verify a monitored support email address before public launch. Do not publish placeholder contact details.':'सहायता के लिए साइट मालिक द्वारा प्रकाशित आधिकारिक संपर्क विवरण का उपयोग करें। सार्वजनिक लॉन्च से पहले मालिक को सक्रिय और सत्यापित सपोर्ट ईमेल जोड़ना होगा। नकली संपर्क विवरण प्रकाशित न करें।','This static version does not transmit or store contact messages.':'यह स्थिर संस्करण संपर्क संदेश न भेजता है और न संग्रहीत करता है।','SSG SMART HUB does not require accounts or personal profiles to use its browser tools.':'SSG SMART HUB के ब्राउज़र टूल उपयोग करने के लिए अकाउंट या व्यक्तिगत प्रोफाइल आवश्यक नहीं है।','Files and text':'फाइलें और टेक्स्ट','Image, text and PDF tools are designed to process selected content in your browser. Files are processed locally in your browser by the tools in this build; the site does not send selected file contents to an SSG application server. Do not use a shared device for sensitive documents and close the tab when finished.':'इमेज, टेक्स्ट और PDF टूल चुनी गई सामग्री को आपके ब्राउज़र में प्रोसेस करने के लिए बनाए गए हैं। इस बिल्ड के टूल फाइलों को ब्राउज़र में स्थानीय रूप से प्रोसेस करते हैं; साइट चुनी गई फाइलों की सामग्री SSG एप्लिकेशन सर्वर को नहीं भेजती। संवेदनशील दस्तावेज़ों के लिए साझा डिवाइस का उपयोग न करें और काम के बाद टैब बंद करें।','Third-party services':'थर्ड-पार्टी सेवाएं','Some tools load open-source libraries from public CDN providers. Those providers may receive standard technical request information, such as IP address and browser details, when resources are requested. Their own privacy terms apply.':'कुछ टूल सार्वजनिक CDN प्रदाताओं से ओपन-सोर्स लाइब्रेरी लोड करते हैं। संसाधन अनुरोध के समय इन प्रदाताओं को IP पता और ब्राउज़र विवरण जैसी सामान्य तकनीकी जानकारी मिल सकती है। उनकी अपनी गोपनीयता शर्तें लागू होंगी।','Cookies and analytics':'कुकी और एनालिटिक्स','This build contains no advertising or analytics code and does not intentionally set tracking cookies. If analytics, advertising, forms or other services are introduced, this policy must be reviewed and updated before activation.':'इस बिल्ड में विज्ञापन या एनालिटिक्स कोड नहीं है और जानबूझकर ट्रैकिंग कुकी सेट नहीं की जाती। यदि एनालिटिक्स, विज्ञापन, फॉर्म या अन्य सेवाएं जोड़ी जाती हैं, तो सक्रिय करने से पहले इस नीति की समीक्षा और अपडेट आवश्यक है।','The site owner must publish a monitored support contact before launch. This policy is a starter template and must be checked against the actual hosting, analytics, advertising and applicable local legal requirements.':'लॉन्च से पहले साइट मालिक को सक्रिय सपोर्ट संपर्क प्रकाशित करना होगा। यह नीति शुरुआती टेम्पलेट है और वास्तविक होस्टिंग, एनालिटिक्स, विज्ञापन तथा स्थानीय कानूनी आवश्यकताओं के अनुसार जांची जानी चाहिए।','Use SSG SMART HUB lawfully and responsibly. Tools are provided for general convenience and may change as the site is improved.':'SSG SMART HUB का कानूनी और जिम्मेदारी से उपयोग करें। टूल सामान्य सुविधा के लिए दिए गए हैं और साइट में सुधार के साथ बदल सकते हैं।','No warranty':'कोई वारंटी नहीं','The website and tools are provided “as is” and “as available”. Uninterrupted operation, accuracy or suitability for a particular purpose is not guaranteed.':'वेबसाइट और टूल “जैसे हैं” और “जैसे उपलब्ध हैं” आधार पर दिए जाते हैं। निरंतर संचालन, सटीकता या किसी विशेष उद्देश्य के लिए उपयुक्तता की गारंटी नहीं है।','Your responsibility':'आपकी जिम्मेदारी','Keep backups of important files and verify outputs before relying on them. Do not use the website to violate laws or others\' rights. You are responsible for ensuring you have rights to any files you process.':'महत्वपूर्ण फाइलों का बैकअप रखें और परिणामों पर भरोसा करने से पहले जांचें। कानून या दूसरों के अधिकारों का उल्लंघन करने के लिए वेबसाइट का उपयोग न करें। प्रोसेस की गई फाइलों के अधिकार सुनिश्चित करना आपकी जिम्मेदारी है।','Availability':'उपलब्धता','Some functions depend on browser support and third-party libraries. Features may not work offline or in every browser.':'कुछ कार्य ब्राउज़र सपोर्ट और थर्ड-पार्टी लाइब्रेरी पर निर्भर हैं। सुविधाएं ऑफलाइन या हर ब्राउज़र में काम नहीं कर सकतीं।','Tools are provided for general productivity purposes. Results may vary by browser, device, file format and input. Verify important outputs independently. The website does not provide professional legal, financial, medical or other regulated advice.':'टूल सामान्य उत्पादकता के लिए दिए गए हैं। परिणाम ब्राउज़र, डिवाइस, फाइल फॉर्मेट और इनपुट के अनुसार बदल सकते हैं। महत्वपूर्ण परिणामों की स्वतंत्र रूप से जांच करें। वेबसाइट पेशेवर कानूनी, वित्तीय, चिकित्सा या अन्य विनियमित सलाह नहीं देती।','This static build does not intentionally set advertising or analytics cookies. Third-party libraries may make standard network requests. This policy must be reviewed if tracking, advertising, analytics or embedded third-party services are introduced.':'यह स्थिर बिल्ड जानबूझकर विज्ञापन या एनालिटिक्स कुकी सेट नहीं करता। थर्ड-पार्टी लाइब्रेरी सामान्य नेटवर्क अनुरोध कर सकती हैं। ट्रैकिंग, विज्ञापन, एनालिटिक्स या एम्बेडेड थर्ड-पार्टी सेवाएं जोड़े जाने पर इस नीति की समीक्षा आवश्यक है।','Unsupported image. Choose JPG, PNG or WebP.':'असमर्थित इमेज। JPG, PNG या WebP चुनें।','Image exceeds 25 MB. Choose a smaller file.':'इमेज 25 MB से बड़ी है। छोटी फाइल चुनें।','Image could not be decoded. It may be damaged.':'इमेज नहीं खुल सकी। फाइल खराब हो सकती है।','Canvas is unavailable in this browser.':'इस ब्राउज़र में Canvas उपलब्ध नहीं है।','Enter dimensions from 1 to 6000 pixels.':'1 से 6000 पिक्सेल तक आयाम दर्ज करें।','Crop rectangle must be inside the original image.':'क्रॉप आयत मूल इमेज के भीतर होना चाहिए।','Enter a valid maximum width (1–6000).':'1 से 6000 के बीच वैध अधिकतम चौड़ाई दर्ज करें।','QR library did not load. Check your internet connection.':'QR लाइब्रेरी लोड नहीं हुई। इंटरनेट कनेक्शन जांचें।','Enter text or a URL first.':'पहले टेक्स्ट या URL दर्ज करें।','Please keep QR content under 2,000 characters.':'QR सामग्री 2,000 अक्षरों से कम रखें।','Could not generate this QR code.':'यह QR कोड नहीं बनाया जा सका।','The selected PDFs exceed the 80 MB combined processing limit. Choose fewer or smaller files.':'चुनी गई PDF फाइलें 80 MB की संयुक्त सीमा से अधिक हैं। कम या छोटी फाइलें चुनें।','Could not merge PDFs. Check files, encryption, available memory and internet connection.':'PDF फाइलें नहीं जुड़ सकीं। फाइलें, एन्क्रिप्शन, उपलब्ध मेमोरी और इंटरनेट जांचें।','Enter two real calendar dates.':'दो वास्तविक कैलेंडर तारीखें दर्ज करें।','Choose a real calendar date and enter a whole number of days (within ±100,000).':'वास्तविक कैलेंडर तारीख और दिनों की पूर्ण संख्या दर्ज करें (±100,000 के भीतर)।'
});
Object.assign(uiText.ur, {'All Tools & Categories':'تمام ٹولز اور زمرے','TOOLS LIBRARY':'ٹولز کی لائبریری','Browse the complete tool library and additional learning modules below.':'ٹولز کی مکمل لائبریری اور اضافی تعلیمی ماڈیولز دیکھیں۔'});
Object.assign(uiText.hi, {'All Tools & Categories':'सभी टूल और श्रेणियाँ','TOOLS LIBRARY':'टूल लाइब्रेरी','Browse the complete tool library and additional learning modules below.':'पूरी टूल लाइब्रेरी और अतिरिक्त शिक्षण मॉड्यूल देखें।'});

// Dashboard and expansion workspaces: shared language coverage.
Object.assign(uiText.ur,{
 'Your tools, all in one place.':'آپ کے تمام ٹولز، ایک ہی جگہ۔','Choose a tool to get started. Free to use, with no account required.':'شروع کرنے کے لیے کوئی ٹول منتخب کریں۔ مفت استعمال، اکاؤنٹ کی ضرورت نہیں۔','FREE TO USE':'مفت استعمال','Welcome to SSG SMART HUB!':'SSG SMART HUB میں خوش آمدید!','CREATE · EDIT · PLAN · LEARN · GROW':'بنائیں · ترمیم کریں · منصوبہ بنائیں · سیکھیں · ترقی کریں','QUICK ACCESS':'فوری رسائی','More Useful Tools':'مزید مفید ٹولز','View All Tools →':'تمام ٹولز دیکھیں →','QR Tools':'QR ٹولز','Create QR Codes':'QR کوڈ بنائیں','Agriculture & Farmers':'زراعت اور کسان','Farming Tips & Info':'کاشت کاری کی رہنمائی','News & Information':'خبریں اور معلومات','Latest News & Facts':'تازہ خبریں اور حقائق','Creator Studio':'کریئیٹر اسٹوڈیو','Social Media Content':'سوشل میڈیا مواد','7-Day Planner':'7 روزہ پلانر','Plan Your Week':'اپنے ہفتے کی منصوبہ بندی','Business Writer':'کاروباری تحریر','Write for your business':'اپنے کاروبار کے لیے لکھیں','Resume Builder':'ریزیومے بنانے والا','Build a Resume':'ریزیومے بنائیں','Idea Generator':'آئیڈیاز بنانے والا','Generate Ideas':'نئے آئیڈیاز بنائیں','More Tools & Learning':'مزید ٹولز اور سیکھنے کے وسائل','Trusted publishers':'معتبر خبر رساں ادارے','World news':'دنیا کی خبریں','Science':'سائنس','Technology':'ٹیکنالوجی','Business':'کاروبار','Environment':'ماحولیات','Education':'تعلیم','Sports':'کھیل','Health & daily life':'صحت اور روزمرہ زندگی','How to use this news desk':'اس نیوز ڈیسک کو کیسے استعمال کریں','Read news responsibly':'ذمہ داری سے خبریں پڑھیں','Mini quiz':'مختصر کوئز','Choose an answer to check your knowledge.':'اپنی معلومات جانچنے کے لیے جواب منتخب کریں۔','Soil health':'مٹی کی صحت','Water & irrigation':'پانی اور آبپاشی','Seeds & planting':'بیج اور کاشت','Plant nutrition':'پودوں کی غذائیت','Pests & diseases':'کیڑے اور بیماریاں','Crop planning':'فصل کی منصوبہ بندی','Harvest & storage':'کٹائی اور ذخیرہ','Trusted agricultural resources':'معتبر زرعی وسائل','Create my field notes':'میرے کھیت کے نوٹس بنائیں','Download notes':'نوٹس ڈاؤن لوڈ کریں','Select the checks completed on your farm, then create notes.':'اپنے فارم پر مکمل کیے گئے کام منتخب کریں، پھر نوٹس بنائیں۔','Correct! Nitrogen makes up about 78% of Earth’s dry atmosphere.':'درست! زمین کی خشک فضا میں تقریباً 78 فیصد نائٹروجن ہے۔','Not quite. The correct answer is nitrogen, at about 78% of Earth’s dry atmosphere.':'یہ درست نہیں۔ صحیح جواب نائٹروجن ہے، جو خشک فضا کا تقریباً 78 فیصد ہے۔','Enter a topic first.':'پہلے موضوع درج کریں۔','Create draft':'تحریر بنائیں','Build resume draft':'ریزیومے کا مسودہ بنائیں','Generate ideas':'آئیڈیاز بنائیں','Generate content':'مواد تیار کریں','Generate content ideas':'مواد کے آئیڈیاز بنائیں','Create bio ideas':'بائیو کے آئیڈیاز بنائیں','Build plan':'منصوبہ بنائیں','Copy draft':'تحریر کاپی کریں','Download plan':'منصوبہ ڈاؤن لوڈ کریں','Download ideas':'آئیڈیاز ڈاؤن لوڈ کریں','Download draft':'مسودہ ڈاؤن لوڈ کریں','Open →':'کھولیں →','Opened:':'کھولا گیا:'
});
Object.assign(uiText.hi,{
 'Your tools, all in one place.':'आपके सभी टूल, एक ही जगह।','Choose a tool to get started. Free to use, with no account required.':'शुरू करने के लिए कोई टूल चुनें। मुफ्त उपयोग, अकाउंट की जरूरत नहीं।','FREE TO USE':'मुफ्त उपयोग','Welcome to SSG SMART HUB!':'SSG SMART HUB में आपका स्वागत है!','CREATE · EDIT · PLAN · LEARN · GROW':'बनाएं · संपादित करें · योजना बनाएं · सीखें · आगे बढ़ें','QUICK ACCESS':'त्वरित पहुंच','More Useful Tools':'और उपयोगी टूल','View All Tools →':'सभी टूल देखें →','QR Tools':'QR टूल','Create QR Codes':'QR कोड बनाएं','Agriculture & Farmers':'कृषि और किसान','Farming Tips & Info':'खेती की जानकारी','News & Information':'समाचार और जानकारी','Latest News & Facts':'ताज़ा समाचार और तथ्य','Creator Studio':'क्रिएटर स्टूडियो','Social Media Content':'सोशल मीडिया सामग्री','7-Day Planner':'7-दिन प्लानर','Plan Your Week':'अपने सप्ताह की योजना बनाएं','Business Writer':'बिजनेस राइटर','Write for your business':'अपने व्यवसाय के लिए लिखें','Resume Builder':'रिज्यूमे बिल्डर','Build a Resume':'रिज्यूमे बनाएं','Idea Generator':'आइडिया जनरेटर','Generate Ideas':'आइडिया बनाएं','More Tools & Learning':'और टूल व सीखने के संसाधन','Trusted publishers':'विश्वसनीय प्रकाशक','World news':'विश्व समाचार','Science':'विज्ञान','Technology':'प्रौद्योगिकी','Business':'व्यवसाय','Environment':'पर्यावरण','Education':'शिक्षा','Sports':'खेल','Health & daily life':'स्वास्थ्य और दैनिक जीवन','How to use this news desk':'इस न्यूज़ डेस्क का उपयोग कैसे करें','Read news responsibly':'जिम्मेदारी से समाचार पढ़ें','Mini quiz':'छोटी प्रश्नोत्तरी','Choose an answer to check your knowledge.':'अपना ज्ञान जांचने के लिए उत्तर चुनें।','Soil health':'मिट्टी का स्वास्थ्य','Water & irrigation':'पानी और सिंचाई','Seeds & planting':'बीज और बुवाई','Plant nutrition':'पौधों का पोषण','Pests & diseases':'कीट और रोग','Crop planning':'फसल योजना','Harvest & storage':'कटाई और भंडारण','Trusted agricultural resources':'विश्वसनीय कृषि संसाधन','Create my field notes':'मेरे खेत के नोट्स बनाएं','Download notes':'नोट्स डाउनलोड करें','Select the checks completed on your farm, then create notes.':'अपने खेत में पूरे किए गए काम चुनें, फिर नोट्स बनाएं।','Correct! Nitrogen makes up about 78% of Earth’s dry atmosphere.':'सही! पृथ्वी के शुष्क वातावरण में लगभग 78 प्रतिशत नाइट्रोजन है।','Not quite. The correct answer is nitrogen, at about 78% of Earth’s dry atmosphere.':'यह सही नहीं है। सही उत्तर नाइट्रोजन है, जो शुष्क वातावरण का लगभग 78 प्रतिशत है।','Enter a topic first.':'पहले विषय दर्ज करें।','Create draft':'ड्राफ्ट बनाएं','Build resume draft':'रिज्यूमे ड्राफ्ट बनाएं','Generate ideas':'आइडिया बनाएं','Generate content':'सामग्री बनाएं','Generate content ideas':'सामग्री के आइडिया बनाएं','Create bio ideas':'बायो के आइडिया बनाएं','Build plan':'योजना बनाएं','Copy draft':'ड्राफ्ट कॉपी करें','Download plan':'योजना डाउनलोड करें','Download ideas':'आइडिया डाउनलोड करें','Download draft':'ड्राफ्ट डाउनलोड करें','Open →':'खोलें →','Opened:':'खोला गया:'
});


// Detailed lesson, news and form copy used by dynamically rendered workspaces.
Object.assign(uiText.ur,{
 'Choose your country':'اپنا ملک منتخب کریں','Crop or farm activity (optional)':'فصل یا زرعی سرگرمی (اختیاری)','e.g. wheat, rice, tomatoes, orchard':'مثلاً گندم، چاول، ٹماٹر، باغ','Country selection helps you find official regional resources; it does not generate a live crop calendar or local diagnosis.':'ملک منتخب کرنے سے سرکاری علاقائی وسائل ملتے ہیں؛ یہ تازہ فصل کیلنڈر یا مقامی تشخیص فراہم نہیں کرتا۔','Farmer\'s field checklist':'کسان کی کھیت چیک لسٹ','Soil condition and drainage checked':'مٹی کی حالت اور نکاسی چیک کی','Seed label, variety and expiry checked':'بیج کا لیبل، قسم اور میعاد چیک کی','Irrigation source and water quality reviewed':'آبپاشی کے ذریعہ اور پانی کا معیار دیکھا','Crop inspected for pests and disease symptoms':'فصل میں کیڑوں اور بیماری کی علامات دیکھیں','Weather and local advisory checked':'موسم اور مقامی ہدایات چیک کیں','Learn by topic':'موضوع کے لحاظ سے سیکھیں','Official and research-based resources for Pakistan.':'پاکستان کے لیے سرکاری اور تحقیقی وسائل۔','Do not apply amendments or fertiliser rates based on guesswork; use test results and local extension advice.':'اندازے سے مٹی کی اصلاح یا کھاد کی مقدار استعمال نہ کریں؛ ٹیسٹ کے نتائج اور مقامی زرعی مشورہ لیں۔','Healthy soil supports strong roots, water movement and nutrient availability.':'صحت مند مٹی مضبوط جڑوں، پانی کی نقل و حرکت اور غذائی اجزا کی دستیابی میں مدد دیتی ہے۔','Test representative soil samples through a recognised local laboratory.':'مٹی کے نمائندہ نمونے کسی مستند مقامی لیبارٹری سے ٹیسٹ کروائیں۔','Check drainage, salinity, pH and organic matter where tests are available.':'جہاں ٹیسٹ دستیاب ہوں وہاں نکاسی، نمکیات، pH اور نامیاتی مادے کو چیک کریں۔','Use crop rotation, residue management and suitable organic matter to support soil structure.':'مٹی کی ساخت بہتر رکھنے کے لیے فصلوں کی گردش، باقیات کا انتظام اور مناسب نامیاتی مادہ استعمال کریں۔','Efficient irrigation aims to supply the crop root zone without unnecessary losses.':'موثر آبپاشی کا مقصد غیر ضروری ضیاع کے بغیر فصل کی جڑوں تک پانی پہنچانا ہے۔','Check the field for uneven wetting, leaks, runoff and waterlogging.':'کھیت میں پانی کی غیر یکساں ترسیل، رساؤ، بہاؤ اور پانی کھڑا ہونے کی جانچ کریں۔','Where suitable, consider drip or sprinkler systems and maintain filters and lines.':'موزوں ہونے پر ڈرپ یا اسپرنکلر نظام پر غور کریں اور فلٹر و پائپ لائن کی دیکھ بھال کریں۔','Irrigate according to crop stage, soil moisture and local weather guidance.':'فصل کے مرحلے، مٹی کی نمی اور مقامی موسمی ہدایات کے مطابق آبپاشی کریں۔','Water needs vary by crop, soil, growth stage and climate. Avoid fixed schedules copied from another region.':'پانی کی ضرورت فصل، مٹی، نشوونما کے مرحلے اور آب و ہوا کے مطابق بدلتی ہے۔ دوسرے علاقے کا مقررہ شیڈول نقل نہ کریں۔','Business & economy':'کاروبار اور معیشت','Environment & climate':'ماحولیات اور آب و ہوا','Education & learning':'تعلیم اور سیکھنا','External publisher pages may use their own cookies, subscriptions or advertising. Links open in a new tab.':'بیرونی ناشرین کے صفحات اپنی کوکیز، سبسکرپشن یا اشتہارات استعمال کر سکتے ہیں۔ لنکس نئے ٹیب میں کھلتے ہیں۔','Check when the article was published and last updated.':'مضمون کی اشاعت اور آخری تازہ کاری کی تاریخ دیکھیں۔','Compare important claims with a second reliable source.':'اہم دعووں کا کسی دوسرے معتبر ذریعے سے موازنہ کریں۔','Look for original documents, named sources and clear evidence.':'اصل دستاویزات، واضح نام والے ذرائع اور ثبوت تلاش کریں۔','Do not forward alarming claims before verifying them.':'پریشان کن دعووں کی تصدیق کیے بغیر انہیں آگے نہ بھیجیں۔','Which gas makes up the largest share of Earth\'s atmosphere?':'زمین کی فضا میں سب سے زیادہ مقدار کس گیس کی ہے؟','Product or service (needed for descriptions and promotions)':'پروڈکٹ یا سروس (تفصیل اور تشہیر کے لیے ضروری)','Main customer benefit (needed for descriptions and promotions)':'صارف کے لیے بنیادی فائدہ (تفصیل اور تشہیر کے لیے ضروری)','Draft type':'تحریر کی قسم','Product description':'پروڈکٹ کی تفصیل','Promotional post':'تشہیری پوسٹ','Customer thank-you':'صارف کا شکریہ','Polite delay response':'تاخیر کا مؤدبانہ جواب','Full name':'پورا نام','Target role':'مطلوبہ عہدہ','Skills (comma separated)':'مہارتیں (کاما سے الگ کریں)','Experience and education':'تجربہ اور تعلیم','Topic or audience':'موضوع یا سامعین','Your topic or business':'آپ کا موضوع یا کاروبار','Enter accurate experience and education details. If you are new to work, describe relevant education, projects or training.':'اپنے درست تجربے اور تعلیم کی تفصیلات لکھیں۔ اگر آپ نئے ہیں تو متعلقہ تعلیم، منصوبوں یا تربیت کی وضاحت کریں۔','Review every detail. This tool does not invent qualifications or guarantee employment.':'ہر تفصیل کا جائزہ لیں۔ یہ ٹول قابلیت خود سے نہیں بناتا اور ملازمت کی ضمانت نہیں دیتا۔'
});
Object.assign(uiText.hi,{
 'Choose your country':'अपना देश चुनें','Crop or farm activity (optional)':'फसल या खेती की गतिविधि (वैकल्पिक)','e.g. wheat, rice, tomatoes, orchard':'जैसे गेहूं, चावल, टमाटर, बाग','Country selection helps you find official regional resources; it does not generate a live crop calendar or local diagnosis.':'देश चुनने से आधिकारिक क्षेत्रीय संसाधन मिलते हैं; यह लाइव फसल कैलेंडर या स्थानीय निदान नहीं देता।','Farmer\'s field checklist':'किसान की खेत चेकलिस्ट','Soil condition and drainage checked':'मिट्टी और जल निकासी जांची','Seed label, variety and expiry checked':'बीज का लेबल, किस्म और समाप्ति जांची','Irrigation source and water quality reviewed':'सिंचाई स्रोत और पानी की गुणवत्ता देखी','Crop inspected for pests and disease symptoms':'फसल में कीट और रोग के लक्षण देखे','Weather and local advisory checked':'मौसम और स्थानीय सलाह जांची','Learn by topic':'विषय के अनुसार सीखें','Official and research-based resources for Pakistan.':'पाकिस्तान के लिए आधिकारिक और शोध-आधारित संसाधन।','Do not apply amendments or fertiliser rates based on guesswork; use test results and local extension advice.':'अनुमान से मिट्टी सुधार या उर्वरक मात्रा न डालें; जांच परिणाम और स्थानीय कृषि सलाह लें।','Healthy soil supports strong roots, water movement and nutrient availability.':'स्वस्थ मिट्टी मजबूत जड़ों, पानी के प्रवाह और पोषक तत्वों की उपलब्धता में मदद करती है।','Test representative soil samples through a recognised local laboratory.':'मिट्टी के नमूनों की मान्यता प्राप्त स्थानीय प्रयोगशाला में जांच कराएं।','Check drainage, salinity, pH and organic matter where tests are available.':'जहां जांच उपलब्ध हो वहां जल निकासी, लवणता, pH और जैविक पदार्थ जांचें।','Use crop rotation, residue management and suitable organic matter to support soil structure.':'मिट्टी की संरचना सुधारने के लिए फसल चक्र, अवशेष प्रबंधन और उपयुक्त जैविक पदार्थ अपनाएं।','Efficient irrigation aims to supply the crop root zone without unnecessary losses.':'कुशल सिंचाई का लक्ष्य अनावश्यक नुकसान के बिना जड़ों तक पानी पहुंचाना है।','Check the field for uneven wetting, leaks, runoff and waterlogging.':'खेत में असमान सिंचाई, रिसाव, बहाव और जलभराव जांचें।','Where suitable, consider drip or sprinkler systems and maintain filters and lines.':'उपयुक्त होने पर ड्रिप या स्प्रिंकलर प्रणाली अपनाएं और फिल्टर व पाइप की देखभाल करें।','Irrigate according to crop stage, soil moisture and local weather guidance.':'फसल के चरण, मिट्टी की नमी और स्थानीय मौसम सलाह के अनुसार सिंचाई करें।','Water needs vary by crop, soil, growth stage and climate. Avoid fixed schedules copied from another region.':'पानी की जरूरत फसल, मिट्टी, विकास चरण और जलवायु के अनुसार बदलती है। दूसरे क्षेत्र का तय कार्यक्रम न अपनाएं।','Business & economy':'व्यापार और अर्थव्यवस्था','Environment & climate':'पर्यावरण और जलवायु','Education & learning':'शिक्षा और सीखना','External publisher pages may use their own cookies, subscriptions or advertising. Links open in a new tab.':'बाहरी प्रकाशक अपने कुकी, सदस्यता या विज्ञापन इस्तेमाल कर सकते हैं। लिंक नए टैब में खुलते हैं।','Check when the article was published and last updated.':'लेख के प्रकाशन और अंतिम अपडेट की तारीख देखें।','Compare important claims with a second reliable source.':'महत्वपूर्ण दावों की दूसरे विश्वसनीय स्रोत से तुलना करें।','Look for original documents, named sources and clear evidence.':'मूल दस्तावेज़, नामित स्रोत और स्पष्ट प्रमाण देखें।','Do not forward alarming claims before verifying them.':'चिंताजनक दावों की पुष्टि किए बिना आगे न भेजें।','Which gas makes up the largest share of Earth\'s atmosphere?':'पृथ्वी के वायुमंडल में सबसे अधिक कौन सी गैस है?','Product or service (needed for descriptions and promotions)':'उत्पाद या सेवा (विवरण और प्रचार के लिए जरूरी)','Main customer benefit (needed for descriptions and promotions)':'ग्राहक के लिए मुख्य लाभ (विवरण और प्रचार के लिए जरूरी)','Draft type':'ड्राफ्ट का प्रकार','Product description':'उत्पाद विवरण','Promotional post':'प्रचार पोस्ट','Customer thank-you':'ग्राहक को धन्यवाद','Polite delay response':'विनम्र देरी का जवाब','Full name':'पूरा नाम','Target role':'लक्षित पद','Skills (comma separated)':'कौशल (कॉमा से अलग करें)','Experience and education':'अनुभव और शिक्षा','Topic or audience':'विषय या दर्शक','Your topic or business':'आपका विषय या व्यवसाय','Enter accurate experience and education details. If you are new to work, describe relevant education, projects or training.':'अपने सही अनुभव और शिक्षा का विवरण दें। यदि आप काम में नए हैं, तो संबंधित शिक्षा, प्रोजेक्ट या प्रशिक्षण लिखें।','Review every detail. This tool does not invent qualifications or guarantee employment.':'हर विवरण जांचें। यह टूल योग्यता नहीं गढ़ता और नौकरी की गारंटी नहीं देता।'
});


// Remaining agriculture lessons and all news category summaries.
Object.assign(uiText.ur,{
 'Good establishment begins with suitable, healthy seed and locally appropriate planting decisions.':'اچھی فصل کا آغاز صحت مند موزوں بیج اور مقامی حالات کے مطابق کاشت کے فیصلوں سے ہوتا ہے۔','Choose a locally recommended variety for your climate, soil and growing season.':'اپنی آب و ہوا، مٹی اور موسم کے مطابق مقامی طور پر تجویز کردہ قسم منتخب کریں۔','Check certified seed labels, lot details, germination information and expiry.':'تصدیق شدہ بیج کا لیبل، لاٹ کی تفصیل، اگاؤ کی معلومات اور میعاد چیک کریں۔','Prepare a suitable seedbed and follow the local recommended planting depth and spacing.':'مناسب بیج بستر تیار کریں اور مقامی طور پر تجویز کردہ گہرائی اور فاصلہ اپنائیں۔','Do not rely on an unverified seed seller or a planting date from a different district.':'غیر تصدیق شدہ بیج فروش یا دوسرے ضلع کی کاشت کی تاریخ پر انحصار نہ کریں۔','Balanced plant nutrition starts with understanding soil and crop requirements.':'متوازن غذائیت کے لیے مٹی اور فصل کی ضروریات سمجھنا ضروری ہے۔','Use soil or plant analysis where available before choosing fertiliser.':'کھاد منتخب کرنے سے پہلے جہاں ممکن ہو مٹی یا پودے کا تجزیہ کروائیں۔','Consider organic matter and balanced nutrient management as part of the whole farm plan.':'پورے فارم کے منصوبے میں نامیاتی مادے اور متوازن غذائی انتظام کو شامل کریں۔','Keep fertiliser dry, labelled and safely stored away from children, animals and water.':'کھاد کو خشک، لیبل کے ساتھ اور بچوں، جانوروں اور پانی سے دور محفوظ رکھیں۔','This learning tool does not prescribe fertiliser brands, quantities or application rates.':'یہ تعلیمی ٹول کھاد کے برانڈ، مقدار یا استعمال کی شرح تجویز نہیں کرتا۔','Regular field scouting helps identify problems early and supports safer decisions.':'کھیت کا باقاعدہ معائنہ مسائل کی جلد شناخت اور محفوظ فیصلوں میں مدد دیتا ہے۔','Inspect both sides of leaves, stems, roots and nearby plants; record affected areas.':'پتوں کے دونوں رخ، تنوں، جڑوں اور قریبی پودوں کا معائنہ کریں؛ متاثرہ حصے نوٹ کریں۔','Compare symptoms with trusted local extension guidance before deciding what caused them.':'وجہ طے کرنے سے پہلے علامات کا معتبر مقامی زرعی رہنمائی سے موازنہ کریں۔','Use prevention, field hygiene, resistant varieties and integrated pest management where suitable.':'جہاں مناسب ہو بچاؤ، کھیت کی صفائی، مزاحم اقسام اور مربوط انسدادِ کیڑہ انتظام اپنائیں۔','Never guess a pesticide dose or mix products. Follow the registered product label and local agricultural authority.':'کیڑے مار دوا کی مقدار کا اندازہ نہ لگائیں اور مصنوعات نہ ملائیں۔ رجسٹرڈ لیبل اور مقامی زرعی ادارے کی ہدایات پر عمل کریں۔','Crop calendars depend on location, elevation, water availability and seasonal conditions.':'فصلوں کا کیلنڈر مقام، بلندی، پانی کی دستیابی اور موسمی حالات پر منحصر ہوتا ہے۔','Confirm the current sowing and harvesting window with your district agriculture department.':'موجودہ بوائی اور کٹائی کا وقت اپنے ضلعی محکمہ زراعت سے تصدیق کریں۔','Plan land preparation, seed availability, irrigation, labour and storage before planting.':'کاشت سے پہلے زمین کی تیاری، بیج، آبپاشی، مزدوری اور ذخیرہ کرنے کی منصوبہ بندی کریں۔','Re-check official weather and pest advisories during the growing season.':'فصل کے موسم میں سرکاری موسمی اور کیڑوں سے متعلق ہدایات دوبارہ چیک کریں۔','No fixed month-by-month calendar is shown here because planting windows differ by region and year.':'یہاں ماہ بہ ماہ مقررہ کیلنڈر نہیں دیا گیا کیونکہ کاشت کا وقت علاقے اور سال کے مطابق بدلتا ہے۔','Careful harvesting and storage protect quality and reduce avoidable post-harvest losses.':'احتیاط سے کٹائی اور ذخیرہ معیار کو محفوظ رکھتے اور بعد از برداشت نقصان کم کرتے ہیں۔','Harvest at the locally recommended maturity stage and avoid unnecessary crop damage.':'مقامی طور پر تجویز کردہ پختگی پر کٹائی کریں اور فصل کو غیر ضروری نقصان سے بچائیں۔','Dry produce to safe crop-specific storage moisture levels using recognised guidance.':'مستند رہنمائی کے مطابق پیداوار کو فصل کے لحاظ سے محفوظ نمی کی سطح تک خشک کریں۔','Keep stores clean, dry, ventilated as appropriate, and protected from pests and rodents.':'ذخیرہ گاہ صاف، خشک، مناسب ہوادار اور کیڑوں و چوہوں سے محفوظ رکھیں۔','Storage moisture and handling requirements vary by crop; confirm the correct standard with an official source.':'ذخیرہ کرنے کی نمی اور سنبھالنے کے تقاضے فصل کے مطابق بدلتے ہیں؛ سرکاری ذریعے سے درست معیار معلوم کریں۔',
 'International reporting and updates from established news organisations.':'معروف خبر رساں اداروں سے بین الاقوامی خبریں اور تازہ معلومات۔','Research, space, nature and scientific discoveries. Read original research carefully and distinguish studies from headlines.':'تحقیق، خلا، فطرت اور سائنسی دریافتیں۔ اصل تحقیق غور سے پڑھیں اور مطالعات کو سرخیوں سے الگ سمجھیں۔','Technology research, digital innovation and cyber-safety information.':'ٹیکنالوجی کی تحقیق، ڈیجیٹل جدت اور سائبر تحفظ کی معلومات۔','Economic developments, policy updates and international development information.':'معاشی پیش رفت، پالیسی اپ ڈیٹس اور بین الاقوامی ترقی کی معلومات۔','Climate, weather, biodiversity and environmental reporting from international organisations.':'بین الاقوامی اداروں سے آب و ہوا، موسم، حیاتیاتی تنوع اور ماحولیات کی خبریں۔','Education policy, learning opportunities and child-focused education information.':'تعلیمی پالیسی، سیکھنے کے مواقع اور بچوں کی تعلیم سے متعلق معلومات۔','Sports organisation updates, competition information and official announcements.':'کھیلوں کی تنظیموں کی اپ ڈیٹس، مقابلوں کی معلومات اور سرکاری اعلانات۔','Public health guidance and practical safety information. For personal medical advice, consult a qualified professional.':'عوامی صحت کی رہنمائی اور عملی حفاظتی معلومات۔ ذاتی طبی مشورے کے لیے مستند ماہر سے رجوع کریں۔'
});
Object.assign(uiText.hi,{
 'Good establishment begins with suitable, healthy seed and locally appropriate planting decisions.':'अच्छी फसल की शुरुआत स्वस्थ बीज और स्थानीय परिस्थितियों के अनुसार बुवाई के फैसलों से होती है।','Choose a locally recommended variety for your climate, soil and growing season.':'अपनी जलवायु, मिट्टी और मौसम के लिए स्थानीय रूप से सुझाई गई किस्म चुनें।','Check certified seed labels, lot details, germination information and expiry.':'प्रमाणित बीज का लेबल, बैच विवरण, अंकुरण जानकारी और समाप्ति जांचें।','Prepare a suitable seedbed and follow the local recommended planting depth and spacing.':'उपयुक्त बीज क्यारी तैयार करें और स्थानीय रूप से सुझाई गई गहराई व दूरी अपनाएं।','Do not rely on an unverified seed seller or a planting date from a different district.':'असत्यापित बीज विक्रेता या दूसरे जिले की बुवाई तारीख पर भरोसा न करें।','Balanced plant nutrition starts with understanding soil and crop requirements.':'संतुलित पौध पोषण मिट्टी और फसल की जरूरत समझने से शुरू होता है।','Use soil or plant analysis where available before choosing fertiliser.':'उर्वरक चुनने से पहले जहां संभव हो मिट्टी या पौधे की जांच कराएं।','Consider organic matter and balanced nutrient management as part of the whole farm plan.':'पूरी खेत योजना में जैविक पदार्थ और संतुलित पोषक प्रबंधन शामिल करें।','Keep fertiliser dry, labelled and safely stored away from children, animals and water.':'उर्वरक को सूखा, लेबल सहित और बच्चों, पशुओं व पानी से दूर सुरक्षित रखें।','This learning tool does not prescribe fertiliser brands, quantities or application rates.':'यह शिक्षण टूल उर्वरक ब्रांड, मात्रा या उपयोग दर निर्धारित नहीं करता।','Regular field scouting helps identify problems early and supports safer decisions.':'खेत का नियमित निरीक्षण समस्याओं की जल्दी पहचान और सुरक्षित फैसलों में मदद करता है।','Inspect both sides of leaves, stems, roots and nearby plants; record affected areas.':'पत्तियों के दोनों तरफ, तनों, जड़ों और पास के पौधों की जांच करें; प्रभावित हिस्से लिखें।','Compare symptoms with trusted local extension guidance before deciding what caused them.':'कारण तय करने से पहले लक्षणों की विश्वसनीय स्थानीय कृषि सलाह से तुलना करें।','Use prevention, field hygiene, resistant varieties and integrated pest management where suitable.':'जहां उपयुक्त हो रोकथाम, खेत की सफाई, प्रतिरोधी किस्में और एकीकृत कीट प्रबंधन अपनाएं।','Never guess a pesticide dose or mix products. Follow the registered product label and local agricultural authority.':'कीटनाशक की मात्रा का अनुमान न लगाएं और उत्पाद न मिलाएं। पंजीकृत लेबल और स्थानीय कृषि प्राधिकरण के निर्देश मानें।','Crop calendars depend on location, elevation, water availability and seasonal conditions.':'फसल कैलेंडर स्थान, ऊंचाई, पानी की उपलब्धता और मौसमी परिस्थितियों पर निर्भर करता है।','Confirm the current sowing and harvesting window with your district agriculture department.':'वर्तमान बुवाई और कटाई का समय अपने जिला कृषि विभाग से पक्का करें।','Plan land preparation, seed availability, irrigation, labour and storage before planting.':'बुवाई से पहले भूमि तैयारी, बीज, सिंचाई, मजदूर और भंडारण की योजना बनाएं।','Re-check official weather and pest advisories during the growing season.':'फसल के मौसम में आधिकारिक मौसम और कीट सलाह फिर से जांचें।','No fixed month-by-month calendar is shown here because planting windows differ by region and year.':'यहां तय महीनेवार कैलेंडर नहीं है क्योंकि बुवाई का समय क्षेत्र और वर्ष के अनुसार बदलता है।','Careful harvesting and storage protect quality and reduce avoidable post-harvest losses.':'सावधानी से कटाई और भंडारण गुणवत्ता बचाते और कटाई के बाद नुकसान घटाते हैं।','Harvest at the locally recommended maturity stage and avoid unnecessary crop damage.':'स्थानीय रूप से सुझाई गई परिपक्वता पर कटाई करें और फसल को अनावश्यक नुकसान से बचाएं।','Dry produce to safe crop-specific storage moisture levels using recognised guidance.':'मान्य सलाह के अनुसार उपज को फसल-विशिष्ट सुरक्षित नमी स्तर तक सुखाएं।','Keep stores clean, dry, ventilated as appropriate, and protected from pests and rodents.':'भंडार को साफ, सूखा, उचित हवादार और कीटों व चूहों से सुरक्षित रखें।','Storage moisture and handling requirements vary by crop; confirm the correct standard with an official source.':'भंडारण की नमी और संभाल की जरूरत फसल के अनुसार बदलती है; सही मानक आधिकारिक स्रोत से जांचें।',
 'International reporting and updates from established news organisations.':'प्रमुख समाचार संस्थानों से अंतरराष्ट्रीय रिपोर्ट और अपडेट।','Research, space, nature and scientific discoveries. Read original research carefully and distinguish studies from headlines.':'शोध, अंतरिक्ष, प्रकृति और वैज्ञानिक खोजें। मूल शोध ध्यान से पढ़ें और अध्ययन को सुर्खियों से अलग समझें।','Technology research, digital innovation and cyber-safety information.':'प्रौद्योगिकी शोध, डिजिटल नवाचार और साइबर सुरक्षा की जानकारी।','Economic developments, policy updates and international development information.':'आर्थिक घटनाक्रम, नीति अपडेट और अंतरराष्ट्रीय विकास की जानकारी।','Climate, weather, biodiversity and environmental reporting from international organisations.':'अंतरराष्ट्रीय संगठनों से जलवायु, मौसम, जैव विविधता और पर्यावरण रिपोर्ट।','Education policy, learning opportunities and child-focused education information.':'शिक्षा नीति, सीखने के अवसर और बच्चों की शिक्षा की जानकारी।','Sports organisation updates, competition information and official announcements.':'खेल संगठनों के अपडेट, प्रतियोगिता जानकारी और आधिकारिक घोषणाएं।','Public health guidance and practical safety information. For personal medical advice, consult a qualified professional.':'सार्वजनिक स्वास्थ्य मार्गदर्शन और व्यावहारिक सुरक्षा जानकारी। व्यक्तिगत चिकित्सा सलाह के लिए योग्य विशेषज्ञ से मिलें।'
});


// Complete labels for the compact dashboard and every visible tool workspace.
Object.assign(uiText.ur,{
 'Your tools, all in one place.':'آپ کے تمام ٹولز، ایک ہی جگہ۔','Choose a tool to get started. Free to use, with no account required.':'شروع کرنے کے لیے کوئی ٹول منتخب کریں۔ مفت استعمال، اکاؤنٹ کی ضرورت نہیں۔','FREE TO USE':'مفت استعمال','✨ CREATE · EDIT · PLAN · LEARN · GROW ✨':'✨ بنائیں · ترمیم کریں · منصوبہ بنائیں · سیکھیں · ترقی کریں ✨','👋 Welcome to SSG SMART HUB!':'👋 SSG SMART HUB میں خوش آمدید!','Choose a tool below to get started. Work smart, save time!':'شروع کرنے کے لیے نیچے کوئی ٹول منتخب کریں۔ سمجھداری سے کام کریں، وقت بچائیں!','Find a tool or feature':'ٹول یا فیچر تلاش کریں','Try: resize image, merge PDF, QR code, farming, creator, CV...':'مثلاً تصویر کا سائز، PDF جوڑیں، QR کوڈ، زراعت، تخلیق، CV...','Search by tool name or task':'ٹول کے نام یا کام سے تلاش کریں','Clear':'صاف کریں','IMAGE WORKSPACE':'تصویر کا ورک اسپیس','DOCUMENT WORKSPACE':'دستاویز کا ورک اسپیس','Resize, compress, convert, crop and edit images manually.':'تصویر کا سائز بدلیں، کمپریس، فارمیٹ تبدیل، کراپ اور دستی تدوین کریں۔','View PDF details, merge files, extract pages and print.':'PDF کی تفصیل دیکھیں، فائلیں جوڑیں، صفحات نکالیں اور پرنٹ کریں۔','Open Image Tools':'امیج ٹولز کھولیں','Open PDF Tools':'PDF ٹولز کھولیں','Open Image Tools →':'امیج ٹولز کھولیں →','Open PDF Tools →':'PDF ٹولز کھولیں →','More Useful Tools':'مزید مفید ٹولز','View All Tools →':'تمام ٹولز دیکھیں →','QR Tools':'QR ٹولز','Create QR Codes':'QR کوڈ بنائیں','Agriculture & Farmers':'زراعت اور کسان','Farming Tips & Info':'کاشتکاری کی تجاویز اور معلومات','News & Information':'خبریں اور معلومات','Latest News & Facts':'خبریں اور حقائق','Creator Studio':'کریئیٹر اسٹوڈیو','Social Media Content':'سوشل میڈیا مواد','7-Day Planner':'سات روزہ منصوبہ','Plan Your Week':'اپنے ہفتے کی منصوبہ بندی','Business Writer':'کاروباری تحریر','Write Business Content':'کاروباری مواد لکھیں','Resume Builder':'ریزیومے بنائیں','Create Your CV':'اپنا CV بنائیں','Idea Generator':'آئیڈیا جنریٹر','Get New Ideas':'نئے خیالات حاصل کریں','All Tools & Categories':'تمام ٹولز اور زمرے','More Tools & Learning':'مزید ٹولز اور سیکھنے کے وسائل','More Tools · Learn · Explore':'مزید ٹولز · سیکھیں · دریافت کریں','Find a tool or feature':'ٹول یا فیچر تلاش کریں',
 'Text or website URL':'متن یا ویب سائٹ کا لنک','Output size':'آؤٹ پٹ سائز','Generate QR':'QR بنائیں','Generated QR code':'تیار کردہ QR کوڈ','Your QR code will appear here.':'آپ کا QR کوڈ یہاں ظاہر ہوگا۔','Verify QR content':'QR کا مواد تصدیق کریں','Scan a QR image to read its real content':'QR تصویر اسکین کرکے اصل مواد پڑھیں','Upload a QR screenshot or photo':'QR کا اسکرین شاٹ یا تصویر اپ لوڈ کریں','Scan uploaded QR':'اپ لوڈ شدہ QR اسکین کریں','Combine photos into one PDF':'تصاویر کو ایک PDF میں جوڑیں','Select multiple JPG, PNG or WebP images':'متعدد JPG، PNG یا WebP تصاویر منتخب کریں','PDF page layout':'PDF صفحے کی ترتیب','Fit each photo to its own page':'ہر تصویر کو اپنے صفحے پر فٹ کریں','A4 pages':'A4 صفحات','Combine photos & download PDF':'تصاویر جوڑیں اور PDF ڈاؤن لوڈ کریں','Each photo is placed on a separate page in one PDF. Up to 10 images and 80 MB combined.':'ہر تصویر ایک ہی PDF کے الگ صفحے پر ہوگی۔ زیادہ سے زیادہ 10 تصاویر اور مجموعی 80 MB۔','Choose up to 10 images at a time.':'ایک وقت میں 10 تک تصاویر منتخب کریں۔'
});
Object.assign(uiText.hi,{
 'Your tools, all in one place.':'आपके सभी टूल, एक ही जगह।','Choose a tool to get started. Free to use, with no account required.':'शुरू करने के लिए कोई टूल चुनें। मुफ्त उपयोग, अकाउंट की जरूरत नहीं।','FREE TO USE':'मुफ्त उपयोग','✨ CREATE · EDIT · PLAN · LEARN · GROW ✨':'✨ बनाएं · एडिट करें · योजना बनाएं · सीखें · आगे बढ़ें ✨','👋 Welcome to SSG SMART HUB!':'👋 SSG SMART HUB में आपका स्वागत है!','Choose a tool below to get started. Work smart, save time!':'शुरू करने के लिए नीचे कोई टूल चुनें। स्मार्ट काम करें, समय बचाएं!','Find a tool or feature':'टूल या सुविधा खोजें','Try: resize image, merge PDF, QR code, farming, creator, CV...':'जैसे इमेज आकार, PDF जोड़ें, QR कोड, खेती, क्रिएटर, CV...','Search by tool name or task':'टूल के नाम या काम से खोजें','Clear':'साफ करें','IMAGE WORKSPACE':'इमेज वर्कस्पेस','DOCUMENT WORKSPACE':'डॉक्यूमेंट वर्कस्पेस','Resize, compress, convert, crop and edit images manually.':'इमेज का आकार बदलें, कंप्रेस, कन्वर्ट, क्रॉप और मैनुअल एडिट करें।','View PDF details, merge files, extract pages and print.':'PDF विवरण देखें, फाइलें जोड़ें, पेज निकालें और प्रिंट करें।','Open Image Tools':'इमेज टूल खोलें','Open PDF Tools':'PDF टूल खोलें','Open Image Tools →':'इमेज टूल खोलें →','Open PDF Tools →':'PDF टूल खोलें →','More Useful Tools':'और उपयोगी टूल','View All Tools →':'सभी टूल देखें →','QR Tools':'QR टूल','Create QR Codes':'QR कोड बनाएं','Agriculture & Farmers':'कृषि और किसान','Farming Tips & Info':'खेती की सलाह और जानकारी','News & Information':'समाचार और जानकारी','Latest News & Facts':'समाचार और तथ्य','Creator Studio':'क्रिएटर स्टूडियो','Social Media Content':'सोशल मीडिया सामग्री','7-Day Planner':'7-दिन की योजना','Plan Your Week':'अपने सप्ताह की योजना','Business Writer':'बिजनेस राइटर','Write Business Content':'व्यावसायिक सामग्री लिखें','Resume Builder':'रिज्यूमे बिल्डर','Create Your CV':'अपना CV बनाएं','Idea Generator':'आइडिया जनरेटर','Get New Ideas':'नए विचार पाएं','All Tools & Categories':'सभी टूल और श्रेणियां','More Tools & Learning':'और टूल व सीखने के संसाधन','More Tools · Learn · Explore':'और टूल · सीखें · खोजें','Find a tool or feature':'टूल या सुविधा खोजें',
 'Text or website URL':'टेक्स्ट या वेबसाइट URL','Output size':'आउटपुट आकार','Generate QR':'QR बनाएं','Generated QR code':'बनाया गया QR कोड','Your QR code will appear here.':'आपका QR कोड यहां दिखाई देगा।','Verify QR content':'QR सामग्री सत्यापित करें','Scan a QR image to read its real content':'QR इमेज स्कैन करके असली सामग्री पढ़ें','Upload a QR screenshot or photo':'QR स्क्रीनशॉट या फोटो अपलोड करें','Scan uploaded QR':'अपलोड किया QR स्कैन करें','Combine photos into one PDF':'फोटो को एक PDF में जोड़ें','Select multiple JPG, PNG or WebP images':'कई JPG, PNG या WebP फोटो चुनें','PDF page layout':'PDF पेज लेआउट','Fit each photo to its own page':'हर फोटो को अपने पेज पर फिट करें','A4 pages':'A4 पेज','Combine photos & download PDF':'फोटो जोड़ें और PDF डाउनलोड करें','Each photo is placed on a separate page in one PDF. Up to 10 images and 80 MB combined.':'हर फोटो एक PDF के अलग पेज पर होगा। अधिकतम 10 फोटो और कुल 80 MB।','Choose up to 10 images at a time.':'एक बार में 10 तक फोटो चुनें।'
});


// Final UI coverage for image editing, PDF operations, QR scanning and navigation.
Object.assign(uiText.ur,{
 'Image Tools':'امیج ٹولز','PDF Tools':'پی ڈی ایف ٹولز','QR Code Generator':'کیو آر کوڈ جنریٹر','QR Code Studio':'کیو آر کوڈ اسٹوڈیو','1. Choose an image':'1۔ تصویر منتخب کریں','2. Adjust and export':'2۔ سیٹنگ کریں اور ایکسپورٹ کریں','Upload JPG, PNG or WebP (max 25 MB)':'JPG، PNG یا WebP اپ لوڈ کریں (زیادہ سے زیادہ 25 MB)','Width (px)':'چوڑائی (پکسل)','Height (px)':'اونچائی (پکسل)','Keep aspect ratio':'تصویر کا تناسب برقرار رکھیں','Maximum width (optional)':'زیادہ سے زیادہ چوڑائی (اختیاری)','Crop by entering the rectangle position and size in pixels.':'کراپ کے لیے جگہ اور سائز پکسل میں درج کریں۔','Process Image':'تصویر پر عمل کریں','Processed image will appear here.':'تیار شدہ تصویر یہاں نظر آئے گی۔','Your image preview will appear here.':'آپ کی تصویر کا پیش منظر یہاں نظر آئے گا۔','Choose image for background editing':'پس منظر کی تدوین کے لیے تصویر منتخب کریں','Manual Background Editor':'دستی پس منظر ایڈیٹر','Erase Brush':'مٹانے والا برش','Restore Brush':'بحال کرنے والا برش','Manual Color Brush':'دستی رنگ برش','Brush size':'برش کا سائز','Zoom':'زوم','Reset Zoom':'زوم ری سیٹ کریں','Background color':'پس منظر کا رنگ','Apply color':'رنگ لگائیں','Or upload background image':'یا پس منظر کی تصویر اپ لوڈ کریں','Selected area new color':'منتخب حصے کا نیا رنگ','Color strength':'رنگ کی شدت','Clear manual color changes':'دستی رنگ کی تبدیلیاں صاف کریں','Photo color & filters':'تصویر کے رنگ اور فلٹرز','Add name or text to photo':'تصویر پر نام یا تحریر شامل کریں','Text / name':'تحریر / نام','Text size':'تحریر کا سائز','Text color':'تحریر کا رنگ','Outline color':'آؤٹ لائن کا رنگ','Horizontal position':'افقی جگہ','Vertical position':'عمودی جگہ','Remove replacement background':'متبادل پس منظر ہٹائیں','Download transparent PNG':'شفاف PNG ڈاؤن لوڈ کریں','Download JPG':'JPG ڈاؤن لوڈ کریں','Choose an image to begin.':'شروع کرنے کے لیے تصویر منتخب کریں۔',
 'PDF information':'PDF کی معلومات','Read PDF Info':'PDF کی معلومات پڑھیں','Choose a PDF to inspect it.':'جائزے کے لیے PDF منتخب کریں۔','Merge PDF files':'PDF فائلیں جوڑیں','Merge & Download':'جوڑیں اور ڈاؤن لوڈ کریں','Extract pages':'صفحات نکالیں','Pages (e.g. 1,3,5-7)':'صفحات (مثلاً 1,3,5-7)','Extract & Download':'نکالیں اور ڈاؤن لوڈ کریں','Open or print PDF':'PDF کھولیں یا پرنٹ کریں','Open PDF':'PDF کھولیں','Combine photos into one PDF':'تصاویر کو ایک PDF میں جوڑیں','Select multiple JPG, PNG or WebP images':'متعدد JPG، PNG یا WebP تصاویر منتخب کریں','PDF page layout':'PDF صفحے کی ترتیب','Fit each photo to its own page':'ہر تصویر کو اپنے صفحے پر فٹ کریں','A4 pages':'A4 صفحات','Combine photos & download PDF':'تصاویر جوڑیں اور PDF ڈاؤن لوڈ کریں','Text or website URL':'متن یا ویب سائٹ کا لنک','Output size':'آؤٹ پٹ سائز','Generate QR':'QR بنائیں','Your QR code will appear here.':'آپ کا QR کوڈ یہاں نظر آئے گا۔','Generated QR code':'تیار کردہ QR کوڈ','Verify QR content':'QR کا مواد تصدیق کریں','Scan a QR image to read its real content':'QR تصویر اسکین کرکے اصل مواد پڑھیں','Upload a QR screenshot or photo':'QR کا اسکرین شاٹ یا تصویر اپ لوڈ کریں','Scan uploaded QR':'اپ لوڈ شدہ QR اسکین کریں','Generate QR Code':'QR کوڈ بنائیں','Download PNG':'PNG ڈاؤن لوڈ کریں','QR code will appear here.':'QR کوڈ یہاں نظر آئے گا۔','Select an image from your device.':'اپنے آلے سے تصویر منتخب کریں۔','Choose PDF files':'PDF فائلیں منتخب کریں','Select at least two PDF files.':'کم از کم دو PDF فائلیں منتخب کریں۔'
});
Object.assign(uiText.hi,{
 'Image Tools':'इमेज टूल','PDF Tools':'PDF टूल','QR Code Generator':'QR कोड जनरेटर','QR Code Studio':'QR कोड स्टूडियो','1. Choose an image':'1. इमेज चुनें','2. Adjust and export':'2. सेटिंग करें और एक्सपोर्ट करें','Upload JPG, PNG or WebP (max 25 MB)':'JPG, PNG या WebP अपलोड करें (अधिकतम 25 MB)','Width (px)':'चौड़ाई (पिक्सेल)','Height (px)':'ऊंचाई (पिक्सेल)','Keep aspect ratio':'अनुपात बनाए रखें','Maximum width (optional)':'अधिकतम चौड़ाई (वैकल्पिक)','Crop by entering the rectangle position and size in pixels.':'क्रॉप के लिए स्थिति और आकार पिक्सेल में लिखें।','Process Image':'इमेज प्रोसेस करें','Processed image will appear here.':'प्रोसेस की गई इमेज यहां दिखेगी।','Your image preview will appear here.':'आपकी इमेज का प्रीव्यू यहां दिखेगा।','Choose image for background editing':'बैकग्राउंड एडिट के लिए इमेज चुनें','Manual Background Editor':'मैनुअल बैकग्राउंड एडिटर','Erase Brush':'मिटाने वाला ब्रश','Restore Brush':'वापस लाने वाला ब्रश','Manual Color Brush':'मैनुअल कलर ब्रश','Brush size':'ब्रश का आकार','Zoom':'ज़ूम','Reset Zoom':'ज़ूम रीसेट करें','Background color':'बैकग्राउंड रंग','Apply color':'रंग लागू करें','Or upload background image':'या बैकग्राउंड इमेज अपलोड करें','Selected area new color':'चुने हुए हिस्से का नया रंग','Color strength':'रंग की तीव्रता','Clear manual color changes':'मैनुअल रंग बदलाव साफ करें','Photo color & filters':'इमेज के रंग और फ़िल्टर','Add name or text to photo':'इमेज पर नाम या टेक्स्ट जोड़ें','Text / name':'टेक्स्ट / नाम','Text size':'टेक्स्ट आकार','Text color':'टेक्स्ट रंग','Outline color':'आउटलाइन रंग','Horizontal position':'क्षैतिज स्थिति','Vertical position':'लंबवत स्थिति','Remove replacement background':'बदला हुआ बैकग्राउंड हटाएं','Download transparent PNG':'पारदर्शी PNG डाउनलोड करें','Download JPG':'JPG डाउनलोड करें','Choose an image to begin.':'शुरू करने के लिए इमेज चुनें।',
 'PDF information':'PDF जानकारी','Read PDF Info':'PDF जानकारी पढ़ें','Choose a PDF to inspect it.':'जांच के लिए PDF चुनें।','Merge PDF files':'PDF फाइलें जोड़ें','Merge & Download':'जोड़ें और डाउनलोड करें','Extract pages':'पेज निकालें','Pages (e.g. 1,3,5-7)':'पेज (जैसे 1,3,5-7)','Extract & Download':'निकालें और डाउनलोड करें','Open or print PDF':'PDF खोलें या प्रिंट करें','Open PDF':'PDF खोलें','Combine photos into one PDF':'फोटो को एक PDF में जोड़ें','Select multiple JPG, PNG or WebP images':'कई JPG, PNG या WebP फोटो चुनें','PDF page layout':'PDF पेज लेआउट','Fit each photo to its own page':'हर फोटो को अपने पेज पर फिट करें','A4 pages':'A4 पेज','Combine photos & download PDF':'फोटो जोड़ें और PDF डाउनलोड करें','Text or website URL':'टेक्स्ट या वेबसाइट URL','Output size':'आउटपुट आकार','Generate QR':'QR बनाएं','Your QR code will appear here.':'आपका QR कोड यहां दिखेगा।','Generated QR code':'बनाया गया QR कोड','Verify QR content':'QR सामग्री सत्यापित करें','Scan a QR image to read its real content':'QR इमेज स्कैन करके असली सामग्री पढ़ें','Upload a QR screenshot or photo':'QR स्क्रीनशॉट या फोटो अपलोड करें','Scan uploaded QR':'अपलोड किया QR स्कैन करें','Generate QR Code':'QR कोड बनाएं','Download PNG':'PNG डाउनलोड करें','QR code will appear here.':'QR कोड यहां दिखाई देगा।','Select an image from your device.':'अपने डिवाइस से इमेज चुनें।','Choose PDF files':'PDF फाइलें चुनें','Select at least two PDF files.':'कम से कम दो PDF फाइलें चुनें।'
});


// Localize every visible creator, planner, business, resume, news and agriculture control.
Object.assign(uiText.ur,{
 'Create content':'مواد بنائیں','Platform':'پلیٹ فارم','Tone':'انداز','Topic / product':'موضوع / پروڈکٹ','Generate content':'مواد بنائیں','Template-based suggestions, not AI-generated facts.':'یہ نمونوں پر مبنی تجاویز ہیں، AI سے تیار کردہ حقائق نہیں۔','Profile bio ideas':'پروفائل بائیو کے خیالات','Name or brand':'نام یا برانڈ','What you do':'آپ کیا کرتے ہیں','Create bio ideas':'بائیو کے خیالات بنائیں','Your topic or business':'آپ کا موضوع یا کاروبار','Build plan':'منصوبہ بنائیں','Download plan':'منصوبہ ڈاؤن لوڈ کریں','Create draft':'مسودہ بنائیں','Copy draft':'مسودہ کاپی کریں','Product description':'پروڈکٹ کی تفصیل','Promotional post':'تشہیری پوسٹ','Customer thank-you':'صارف کا شکریہ','Polite delay response':'تاخیر کا مؤدبانہ جواب','Full name':'پورا نام','Target role':'مطلوبہ عہدہ','Skills (comma separated)':'مہارتیں (کاما سے الگ کریں)','Experience and education':'تجربہ اور تعلیم','Build resume draft':'ریزیومے کا مسودہ بنائیں','Download draft':'مسودہ ڈاؤن لوڈ کریں','Topic or audience':'موضوع یا سامعین','Generate ideas':'خیالات بنائیں','Download ideas':'خیالات ڈاؤن لوڈ کریں','Enter a topic first.':'پہلے موضوع درج کریں۔','Enter both fields.':'دونوں خانے پُر کریں۔','Complete all four fields using accurate information. If you have no formal work history, you can describe education, projects or training.':'درست معلومات کے ساتھ چاروں خانے پُر کریں۔ رسمی ملازمت کا تجربہ نہ ہو تو تعلیم، منصوبوں یا تربیت کی تفصیل دیں۔',
 'World':'دنیا','World news':'عالمی خبریں','Science':'سائنس','Technology':'ٹیکنالوجی','Business':'کاروبار','Environment':'ماحولیات','Education':'تعلیم','Sports':'کھیل','Health & daily life':'صحت اور روزمرہ زندگی','Soil health':'مٹی کی صحت','Water & irrigation':'پانی اور آبپاشی','Seeds & planting':'بیج اور کاشت','Plant nutrition':'پودوں کی غذائیت','Pest management':'کیڑوں کا انتظام','Crop calendar':'فصلوں کا کیلنڈر','Harvest & storage':'کٹائی اور ذخیرہ','Pakistan':'پاکستان','India':'بھارت','United Arab Emirates':'متحدہ عرب امارات','Saudi Arabia':'سعودی عرب','United Kingdom':'برطانیہ','United States':'امریکہ','Canada':'کینیڈا','Australia':'آسٹریلیا'
});
Object.assign(uiText.hi,{
 'Create content':'सामग्री बनाएं','Platform':'प्लेटफ़ॉर्म','Tone':'लहजा','Topic / product':'विषय / उत्पाद','Generate content':'सामग्री बनाएं','Template-based suggestions, not AI-generated facts.':'ये टेम्पलेट पर आधारित सुझाव हैं, AI से बने तथ्य नहीं।','Profile bio ideas':'प्रोफ़ाइल बायो के विचार','Name or brand':'नाम या ब्रांड','What you do':'आप क्या करते हैं','Create bio ideas':'बायो के विचार बनाएं','Your topic or business':'आपका विषय या व्यवसाय','Build plan':'योजना बनाएं','Download plan':'योजना डाउनलोड करें','Create draft':'ड्राफ्ट बनाएं','Copy draft':'ड्राफ्ट कॉपी करें','Product description':'उत्पाद विवरण','Promotional post':'प्रचार पोस्ट','Customer thank-you':'ग्राहक को धन्यवाद','Polite delay response':'विनम्र देरी का जवाब','Full name':'पूरा नाम','Target role':'लक्षित पद','Skills (comma separated)':'कौशल (कॉमा से अलग करें)','Experience and education':'अनुभव और शिक्षा','Build resume draft':'रिज्यूमे ड्राफ्ट बनाएं','Download draft':'ड्राफ्ट डाउनलोड करें','Topic or audience':'विषय या दर्शक','Generate ideas':'विचार बनाएं','Download ideas':'विचार डाउनलोड करें','Enter a topic first.':'पहले विषय लिखें।','Enter both fields.':'दोनों फ़ील्ड भरें।','Complete all four fields using accurate information. If you have no formal work history, you can describe education, projects or training.':'सही जानकारी के साथ चारों फ़ील्ड भरें। औपचारिक नौकरी का अनुभव न हो तो शिक्षा, प्रोजेक्ट या प्रशिक्षण बताएं।',
 'World':'दुनिया','World news':'विश्व समाचार','Science':'विज्ञान','Technology':'तकनीक','Business':'व्यापार','Environment':'पर्यावरण','Education':'शिक्षा','Sports':'खेल','Health & daily life':'स्वास्थ्य और दैनिक जीवन','Soil health':'मिट्टी का स्वास्थ्य','Water & irrigation':'पानी और सिंचाई','Seeds & planting':'बीज और बुवाई','Plant nutrition':'पौधों का पोषण','Pest management':'कीट प्रबंधन','Crop calendar':'फसल कैलेंडर','Harvest & storage':'कटाई और भंडारण','Pakistan':'पाकिस्तान','India':'भारत','United Arab Emirates':'संयुक्त अरब अमीरात','Saudi Arabia':'सऊदी अरब','United Kingdom':'यूनाइटेड किंगडम','United States':'संयुक्त राज्य अमेरिका','Canada':'कनाडा','Australia':'ऑस्ट्रेलिया'
});

Object.assign(uiText.ur,{
 'File:':'فائل:','Size:':'سائز:','Pages:':'صفحات:','Title:':'عنوان:','Author:':'مصنف:','Subject:':'موضوع:','Not set':'درج نہیں','Download processed image':'تیار شدہ تصویر ڈاؤن لوڈ کریں','Image processed successfully. Download it using the link below.':'تصویر کامیابی سے تیار ہو گئی۔ نیچے دیے گئے لنک سے ڈاؤن لوڈ کریں۔','QR code generated. Verify its contents before sharing.':'QR کوڈ بن گیا۔ شیئر کرنے سے پہلے اس کا مواد تصدیق کریں۔','Verified: the QR code contains exactly the text or URL you entered.':'تصدیق ہو گئی: QR کوڈ میں بالکل وہی متن یا لنک ہے جو آپ نے درج کیا۔','Warning: the scanned QR content does not match your input.':'انتباہ: اسکین شدہ QR کا مواد آپ کے درج کردہ متن سے مختلف ہے۔','No readable QR code was found in this image.':'اس تصویر میں پڑھنے کے قابل QR کوڈ نہیں ملا۔','QR scanning is not supported in this browser. Use your phone camera to scan the downloaded QR code.':'اس براؤزر میں QR اسکیننگ دستیاب نہیں۔ ڈاؤن لوڈ کردہ کوڈ کو فون کے کیمرے سے اسکین کریں۔','PDF open request sent to a new tab.':'PDF کو نئے ٹیب میں کھولنے کی درخواست بھیج دی گئی۔','Image processed successfully. Download it using the link below.':'تصویر تیار ہو گئی۔ نیچے دیے گئے لنک سے ڈاؤن لوڈ کریں۔'
});
Object.assign(uiText.hi,{
 'File:':'फ़ाइल:','Size:':'आकार:','Pages:':'पेज:','Title:':'शीर्षक:','Author:':'लेखक:','Subject:':'विषय:','Not set':'सेट नहीं','Download processed image':'प्रोसेस की गई इमेज डाउनलोड करें','Image processed successfully. Download it using the link below.':'इमेज सफलतापूर्वक तैयार हो गई। नीचे दिए गए लिंक से डाउनलोड करें।','QR code generated. Verify its contents before sharing.':'QR कोड बन गया। साझा करने से पहले इसकी सामग्री सत्यापित करें।','Verified: the QR code contains exactly the text or URL you entered.':'सत्यापित: QR कोड में वही टेक्स्ट या URL है जो आपने दर्ज किया।','Warning: the scanned QR content does not match your input.':'चेतावनी: स्कैन किया गया QR आपकी दर्ज सामग्री से मेल नहीं खाता।','No readable QR code was found in this image.':'इस इमेज में पढ़ने योग्य QR कोड नहीं मिला।','QR scanning is not supported in this browser. Use your phone camera to scan the downloaded QR code.':'इस ब्राउज़र में QR स्कैनिंग उपलब्ध नहीं है। डाउनलोड किए गए कोड को फोन कैमरे से स्कैन करें।','PDF open request sent to a new tab.':'PDF को नए टैब में खोलने का अनुरोध भेजा गया।'
});

Object.assign(uiText.ur,{
 'Idea type':'خیال کی قسم','Content ideas':'مواد کے خیالات','Small business ideas':'چھوٹے کاروبار کے خیالات','Hashtag ideas':'ہیش ٹیگ تجاویز','Before spending money: interview potential customers, estimate all costs, check local rules and test demand on a small scale.':'رقم خرچ کرنے سے پہلے ممکنہ صارفین سے بات کریں، تمام اخراجات معلوم کریں، مقامی قوانین دیکھیں اور محدود پیمانے پر طلب آزمائیں۔','Business ideas are starting points, not verified market research. Check local demand, costs, rules and competition before investing.':'کاروباری خیالات صرف ابتدائی تجاویز ہیں، تصدیق شدہ مارکیٹ ریسرچ نہیں۔ سرمایہ لگانے سے پہلے مقامی طلب، اخراجات، قوانین اور مقابلہ دیکھیں۔'
});
Object.assign(uiText.hi,{
 'Idea type':'विचार का प्रकार','Content ideas':'कंटेंट विचार','Small business ideas':'छोटे व्यवसाय के विचार','Hashtag ideas':'हैशटैग सुझाव','Before spending money: interview potential customers, estimate all costs, check local rules and test demand on a small scale.':'पैसा खर्च करने से पहले संभावित ग्राहकों से बात करें, सभी लागत जोड़ें, स्थानीय नियम जांचें और छोटे स्तर पर मांग परखें।','Business ideas are starting points, not verified market research. Check local demand, costs, rules and competition before investing.':'व्यावसायिक विचार केवल शुरुआती सुझाव हैं, सत्यापित बाजार शोध नहीं। निवेश से पहले स्थानीय मांग, लागत, नियम और प्रतिस्पर्धा जांचें।'
});

// Main dashboard, quick-access cards, search feedback and workspace labels.
Object.assign(uiText.ur,{
 'Your tools, all in one place.':'آپ کے تمام ٹولز ایک ہی جگہ پر۔',
 'Choose a tool to get started. Free to use, with no account required.':'شروع کرنے کے لیے کوئی ٹول منتخب کریں۔ مفت استعمال کریں، اکاؤنٹ کی ضرورت نہیں۔',
 'FREE TO USE':'مفت استعمال',
 '✨ CREATE · EDIT · PLAN · LEARN · GROW ✨':'✨ بنائیں · ترمیم کریں · منصوبہ بنائیں · سیکھیں · ترقی کریں ✨',
 '👋 Welcome to SSG SMART HUB!':'👋 SSG SMART HUB میں خوش آمدید!',
 'Choose a tool below to get started. Work smart, save time!':'شروع کرنے کے لیے نیچے سے کوئی ٹول منتخب کریں۔ سمجھ داری سے کام کریں اور وقت بچائیں!',
 'Smart Tools':'اسمارٹ ٹولز',
 'Brighter Future':'روشن مستقبل',
 'Find a tool or feature':'ٹول یا سہولت تلاش کریں',
 'Try: resize image, merge PDF, QR code, farming, creator, CV...':'مثلاً: تصویر کا سائز، پی ڈی ایف جوڑیں، کیو آر کوڈ، زراعت، تخلیق، سی وی...',
 'Search by tool name or task':'ٹول کے نام یا کام سے تلاش کریں',
 'Clear':'صاف کریں',
 'Main tools':'بنیادی ٹولز',
 'IMAGE WORKSPACE':'تصاویر کا مرکز',
 'Image Tools':'تصویر کے ٹولز',
 'Resize, compress, convert, crop and edit images manually.':'تصویر کا سائز بدلیں، فائل چھوٹی کریں، فارمیٹ تبدیل کریں، کاٹیں اور خود ترمیم کریں۔',
 'Open Image Tools':'تصویر کے ٹولز کھولیں',
 'DOCUMENT WORKSPACE':'دستاویزات کا مرکز',
 'PDF Tools':'پی ڈی ایف ٹولز',
 'View PDF details, merge files, extract pages and print.':'پی ڈی ایف کی تفصیلات دیکھیں، فائلیں جوڑیں، صفحات نکالیں اور پرنٹ کریں۔',
 'Open PDF Tools':'پی ڈی ایف ٹولز کھولیں',
 'QUICK ACCESS':'فوری رسائی',
 'More Useful Tools':'مزید مفید ٹولز',
 'View All Tools →':'تمام ٹولز دیکھیں ←',
 'Eight quick tools':'آٹھ فوری ٹولز',
 'QR Tools':'کیو آر ٹولز',
 'Create QR Codes':'کیو آر کوڈ بنائیں',
 'Agriculture & Farmers':'زراعت اور کسان',
 'Farming Tips & Info':'کاشت کاری کے مشورے اور معلومات',
 'News & Information':'خبریں اور معلومات',
 'Latest News & Facts':'تازہ خبریں اور حقائق',
 'Creator Studio':'تخلیقی اسٹوڈیو',
 'Social Media Content':'سوشل میڈیا کا مواد',
 '7-Day Planner':'سات روزہ منصوبہ ساز',
 'Plan Your Week':'اپنے ہفتے کی منصوبہ بندی کریں',
 'Business Writer':'کاروباری تحریر',
 'Write Business Content':'کاروباری مواد لکھیں',
 'Resume Builder':'سی وی بنائیں',
 'Create Your CV':'اپنا سی وی تیار کریں',
 'Idea Generator':'نئے خیالات',
 'Get New Ideas':'نئے خیالات حاصل کریں',
 'All Tools & Categories':'تمام ٹولز اور زمرے',
 'TOOLS LIBRARY':'ٹولز کی لائبریری',
 'Browse the complete tool library and additional learning modules below.':'نیچے تمام ٹولز اور اضافی تعلیمی حصے دیکھیں۔',
 'More Tools & Learning':'مزید ٹولز اور سیکھنے کے وسائل',
 'MORE TOOLS · LEARN · EXPLORE':'مزید ٹولز · سیکھیں · دریافت کریں',
 'Explore the additional creator, business, career, agriculture and information modules.':'تخلیق، کاروبار، روزگار، زراعت اور معلومات کے اضافی حصے دیکھیں۔',
 'Open All Tools':'تمام ٹولز کھولیں',
 'matching tool':'متعلقہ ٹول',
 'matching tools':'متعلقہ ٹولز',
 'No matching tools':'کوئی متعلقہ ٹول نہیں ملا',
 'No matching tool found':'آپ کی تلاش سے متعلق کوئی ٹول نہیں ملا',
 'Search results':'تلاش کے نتائج',
 'All Tools':'تمام ٹولز',
 'Home':'صفحۂ اول',
 'About':'تعارف',
 'Contact':'رابطہ',
 'Privacy':'رازداری',
 'Terms':'شرائط',
 'Menu':'مینو',
 'Language':'زبان'
});

const originalTextNodes=new WeakMap(), originalAttributes=new WeakMap(), originalI18n=new WeakMap();
function translateValue(value,lang){
 if(lang==='en')return value;
 const direct=uiText[lang]?.[value];if(direct!==undefined)return direct;
 let match;
 if((match=value.match(/^Loaded (.+) × (.+) \((.+)\)\.$/)))return lang==='ur'?'تصویر لوڈ ہو گئی: '+match[1]+' × '+match[2]+' ('+match[3]+')۔':'इमेज लोड हुई: '+match[1]+' × '+match[2]+' ('+match[3]+')।';
 if((match=value.match(/^Merged (\d+) files? \((\d+) pages?\)\.$/)))return lang==='ur'?match[1]+' فائلیں جوڑ دی گئیں ('+match[2]+' صفحات)۔':match[1]+' फाइलें जोड़ दी गईं ('+match[2]+' पेज)।';
 if((match=value.match(/^Extracted (\d+) page\(s\)\.$/)))return lang==='ur'?match[1]+' صفحات نکالے گئے۔':match[1]+' पेज निकाले गए।';
 if((match=value.match(/^Page range must be between 1 and (\d+)\.$/)))return lang==='ur'?'صفحے کی حد 1 سے '+match[1]+' تک ہونی چاہیے۔':'पेज की सीमा 1 से '+match[1]+' तक होनी चाहिए।';
 if((match=value.match(/^Decoded QR content: (.*)$/)))return lang==='ur'?'QR سے حاصل شدہ اصل مواد: '+match[1]:'QR से पढ़ी गई असली सामग्री: '+match[1];
 if((match=value.match(/^Warning: decoded QR content: (.*)$/)))return lang==='ur'?'انتباہ: QR کا اصل مواد: '+match[1]:'चेतावनी: QR की असली सामग्री: '+match[1];
 if((match=value.match(/^Opened: (.*)$/)))return lang==='ur'?'کھولا گیا: '+match[1]:'खोला गया: '+match[1];
 return value;
}
function applyLanguage(lang){
  const safeLang=['en','ur','hi'].includes(lang)?lang:'en';
  const dict=translations[safeLang]||translations.en||{};
  document.documentElement.lang=safeLang;
  document.documentElement.dir=safeLang==='ur'?'rtl':'ltr';
  document.title=safeLang==='ur'?'SSG SMART HUB — اسمارٹ ٹولز، بہتر زندگی':safeLang==='hi'?'SSG SMART HUB — स्मार्ट टूल्स, बेहतर आप':'SSG SMART HUB — Smart Tools. Smarter You!';
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  let node;
  while((node=walker.nextNode())){
    if(node.parentElement?.closest('[data-i18n]'))continue;
    if(!originalTextNodes.has(node))originalTextNodes.set(node,node.nodeValue);
    const original=originalTextNodes.get(node),base=original.trim();
    if(!base)continue;
    const translated=translateValue(base,safeLang);
    node.nodeValue=original.replace(base,translated);
  }
  document.querySelectorAll('[data-i18n]').forEach(el=>{
    if(!originalI18n.has(el))originalI18n.set(el,el.innerHTML);
    const key=el.dataset.i18n,original=originalI18n.get(el);
    el.innerHTML=safeLang==='en'?original:(dict[key]!==undefined?dict[key]:original);
  });
  document.querySelectorAll('input[placeholder],textarea[placeholder],button[title],[aria-label]').forEach(el=>{
    if(!originalAttributes.has(el))originalAttributes.set(el,{placeholder:el.getAttribute('placeholder'),title:el.getAttribute('title'),aria:el.getAttribute('aria-label')});
    const a=originalAttributes.get(el);
    for(const [attr,val] of [['placeholder',a.placeholder],['title',a.title],['aria-label',a.aria]])if(val!==null)el.setAttribute(attr,translateValue(val,safeLang));
  });
  document.querySelectorAll('option').forEach(el=>{
    if(!el.dataset.originalLabel)el.dataset.originalLabel=el.textContent;
    el.textContent=translateValue(el.dataset.originalLabel,safeLang);
  });
  window.dispatchEvent(new CustomEvent('ssg:language-change',{detail:{lang:safeLang}}));
}
$('language')?.addEventListener('change',e=>applyLanguage(e.target.value));
applyLanguage($('language')?.value||'en');
window.applySSGHubLanguage = applyLanguage;
window.SSGTranslateValue = translateValue;


// Image tools: resize, compress, convert and crop
let sourceImage=null, sourceFile=null, previewUrl=null, imageOutputUrl=null;
on('imgFile','change',async e=>{
  const f=e.target.files?.[0];
  if(previewUrl)URL.revokeObjectURL(previewUrl); previewUrl=null;
  sourceImage=null; sourceFile=null; $('imgPreview').replaceChildren();
  if(!f){status('imgStatus','Choose an image to begin.');return;}
  try{
    const loaded=await readImage(f);
    sourceImage=loaded; sourceFile=f; previewUrl=URL.createObjectURL(f);
    const im=document.createElement('img'); im.src=previewUrl; im.alt='Selected image preview';
    $('imgPreview').appendChild(im);
    $('imgWidth').value=loaded.naturalWidth; $('imgHeight').value=loaded.naturalHeight;
    $('cropW').value=loaded.naturalWidth; $('cropH').value=loaded.naturalHeight;
    status('imgStatus',`Loaded ${loaded.naturalWidth} × ${loaded.naturalHeight} (${bytes(f.size)}).`);
  }catch(err){status('imgStatus',err.message,true);}
});
$('imgWidth')?.addEventListener('input',()=>{
  if(sourceImage && $('imgLock').checked && Number($('imgWidth').value)>0)
    $('imgHeight').value=Math.round(Number($('imgWidth').value)*sourceImage.naturalHeight/sourceImage.naturalWidth);
});
$('imgHeight')?.addEventListener('input',()=>{
  if(sourceImage && $('imgLock').checked && Number($('imgHeight').value)>0)
    $('imgWidth').value=Math.round(Number($('imgHeight').value)*sourceImage.naturalWidth/sourceImage.naturalHeight);
});
$('imgQuality')?.addEventListener('input',e=>$('qualityValue').textContent=`${e.target.value}%`);
document.querySelectorAll('[data-image-tab]').forEach(tab=>tab.addEventListener('click',()=>{
  document.querySelectorAll('[data-image-tab]').forEach(t=>t.classList.toggle('active',t===tab));
  ['resize','compress','convert','crop'].forEach(k=>$(`${k}Controls`)?.classList.toggle('hidden',k!==tab.dataset.imageTab));
  const isBackground=tab.dataset.imageTab==='background';
  $('backgroundControls')?.classList.toggle('hidden',!isBackground);
  $('processImage')?.classList.toggle('hidden',isBackground);
}));
on('processImage','click',async()=>{
  if(!sourceImage||!sourceFile){status('imgStatus','Choose an image first.',true);return;}
  try{
    const mode=document.querySelector('[data-image-tab].active')?.dataset.imageTab||'resize';
    const c=document.createElement('canvas'), ctx=c.getContext('2d');
    let sx=0,sy=0,sw=sourceImage.naturalWidth,sh=sourceImage.naturalHeight;
    let w=sw,h=sh,type='image/png',quality=.9,suffix=mode;
    if(mode==='resize'){
      w=Number($('imgWidth').value); h=Number($('imgHeight').value);
      if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w>6000||h>6000)throw Error('Width and height must be between 1 and 6000 pixels.');
    } else if(mode==='compress'){
      const rawMax=$('imgMaxWidth').value.trim(),max=Number(rawMax);
      if(rawMax&&(!Number.isInteger(max)||max<1||max>6000))throw Error('Maximum width must be a whole number from 1 to 6000.');
      if(rawMax&&max<sw){w=max;h=Math.round(sh*max/sw);}
      type='image/jpeg';quality=Number($('imgQuality').value)/100;
    } else if(mode==='convert'){
      type=$('imgFormat').value;quality=Number($('convertQuality').value)/100;
    } else if(mode==='crop'){
      sx=Number($('cropX').value);sy=Number($('cropY').value);sw=Number($('cropW').value);sh=Number($('cropH').value);
      if(![sx,sy,sw,sh].every(Number.isInteger)||sx<0||sy<0||sw<1||sh<1||sx+sw>sourceImage.naturalWidth||sy+sh>sourceImage.naturalHeight)
        throw Error('Crop rectangle must fit inside the original image.');
      w=sw;h=sh;
    }
    if(w>6000||h>6000||w*h>24000000)throw Error('Output dimensions are too large for safe browser processing (maximum 24 megapixels).');
    c.width=w;c.height=h;
    if(type==='image/jpeg'){ctx.fillStyle='#ffffff';ctx.fillRect(0,0,w,h);}
    ctx.drawImage(sourceImage,sx,sy,sw,sh,0,0,w,h);
    const blob=await canvasBlob(c,type,quality);
    if(imageOutputUrl)URL.revokeObjectURL(imageOutputUrl); imageOutputUrl=URL.createObjectURL(blob);
    const url=imageOutputUrl, wrap=$('imgResult');wrap.replaceChildren();
    const im=document.createElement('img');im.src=url;im.alt='Processed image preview';wrap.appendChild(im);
    const p=document.createElement('p');p.textContent=`${w} × ${h} · ${bytes(blob.size)} · ${type}`;wrap.appendChild(p);
    const a=document.createElement('a');a.href=url;a.download=safeName(sourceFile.name,suffix)+(type==='image/jpeg'?'.jpg':type==='image/webp'?'.webp':'.png');a.textContent='Download processed image';a.className='btn small';wrap.appendChild(a);
    status('imgStatus','Image processed successfully. Download it using the link below.');
  }catch(err){status('imgStatus',err.message||'Image processing failed.',true);}
});

// Manual photo editor: background masking, brush recoloring, filters and text
const bg=$('bgCanvas'), bgctx=bg?.getContext('2d',{willReadFrequently:true});
let original=null, mask=null, bgImage=null, brush='erase', zoom=1, drawing=false, last=null, activeRecolorStroke=null, undoStack=[], redoStack=[], brushPointerHandled=false;
const bgMaskCanvas=document.createElement('canvas');
const recolorCanvas=document.createElement('canvas');
const recolorStrokes=[];
function bgMessage(m,err=false){status('bgStatus',m,err);}
function captureMask(){const alpha=new Uint8Array(mask.width*mask.height);for(let p=0,i=3;p<alpha.length;p++,i+=4)alpha[p]=mask.data[i];return alpha;}
function restoreMask(alpha){for(let p=0,i=3;p<alpha.length;p++,i+=4)mask.data[i]=alpha[p];}
function captureState(){return {mask:captureMask(),strokes:recolorStrokes.map(s=>({points:s.points.map(p=>({x:p.x,y:p.y})),color:s.color,size:s.size,opacity:s.opacity}))};}
function redrawRecolor(){
  const ctx=recolorCanvas.getContext('2d');ctx.clearRect(0,0,recolorCanvas.width,recolorCanvas.height);
  for(const s of recolorStrokes)drawRecolorStroke(s);
}
function restoreState(state){restoreMask(state.mask);recolorStrokes.splice(0,recolorStrokes.length,...state.strokes);redrawRecolor();}
function snapshot(){if(!mask)return;if(undoStack.length>=20)undoStack.shift();undoStack.push(captureState());redoStack=[];}
function updateMaskCanvas(){if(bgMaskCanvas.width!==bg.width||bgMaskCanvas.height!==bg.height){bgMaskCanvas.width=bg.width;bgMaskCanvas.height=bg.height;}bgMaskCanvas.getContext('2d').putImageData(mask,0,0);}
function photoFilter(){
  const presets={none:'',vivid:'contrast(1.12) saturate(1.28)',warm:'sepia(.16) saturate(1.12)',cool:'hue-rotate(8deg) saturate(1.08)',grayscale:'grayscale(1)',sepia:'sepia(1)'};
  const preset=$('bgFilter')?.value||'none';
  return 'brightness('+($('bgBrightness')?.value||100)+'%) contrast('+($('bgContrast')?.value||100)+'%) saturate('+($('bgSaturation')?.value||100)+'%) '+(presets[preset]||'');
}
function drawRecolorStroke(s){
  if(!s.points.length)return;
  const ctx=recolorCanvas.getContext('2d');ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=s.opacity;ctx.strokeStyle=s.color;ctx.fillStyle=s.color;ctx.lineWidth=s.size;ctx.lineCap='round';ctx.lineJoin='round';
  if(s.points.length===1){ctx.beginPath();ctx.arc(s.points[0].x,s.points[0].y,s.size/2,0,Math.PI*2);ctx.fill();}
  else{ctx.beginPath();ctx.moveTo(s.points[0].x,s.points[0].y);for(let i=1;i<s.points.length;i++)ctx.lineTo(s.points[i].x,s.points[i].y);ctx.stroke();}
  ctx.restore();
}
function drawPhotoText(ctx){
  const text=$('bgText')?.value||'';if(!text.trim())return;
  const size=Number($('bgTextSize')?.value||48),font=$('bgTextFont')?.value||'Arial';
  const x=bg.width*Number($('bgTextX')?.value||50)/100,y=bg.height*Number($('bgTextY')?.value||88)/100,maxWidth=bg.width*.9;
  ctx.save();ctx.font=($('bgTextBold')?.checked?'700 ':'400 ')+size+'px '+font;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=Math.max(2,size*.09);ctx.strokeStyle=$('bgTextOutline')?.value||'#111111';
  if($('bgTextShadow')?.checked){ctx.shadowColor='rgba(0,0,0,.65)';ctx.shadowBlur=4;ctx.shadowOffsetX=2;ctx.shadowOffsetY=3;}
  const lines=[];
  text.replace(/\r\n?/g,'\n').split('\n').forEach(paragraph=>{
    const words=paragraph.trim().split(/\s+/).filter(Boolean);
    if(!words.length){lines.push('');return;}
    let line='';
    words.forEach(word=>{
      const candidate=line?line+' '+word:word;
      if(line&&ctx.measureText(candidate).width>maxWidth){lines.push(line);line=word;}
      else line=candidate;
    });
    if(line)lines.push(line);
  });
  const visibleLines=lines.slice(0,8);
  if(lines.length>8)visibleLines[7]=visibleLines[7].replace(/[.…]*$/,'')+'…';
  const lineHeight=size*1.2,startY=y-((visibleLines.length-1)*lineHeight)/2;
  visibleLines.forEach((line,index)=>{const lineY=startY+index*lineHeight;ctx.strokeText(line,x,lineY,maxWidth);ctx.fillStyle=$('bgTextColor')?.value||'#ffffff';ctx.fillText(line,x,lineY,maxWidth);});
  ctx.restore();
}
function paintBG(){
  if(!original||!mask)return;
  const w=bg.width,h=bg.height;
  bgctx.clearRect(0,0,w,h);bgctx.filter=photoFilter();bgctx.drawImage(original,0,0,w,h);bgctx.filter='none';
  bgctx.globalCompositeOperation='color';bgctx.drawImage(recolorCanvas,0,0);bgctx.globalCompositeOperation='source-over';
  bgctx.globalCompositeOperation='destination-in';bgctx.drawImage(bgMaskCanvas,0,0);
  bgctx.globalCompositeOperation='destination-over';
  if($('bgUseColor').checked){bgctx.fillStyle=$('bgColor').value;bgctx.fillRect(0,0,w,h);}
  else if(bgImage){const scale=Math.max(w/bgImage.width,h/bgImage.height),dw=bgImage.width*scale,dh=bgImage.height*scale;bgctx.drawImage(bgImage,(w-dw)/2,(h-dh)/2,dw,dh);}
  bgctx.globalCompositeOperation='source-over';drawPhotoText(bgctx);
}
on('bgSourceFile','change',async e=>{
  try{
    const im=await readImage(e.target.files?.[0]);
    if(im.naturalWidth*im.naturalHeight>8000000)throw Error('For smooth background editing, use an image up to 8 megapixels.');
    original=im;bg.width=im.naturalWidth;bg.height=im.naturalHeight;
    const tmp=document.createElement('canvas');tmp.width=bg.width;tmp.height=bg.height;
    const t=tmp.getContext('2d');mask=t.createImageData(bg.width,bg.height);
    for(let i=3;i<mask.data.length;i+=4)mask.data[i]=255;
    bgMaskCanvas.width=bg.width;bgMaskCanvas.height=bg.height;
    recolorCanvas.width=bg.width;recolorCanvas.height=bg.height;recolorStrokes.length=0;
    updateMaskCanvas();undoStack=[];redoStack=[];bgImage=null;$('bgUseColor').checked=false;paintBG();
    bg.style.width=Math.min(bg.width,900)*zoom+'px';bgMessage('Loaded '+bg.width+' × '+bg.height+'. Choose Erase, Restore or Recolor brush.');
  }catch(err){bgMessage(err.message,true);}
});
function canvasPoint(e){
  const r=bg.getBoundingClientRect();
  return {x:(e.clientX-r.left)*bg.width/r.width,y:(e.clientY-r.top)*bg.height/r.height};
}
function stroke(a,b){
  if(!mask)return;
  const radius=Math.max(2,Number($('bgBrushSize').value)/2),dx=b.x-a.x,dy=b.y-a.y,len2=dx*dx+dy*dy;
  const x0=Math.max(0,Math.floor(Math.min(a.x,b.x)-radius)),x1=Math.min(bg.width,Math.ceil(Math.max(a.x,b.x)+radius));
  const y0=Math.max(0,Math.floor(Math.min(a.y,b.y)-radius)),y1=Math.min(bg.height,Math.ceil(Math.max(a.y,b.y)+radius));
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
    const px=x+.5,py=y+.5,t=len2?Math.max(0,Math.min(1,((px-a.x)*dx+(py-a.y)*dy)/len2)):0;
    const ex=px-(a.x+t*dx),ey=py-(a.y+t*dy);
    if(ex*ex+ey*ey<=radius*radius){const i=(y*bg.width+x)*4;mask.data[i+3]=brush==='erase'?0:255;}
  }
  updateMaskCanvas();paintBG();
}
function setBrush(which){
  brush=which;
  $('bgErase').setAttribute('aria-pressed',String(which==='erase'));
  $('bgRestore').setAttribute('aria-pressed',String(which==='restore'));
  $('bgRecolor').setAttribute('aria-pressed',String(which==='recolor'));
  bgMessage(which==='recolor'?'Recolor brush selected. Paint over the area whose color you want to change.':' '+(which==='erase'?'Erase':'Restore')+' brush selected.');
}
bg?.addEventListener('pointerdown',e=>{
  if(!mask)return;
  brushPointerHandled=true;
  e.preventDefault();
  drawing=true;
  // Pointer capture can throw on some emulated/mobile pointer sequences; the brush must still start.
  try{bg.setPointerCapture(e.pointerId);}catch{}
  snapshot();last=canvasPoint(e);
  if(brush==='recolor'){
    activeRecolorStroke={points:[last],color:$('bgRecolorColor').value,size:Number($('bgBrushSize').value),opacity:Number($('bgRecolorOpacity').value)/100};
    recolorStrokes.push(activeRecolorStroke);drawRecolorStroke(activeRecolorStroke);paintBG();
  }else stroke(last,last);
});
bg?.addEventListener('pointermove',e=>{
  if(!drawing||!last)return;const p=canvasPoint(e);
  if(brush==='recolor'&&activeRecolorStroke){activeRecolorStroke.points.push(p);drawRecolorStroke({points:[last,p],color:activeRecolorStroke.color,size:activeRecolorStroke.size,opacity:activeRecolorStroke.opacity});paintBG();}
  else stroke(last,p);
  last=p;
});
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>bg?.addEventListener(ev,()=>{drawing=false;last=null;activeRecolorStroke=null;}));
/* Some mobile WebViews and automation pointer sequences deliver click without a usable pointerdown.
   Keep tap-to-edit functional as a fallback; normal drags remain handled by pointer events. */
bg?.addEventListener('click',e=>{
  if(brushPointerHandled){brushPointerHandled=false;return;}
  if(!mask)return;
  const p=canvasPoint(e);
  snapshot();
  if(brush==='recolor'){
    const s={points:[p],color:$('bgRecolorColor').value,size:Number($('bgBrushSize').value),opacity:Number($('bgRecolorOpacity').value)/100};
    recolorStrokes.push(s);drawRecolorStroke(s);paintBG();
  }else stroke(p,p);
});
on('bgErase','click',()=>setBrush('erase'));on('bgRestore','click',()=>setBrush('restore'));on('bgRecolor','click',()=>setBrush('recolor'));
on('bgUndo','click',()=>{if(!undoStack.length||!mask)return;redoStack.push(captureState());restoreState(undoStack.pop());updateMaskCanvas();paintBG();});
on('bgRedo','click',()=>{if(!redoStack.length||!mask)return;undoStack.push(captureState());restoreState(redoStack.pop());updateMaskCanvas();paintBG();});
on('bgClearRecolor','click',()=>{if(!recolorStrokes.length)return;snapshot();recolorStrokes.length=0;redrawRecolor();paintBG();bgMessage('Manual color changes cleared.');});
on('bgRecolorOpacity','input',()=>{$('bgRecolorOpacityValue').textContent=$('bgRecolorOpacity').value+'%';});
on('zoomIn','click',()=>{zoom=Math.min(2,zoom+.1);if(original)bg.style.width=Math.min(bg.width,900)*zoom+'px';});
on('zoomOut','click',()=>{zoom=Math.max(.3,zoom-.1);if(original)bg.style.width=Math.min(bg.width,900)*zoom+'px';});
on('zoomReset','click',()=>{zoom=1;if(original)bg.style.width=Math.min(bg.width,900)+'px';});
on('bgColor','input',()=>{if($('bgUseColor').checked)paintBG();});
on('bgUseColor','change',paintBG);
['bgBrightness','bgContrast','bgSaturation','bgFilter','bgText','bgTextFont','bgTextSize','bgTextColor','bgTextOutline','bgTextX','bgTextY','bgTextBold','bgTextShadow'].forEach(id=>{
  on(id,'input',()=>{if(id==='bgBrightness')$('bgBrightnessValue').textContent=$('bgBrightness').value+'%';if(id==='bgContrast')$('bgContrastValue').textContent=$('bgContrast').value+'%';if(id==='bgSaturation')$('bgSaturationValue').textContent=$('bgSaturation').value+'%';if(id==='bgTextSize')$('bgTextSizeValue').textContent=$('bgTextSize').value+' px';paintBG();});
  on(id,'change',paintBG);
});
on('bgResetColor','click',()=>{$('bgBrightness').value=100;$('bgContrast').value=100;$('bgSaturation').value=100;$('bgFilter').value='none';$('bgBrightnessValue').textContent='100%';$('bgContrastValue').textContent='100%';$('bgSaturationValue').textContent='100%';paintBG();});
on('bgClearText','click',()=>{$('bgText').value='';paintBG();});
on('bgImageFile','change',async e=>{
  try{const im=await readImage(e.target.files?.[0]);bgImage=im;$('bgUseColor').checked=false;paintBG();bgMessage('Replacement background applied.');}
  catch(err){bgMessage(err.message,true);}
});
on('clearBG','click',()=>{bgImage=null;$('bgUseColor').checked=false;paintBG();});
on('downloadTransparent','click',async()=>{
  if(!original){bgMessage('Choose an image first.',true);return;}
  try{
    const c=document.createElement('canvas');c.width=bg.width;c.height=bg.height;
    const x=c.getContext('2d');x.filter=photoFilter();x.drawImage(original,0,0);x.filter='none';
    x.globalCompositeOperation='color';x.drawImage(recolorCanvas,0,0);x.globalCompositeOperation='source-over';
    x.globalCompositeOperation='destination-in';x.drawImage(bgMaskCanvas,0,0);x.globalCompositeOperation='source-over';drawPhotoText(x);
    downloadBlob(await canvasBlob(c),'ssg-transparent-background.png');bgMessage('Transparent PNG downloaded.');
  }catch(err){bgMessage(err.message,true);}
});
on('downloadJPG','click',async()=>{
  if(!original){bgMessage('Choose an image first.',true);return;}
  try{const c=document.createElement('canvas');c.width=bg.width;c.height=bg.height;const x=c.getContext('2d');x.fillStyle=$('bgUseColor').checked?$('bgColor').value:'#ffffff';x.fillRect(0,0,c.width,c.height);x.drawImage(bg,0,0);downloadBlob(await canvasBlob(c,'image/jpeg',.92),'ssg-background-edited.jpg');bgMessage('JPG downloaded.');}
  catch(err){bgMessage(err.message,true);}
});

// PDF tools. PDF-Lib is loaded from the pinned CDN script in index.html.
function pdfLib(){if(!window.PDFLib)throw new Error('PDF library did not load. Check your internet connection and reload the page.');return window.PDFLib;}
async function validPdfHeader(file){if(!file||!(file.type==='application/pdf'||/\.pdf$/i.test(file.name)))throw Error('Choose a PDF file.');if(file.size<8)throw Error('The selected file is too small to be a PDF.');if(file.size>80*1024*1024)throw Error('PDF is larger than the 80 MB limit.');const data=new Uint8Array(await file.slice(0,8).arrayBuffer());if(new TextDecoder().decode(data.slice(0,5))!=='%PDF-')throw Error('The selected file does not have a valid PDF header.');}
async function pdfBytes(file){await validPdfHeader(file);return new Uint8Array(await file.arrayBuffer());}
on('pdfInfoBtn','click',async()=>{
  try{const f=$('pdfInfoFile').files[0];if(!f)throw Error('Choose a PDF first.');await validPdfHeader(f);const {PDFDocument}=pdfLib(),doc=await PDFDocument.load(await pdfBytes(f),{ignoreEncryption:false});
    $('pdfInfoResult').textContent=`${translateValue('File:', $('language')?.value||'en')} ${f.name}\n${translateValue('Size:', $('language')?.value||'en')} ${bytes(f.size)}\n${translateValue('Pages:', $('language')?.value||'en')} ${doc.getPageCount()}\n${translateValue('Title:', $('language')?.value||'en')} ${doc.getTitle()||translateValue('Not set', $('language')?.value||'en')}\n${translateValue('Author:', $('language')?.value||'en')} ${doc.getAuthor()||translateValue('Not set', $('language')?.value||'en')}\n${translateValue('Subject:', $('language')?.value||'en')} ${doc.getSubject()||translateValue('Not set', $('language')?.value||'en')}`;
  }catch(e){$('pdfInfoResult').textContent=e.message;}
});
on('mergeBtn','click',async()=>{
  try{const files=[...$('pdfMergeFiles').files];if(files.length<2)throw Error('Select at least two PDF files.');if(files.length>10)throw Error('Maximum 10 PDFs per merge.');
    if(files.reduce((n,f)=>n+f.size,0)>80*1024*1024)throw Error('Combined file size exceeds 80 MB.');
    for(const f of files)await validPdfHeader(f);
    const {PDFDocument}=pdfLib(),out=await PDFDocument.create();let pages=0;
    for(const f of files){const doc=await PDFDocument.load(await pdfBytes(f));pages+=doc.getPageCount();if(pages>500)throw Error('Combined page count exceeds 500.');const copied=await out.copyPages(doc,doc.getPageIndices());copied.forEach(p=>out.addPage(p));}
    downloadBlob(new Blob([await out.save()],{type:'application/pdf'}),'ssg-merged.pdf');status('pdfMergeStatus',`Merged ${files.length} files (${pages} pages).`);
  }catch(e){status('pdfMergeStatus',e.message,true);}
});
function parsePages(value,total){
  const set=new Set();
  for(const part of value.split(',')){const m=part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);if(!m)throw Error('Use page numbers like 1,3,5-7.');
    const a=Number(m[1]),b=Number(m[2]||m[1]);if(a<1||b<a||b>total)throw Error(`Page range must be between 1 and ${total}.`);for(let n=a;n<=b;n++)set.add(n-1);}
  if(!set.size)throw Error('Enter at least one page number.');if(set.size>500)throw Error('Select up to 500 pages at a time.');return [...set].sort((a,b)=>a-b);
}
on('extractBtn','click',async()=>{
  try{const f=$('pdfExtractFile').files[0];if(!f)throw Error('Choose a PDF first.');await validPdfHeader(f);const {PDFDocument}=pdfLib(),src=await PDFDocument.load(await pdfBytes(f)),indices=parsePages($('pdfPages').value,src.getPageCount()),out=await PDFDocument.create();
    const pages=await out.copyPages(src,indices);pages.forEach(p=>out.addPage(p));downloadBlob(new Blob([await out.save()],{type:'application/pdf'}),'ssg-extracted-pages.pdf');status('pdfExtractStatus',`Extracted ${indices.length} page(s).`);
  }catch(e){status('pdfExtractStatus',e.message,true);}
});
let openedPdfUrl=null;
on('openPdfBtn','click',async()=>{
  const f=$('pdfOpenFile').files[0];if(!f){status('pdfOpenStatus','Choose a PDF first.',true);return;}
  try{await validPdfHeader(f);if(openedPdfUrl)URL.revokeObjectURL(openedPdfUrl);openedPdfUrl=URL.createObjectURL(f);
    const a=document.createElement('a');a.href=openedPdfUrl;a.target='_blank';a.rel='noopener noreferrer';a.click();
    status('pdfOpenStatus','PDF open request sent to a new tab.');
  }catch(err){status('pdfOpenStatus',err.message,true);}
});

document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{
  const text=$(b.dataset.copy)?.textContent||'';try{await navigator.clipboard.writeText(text);b.textContent='Copied';setTimeout(()=>b.textContent='Copy',1200);}catch{b.textContent='Copy unavailable';}
}));

// Combine selected local images into one multi-page PDF.
on('imagesToPdfBtn','click',async()=>{
  try{
    const files=[...($('pdfImagesFiles')?.files||[])];
    if(files.length<2)throw Error('Select at least two images to create one PDF.');
    if(files.length>10)throw Error('Choose up to 10 images at a time.');
    if(files.reduce((sum,file)=>sum+file.size,0)>80*1024*1024)throw Error('Combined image size exceeds 80 MB.');
    if(files.some(file=>!['image/jpeg','image/png','image/webp'].includes(file.type)))throw Error('Use JPG, PNG or WebP images only.');
    const {PDFDocument}=pdfLib(),pdf=await PDFDocument.create(),layout=$('pdfImagePageSize')?.value||'fit';
    for(const file of files){
      const bitmap=await createImageBitmap(file);
      if(bitmap.width>12000||bitmap.height>12000||bitmap.width*bitmap.height>40000000){bitmap.close?.();throw Error(file.name+' is too large to process safely.');}
      const canvas=document.createElement('canvas');canvas.width=bitmap.width;canvas.height=bitmap.height;
      const ctx=canvas.getContext('2d');ctx.drawImage(bitmap,0,0);bitmap.close?.();
      const blob=await canvasBlob(canvas,'image/png',1),bytesData=new Uint8Array(await blob.arrayBuffer()),image=await pdf.embedPng(bytesData);
      const a4w=595.28,a4h=841.89,margin=24;
      let pageW=layout==='a4'?(image.width>image.height?a4h:a4w):Math.max(120,image.width*.75);
      let pageH=layout==='a4'?(image.width>image.height?a4w:a4h):Math.max(120,image.height*.75);
      const scale=Math.min((pageW-margin*2)/image.width,(pageH-margin*2)/image.height);
      const drawW=image.width*scale,drawH=image.height*scale;
      const page=pdf.addPage([pageW,pageH]);
      page.drawImage(image,{x:(pageW-drawW)/2,y:(pageH-drawH)/2,width:drawW,height:drawH});
    }
    const out=await pdf.save();
    downloadBlob(new Blob([out],{type:'application/pdf'}),'ssg-photos-combined.pdf');
    status('imagesToPdfStatus',files.length+' photos combined into one PDF ('+pdf.getPageCount()+' pages).');
  }catch(error){status('imagesToPdfStatus',error.message||'Could not create the PDF.',true);}
});

// QR code generator and real-content verification.
on('makeQR','click',()=>{
  const value=$('qrText').value.trim(),box=$('qrResult');box.replaceChildren();
  status('qrVerifyStatus','');
  if(!value){status('qrStatus','Enter text or a URL first.',true);return;}
  if(value.length>2000){status('qrStatus','Please keep QR content under 2,000 characters.',true);return;}
  if(!window.QRCode){status('qrStatus','QR library did not load. Check your internet connection.',true);return;}
  try{
    const size=Number($('qrSize').value);
    new QRCode(box,{text:value,width:size,height:size,colorDark:'#071225',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.M});
    status('qrStatus','QR code generated. Verify its contents before sharing.');
  }catch(e){status('qrStatus','Could not generate this QR code. Try shorter text.',true);}
});
async function decodeQrSource(source){
  if('BarcodeDetector' in window){
    try{
      const formats=await BarcodeDetector.getSupportedFormats?.();
      if(!formats||formats.includes('qr_code')){
        const detector=new BarcodeDetector({formats:['qr_code']});
        const detected=await detector.detect(source);
        if(detected.length)return detected;
      }
    }catch(error){console.info('Native QR detector unavailable; using local decoder.',error);}
  }
  if(window.jsQR){
    const width=source.width||source.naturalWidth,height=source.height||source.naturalHeight;
    if(!width||!height)throw Error('The selected QR image has no readable dimensions.');
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(source,0,0,width,height);
    const pixels=ctx.getImageData(0,0,width,height);
    const decoded=window.jsQR(pixels.data,width,height,{inversionAttempts:'attemptBoth'});
    if(decoded)return [{rawValue:decoded.data}];
    return [];
  }
  throw Error('The QR decoder could not load. Reconnect to the internet and reload the page.');
}
on('verifyQR','click',async()=>{
  try{
    const expected=$('qrText').value.trim(),box=$('qrResult'),source=box.querySelector('canvas')||box.querySelector('img');
    if(!expected||!source)throw Error('Generate a QR code first.');
    const decoded=await decodeQrSource(source);
    if(!decoded.length)throw Error('The QR image could not be decoded. Try a smaller amount of text.');
    const actual=decoded[0].rawValue;
    status('qrVerifyStatus',actual===expected?'Verified: the QR code contains exactly the text or URL you entered.':'Warning: the scanned QR content does not match your input.',actual!==expected);
    if(actual!==expected)status('qrVerifyStatus','Warning: decoded QR content: '+actual,true);
  }catch(error){status('qrVerifyStatus',error.message||'QR verification failed.',true);}
});
on('scanQRFileBtn','click',async()=>{
  try{
    const file=$('qrScanFile')?.files?.[0];if(!file)throw Error('Choose a QR image first.');
    const bitmap=await createImageBitmap(file);
    let decoded;try{decoded=await decodeQrSource(bitmap);}finally{bitmap.close?.();}
    if(!decoded.length)throw Error('No readable QR code was found in this image.');
    status('qrScanStatus','Decoded QR content: '+decoded.map(item=>item.rawValue).join(' | '));
  }catch(error){status('qrScanStatus',error.message||'Could not scan this image.',true);}
});
on('downloadQR','click',()=>{
  const box=$('qrResult'),canvas=box.querySelector('canvas'),img=box.querySelector('img');
  if(canvas)canvas.toBlob(b=>{if(b)downloadBlob(b,'ssg-qr-code.png');else status('qrStatus','Could not export the QR image.',true);});
  else if(img){const a=document.createElement('a');a.href=img.src;a.download='ssg-qr-code.png';a.click();}
  else status('qrStatus','Generate a QR code first.',true);
});

// Color converter
function hexToRgb(hex){const m=hex.match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);return m?m.slice(1).map(v=>parseInt(v,16)):null;}
function rgbToHsl(r,g,b){r/=255;g/=255;b/=255;const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;let h=0,s=0,l=(max+min)/2;
  if(d){s=d/(1-Math.abs(2*l-1));switch(max){case r:h=((g-b)/d)%6;break;case g:h=(b-r)/d+2;break;default:h=(r-g)/d+4;}h*=60;if(h<0)h+=360;}
  return [Math.round(h),Math.round(s*100),Math.round(l*100)];
}
function updateColor(hex){
  const rgb=hexToRgb(hex);if(!rgb)return;
  const [r,g,b]=rgb,hsl=rgbToHsl(r,g,b);$('colorPicker').value='#'+hex.replace('#','');$('hexColor').value='#'+hex.replace('#','');
  $('colorSwatch').style.backgroundColor='#'+hex.replace('#','');
  $('colorValues').textContent=`HEX: #${hex.replace('#','').toUpperCase()}\nRGB: ${r}, ${g}, ${b}\nHSL: ${hsl[0]}°, ${hsl[1]}%, ${hsl[2]}%`;
}
on('colorPicker','input',e=>updateColor(e.target.value));
on('hexColor','input',e=>{if(hexToRgb(e.target.value))updateColor(e.target.value);});
on('copyHex','click',async()=>{try{await navigator.clipboard.writeText($('hexColor').value);status('colorStatus','HEX copied.');}catch{status('colorStatus','Clipboard unavailable.',true);}});
updateColor('#31e6f2');

// Creator templates (explicitly not AI generated)
const templates={
 Friendly:['{topic} — small steps, big progress! ✨','Make every moment count with {topic}.','A little inspiration for your day: {topic}.'],
 Professional:['Discover a smarter approach to {topic}.','Focused on quality, consistency and results: {topic}.','Practical ideas. Meaningful progress. {topic}.'],
 Funny:['Warning: {topic} may cause unstoppable smiles. 😄','We tried to be serious about {topic}. It did not work.','Mood today: 100% {topic}.'],
 Inspirational:['Dream it. Start it. Grow with {topic}.','Your next chapter can begin with {topic}.','Keep moving forward — {topic} is worth the effort.']
};
on('makeCaption','click',()=>{
  const topic=$('captionTopic').value.trim();if(!topic){$('captionResult').textContent='Enter a topic first.';return;}
  const tone=$('captionTone').value,arr=templates[tone]||templates.Friendly;
  $('captionResult').textContent=arr.map(t=>t.replaceAll('{topic}',topic)).join('\n\n');
});
on('makeHashtags','click',()=>{
  const topic=$('hashTopic').value.trim();if(!topic){$('hashResult').textContent='Enter a topic first.';return;}
  const words=topic.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}\s]/gu,'').trim().split(/\s+/).filter(Boolean);
  if(!words.length){$('hashResult').textContent='Enter a topic containing letters or numbers.';return;}
  const tag=words.join('');const title=words.map(w=>w[0]?.toUpperCase()+w.slice(1)).join('');
  $('hashResult').textContent=[`#${tag}`,`#${title}`,`#${tag}Tips`,`#${tag}Daily`,'#CreativeIdeas','#SSGSmartHub'].join(' ');
});

// Web utilities tabs: keep exactly one utility panel visible at a time.
document.querySelectorAll('[data-web-tab]').forEach(tab=>tab.addEventListener('click',()=>{
  document.querySelectorAll('[data-web-tab]').forEach(t=>t.classList.toggle('active',t===tab));
  ['unit','date','case'].forEach(name=>$(`web-${name}`)?.classList.toggle('hidden',name!==tab.dataset.webTab));
}));

// Unit conversion
const units={
 km:{group:'length',toBase:v=>v*1000,fromBase:v=>v/1000},mi:{group:'length',toBase:v=>v*1609.344,fromBase:v=>v/1609.344},
 m:{group:'length',toBase:v=>v,fromBase:v=>v},ft:{group:'length',toBase:v=>v*.3048,fromBase:v=>v/.3048},
 kg:{group:'mass',toBase:v=>v,fromBase:v=>v},lb:{group:'mass',toBase:v=>v*.45359237,fromBase:v=>v/.45359237},
 c:{group:'temp'},f:{group:'temp'},l:{group:'volume',toBase:v=>v,fromBase:v=>v},gal:{group:'volume',toBase:v=>v*3.785411784,fromBase:v=>v/3.785411784}
};
on('convertUnit','click',()=>{
  const raw=$('unitValue').value,v=Number(raw),a=$('unitFrom').value,b=$('unitTo').value;
  if(raw.trim()===''||!Number.isFinite(v)){$('unitResult').textContent='Enter a valid number.';return;}
  if(units[a].group!==units[b].group){$('unitResult').textContent='Choose units from the same measurement group.';return;}
  let result;
  if(a==='c')result=b==='f'?v*9/5+32:v;
  else if(a==='f')result=b==='c'?(v-32)*5/9:v;
  else result=units[b].fromBase(units[a].toBase(v));
  $('unitResult').textContent=`${v} ${a.toUpperCase()} = ${Number(result.toFixed(6))} ${b.toUpperCase()}`;
});

// Date calculator uses UTC calendar dates to avoid daylight-saving errors
function dateUTC(v){const m=v.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return NaN;const y=+m[1],mo=+m[2],d=+m[3],t=Date.UTC(y,mo-1,d),check=new Date(t);return check.getUTCFullYear()===y&&check.getUTCMonth()===mo-1&&check.getUTCDate()===d?t:NaN;}
on('dateDiff','click',()=>{
  const a=dateUTC($('dateStart').value),b=dateUTC($('dateEnd').value);
  if(!Number.isFinite(a)||!Number.isFinite(b)){$('dateResult').textContent='Choose both dates.';return;}
  $('dateResult').textContent=`Difference: ${Math.abs(b-a)/86400000} day(s)${b<a?' (end date is earlier)':''}.`;
});
on('addDateBtn','click',()=>{
  const d=dateUTC($('addDate').value),raw=$('addDays').value,n=Number(raw);
  if(!Number.isFinite(d)||raw.trim()===''||!Number.isInteger(n)||Math.abs(n)>100000){$('addDateResult').textContent='Choose a date and enter a whole number of days (within ±100,000).';return;}
  const x=new Date(d+n*86400000);$('addDateResult').textContent=x.toISOString().slice(0,10);
});

// Additional text utilities
on('reverseText','click',()=>{$('utilityResult').textContent=Array.from($('utilityText').value).reverse().join('');});
on('sortLines','click',()=>{$('utilityResult').textContent=$('utilityText').value.split(/\r?\n/).sort((a,b)=>a.localeCompare(b,undefined,{sensitivity:'base'})).join('\n');});
on('removeDuplicates','click',()=>{$('utilityResult').textContent=[...new Set($('utilityText').value.split(/\r?\n/))].join('\n');});

// Prevent accidental form submission and announce runtime state in console for debugging.
document.querySelectorAll('form').forEach(f=>f.addEventListener('submit',e=>e.preventDefault()));
// PWA installation: use the browser's native install prompt when available.
let deferredInstallPrompt = null;
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  deferredInstallPrompt = event;
});
window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  const installButton = $('installAppBtn');
  if (installButton) {
    installButton.textContent = 'Installed';
    installButton.disabled = true;
  }
});
on('installAppBtn','click',async()=>{
  if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true) {
    alert('SSG SMART HUB is already installed on this device.');
    return;
  }
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    if (choice?.outcome === 'accepted') {
      $('installAppBtn').textContent = 'Installing…';
    }
    deferredInstallPrompt = null;
    return;
  }
  alert('To install SSG SMART HUB: open the browser menu (⋮), then choose “Install app” or “Add to Home screen”. If the option is missing, update Chrome and open this HTTPS link in Chrome.');
});
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('./sw.js').then(registration => {
    registration.update().catch(() => {});
  }).catch(error => console.warn('Service worker registration failed:', error));
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!window.__ssgServiceWorkerReloaded) {
      window.__ssgServiceWorkerReloaded = true;
      window.location.reload();
    }
  });
}
window.addEventListener('beforeunload',()=>{[previewUrl,imageOutputUrl,openedPdfUrl].forEach(u=>{if(u)URL.revokeObjectURL(u);});});
console.info('SSG SMART HUB app.js initialized.');
})();