(() => {
  'use strict';
  const KEY = 'ssg-smart-hub-theme-v1';
  const read = () => {
    try { const value = localStorage.getItem(KEY); return value === 'light' || value === 'dark' ? value : 'dark'; }
    catch (_) { return 'dark'; }
  };
  const meta = document.querySelector('meta[name="theme-color"]');
  const apply = theme => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    if (meta) meta.content = theme === 'light' ? '#f5f7fb' : '#101827';
    try { localStorage.setItem(KEY, theme); } catch (_) {}
    document.dispatchEvent(new CustomEvent('ssg:themechange', { detail: { theme } }));
    const button = document.getElementById('dashboard-theme-toggle');
    if (button) {
      button.textContent = theme === 'dark' ? '☀ Light' : '☾ Dark';
      button.setAttribute('aria-label', theme === 'dark' ? 'Switch entire app to light mode' : 'Switch entire app to dark mode');
      button.setAttribute('aria-pressed', String(theme === 'dark'));
    }
  };
  apply(read());
  const script = document.currentScript;
  const cssHref = script ? new URL('./theme.css', script.src).href : './assets/theme.css';
  if (!document.querySelector('link[data-ssg-theme]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet'; link.href = cssHref; link.dataset.ssgTheme = 'true';
    document.head.append(link);
  }
  const menu = document.getElementById('menu-toggle');
  if (menu && !document.getElementById('dashboard-theme-toggle')) {
    const button = document.createElement('button');
    button.id = 'dashboard-theme-toggle';
    button.type = 'button';
    button.className = 'dashboard-theme-toggle';
    button.addEventListener('click', () => apply(read() === 'dark' ? 'light' : 'dark'));
    menu.insertAdjacentElement('beforebegin', button);
    apply(read());
  }
  window.SSGTheme = { get: read, set: theme => { if (theme === 'light' || theme === 'dark') apply(theme); } };
  window.addEventListener('storage', event => { if (event.key === KEY) apply(event.newValue === 'light' ? 'light' : 'dark'); });
})();