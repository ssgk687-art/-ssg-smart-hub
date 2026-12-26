(() => {
  'use strict';

  const KEY = 'ssg-smart-hub-theme-v1';
  const read = () => {
    try {
      const value = localStorage.getItem(KEY);
      return value === 'light' || value === 'dark' ? value : 'dark';
    } catch (_) {
      return 'dark';
    }
  };

  const apply = (theme) => {
    if (theme !== 'light' && theme !== 'dark') return;
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'light' ? '#f5f7fb' : '#0b1424';
    try { localStorage.setItem(KEY, theme); } catch (_) {}

    document.querySelectorAll('[data-ssg-theme-choice]').forEach((button) => {
      const selected = button.dataset.ssgThemeChoice === theme;
      button.setAttribute('aria-pressed', String(selected));
    });
    document.dispatchEvent(new CustomEvent('ssg:themechange', { detail: { theme } }));
  };

  const script = document.currentScript;
  const cssHref = script ? new URL('./theme.css', script.src).href : './assets/theme.css';
  if (!document.querySelector('link[data-ssg-theme]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = cssHref;
    link.dataset.ssgTheme = 'true';
    document.head.append(link);
  }

  const overlay = document.createElement('div');
  overlay.id = 'ssg-settings-overlay';
  overlay.className = 'ssg-settings-overlay';
  overlay.hidden = true;
  overlay.setAttribute('role', 'presentation');

  const dialog = document.createElement('section');
  dialog.className = 'ssg-settings-dialog';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'ssg-settings-title');

  const heading = document.createElement('div');
  heading.className = 'ssg-settings-heading';
  const title = document.createElement('h2');
  title.id = 'ssg-settings-title';
  title.textContent = 'Settings';
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'ssg-settings-close';
  close.textContent = '×';
  close.setAttribute('aria-label', 'Close settings');
  heading.append(title, close);

  const description = document.createElement('p');
  description.className = 'ssg-settings-description';
  description.textContent = 'Appearance is shared across SSG SMART HUB and all tools.';

  const groupLabel = document.createElement('p');
  groupLabel.className = 'ssg-settings-label';
  groupLabel.textContent = 'App appearance';

  const choices = document.createElement('div');
  choices.className = 'ssg-theme-choices';
  choices.setAttribute('role', 'group');
  choices.setAttribute('aria-label', 'Choose app appearance');

  const light = document.createElement('button');
  light.type = 'button';
  light.className = 'ssg-theme-choice';
  light.dataset.ssgThemeChoice = 'light';
  light.textContent = '☀ Light';

  const dark = document.createElement('button');
  dark.type = 'button';
  dark.className = 'ssg-theme-choice';
  dark.dataset.ssgThemeChoice = 'dark';
  dark.textContent = '☾ Dark';

  choices.append(light, dark);
  dialog.append(heading, description, groupLabel, choices);
  overlay.append(dialog);
  document.body.append(overlay);

  let lastTrigger = null;
  const closeSettings = () => {
    overlay.hidden = true;
    if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus();
  };
  const openSettings = (trigger) => {
    lastTrigger = trigger;
    apply(read());
    overlay.hidden = false;
    close.focus();
  };

  close.addEventListener('click', closeSettings);
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) closeSettings();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !overlay.hidden) closeSettings();
  });
  light.addEventListener('click', () => { apply('light'); closeSettings(); });
  dark.addEventListener('click', () => { apply('dark'); closeSettings(); });

  const addTrigger = (header, dashboard) => {
    if (!header || document.getElementById('ssg-settings-trigger')) return false;
    const trigger = document.createElement('button');
    trigger.id = 'ssg-settings-trigger';
    trigger.type = 'button';
    trigger.className = 'ssg-settings-trigger';
    trigger.textContent = '⚙ Settings';
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', 'ssg-settings-overlay');
    trigger.addEventListener('click', () => openSettings(trigger));

    if (dashboard) {
      const menu = document.getElementById('menu-toggle');
      if (menu) header.insertBefore(trigger, menu);
      else header.append(trigger);
    } else {
      header.append(trigger);
    }
    return true;
  };

  const dashboardHeader = document.querySelector('.header');
  const isDashboard = Boolean(document.getElementById('menu-toggle'));
  if (isDashboard) {
    addTrigger(dashboardHeader, true);
  } else {
    const findToolHeader = () => document.querySelector('main header') || document.querySelector('#root header') || document.querySelector('header');
    if (!addTrigger(findToolHeader(), false)) {
      const root = document.getElementById('root');
      if (root) {
        const observer = new MutationObserver(() => {
          if (addTrigger(findToolHeader(), false)) observer.disconnect();
        });
        observer.observe(root, { childList: true, subtree: true });
      }
    }
  }

  window.SSGTheme = {
    get: read,
    set: apply,
    open: () => {
      const trigger = document.getElementById('ssg-settings-trigger');
      if (trigger) openSettings(trigger);
    }
  };

  apply(read());
  window.addEventListener('storage', (event) => {
    if (event.key === KEY) apply(event.newValue === 'light' ? 'light' : 'dark');
  });
})();