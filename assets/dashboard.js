(() => {
  'use strict';
  const dashboard = document.getElementById('dashboard');
  const stage = document.getElementById('tool-stage');
  const title = document.getElementById('tool-stage-title');
  const back = document.getElementById('back-to-dashboard');
  const languagePicker = document.getElementById('language-picker');
  const searchInput = document.getElementById('tool-search');
  const noResults = document.getElementById('no-tools-found');
  const filterTools = () => {
    const query = (searchInput?.value || '').trim().toLocaleLowerCase();
    let visible = 0;
    dashboard.querySelectorAll('[data-tool-card]').forEach(card => {
      const label = card.querySelector('.tool-name')?.textContent || '';
      const searchable = `${label} ${card.dataset.toolCard}`.toLocaleLowerCase();
      const match = !query || searchable.includes(query);
      card.hidden = !match;
      if (match) visible++;
    });
    if (noResults) noResults.hidden = visible > 0;
  };
  searchInput?.addEventListener('input', filterTools);
  languagePicker?.addEventListener('change', () => requestAnimationFrame(filterTools));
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
    filterTools();
    const selected = [...dashboard.querySelectorAll('[data-tool-card]')]
      .find(card => card.querySelector('.tool-name')?.textContent.trim() === title.textContent);
    (selected || dashboard.querySelector('[data-tool-card]'))?.focus();
  });
})();
