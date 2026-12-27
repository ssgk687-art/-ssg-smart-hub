/* SSG SMART HUB — legacy launcher compatibility stub.
   Tool cards now open the actual workspace directly. Keep this file inert so
   older cached HTML references cannot recreate the redundant welcome screen. */
(() => {
  'use strict';
  document.querySelectorAll('#tool-launcher,.tool-menu-back').forEach(node => node.remove());
  document.querySelector('main')?.classList.remove('tool-menu-mode');
})();
