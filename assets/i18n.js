(() => {
  'use strict';
  const dictionaries = {
    ur: {
      tagline:'آپ کے دس ضروری ٹولز، ایک جگہ', toolsHeading:'تمام ٹولز', count:'10 ٹولز',
      image:'امیج ٹولز', pdf:'پی ڈی ایف ٹولز', qr:'کیو آر ٹولز',
      agriculture:'زراعت اور کسان', news:'خبریں اور معلومات',
      creator:'کریئیٹر اسٹوڈیو', planner:'7 دن کا پلانر',
      business:'بزنس رائٹر', resume:'ریزیومے بلڈر', ideas:'آئیڈیا جنریٹر',
      stageMessage:'یہ ٹول اگلے مرحلے میں الگ سے تیار اور مکمل ٹیسٹ کیا جائے گا۔',
      back:'ڈیش بورڈ پر واپس جائیں', language:'زبان'
    },
    en: {
      tagline:'Your ten essential tools, all in one place', toolsHeading:'All Tools', count:'10 TOOLS',
      image:'Image Tools', pdf:'PDF Tools', qr:'QR Tools',
      agriculture:'Agriculture & Farmers', news:'News & Information',
      creator:'Creator Studio', planner:'7-Day Planner',
      business:'Business Writer', resume:'Resume Builder', ideas:'Idea Generator',
      stageMessage:'This tool will be built and fully tested separately in the next phase.',
      back:'Back to dashboard', language:'Language'
    },
    hi: {
      tagline:'आपके दस ज़रूरी टूल, एक ही जगह', toolsHeading:'सभी टूल', count:'10 टूल',
      image:'इमेज टूल', pdf:'पीडीएफ टूल', qr:'क्यूआर टूल',
      agriculture:'कृषि और किसान', news:'समाचार और जानकारी',
      creator:'क्रिएटर स्टूडियो', planner:'7-दिन प्लानर',
      business:'बिज़नेस राइटर', resume:'रिज़्यूमे बिल्डर', ideas:'आइडिया जनरेटर',
      stageMessage:'यह टूल अगले चरण में अलग से बनाया और पूरी तरह टेस्ट किया जाएगा।',
      back:'डैशबोर्ड पर वापस जाएँ', language:'भाषा'
    }
  };
  const valid = key => Object.prototype.hasOwnProperty.call(dictionaries,key) ? key : 'ur';
  let current = 'ur';
  try { current = valid(localStorage.getItem('ssg-language') || 'ur'); } catch (_) {}
  const api = {
    current: () => current,
    t: key => dictionaries[current][key] || dictionaries.en[key] || key,
    setLanguage(language) {
      current = valid(language);
      try { localStorage.setItem('ssg-language',current); } catch (_) {}
      document.documentElement.lang = current;
      document.documentElement.dir = current === 'ur' ? 'rtl' : 'ltr';
      document.querySelectorAll('[data-i18n]').forEach(node => {
        const key = node.getAttribute('data-i18n');
        node.textContent = api.t(key);
      });
      document.querySelectorAll('[data-i18n-aria]').forEach(node => node.setAttribute('aria-label', api.t(node.getAttribute('data-i18n-aria'))));
      document.querySelectorAll('[data-tool-card]').forEach(card => {
        const key = card.getAttribute('data-tool-card');
        const label = card.querySelector('.tool-name');
        if (label) label.textContent = api.t(key);
      });
      const picker = document.getElementById('language-picker');
      if (picker) picker.value = current;
      return current;
    }
  };
  window.SSGI18N = api;
  document.addEventListener('DOMContentLoaded', () => api.setLanguage(current));
})();