(() => {
  'use strict';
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
    const target = event.target instanceof Element ? event.target : event.target?.parentElement;
    const card = target?.closest('[data-tool-card]');
    if (!card) return;
    // Native anchors provide reliable Safari/WebKit navigation.
    if (card instanceof HTMLAnchorElement) return;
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
      window.location.assign('./v2/index.html');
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