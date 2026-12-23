(() => {
'use strict';
const $=id=>document.getElementById(id);
const ui={
en:{back:'Back',title:'Business Writer',private:'Free · Local',eyebrow:'WRITE • CONNECT • GROW',heading:'Clear words for everyday business.',subheading:'Create a product description, promotional post, customer thank-you or polite delay response. Your draft is created in your browser and stays on your device.',draftType:'What do you want to write?',product:'Product or service',benefit:'Main customer benefit',language:'Draft language',hint:'Use honest details. Do not add prices, guarantees or claims you cannot verify.',generate:'Create business draft',resultTitle:'Your business draft',local:'On this device',empty:'Your draft will appear here.',copy:'Copy text',download:'Download TXT',clear:'Clear',footer:'Free local writing templates · No account, upload or paid AI',emptyFields:'Enter the product or service and its main customer benefit.',emptyProduct:'Enter the product or service to thank your customer.',copyInvalid:'Create a valid draft first.',copied:'Draft copied.',copyFailed:'Copy is not available in this browser.',downloaded:'Your draft file is ready.',cleared:'Draft cleared.'},
ur:{back:'واپس',title:'بزنس رائٹر',private:'مفت · مقامی',eyebrow:'لکھیں • رابطہ بنائیں • ترقی کریں',heading:'روزمرہ کاروبار کے لیے واضح الفاظ۔',subheading:'پروڈکٹ کی تفصیل، تشہیری پوسٹ، کسٹمر کا شکریہ یا تاخیر کا مؤدبانہ جواب بنائیں۔ ڈرافٹ براؤزر میں بنتا ہے اور ڈیوائس پر رہتا ہے۔',draftType:'آپ کیا لکھنا چاہتے ہیں؟',product:'پروڈکٹ یا سروس',benefit:'کسٹمر کے لیے بنیادی فائدہ',language:'ڈرافٹ کی زبان',hint:'صرف درست معلومات لکھیں۔ غیر مصدقہ قیمت، ضمانت یا دعویٰ شامل نہ کریں۔',generate:'بزنس ڈرافٹ بنائیں',resultTitle:'آپ کا بزنس ڈرافٹ',local:'آپ کے ڈیوائس پر',empty:'آپ کا ڈرافٹ یہاں آئے گا۔',copy:'متن کاپی کریں',download:'TXT ڈاؤن لوڈ',clear:'صاف کریں',footer:'مفت مقامی تحریری ٹیمپلیٹس · اکاؤنٹ یا اپلوڈ نہیں',emptyFields:'پروڈکٹ یا سروس اور اس کا بنیادی فائدہ لکھیں۔',emptyProduct:'کسٹمر کا شکریہ ادا کرنے کے لیے پروڈکٹ یا سروس لکھیں۔',copyInvalid:'پہلے درست ڈرافٹ بنائیں۔',copied:'ڈرافٹ کاپی ہوگیا۔',copyFailed:'اس براؤزر میں کاپی دستیاب نہیں۔',downloaded:'ڈرافٹ فائل تیار ہے۔',cleared:'ڈرافٹ صاف ہوگیا۔'},
hi:{back:'वापस',title:'बिज़नेस राइटर',private:'मुफ़्त · स्थानीय',eyebrow:'लिखें • जुड़ें • बढ़ें',heading:'रोज़मर्रा के कारोबार के लिए साफ़ शब्द।',subheading:'उत्पाद विवरण, प्रचार पोस्ट, धन्यवाद संदेश या विनम्र देरी का जवाब बनाएँ। आपका ड्राफ़्ट ब्राउज़र में ही रहता है।',draftType:'आप क्या लिखना चाहते हैं?',product:'उत्पाद या सेवा',benefit:'ग्राहक का मुख्य लाभ',language:'ड्राफ़्ट भाषा',hint:'सही जानकारी दें। अप्रमाणित कीमत, गारंटी या दावा न जोड़ें।',generate:'बिज़नेस ड्राफ़्ट बनाएँ',resultTitle:'आपका बिज़नेस ड्राफ़्ट',local:'इसी डिवाइस पर',empty:'आपका ड्राफ़्ट यहाँ आएगा।',copy:'कॉपी करें',download:'TXT डाउनलोड',clear:'साफ़ करें',footer:'मुफ़्त स्थानीय लेखन टेम्पलेट · कोई अपलोड नहीं',emptyFields:'उत्पाद या सेवा और उसका मुख्य लाभ लिखें।',emptyProduct:'धन्यवाद देने के लिए उत्पाद या सेवा लिखें।',copyInvalid:'पहले सही ड्राफ़्ट बनाएँ।',copied:'ड्राफ़्ट कॉपी हुआ।',copyFailed:'कॉपी उपलब्ध नहीं।',downloaded:'ड्राफ़्ट फ़ाइल तैयार है।',cleared:'ड्राफ़्ट साफ़ हुआ।'},
zh:{back:'返回',title:'商业写作',private:'免费 · 本地',eyebrow:'写作 • 连接 • 成长',heading:'为日常业务写清楚每句话。',subheading:'创建产品介绍、推广帖子、客户感谢或礼貌的延迟回复。草稿在浏览器本地生成。',draftType:'您想写什么？',product:'产品或服务',benefit:'客户主要收益',language:'草稿语言',hint:'请使用真实信息，不要添加未经核实的价格、保证或声明。',generate:'生成商业草稿',resultTitle:'您的商业草稿',local:'仅在此设备',empty:'草稿将显示在这里。',copy:'复制文本',download:'下载 TXT',clear:'清除',footer:'免费本地写作模板 · 不上传资料',emptyFields:'请输入产品或服务及其主要客户收益。',emptyProduct:'请输入要感谢客户的产品或服务。',copyInvalid:'请先创建有效草稿。',copied:'草稿已复制。',copyFailed:'此浏览器无法复制。',downloaded:'草稿文件已准备好。',cleared:'草稿已清除。'},
es:{back:'Volver',title:'Redactor empresarial',private:'Gratis · Local',eyebrow:'ESCRIBE • CONECTA • CRECE',heading:'Palabras claras para tu negocio diario.',subheading:'Crea una descripción, publicación promocional, agradecimiento o respuesta cortés por demora. Tu borrador permanece en el navegador.',draftType:'¿Qué quieres escribir?',product:'Producto o servicio',benefit:'Beneficio principal para el cliente',language:'Idioma del borrador',hint:'Usa datos reales. No añadas precios, garantías ni afirmaciones sin verificar.',generate:'Crear borrador empresarial',resultTitle:'Tu borrador',local:'En este dispositivo',empty:'Tu borrador aparecerá aquí.',copy:'Copiar texto',download:'Descargar TXT',clear:'Borrar',footer:'Plantillas locales gratis · Sin subir datos',emptyFields:'Escribe el producto o servicio y su beneficio principal.',emptyProduct:'Escribe el producto o servicio para agradecer al cliente.',copyInvalid:'Crea primero un borrador válido.',copied:'Borrador copiado.',copyFailed:'La copia no está disponible.',downloaded:'Tu archivo está listo.',cleared:'Borrador borrado.'},
ar:{back:'رجوع',title:'كاتب الأعمال',private:'مجاني · محلي',eyebrow:'اكتب • تواصل • انمُ',heading:'كلمات واضحة لأعمالك اليومية.',subheading:'أنشئ وصف منتج أو منشوراً ترويجياً أو رسالة شكر أو رداً مهذباً عن التأخير. تتم كتابة المسودة في المتصفح.',draftType:'ماذا تريد أن تكتب؟',product:'المنتج أو الخدمة',benefit:'الفائدة الأساسية للعميل',language:'لغة المسودة',hint:'استخدم معلومات صحيحة ولا تضف أسعاراً أو ضمانات أو ادعاءات غير مؤكدة.',generate:'إنشاء مسودة أعمال',resultTitle:'مسودة عملك',local:'على هذا الجهاز',empty:'ستظهر المسودة هنا.',copy:'نسخ النص',download:'تنزيل TXT',clear:'مسح',footer:'قوالب كتابة محلية مجانية · لا يتم رفع البيانات',emptyFields:'أدخل المنتج أو الخدمة وفائدتها الأساسية للعميل.',emptyProduct:'أدخل المنتج أو الخدمة لشكر العميل.',copyInvalid:'أنشئ مسودة صحيحة أولاً.',copied:'تم نسخ المسودة.',copyFailed:'النسخ غير متاح.',downloaded:'ملف المسودة جاهز.',cleared:'تم مسح المسودة.'},
fr:{back:'Retour',title:'Rédacteur commercial',private:'Gratuit · Local',eyebrow:'ÉCRIRE • CONNECTER • GRANDIR',heading:'Des mots clairs pour votre activité.',subheading:'Créez une description, une publication promotionnelle, un remerciement ou une réponse polie en cas de retard. Le brouillon reste dans votre navigateur.',draftType:'Que souhaitez-vous écrire ?',product:'Produit ou service',benefit:'Avantage principal pour le client',language:'Langue du brouillon',hint:'Utilisez des informations exactes. N’ajoutez pas de prix, garanties ou affirmations non vérifiés.',generate:'Créer un brouillon',resultTitle:'Votre brouillon commercial',local:'Sur cet appareil',empty:'Votre brouillon apparaîtra ici.',copy:'Copier le texte',download:'Télécharger TXT',clear:'Effacer',footer:'Modèles locaux gratuits · Aucun envoi de données',emptyFields:'Saisissez le produit ou service et son avantage principal.',emptyProduct:'Saisissez le produit ou service à remercier.',copyInvalid:'Créez d’abord un brouillon valide.',copied:'Brouillon copié.',copyFailed:'Copie indisponible.',downloaded:'Votre fichier est prêt.',cleared:'Brouillon effacé.'},
bn:{back:'ফিরে যান',title:'ব্যবসায়িক লেখক',private:'বিনামূল্যে · স্থানীয়',eyebrow:'লিখুন • যুক্ত হন • এগিয়ে যান',heading:'দৈনন্দিন ব্যবসার জন্য পরিষ্কার ভাষা।',subheading:'পণ্যের বিবরণ, প্রচারমূলক পোস্ট, ধন্যবাদ বার্তা বা বিলম্বের ভদ্র উত্তর তৈরি করুন। খসড়া ব্রাউজারেই থাকে।',draftType:'আপনি কী লিখতে চান?',product:'পণ্য বা সেবা',benefit:'গ্রাহকের প্রধান সুবিধা',language:'খসড়ার ভাষা',hint:'সঠিক তথ্য ব্যবহার করুন। যাচাই না করা দাম, গ্যারান্টি বা দাবি যোগ করবেন না।',generate:'ব্যবসায়িক খসড়া তৈরি',resultTitle:'আপনার খসড়া',local:'এই ডিভাইসে',empty:'খসড়া এখানে দেখা যাবে।',copy:'কপি করুন',download:'TXT ডাউনলোড',clear:'মুছুন',footer:'বিনামূল্যের স্থানীয় টেমপ্লেট · কোনো আপলোড নয়',emptyFields:'পণ্য বা সেবা এবং তার প্রধান সুবিধা লিখুন।',emptyProduct:'ধন্যবাদ জানাতে পণ্য বা সেবার নাম লিখুন।',copyInvalid:'আগে একটি সঠিক খসড়া তৈরি করুন।',copied:'খসড়া কপি হয়েছে।',copyFailed:'কপি সম্ভব নয়।',downloaded:'ফাইল প্রস্তুত।',cleared:'খসড়া মুছে ফেলা হয়েছে।'},
pt:{back:'Voltar',title:'Redator empresarial',private:'Grátis · Local',eyebrow:'ESCREVA • CONECTE • CRESÇA',heading:'Palavras claras para o dia a dia do negócio.',subheading:'Crie uma descrição, publicação promocional, agradecimento ou resposta educada sobre atraso. O rascunho fica no navegador.',draftType:'O que deseja escrever?',product:'Produto ou serviço',benefit:'Principal benefício para o cliente',language:'Idioma do rascunho',hint:'Use informações verdadeiras. Não adicione preços, garantias ou afirmações não verificadas.',generate:'Criar rascunho comercial',resultTitle:'Seu rascunho',local:'Neste dispositivo',empty:'Seu rascunho aparecerá aqui.',copy:'Copiar texto',download:'Baixar TXT',clear:'Limpar',footer:'Modelos locais gratuitos · Sem envio de dados',emptyFields:'Informe o produto ou serviço e seu principal benefício.',emptyProduct:'Informe o produto ou serviço para agradecer ao cliente.',copyInvalid:'Crie um rascunho válido primeiro.',copied:'Rascunho copiado.',copyFailed:'Cópia indisponível.',downloaded:'Arquivo pronto.',cleared:'Rascunho limpo.'},
id:{back:'Kembali',title:'Penulis Bisnis',private:'Gratis · Lokal',eyebrow:'TULIS • TERHUBUNG • TUMBUH',heading:'Kata-kata jelas untuk bisnis sehari-hari.',subheading:'Buat deskripsi produk, posting promosi, ucapan terima kasih, atau jawaban sopan atas keterlambatan. Draf tetap di browser.',draftType:'Apa yang ingin Anda tulis?',product:'Produk atau layanan',benefit:'Manfaat utama bagi pelanggan',language:'Bahasa draf',hint:'Gunakan informasi yang benar. Jangan tambahkan harga, jaminan, atau klaim yang belum diverifikasi.',generate:'Buat draf bisnis',resultTitle:'Draf bisnis Anda',local:'Di perangkat ini',empty:'Draf akan muncul di sini.',copy:'Salin teks',download:'Unduh TXT',clear:'Hapus',footer:'Template lokal gratis · Tidak ada unggahan',emptyFields:'Masukkan produk atau layanan dan manfaat utamanya.',emptyProduct:'Masukkan produk atau layanan untuk berterima kasih kepada pelanggan.',copyInvalid:'Buat draf yang valid terlebih dahulu.',copied:'Draf disalin.',copyFailed:'Penyalinan tidak tersedia.',downloaded:'File draf siap.',cleared:'Draf dihapus.'}
};
const types={
en:{product:'Product description',promotion:'Promotional post',thanks:'Customer thank-you',delay:'Polite delay response'},
ur:{product:'پروڈکٹ کی تفصیل',promotion:'تشہیری پوسٹ',thanks:'کسٹمر کا شکریہ',delay:'تاخیر کا مؤدبانہ جواب'},
hi:{product:'उत्पाद विवरण',promotion:'प्रचार पोस्ट',thanks:'ग्राहक का धन्यवाद',delay:'देरी का विनम्र जवाब'},
zh:{product:'产品介绍',promotion:'推广帖子',thanks:'客户感谢',delay:'礼貌的延迟回复'},
es:{product:'Descripción del producto',promotion:'Publicación promocional',thanks:'Agradecimiento al cliente',delay:'Respuesta cortés por demora'},
ar:{product:'وصف المنتج',promotion:'منشور ترويجي',thanks:'شكر العميل',delay:'رد مهذب عن التأخير'},
fr:{product:'Description du produit',promotion:'Publication promotionnelle',thanks:'Remerciement client',delay:'Réponse polie en cas de retard'},
bn:{product:'পণ্যের বিবরণ',promotion:'প্রচারমূলক পোস্ট',thanks:'গ্রাহককে ধন্যবাদ',delay:'বিলম্বের ভদ্র উত্তর'},
pt:{product:'Descrição do produto',promotion:'Publicação promocional',thanks:'Agradecimento ao cliente',delay:'Resposta educada sobre atraso'},
id:{product:'Deskripsi produk',promotion:'Posting promosi',thanks:'Ucapan terima kasih pelanggan',delay:'Jawaban sopan atas keterlambatan'}
};
let currentLang='en',draft='',contentTouched=false;
const getLang=()=>{try{return window.SSGI18N?.current?.()||localStorage.getItem('ssg-language')||'ur'}catch(_){return'ur'}};
const t=key=>(ui[currentLang]||ui.en)[key]||ui.en[key]||key;
function applyLanguage(lang){currentLang=ui[lang]?lang:'en';document.documentElement.lang=currentLang;document.documentElement.dir=['ur','ar'].includes(currentLang)?'rtl':'ltr';document.querySelectorAll('[data-ui]').forEach(node=>{const key=node.dataset.ui;node.textContent=t(key)});const labels=types[currentLang]||types.en;for(const option of $('business-type').options)option.textContent=labels[option.value];if(!contentTouched)$('business-language').value=currentLang;if(draft)$('business-result').textContent=draft;}
function makeDraft(){
 const type=$('business-type').value,product=$('business-product').value.trim(),benefit=$('business-benefit').value.trim(),lang=$('business-language').value;
 const templates={
 en:{
 product:()=>product+'\n\nDesigned for people who want '+benefit+'. Contact us for details, availability and current pricing.',
 promotion:()=> 'Discover '+product+'.\n\nThe key benefit: '+benefit+'.\n\nMessage us to learn more. Availability and terms may apply.',
 thanks:()=> 'Thank you for choosing '+product+'. We are glad it helps with '+benefit+'.',
 delay:()=> 'Thank you for your patience. We are checking the details and will share an update as soon as possible.'
 },
 ur:{
 product:()=>product+'\n\nان لوگوں کے لیے بنایا گیا ہے جو '+benefit+' چاہتے ہیں۔ تفصیلات، دستیابی اور موجودہ قیمت کے لیے رابطہ کریں۔',
 promotion:()=>product+' کو دریافت کریں۔\n\nبنیادی فائدہ: '+benefit+'۔\n\nمزید جاننے کے لیے ہمیں پیغام بھیجیں۔ شرائط لاگو ہوسکتی ہیں۔',
 thanks:()=>product+' منتخب کرنے کا شکریہ۔ ہمیں خوشی ہے کہ یہ '+benefit+' میں مددگار ہے۔',
 delay:()=> 'آپ کے صبر کا شکریہ۔ ہم تفصیلات دیکھ رہے ہیں اور جلد از جلد آپ کو اپڈیٹ دیں گے۔'
 },
 hi:{
 product:()=>product+'\n\nउन लोगों के लिए बनाया गया है जो '+benefit+' चाहते हैं। विवरण और उपलब्धता के लिए संपर्क करें।',
 promotion:()=> 'पेश है '+product+'.\n\nमुख्य लाभ: '+benefit+'.\n\nअधिक जानकारी के लिए संदेश भेजें। शर्तें लागू हो सकती हैं।',
 thanks:()=>product+' चुनने के लिए धन्यवाद। हमें खुशी है कि यह '+benefit+' में मदद करता है।',
 delay:()=> 'आपके धैर्य के लिए धन्यवाद। हम विवरण जाँच रहे हैं और जल्द ही अपडेट देंगे।'
 },
 zh:{
 product:()=>product+'\n\n为需要'+benefit+'的人设计。请联系我们了解详情、供应情况和当前价格。',
 promotion:()=> '了解'+product+'。\n\n主要优势：'+benefit+'。\n\n欢迎留言了解更多。可能适用相关条款。',
 thanks:()=> '感谢您选择'+product+'。很高兴它能帮助您实现'+benefit+'。',
 delay:()=> '感谢您的耐心。我们正在核实详情，并会尽快向您更新。'
 },
 es:{
 product:()=>product+'\n\nDiseñado para quienes buscan '+benefit+'. Contáctanos para conocer detalles, disponibilidad y precios actuales.',
 promotion:()=> 'Descubre '+product+'.\n\nBeneficio principal: '+benefit+'.\n\nEscríbenos para saber más. Pueden aplicarse condiciones.',
 thanks:()=> 'Gracias por elegir '+product+'. Nos alegra que te ayude con '+benefit+'.',
 delay:()=> 'Gracias por tu paciencia. Estamos revisando los detalles y compartiremos una actualización lo antes posible.'
 },
 ar:{
 product:()=>product+'\n\nمصمم لمن يبحثون عن '+benefit+'. تواصل معنا لمعرفة التفاصيل والتوفر والأسعار الحالية.',
 promotion:()=> 'اكتشف '+product+'.\n\nالفائدة الأساسية: '+benefit+'.\n\nراسلنا لمعرفة المزيد. قد تطبق الشروط.',
 thanks:()=> 'شكراً لاختيارك '+product+'. يسعدنا أنه يساعدك في '+benefit+'.',
 delay:()=> 'شكراً لصبرك. نراجع التفاصيل وسنشاركك تحديثاً في أقرب وقت ممكن.'
 },
 fr:{
 product:()=>product+'\n\nConçu pour les personnes qui recherchent '+benefit+'. Contactez-nous pour les détails, la disponibilité et les tarifs actuels.',
 promotion:()=> 'Découvrez '+product+'.\n\nAvantage principal : '+benefit+'.\n\nÉcrivez-nous pour en savoir plus. Des conditions peuvent s’appliquer.',
 thanks:()=> 'Merci d’avoir choisi '+product+'. Nous sommes heureux qu’il vous aide pour '+benefit+'.',
 delay:()=> 'Merci pour votre patience. Nous vérifions les détails et vous tiendrons informé dès que possible.'
 },
 bn:{
 product:()=>product+'\n\nযারা '+benefit+' চান তাদের জন্য তৈরি। বিস্তারিত ও প্রাপ্যতা জানতে যোগাযোগ করুন।',
 promotion:()=>product+' সম্পর্কে জানুন।\n\nপ্রধান সুবিধা: '+benefit+'।\n\nআরও জানতে বার্তা পাঠান। শর্ত প্রযোজ্য হতে পারে।',
 thanks:()=>product+' বেছে নেওয়ার জন্য ধন্যবাদ। এটি '+benefit+'-এ সহায়তা করছে জেনে ভালো লাগছে।',
 delay:()=> 'আপনার ধৈর্যের জন্য ধন্যবাদ। আমরা বিস্তারিত যাচাই করছি এবং দ্রুত আপডেট জানাব।'
 },
 pt:{
 product:()=>product+'\n\nCriado para quem procura '+benefit+'. Entre em contato para detalhes, disponibilidade e preços atuais.',
 promotion:()=> 'Conheça '+product+'.\n\nPrincipal benefício: '+benefit+'.\n\nEnvie uma mensagem para saber mais. Podem aplicar-se condições.',
 thanks:()=> 'Obrigado por escolher '+product+'. Ficamos felizes que ajude com '+benefit+'.',
 delay:()=> 'Agradecemos sua paciência. Estamos verificando os detalhes e enviaremos uma atualização assim que possível.'
 },
 id:{
 product:()=>product+'\n\nDibuat untuk orang yang membutuhkan '+benefit+'. Hubungi kami untuk detail, ketersediaan, dan harga terkini.',
 promotion:()=> 'Kenali '+product+'.\n\nManfaat utama: '+benefit+'.\n\nKirim pesan untuk informasi lebih lanjut. Syarat dapat berlaku.',
 thanks:()=> 'Terima kasih telah memilih '+product+'. Kami senang produk ini membantu '+benefit+'.',
 delay:()=> 'Terima kasih atas kesabaran Anda. Kami sedang memeriksa detail dan akan segera memberi kabar.'
 }
 };
 if(type==='delay'){draft=(templates[lang]||templates.en).delay();}
 else if(type==='thanks'&&!product){draft='';$('business-result').textContent=t('empty');$('business-status').textContent=t('emptyProduct');$('copy-business').disabled=true;$('download-business').disabled=true;$('business-product').focus();return;}
 else if(!product||!benefit){draft='';$('business-status').textContent=t('emptyFields');$('business-product').focus();$('business-result').textContent=t('empty');$('copy-business').disabled=true;$('download-business').disabled=true;return;}
 else {draft=(templates[lang]||templates.en)[type]();}
 $('business-result').textContent=draft;$('business-status').textContent='';$('copy-business').disabled=false;$('download-business').disabled=false;
}
async function copyDraft(){if(!draft){$('business-status').textContent=t('copyInvalid');return;}try{let copied=false;if(navigator.clipboard?.writeText){try{await navigator.clipboard.writeText(draft);copied=true;}catch(_){}}if(!copied){const area=document.createElement('textarea');area.value=draft;area.setAttribute('readonly','');area.style.position='fixed';area.style.opacity='0';document.body.appendChild(area);area.select();copied=document.execCommand('copy');area.remove();}if(!copied)throw new Error('copy failed');$('business-status').textContent=t('copied')}catch(_){$('business-status').textContent=t('copyFailed')}}
function downloadDraft(){if(!draft)return;const blob=new Blob([draft],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='business-writer-draft.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$('business-status').textContent=t('downloaded')}
function clearDraft(){$('business-product').value='';$('business-benefit').value='';draft='';$('business-result').textContent=t('empty');$('business-status').textContent=t('cleared');$('copy-business').disabled=true;$('download-business').disabled=true;}
$('generate-business').addEventListener('click',makeDraft);
$('copy-business').addEventListener('click',copyDraft);
$('download-business').addEventListener('click',downloadDraft);
$('clear-business').addEventListener('click',clearDraft);
$('business-language').addEventListener('change',()=>{contentTouched=true;});
document.addEventListener('ssg:languagechange',event=>applyLanguage(event.detail?.language||getLang()));
applyLanguage(getLang());
})();