/* SSG SMART HUB — compact first screen for all nine tools.
   The launcher reuses existing controls; it does not replace tool logic. */
(() => {
  'use strict';
  const main = document.querySelector('main');
  if (!main) return;
  const header = main.querySelector(':scope > header, :scope > .topbar, :scope > .top');
  if (!header) return;
  const path = location.pathname.toLowerCase();
  const is = name => path.endsWith('/' + name) || path.endsWith(name);
  const menu = document.createElement('section');
  menu.id = 'tool-launcher';
  menu.className = 'tool-launcher';
  menu.setAttribute('aria-label', 'Choose a tool function');
  const title = document.createElement('h2');
  title.textContent = 'Choose what you want to do';
  const intro = document.createElement('p');
  intro.textContent = 'Select an option to open its workspace.';
  const grid = document.createElement('div');
  grid.className = 'tool-launcher-grid';
  menu.append(title, intro, grid);
  header.insertAdjacentElement('afterend', menu);

  const titleText = main.querySelector('h1')?.textContent?.trim() || 'Tool';
  const add = (label, description, action) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tool-launcher-option';
    const strong = document.createElement('strong');
    strong.textContent = label;
    const small = document.createElement('span');
    small.textContent = description || 'Open this function';
    button.append(strong, small);
    button.addEventListener('click', () => {
      main.classList.remove('tool-menu-mode');
      menu.hidden = true;
      action?.();
      const back = document.getElementById('tool-menu-back');
      if (back) back.hidden = false;
      else {
        const backButton = document.createElement('button');
        backButton.id = 'tool-menu-back';
        backButton.type = 'button';
        backButton.className = 'tool-menu-back';
        backButton.textContent = '← Tool menu';
        backButton.addEventListener('click', showMenu);
        header.insertAdjacentElement('afterend', backButton);
      }
    });
    grid.append(button);
  };
  const showMenu = () => {
    main.classList.add('tool-menu-mode');
    menu.hidden = false;
    const back = document.getElementById('tool-menu-back');
    if (back) back.hidden = true;
    menu.scrollIntoView({ block: 'start' });
  };
  const scrollTo = selector => document.querySelector(selector)?.scrollIntoView({behavior:'smooth',block:'start'});
  const nativeMenu = (selector, actionFor) => {
    document.querySelectorAll(selector).forEach(button => {
      const label = button.textContent.trim().replace(/\s+/g,' ');
      if (!label) return;
      add(label, '', () => actionFor(button));
    });
  };

  if (is('agriculture-farmers.html')) {
    nativeMenu('[data-topic]', button => { button.click(); scrollTo(button.dataset.topic === 'notes' ? '#field-notes' : '#lesson'); });
  } else if (is('pdf-studio.html')) {
    nativeMenu('[data-tab]', button => { button.click(); scrollTo('.workspace'); });
  } else if (is('creator-studio.html')) {
    nativeMenu('#tab-post, #tab-bio', button => { button.click(); scrollTo(button.id === 'tab-bio' ? '#bio-panel' : '#post-panel'); });
  } else if (is('qr-studio.html')) {
    add('Generate QR code', 'Create a code for text, links, Wi-Fi or contact details.', () => scrollTo('.workspace'));
    add('Scan QR code', 'Use your camera or upload an image.', () => {
      document.getElementById('toggle-scanner')?.click();
      scrollTo('#scanner-panel');
    });
  } else if (is('news-studio.html')) {
    add('Country news', 'Choose Pakistan, India, UAE or world news.', () => scrollTo('#country-filters'));
    add('Explore topics', 'Science, technology, environment, education, sports and business.', () => scrollTo('.topic-grid'));
    add('Knowledge quiz', 'Test what you have learned.', () => scrollTo('.quiz'));
  } else {
    const workspace = main.querySelector('.workspace');
    const firstInput = workspace?.querySelector('input:not([type=hidden]),select,textarea');
    const summary = main.querySelector('.intro p')?.textContent?.trim() || 'Open the existing tool workspace.';
    add('Open ' + titleText, summary, () => {
      scrollTo('.workspace');
      firstInput?.focus({preventScroll:true});
    });
  }
  main.classList.add('tool-menu-mode');
  showMenu();
})();