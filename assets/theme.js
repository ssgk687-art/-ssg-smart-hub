(() => {
  'use strict';

  const KEY = 'ssg-smart-hub-theme-v1';
  const read = () => {
    try {
      const value = localStorage.getItem(KEY);
      return value === 'light' || value === 'dark' ? value : 'light';
    } catch (_) {
      return 'light';
    }
  };

  const apply = (theme) => {
    if (theme !== 'light' && theme !== 'dark') return;
    try { localStorage.setItem(KEY, theme); } catch (_) {}
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'light' ? '#f5f7fb' : '#0b1424';

    document.querySelectorAll('[data-ssg-theme-choice]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.ssgThemeChoice === theme));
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

  const buildThemeChoices = (className, closeOnSelect) => {
    const group = document.createElement('div');
    group.className = className || 'ssg-theme-choices';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Choose app appearance');
    ['light', 'dark'].forEach((theme) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ssg-theme-choice';
      button.dataset.ssgThemeChoice = theme;
      button.textContent = theme === 'light' ? '☀ Light' : '☾ Dark';
      button.addEventListener('click', () => {
        apply(theme);
        if (closeOnSelect) closeSettings();
      });
      group.append(button);
    });
    return group;
  };

  const overlay = document.createElement('div');
  overlay.id = 'ssg-settings-overlay';
  overlay.className = 'ssg-settings-overlay';
  overlay.hidden = true;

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

  dialog.append(heading, description, groupLabel, buildThemeChoices('ssg-theme-choices', true));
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

  const addHeaderTrigger = (header, dashboard) => {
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

  const isImageCreator = /\/image-creator(?:\/|$)/.test(location.pathname);
  const isDashboard = Boolean(document.getElementById('menu-toggle'));

  const addDashboardSettingsEntry = () => {
    const sections = [...document.querySelectorAll('#side-menu .menu-section')];
    const section = sections.find((item) =>
      item.querySelector('summary')?.textContent.trim().toLowerCase() === 'settings'
    ) || sections[0];
    const content = section?.querySelector('.menu-content') || document.querySelector('#side-menu .menu-content');
    if (!content || document.getElementById('ssg-settings-trigger')) return false;
    const trigger = document.createElement('button');
    trigger.id = 'ssg-settings-trigger';
    trigger.type = 'button';
    trigger.className = 'ssg-settings-trigger';
    trigger.textContent = '⚙ Appearance settings';
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', 'ssg-settings-overlay');
    trigger.addEventListener('click', () => openSettings(trigger));
    content.append(trigger);
    return true;
  };

  if (isImageCreator) {
    // Image Creator already has a Settings & About modal; put the shared theme
    // controls inside that existing modal instead of adding a duplicate button.
    const installImageCreatorTheme = () => {
      const appDialog = document.querySelector('#root [role="dialog"][aria-label="Application Settings"]');
      if (!appDialog || appDialog.querySelector('#ssg-image-theme-settings')) return false;
      const content = appDialog.querySelector('[class*="overflow-y-auto"]') || appDialog;
      const section = document.createElement('section');
      section.id = 'ssg-image-theme-settings';
      section.className = 'ssg-image-theme-section';
      const label = document.createElement('p');
      label.className = 'ssg-settings-label';
      label.textContent = 'App appearance';
      const note = document.createElement('p');
      note.className = 'ssg-settings-description';
      note.textContent = 'This choice is shared with the dashboard and every SSG tool.';
      section.append(label, note, buildThemeChoices('ssg-theme-choices'));
      content.prepend(section);
      apply(read());
      return true;
    };

    const root = document.getElementById('root');
    if (root) {
      installImageCreatorTheme();
      const observer = new MutationObserver(() => installImageCreatorTheme());
      observer.observe(root, { childList: true, subtree: true });
    }
  } else if (isDashboard) {
    addDashboardSettingsEntry();
  } else {
    const findToolHeader = () => document.querySelector('main header') || document.querySelector('header');
    if (!addHeaderTrigger(findToolHeader(), false)) {
      const root = document.querySelector('main') || document.body;
      const observer = new MutationObserver(() => {
        if (addHeaderTrigger(findToolHeader(), false)) observer.disconnect();
      });
      observer.observe(root, { childList: true, subtree: true });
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
  window.addEventListener('pageshow', () => apply(read()));
  window.addEventListener('storage', (event) => {
    if (event.key !== KEY) return;
    apply(event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : read());
  });
})();