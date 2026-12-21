(() => {
  'use strict';

  const offlineNotice = document.getElementById('offline-notice');
  const installButton = document.getElementById('install-app');
  const updateButton = document.getElementById('update-app');
  let installPrompt = null;
  let registration = null;
  let reloading = false;
  // The first controllerchange is the initial takeover, not an app update.
  let hasController = Boolean(navigator.serviceWorker && navigator.serviceWorker.controller);
  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isStandalone = navigator.standalone === true
    || Boolean(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  const iosHelp = document.getElementById('ios-install-help');

  const showIOSInstall = () => {
    if (!isIOS || isStandalone || !installButton) return;
    installButton.hidden = false;
    installButton.textContent = window.SSGI18N?.iosInstallLabel?.() || 'Add to Home Screen';
    if (iosHelp && !iosHelp.hidden) {
      iosHelp.textContent = window.SSGI18N?.iosInstallHelp?.()
        || 'In Safari, tap Share, then choose Add to Home Screen.';
    }
  };

  showIOSInstall();
  document.addEventListener('ssg:languagechange', showIOSInstall);

  const setOfflineState = () => {
    if (offlineNotice) offlineNotice.hidden = navigator.onLine;
  };

  window.addEventListener('online', setOfflineState);
  window.addEventListener('offline', setOfflineState);
  setOfflineState();

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    if (installButton) installButton.hidden = false;
  });

  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    if (installButton) installButton.hidden = true;
  });

  if (installButton) {
    installButton.addEventListener('click', async () => {
      if (isIOS && !isStandalone) {
        if (iosHelp) {
          iosHelp.textContent = window.SSGI18N?.iosInstallHelp?.()
            || 'In Safari, tap Share, then choose Add to Home Screen.';
          iosHelp.hidden = false;
        }
        return;
      }
      if (!installPrompt) return;
      const promptEvent = installPrompt;
      installPrompt = null;
      try {
        await promptEvent.prompt();
        await promptEvent.userChoice;
      } finally {
        installButton.hidden = true;
      }
    });
  }

  if (!('serviceWorker' in navigator)) return;

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hasController) {
      hasController = true;
      return;
    }
    if (reloading) return;
    reloading = true;
    window.location.reload();
  });

  navigator.serviceWorker.register('./sw.js', {scope: './'}).then(reg => {
    registration = reg;

    const showUpdate = () => {
      if (updateButton) updateButton.hidden = false;
    };

    if (reg.waiting) {
      if (navigator.serviceWorker.controller) showUpdate();
      else reg.waiting.postMessage({type: 'SKIP_WAITING'});
    }

    reg.addEventListener('updatefound', () => {
      const worker = reg.installing;
      if (!worker) return;
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed') {
          if (navigator.serviceWorker.controller) showUpdate();
          else worker.postMessage({type: 'SKIP_WAITING'});
        }
      });
    });

    if (updateButton) {
      updateButton.addEventListener('click', () => {
        const waitingWorker = registration && registration.waiting;
        if (waitingWorker) waitingWorker.postMessage({type: 'SKIP_WAITING'});
      });
    }

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update().catch(() => {});
    });
  }).catch(() => {
    // The app remains usable online when service-worker registration is unavailable.
  });
})();
