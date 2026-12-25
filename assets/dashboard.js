(() => {
  'use strict';
  const themeScript = document.createElement('script');
  themeScript.src = './assets/theme.js';
  themeScript.defer = true;
  document.head.append(themeScript);

  const dashboard = document.getElementById('dashboard');
  const stage = document.getElementById('tool-stage');
  const title = document.getElementById('tool-stage-title');
  const back = document.getElementById('back-to-dashboard');
  const languagePicker = document.getElementById('language-picker');
  const searchInput = document.getElementById('tool-search');
  const clearSearch = document.getElementById('clear-search');
  const searchFeedback = document.getElementById('search-feedback');
  const cards = [...(dashboard?.querySelectorAll('[data-tool-card]') || [])];
  let activeToolKey = null;

  const menuToggle = document.getElementById('menu-toggle');
  const sideMenu = document.getElementById('side-menu');
  const menuBackdrop = document.getElementById('menu-backdrop');
  const menuClose = document.getElementById('menu-close');
  const closeMenu = () => {
    if (!sideMenu || !menuToggle || !menuBackdrop) return;
    sideMenu.classList.remove('open');
    sideMenu.setAttribute('aria-hidden', 'true');
    sideMenu.inert = true;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuBackdrop.hidden = true;
    document.body.classList.remove('menu-open');
    menuToggle.focus();
  };
  const openMenu = () => {
    if (!sideMenu || !menuToggle || !menuBackdrop) return;
    sideMenu.inert = false;
    sideMenu.setAttribute('aria-hidden', 'false');
    sideMenu.classList.add('open');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuBackdrop.hidden = false;
    document.body.classList.add('menu-open');
    menuClose?.focus();
  };
  menuToggle?.addEventListener('click', () => {
    if (menuToggle.getAttribute('aria-expanded') === 'true') closeMenu();
    else openMenu();
  });
  menuClose?.addEventListener('click', closeMenu);
  menuBackdrop?.addEventListener('click', closeMenu);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuToggle?.getAttribute('aria-expanded') === 'true') closeMenu();
  });


  const applySearch = () => {
    if (!searchInput || !dashboard) return;
    const query = searchInput.value.trim().toLocaleLowerCase();
    let matches = 0;
    cards.forEach(card => {
      const label = card.querySelector('.tool-name')?.textContent || '';
      const key = card.getAttribute('data-tool-card') || '';
      const match = !query || label.toLocaleLowerCase().includes(query) || key.includes(query);
      card.hidden = !match;
      if (match) matches += 1;
    });
    if (clearSearch) clearSearch.hidden = !query;
    if (searchFeedback) searchFeedback.textContent = query && !matches
      ? window.SSGI18N?.t('noResults') || 'No matching tools'
      : window.SSGI18N?.t('searchHint') || 'Search by tool name';
  };

  if (searchInput) searchInput.addEventListener('input', applySearch);
  document.addEventListener('ssg:languagechange', () => {
    applySearch();
    if (activeToolKey && title) title.textContent = window.SSGI18N?.t(activeToolKey) || activeToolKey;
  });
  if (clearSearch) clearSearch.addEventListener('click', () => {
    searchInput.value = '';
    applySearch();
    searchInput.focus();
  });
  if (searchInput) searchInput.addEventListener('keydown', event => {
    if (event.key === 'Escape' && searchInput.value) {
      searchInput.value = '';
      applySearch();
    }
  });
  if (languagePicker) languagePicker.addEventListener('change', () => window.SSGI18N?.setLanguage(languagePicker.value));
  if (!dashboard || !stage || !title || !back) return;

  dashboard.addEventListener('click', (event) => {
    const card = event.target.closest('[data-tool-card]');
    if (!card) return;
    // Tool cards are native links so navigation works consistently in WebKit and installed PWAs.
    if (card.tagName === 'A') return;
    const heading = card.querySelector('.tool-name');
    if (!heading) return;
    activeToolKey = card.getAttribute('data-tool-card');
    if (activeToolKey === 'ideas') {
      window.location.assign('./idea-generator.html');
      return;
    }
    if (activeToolKey === 'resume') {
      window.location.assign('./resume-builder.html');
      return;
    }
    if (activeToolKey === 'business') {
      window.location.assign('./business-writer.html');
      return;
    }
    if (activeToolKey === 'planner') {
      window.location.assign('./planner-studio.html');
      return;
    }
    if (activeToolKey === 'creator') {
      window.location.assign('./creator-studio.html');
      return;
    }
    if (activeToolKey === 'image') {
      window.location.assign('./image-creator/');
      return;
    }
    if (activeToolKey === 'pdf') {
      window.location.assign('./pdf-studio.html');
      return;
    }
    if (activeToolKey === 'qr') {
      window.location.assign('./qr-studio.html');
      return;
    }
    if (activeToolKey === 'news') {
      window.location.assign('./news-studio.html');
      return;
    }
    if (activeToolKey === 'agriculture') {
      window.location.assign('./agriculture-farmers.html');
      return;
    }
    title.textContent = window.SSGI18N?.t(activeToolKey) || heading.textContent.trim();
    dashboard.hidden = true;
    stage.hidden = false;
    back.focus();
  });

  back.addEventListener('click', () => {
    stage.hidden = true;
    dashboard.hidden = false;
    applySearch();
    const selected = activeToolKey
      ? dashboard.querySelector(`[data-tool-card="${activeToolKey}"]`)
      : null;
    activeToolKey = null;
    (selected || dashboard.querySelector('[data-tool-card]'))?.focus();
  });
})();