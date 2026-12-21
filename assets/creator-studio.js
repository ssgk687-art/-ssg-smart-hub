(() => {
'use strict';
const $=id=>document.getElementById(id);
const dictionaries={
en:{back:'Back',title:'Creator Studio',private:'Private · Free',eyebrow:'CREATE • SHARE • GROW',heading:'Make your next post easier.',subheading:'Build platform-ready captions, hooks, calls to action, hashtags and profile bios. Everything runs in your browser — no account, upload or paid AI.',postTab:'Post Creator',bioTab:'Profile Bio',platform:'Platform',tone:'Writing tone',language:'Content language',topic:'What is your post about?',topicPlaceholder:'Example: handmade home bakery, organic dates, mobile photography',topicHint:'Use a product, service, event or idea. Keep it specific for better results.',generate:'Generate post ideas',resultTitle:'Your content draft',local:'On this device',emptyResult:'Your draft will appear here.',copy:'Copy text',download:'Download TXT',clear:'Clear',profileName:'Profile or business name',niche:'What do you create or offer?',bioLanguage:'Bio language',generateBio:'Create profile bios',bioResultTitle:'Profile bio suggestions',emptyBio:'Two profile bio ideas will appear here.',footer:'Free local templates · Your ideas stay on your device · Review before publishing',emptyTopic:'Enter a topic first.',emptyBioError:'Enter both fields.',copied:'Copied.',copyFailed:'Copy is not available in this browser.',ready:'Your text file is ready.',cleared:'Draft cleared.',hook:'Hook',caption:'Caption',cta:'Call to action',hashtags:'Hashtags',bioOne:'Bio idea 1',bioTwo:'Bio idea 2'},
ur:{back:'واپس',title:'کریئیٹر اسٹوڈیو',private:'مفت · نجی',eyebrow:'بنائیں • شیئر کریں • آگے بڑھیں',heading:'اپنی اگلی پوسٹ آسان بنائیں۔',subheading:'سوشل پلیٹ فارم کے لیے کیپشن، ہُک، کال ٹو ایکشن، ہیش ٹیگز اور پروفائل بائیو بنائیں۔ سب کچھ اسی براؤزر میں ہوتا ہے؛ اکاؤنٹ، اپلوڈ یا پیڈ AI نہیں۔',postTab:'پوسٹ بنائیں',bioTab:'پروفائل بائیو',platform:'پلیٹ فارم',tone:'تحریر کا انداز',language:'مواد کی زبان',topic:'آپ کی پوسٹ کس بارے میں ہے؟',topicPlaceholder:'مثال: ہوم بیکری، کھجوریں، موبائل فوٹوگرافی',topicHint:'پروڈکٹ، سروس، تقریب یا آئیڈیا واضح لکھیں۔',generate:'پوسٹ آئیڈیاز بنائیں',resultTitle:'آپ کا تیار کردہ مواد',local:'آپ کے ڈیوائس پر',emptyResult:'آپ کا مواد یہاں نظر آئے گا۔',copy:'متن کاپی کریں',download:'TXT ڈاؤن لوڈ',clear:'صاف کریں',profileName:'پروفائل یا کاروبار کا نام',niche:'آپ کیا بناتے یا پیش کرتے ہیں؟',bioLanguage:'بائیو کی زبان',generateBio:'پروفائل بائیو بنائیں',bioResultTitle:'پروفائل بائیو تجاویز',emptyBio:'دو بائیو تجاویز یہاں آئیں گی۔',footer:'مفت مقامی ٹیمپلیٹس · آپ کے آئیڈیاز ڈیوائس پر رہتے ہیں · پوسٹ سے پہلے جائزہ لیں',emptyTopic:'پہلے موضوع لکھیں۔',emptyBioError:'دونوں خانے پُر کریں۔',copied:'کاپی ہوگیا۔',copyFailed:'اس براؤزر میں کاپی دستیاب نہیں۔',ready:'آپ کی ٹیکسٹ فائل تیار ہے۔',cleared:'ڈرافٹ صاف ہوگیا۔',hook:'دلچسپ آغاز',caption:'کیپشن',cta:'اگلا قدم',hashtags:'ہیش ٹیگز',bioOne:'بائیو تجویز 1',bioTwo:'بائیو تجویز 2'},
hi:{back:'वापस',title:'क्रिएटर स्टूडियो',private:'मुफ़्त · निजी',eyebrow:'बनाएँ • साझा करें • आगे बढ़ें',heading:'अपनी अगली पोस्ट आसान बनाएँ।',subheading:'कैप्शन, हुक, कॉल टू एक्शन, हैशटैग और प्रोफ़ाइल बायो बनाएँ। सब कुछ ब्राउज़र में चलता है।',postTab:'पोस्ट बनाएँ',bioTab:'प्रोफ़ाइल बायो',platform:'प्लेटफ़ॉर्म',tone:'लिखने का अंदाज़',language:'कंटेंट भाषा',topic:'पोस्ट किस बारे में है?',topicPlaceholder:'उदाहरण: होम बेकरी, खजूर, मोबाइल फ़ोटोग्राफ़ी',topicHint:'किसी उत्पाद, सेवा, कार्यक्रम या विचार को स्पष्ट लिखें।',generate:'पोस्ट आइडिया बनाएँ',resultTitle:'आपका कंटेंट ड्राफ़्ट',local:'इसी डिवाइस पर',emptyResult:'आपका ड्राफ़्ट यहाँ दिखेगा।',copy:'कॉपी करें',download:'TXT डाउनलोड',clear:'साफ़ करें',profileName:'प्रोफ़ाइल या व्यवसाय का नाम',niche:'आप क्या बनाते या देते हैं?',bioLanguage:'बायो भाषा',generateBio:'प्रोफ़ाइल बायो बनाएँ',bioResultTitle:'प्रोफ़ाइल बायो सुझाव',emptyBio:'दो बायो सुझाव यहाँ दिखेंगे।',footer:'मुफ़्त स्थानीय टेम्पलेट · आपके विचार डिवाइस पर रहते हैं',emptyTopic:'पहले विषय लिखें।',emptyBioError:'दोनों फ़ील्ड भरें।',copied:'कॉपी हो गया।',copyFailed:'इस ब्राउज़र में कॉपी उपलब्ध नहीं।',ready:'टेक्स्ट फ़ाइल तैयार है।',cleared:'ड्राफ़्ट साफ़ हुआ।',hook:'शुरुआत',caption:'कैप्शन',cta:'अगला कदम',hashtags:'हैशटैग',bioOne:'बायो सुझाव 1',bioTwo:'बायो सुझाव 2'},
zh:{back:'返回',title:'创作工作室',private:'免费 · 私密',eyebrow:'创作 • 分享 • 成长',heading:'让下一篇帖子更容易。',subheading:'创建适合平台的文案、开头、行动号召、标签和个人简介。所有处理都在浏览器本地完成。',postTab:'帖子创作',bioTab:'个人简介',platform:'平台',tone:'写作语气',language:'内容语言',topic:'帖子主题是什么？',topicPlaceholder:'例如：手工烘焙、椰枣、手机摄影',topicHint:'请具体描述产品、服务、活动或想法。',generate:'生成帖子创意',resultTitle:'内容草稿',local:'仅在此设备',emptyResult:'草稿将显示在这里。',copy:'复制文本',download:'下载 TXT',clear:'清除',profileName:'个人或企业名称',niche:'您创作或提供什么？',bioLanguage:'简介语言',generateBio:'生成个人简介',bioResultTitle:'简介建议',emptyBio:'这里将显示两条简介。',footer:'免费本地模板 · 内容保留在设备上',emptyTopic:'请先输入主题。',emptyBioError:'请填写两个字段。',copied:'已复制。',copyFailed:'此浏览器无法复制。',ready:'文本文件已准备好。',cleared:'草稿已清除。',hook:'开场',caption:'文案',cta:'行动号召',hashtags:'标签',bioOne:'简介建议 1',bioTwo:'简介建议 2'},
es:{back:'Volver',title:'Estudio creativo',private:'Gratis · Privado',eyebrow:'CREA • COMPARTE • CRECE',heading:'Prepara tu próxima publicación.',subheading:'Crea textos, ganchos, llamadas a la acción, hashtags y biografías. Todo funciona en tu navegador.',postTab:'Crear publicación',bioTab:'Biografía',platform:'Plataforma',tone:'Tono',language:'Idioma del contenido',topic:'¿De qué trata tu publicación?',topicPlaceholder:'Ejemplo: panadería casera, dátiles, fotografía móvil',topicHint:'Describe un producto, servicio, evento o idea concreta.',generate:'Generar ideas',resultTitle:'Borrador de contenido',local:'En este dispositivo',emptyResult:'Tu borrador aparecerá aquí.',copy:'Copiar texto',download:'Descargar TXT',clear:'Borrar',profileName:'Nombre del perfil o negocio',niche:'¿Qué creas u ofreces?',bioLanguage:'Idioma de la biografía',generateBio:'Crear biografías',bioResultTitle:'Sugerencias de biografía',emptyBio:'Aquí aparecerán dos ideas.',footer:'Plantillas locales gratis · Tus ideas permanecen en tu dispositivo',emptyTopic:'Escribe un tema primero.',emptyBioError:'Completa ambos campos.',copied:'Copiado.',copyFailed:'La copia no está disponible.',ready:'Tu archivo de texto está listo.',cleared:'Borrador borrado.',hook:'Gancho',caption:'Texto',cta:'Llamada a la acción',hashtags:'Hashtags',bioOne:'Idea de bio 1',bioTwo:'Idea de bio 2'},
ar:{back:'رجوع',title:'استوديو الإبداع',private:'مجاني · خاص',eyebrow:'أنشئ • شارك • تطوّر',heading:'اجعل منشورك القادم أسهل.',subheading:'أنشئ نصوصاً وبدايات جذابة ودعوات لاتخاذ إجراء ووسوماً ونبذات شخصية. تتم المعالجة داخل المتصفح.',postTab:'إنشاء منشور',bioTab:'نبذة شخصية',platform:'المنصة',tone:'أسلوب الكتابة',language:'لغة المحتوى',topic:'عمّ يتحدث منشورك؟',topicPlaceholder:'مثال: مخبز منزلي، تمر، تصوير الهاتف',topicHint:'اكتب منتجاً أو خدمة أو مناسبة أو فكرة بوضوح.',generate:'إنشاء أفكار للمنشور',resultTitle:'مسودة المحتوى',local:'على هذا الجهاز',emptyResult:'ستظهر المسودة هنا.',copy:'نسخ النص',download:'تنزيل TXT',clear:'مسح',profileName:'اسم الملف أو النشاط',niche:'ماذا تصنع أو تقدم؟',bioLanguage:'لغة النبذة',generateBio:'إنشاء نبذات',bioResultTitle:'اقتراحات النبذة',emptyBio:'سيظهر اقتراحان هنا.',footer:'قوالب محلية مجانية · تبقى أفكارك على جهازك',emptyTopic:'أدخل الموضوع أولاً.',emptyBioError:'أدخل الحقلين.',copied:'تم النسخ.',copyFailed:'النسخ غير متاح في هذا المتصفح.',ready:'ملف النص جاهز.',cleared:'تم مسح المسودة.',hook:'افتتاحية',caption:'النص',cta:'دعوة للإجراء',hashtags:'وسوم',bioOne:'اقتراح النبذة 1',bioTwo:'اقتراح النبذة 2'},
fr:{back:'Retour',title:'Studio créatif',private:'Gratuit · Privé',eyebrow:'CRÉER • PARTAGER • GRANDIR',heading:'Préparez votre prochaine publication.',subheading:'Créez des textes, accroches, appels à l’action, hashtags et biographies. Tout reste dans votre navigateur.',postTab:'Créer une publication',bioTab:'Biographie',platform:'Plateforme',tone:'Ton rédactionnel',language:'Langue du contenu',topic:'Quel est le sujet de votre publication ?',topicPlaceholder:'Exemple : boulangerie maison, dattes, photo mobile',topicHint:'Décrivez précisément un produit, service, événement ou une idée.',generate:'Générer des idées',resultTitle:'Votre brouillon',local:'Sur cet appareil',emptyResult:'Votre brouillon apparaîtra ici.',copy:'Copier le texte',download:'Télécharger TXT',clear:'Effacer',profileName:'Nom du profil ou de l’entreprise',niche:'Que créez-vous ou proposez-vous ?',bioLanguage:'Langue de la bio',generateBio:'Créer des biographies',bioResultTitle:'Suggestions de bio',emptyBio:'Deux suggestions apparaîtront ici.',footer:'Modèles locaux gratuits · Vos idées restent sur votre appareil',emptyTopic:'Saisissez d’abord un sujet.',emptyBioError:'Remplissez les deux champs.',copied:'Copié.',copyFailed:'Copie indisponible dans ce navigateur.',ready:'Votre fichier texte est prêt.',cleared:'Brouillon effacé.',hook:'Accroche',caption:'Texte',cta:'Appel à l’action',hashtags:'Hashtags',bioOne:'Bio 1',bioTwo:'Bio 2'},
bn:{back:'ফিরে যান',title:'ক্রিয়েটর স্টুডিও',private:'বিনামূল্যে · ব্যক্তিগত',eyebrow:'তৈরি • শেয়ার • এগিয়ে যান',heading:'পরের পোস্টটি সহজে তৈরি করুন।',subheading:'ক্যাপশন, আকর্ষণীয় শুরু, করণীয়, হ্যাশট্যাগ ও প্রোফাইল বায়ো তৈরি করুন। সবকিছু ব্রাউজারেই হয়।',postTab:'পোস্ট তৈরি',bioTab:'প্রোফাইল বায়ো',platform:'প্ল্যাটফর্ম',tone:'লেখার ধরন',language:'কনটেন্টের ভাষা',topic:'পোস্টটি কী নিয়ে?',topicPlaceholder:'উদাহরণ: ঘরোয়া বেকারি, খেজুর, মোবাইল ফটোগ্রাফি',topicHint:'পণ্য, সেবা, অনুষ্ঠান বা ধারণা নির্দিষ্ট করে লিখুন।',generate:'পোস্টের ধারণা তৈরি',resultTitle:'আপনার কনটেন্ট খসড়া',local:'এই ডিভাইসে',emptyResult:'খসড়া এখানে দেখা যাবে।',copy:'কপি করুন',download:'TXT ডাউনলোড',clear:'মুছুন',profileName:'প্রোফাইল বা ব্যবসার নাম',niche:'আপনি কী তৈরি বা অফার করেন?',bioLanguage:'বায়োর ভাষা',generateBio:'প্রোফাইল বায়ো তৈরি',bioResultTitle:'বায়ো প্রস্তাবনা',emptyBio:'এখানে দুটি বায়ো আসবে।',footer:'বিনামূল্যের স্থানীয় টেমপ্লেট · আপনার ধারণা ডিভাইসেই থাকে',emptyTopic:'আগে বিষয় লিখুন।',emptyBioError:'দুটি ঘর পূরণ করুন।',copied:'কপি হয়েছে।',copyFailed:'এই ব্রাউজারে কপি সম্ভব নয়।',ready:'টেক্সট ফাইল প্রস্তুত।',cleared:'খসড়া মুছে ফেলা হয়েছে।',hook:'শুরু',caption:'ক্যাপশন',cta:'পরবর্তী পদক্ষেপ',hashtags:'হ্যাশট্যাগ',bioOne:'বায়ো ১',bioTwo:'বায়ো ২'},
pt:{back:'Voltar',title:'Estúdio criativo',private:'Grátis · Privado',eyebrow:'CRIAR • PARTILHAR • CRESCER',heading:'Prepare a sua próxima publicação.',subheading:'Crie textos, ganchos, chamadas para ação, hashtags e biografias. Tudo funciona no navegador.',postTab:'Criar publicação',bioTab:'Biografia',platform:'Plataforma',tone:'Tom de escrita',language:'Idioma do conteúdo',topic:'Sobre o que é a publicação?',topicPlaceholder:'Exemplo: padaria caseira, tâmaras, fotografia móvel',topicHint:'Descreva um produto, serviço, evento ou ideia específica.',generate:'Gerar ideias',resultTitle:'Rascunho do conteúdo',local:'Neste dispositivo',emptyResult:'O rascunho aparecerá aqui.',copy:'Copiar texto',download:'Baixar TXT',clear:'Limpar',profileName:'Nome do perfil ou negócio',niche:'O que cria ou oferece?',bioLanguage:'Idioma da bio',generateBio:'Criar biografias',bioResultTitle:'Sugestões de bio',emptyBio:'Duas sugestões aparecerão aqui.',footer:'Modelos locais gratuitos · Suas ideias ficam no dispositivo',emptyTopic:'Digite um tema primeiro.',emptyBioError:'Preencha os dois campos.',copied:'Copiado.',copyFailed:'Cópia indisponível neste navegador.',ready:'Seu arquivo de texto está pronto.',cleared:'Rascunho limpo.',hook:'Gancho',caption:'Legenda',cta:'Chamada para ação',hashtags:'Hashtags',bioOne:'Bio 1',bioTwo:'Bio 2'},
id:{back:'Kembali',title:'Studio Kreator',private:'Gratis · Privat',eyebrow:'BUAT • BAGIKAN • TUMBUH',heading:'Buat postingan berikutnya lebih mudah.',subheading:'Buat caption, pembuka, ajakan bertindak, hashtag, dan bio profil. Semua diproses di browser.',postTab:'Buat Postingan',bioTab:'Bio Profil',platform:'Platform',tone:'Gaya tulisan',language:'Bahasa konten',topic:'Apa topik postingan Anda?',topicPlaceholder:'Contoh: roti rumahan, kurma, fotografi ponsel',topicHint:'Jelaskan produk, layanan, acara, atau ide secara spesifik.',generate:'Buat ide postingan',resultTitle:'Draf konten Anda',local:'Di perangkat ini',emptyResult:'Draf akan muncul di sini.',copy:'Salin teks',download:'Unduh TXT',clear:'Hapus',profileName:'Nama profil atau bisnis',niche:'Apa yang Anda buat atau tawarkan?',bioLanguage:'Bahasa bio',generateBio:'Buat bio profil',bioResultTitle:'Saran bio profil',emptyBio:'Dua saran bio akan muncul di sini.',footer:'Template lokal gratis · Ide Anda tetap di perangkat',emptyTopic:'Masukkan topik terlebih dahulu.',emptyBioError:'Isi kedua kolom.',copied:'Tersalin.',copyFailed:'Penyalinan tidak tersedia.',ready:'File teks siap.',cleared:'Draf dihapus.',hook:'Pembuka',caption:'Caption',cta:'Ajakan bertindak',hashtags:'Hashtag',bioOne:'Ide bio 1',bioTwo:'Ide bio 2'}
};
const toneStarts={
en:{Friendly:'A little inspiration for',Professional:'Discover a practical approach to',Funny:'We have a serious case of loving',Inspirational:'Start where you are and grow with',Promotional:'Looking for a better way to enjoy'},
ur:{Friendly:'آج کچھ نیا اور اچھا شیئر کریں:',Professional:'پیش کرتے ہیں ایک مفید انداز:',Funny:'لگتا ہے ہمیں اس چیز سے کچھ زیادہ ہی محبت ہے:',Inspirational:'جہاں ہیں وہیں سے آغاز کریں اور آگے بڑھیں:',Promotional:'کیا آپ اس سے بہتر تجربہ چاہتے ہیں؟'},
hi:{Friendly:'आज कुछ अच्छा साझा करें:',Professional:'एक उपयोगी तरीका पेश है:',Funny:'लगता है हमें इससे कुछ ज़्यादा ही प्यार है:',Inspirational:'जहाँ हैं वहीं से शुरुआत करें और आगे बढ़ें:',Promotional:'क्या आप इससे बेहतर अनुभव चाहते हैं?'},
zh:{Friendly:'分享一点美好灵感：',Professional:'探索一种实用方式：',Funny:'我们好像真的很喜欢：',Inspirational:'从现在开始，与它一起成长：',Promotional:'想要更好的体验吗？'},
es:{Friendly:'Un poco de inspiración para',Professional:'Descubre una forma práctica de',Funny:'Tenemos un caso serio de amor por',Inspirational:'Empieza donde estás y crece con',Promotional:'¿Buscas una mejor manera de disfrutar'},
ar:{Friendly:'بعض الإلهام الجميل حول',Professional:'اكتشف طريقة عملية لـ',Funny:'يبدو أننا نحب كثيراً',Inspirational:'ابدأ من مكانك وتقدم مع',Promotional:'هل تبحث عن طريقة أفضل للاستمتاع بـ'},
fr:{Friendly:'Un peu d’inspiration pour',Professional:'Découvrez une approche pratique de',Funny:'Nous avons un vrai coup de cœur pour',Inspirational:'Commencez là où vous êtes et avancez avec',Promotional:'Envie d’une meilleure façon de profiter de'},
bn:{Friendly:'আজ একটু ভালো অনুপ্রেরণা ছড়ান:',Professional:'একটি কার্যকর উপায় দেখুন:',Funny:'মনে হচ্ছে আমরা এটা ভীষণ ভালোবাসি:',Inspirational:'যেখান থেকে আছেন সেখান থেকেই এগিয়ে যান:',Promotional:'আরও ভালো অভিজ্ঞতা চান?'},
pt:{Friendly:'Um pouco de inspiração para',Professional:'Descubra uma forma prática de',Funny:'Temos um caso sério de amor por',Inspirational:'Comece de onde está e cresça com',Promotional:'Procura uma forma melhor de aproveitar'},
id:{Friendly:'Sedikit inspirasi untuk',Professional:'Temukan cara praktis untuk',Funny:'Sepertinya kami sangat menyukai',Inspirational:'Mulai dari tempat Anda berada dan berkembang bersama',Promotional:'Ingin cara yang lebih baik untuk menikmati'}
};
const ctaText={
en:'Save this idea, share it with someone and tell us what you think.',
ur:'اس آئیڈیا کو محفوظ کریں، کسی کے ساتھ شیئر کریں اور اپنی رائے بتائیں۔',
hi:'इस विचार को सेव करें, किसी के साथ साझा करें और अपनी राय बताएँ।',
zh:'收藏这个想法，与朋友分享，并告诉我们您的看法。',
es:'Guarda esta idea, compártela y cuéntanos qué te parece.',
ar:'احفظ هذه الفكرة وشاركها مع الآخرين وأخبرنا برأيك.',
fr:'Enregistrez cette idée, partagez-la et dites-nous ce que vous en pensez.',
bn:'আইডিয়াটি সংরক্ষণ করুন, অন্যদের সঙ্গে শেয়ার করুন এবং মতামত জানান।',
pt:'Guarde esta ideia, partilhe-a e conte-nos o que acha.',
id:'Simpan ide ini, bagikan kepada teman, dan beri tahu pendapat Anda.'
};
let currentLang='en',postDraft='',bioDraft='',contentTouched=false,bioLanguageTouched=false;
const langNames={en:'English',zh:'中文',hi:'हिन्दी',es:'Español',ar:'العربية',fr:'Français',bn:'বাংলা',pt:'Português',id:'Bahasa Indonesia',ur:'اردو'};
const fieldPlaceholders={
en:{name:'Example: Faizan Studio',niche:'Example: handmade gifts'},
ur:{name:'مثال: فیضان اسٹوڈیو',niche:'مثال: ہاتھ سے بنے تحائف'},
hi:{name:'उदाहरण: फ़ैज़ान स्टूडियो',niche:'उदाहरण: हाथ से बने उपहार'},
zh:{name:'例如：Faizan Studio',niche:'例如：手工礼品'},
es:{name:'Ejemplo: Faizan Studio',niche:'Ejemplo: regalos hechos a mano'},
ar:{name:'مثال: استوديو فيزان',niche:'مثال: هدايا يدوية'},
fr:{name:'Exemple : Faizan Studio',niche:'Exemple : cadeaux faits main'},
bn:{name:'উদাহরণ: Faizan Studio',niche:'উদাহরণ: হাতে তৈরি উপহার'},
pt:{name:'Exemplo: Faizan Studio',niche:'Exemplo: presentes artesanais'},
id:{name:'Contoh: Faizan Studio',niche:'Contoh: hadiah buatan tangan'}
};
const toneLabels={
en:{Friendly:'Friendly',Professional:'Professional',Funny:'Funny',Inspirational:'Inspirational',Promotional:'Promotional'},
ur:{Friendly:'دوستانہ',Professional:'پیشہ ورانہ',Funny:'مزاحیہ',Inspirational:'حوصلہ افزا',Promotional:'تشہیری'},
hi:{Friendly:'मित्रवत',Professional:'पेशेवर',Funny:'मज़ेदार',Inspirational:'प्रेरणादायक',Promotional:'प्रचारात्मक'},
zh:{Friendly:'友好',Professional:'专业',Funny:'幽默',Inspirational:'励志',Promotional:'推广'},
es:{Friendly:'Cercano',Professional:'Profesional',Funny:'Divertido',Inspirational:'Inspirador',Promotional:'Promocional'},
ar:{Friendly:'ودّي',Professional:'احترافي',Funny:'مرح',Inspirational:'ملهم',Promotional:'ترويجي'},
fr:{Friendly:'Amical',Professional:'Professionnel',Funny:'Drôle',Inspirational:'Inspirant',Promotional:'Promotionnel'},
bn:{Friendly:'বন্ধুত্বপূর্ণ',Professional:'পেশাদার',Funny:'মজার',Inspirational:'অনুপ্রেরণামূলক',Promotional:'প্রচারমূলক'},
pt:{Friendly:'Amigável',Professional:'Profissional',Funny:'Divertido',Inspirational:'Inspirador',Promotional:'Promocional'},
id:{Friendly:'Ramah',Professional:'Profesional',Funny:'Lucu',Inspirational:'Inspiratif',Promotional:'Promosi'}
};
const getLang=()=>{try{return window.SSGI18N?.current?.()||localStorage.getItem('ssg-language')||'ur'}catch(_){return'ur'}};
const t=key=>(dictionaries[currentLang]||dictionaries.en)[key]||dictionaries.en[key]||key;
function applyLanguage(lang){
 currentLang=dictionaries[lang]?lang:'en';
 document.documentElement.lang=currentLang;document.documentElement.dir=['ur','ar'].includes(currentLang)?'rtl':'ltr';
 document.querySelectorAll('[data-ui]').forEach(node=>{const key=node.dataset.ui;if(key==='topicPlaceholder')return;const value=t(key);if(value)node.textContent=value;});
 $('creator-topic').placeholder=t('topicPlaceholder');
 const placeholders=fieldPlaceholders[currentLang]||fieldPlaceholders.en;
 $('profile-name').placeholder=placeholders.name;
 $('profile-niche').placeholder=placeholders.niche;
 const labels=toneLabels[currentLang]||toneLabels.en;
 for(const option of $('creator-tone').options)option.textContent=labels[option.value]||option.value;
 if(!contentTouched)$('content-language').value=currentLang;
 if(!bioLanguageTouched)$('bio-language').value=currentLang;
 if(postDraft)$('creator-result').textContent=postDraft;
 if(bioDraft)$('bio-result').textContent=bioDraft;
}
function slug(value){return value.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'').slice(0,28)||'ssgcreator';}
function buildPost(){
 const topic=$('creator-topic').value.trim();
 if(!topic){$('creator-status').textContent=t('emptyTopic');$('creator-topic').focus();return;}
 const lang=$('content-language').value,platform=$('creator-platform').value,tone=$('creator-tone').value;
 const start=(toneStarts[lang]||toneStarts.en)[tone]||(toneStarts.en[tone]);
 const title=lang==='en'?platform+' content ideas for '+topic:platform+' · '+topic;
 const hook=start+' '+topic+'.';
 const caption=hook+' '+(ctaText[lang]||ctaText.en);
 const tags='#'+slug(topic)+' #'+slug(platform)+' #SSGCreator';
 postDraft=title+'\n\n'+tFor(lang,'hook')+': '+hook+'\n\n'+tFor(lang,'caption')+': '+caption+'\n\n'+tFor(lang,'cta')+': '+(ctaText[lang]||ctaText.en)+'\n\n'+tFor(lang,'hashtags')+': '+tags;
 $('creator-result').textContent=postDraft;
 $('creator-status').textContent='';
 $('copy-post').disabled=false;$('download-post').disabled=false;
}
function tFor(lang,key){return (dictionaries[lang]||dictionaries.en)[key]||dictionaries.en[key]||key;}
function buildBio(){
 const name=$('profile-name').value.trim(),niche=$('profile-niche').value.trim(),lang=$('bio-language').value;
 if(!name||!niche){$('bio-status').textContent=t('emptyBioError');(!name?$('profile-name'):$('profile-niche')).focus();return;}
 const templates={
 en:[name+' | Sharing useful ideas about '+niche+'. Follow for practical tips, fresh inspiration and updates.',name+' ✨ | Your place for '+niche+'. Sharing useful ideas, helpful finds and a little inspiration.'],
 ur:[name+' | '+niche+' کے بارے میں مفید آئیڈیاز اور آسان رہنمائی۔ نئی پوسٹس کے لیے فالو کریں۔',name+' ✨ | '+niche+' کے لیے آپ کی جگہ۔ مفید معلومات، نئے آئیڈیاز اور حوصلہ افزائی۔'],
 hi:[name+' | '+niche+' के बारे में उपयोगी विचार और आसान सुझाव। नई पोस्ट के लिए फ़ॉलो करें।',name+' ✨ | '+niche+' के लिए आपकी जगह। उपयोगी जानकारी और नई प्रेरणा।'],
 zh:[name+'｜分享关于'+niche+'的实用想法与建议。关注获取更多灵感。',name+' ✨｜探索'+niche+'，分享有用信息与新灵感。'],
 es:[name+' | Ideas útiles sobre '+niche+'. Síguenos para consejos e inspiración.',name+' ✨ | Tu espacio para '+niche+'. Compartimos ideas útiles y novedades.'],
 ar:[name+' | أفكار ونصائح مفيدة حول '+niche+'. تابعنا للمزيد.',name+' ✨ | مساحتك لاكتشاف '+niche+' ومشاركة الأفكار المفيدة.'],
 fr:[name+' | Des idées utiles autour de '+niche+'. Suivez-nous pour des conseils et de l’inspiration.',name+' ✨ | Votre espace dédié à '+niche+'. Des idées utiles et des nouveautés.'],
 bn:[name+' | '+niche+' নিয়ে দরকারি ধারণা ও সহজ পরামর্শ। নতুন পোস্টের জন্য অনুসরণ করুন।',name+' ✨ | '+niche+' নিয়ে উপকারী তথ্য ও নতুন অনুপ্রেরণা।'],
 pt:[name+' | Ideias úteis sobre '+niche+'. Siga para dicas e inspiração.',name+' ✨ | Seu espaço para '+niche+'. Compartilhamos ideias úteis e novidades.'],
 id:[name+' | Ide praktis tentang '+niche+'. Ikuti untuk tips dan inspirasi.',name+' ✨ | Tempat Anda menemukan '+niche+'. Berbagi ide yang bermanfaat.']
 };
 const pair=templates[lang]||templates.en;
 bioDraft=tFor(lang,'bioOne')+':\n'+pair[0]+'\n\n'+tFor(lang,'bioTwo')+':\n'+pair[1];
 $('bio-result').textContent=bioDraft;$('bio-status').textContent='';
 $('copy-bio').disabled=false;$('download-bio').disabled=false;
}
async function copyText(value,status){
 let copied=false;
 try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(value);copied=true;}}catch(_){}
 if(!copied){const area=document.createElement('textarea');area.value=value;area.setAttribute('readonly','');area.style.position='fixed';area.style.opacity='0';document.body.appendChild(area);area.select();try{copied=document.execCommand('copy');}finally{area.remove();}}
 status.textContent=copied?t('copied'):t('copyFailed');
}
function downloadText(value,name,status){
 if(!value)return;
 const blob=new Blob([value],{type:'text/plain;charset=utf-8'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent=t('ready');
}
function showTab(tab){
 const post=tab==='post';$('post-panel').hidden=!post;$('bio-panel').hidden=post;
 $('tab-post').classList.toggle('active',post);$('tab-bio').classList.toggle('active',!post);
 $('tab-post').setAttribute('aria-selected',String(post));$('tab-bio').setAttribute('aria-selected',String(!post));
}
$('tab-post').addEventListener('click',()=>showTab('post'));
$('tab-bio').addEventListener('click',()=>showTab('bio'));
$('generate-post').addEventListener('click',buildPost);
$('generate-bio').addEventListener('click',buildBio);
$('copy-post').addEventListener('click',()=>copyText(postDraft,$('creator-status')));
$('copy-bio').addEventListener('click',()=>copyText(bioDraft,$('bio-status')));
$('download-post').addEventListener('click',()=>downloadText(postDraft,'social-content-drafts.txt',$('creator-status')));
$('download-bio').addEventListener('click',()=>downloadText(bioDraft,'profile-bio-suggestions.txt',$('bio-status')));
$('clear-post').addEventListener('click',()=>{$('creator-topic').value='';postDraft='';$('creator-result').textContent=t('emptyResult');$('creator-status').textContent=t('cleared');$('copy-post').disabled=true;$('download-post').disabled=true;});
$('content-language').addEventListener('change',()=>{contentTouched=true;});
$('bio-language').addEventListener('change',()=>{bioLanguageTouched=true;});
document.addEventListener('ssg:languagechange',event=>applyLanguage(event.detail?.language||getLang()));
applyLanguage(getLang());
})();