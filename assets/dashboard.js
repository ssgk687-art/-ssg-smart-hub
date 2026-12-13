(() => {
  'use strict';
  const dashboard = document.getElementById('dashboard');
  const stage = document.getElementById('tool-stage');
  const title = document.getElementById('tool-stage-title');
  const back = document.getElementById('back-to-dashboard');
  const languagePicker = document.getElementById('language-picker');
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
    const selected = [...dashboard.querySelectorAll('[data-tool-card]')]
      .find(card => card.querySelector('.tool-name')?.textContent.trim() === title.textContent);
    (selected || dashboard.querySelector('[data-tool-card]'))?.focus();
  });
})();
