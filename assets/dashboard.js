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
  document.addEventListener('ssg:languagechange', applySearch);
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
    const heading = card.querySelector('.tool-name');
    if (!heading) return;
    title.textContent = heading.textContent.trim();
    dashboard.hidden = true;
    stage.hidden = false;
    back.focus();
  });

  back.addEventListener('click', () => {
    stage.hidden = true;
    dashboard.hidden = false;
    applySearch();
    const selected = [...dashboard.querySelectorAll('[data-tool-card]')]
      .find(card => card.querySelector('.tool-name')?.textContent.trim() === title.textContent);
    (selected || dashboard.querySelector('[data-tool-card]'))?.focus();
  });
})();
