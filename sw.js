'use strict';

/*
 * SSG SMART HUB
 * Production Service Worker
 * Cache version: v50
 */

const CACHE_PREFIX = 'ssg-smart-hub-';
const CACHE_NAME = `${CACHE_PREFIX}shell-v52`;
const MAX_CACHE_ENTRIES = 60;
const MAX_CACHEABLE_BYTES = 5 * 1024 * 1024;

const APP_SHELL = [
  '',
  'index.html',
  'qr-studio.html',
  'pdf-studio.html',
  'assets/pdf-studio.css',
  'assets/pdf-studio.js',
  'agriculture-farmers.html',
  'news-studio.html',
  'creator-studio.html',
  'assets/creator-studio.css',
  'assets/creator-studio.js',
  'planner-studio.html',
  'assets/planner-studio.css',
  'assets/planner-studio.js',
  'business-writer.html',
  'assets/business-writer.css',
  'assets/business-writer.js',
  'resume-builder.html',
  'assets/resume-builder.css',
  'assets/resume-builder.js',
  'idea-generator.html',
  'assets/idea-generator.css',
  'assets/idea-generator.js',
  'assets/news-studio.css',
  'assets/news-studio.js',
  'assets/qr-studio.css',
  'assets/qr-studio.js',
  'assets/vendor/jsQR-1.4.0.js',
  'assets/vendor/qrcode-generator-2.0.4.js',
  'site.webmanifest',
  'assets/dashboard.js',
  'assets/i18n.js',
  'assets/pwa.js',
  'icons/ssg-app-icon-v2.svg',
  'icons/ssg-app-icon-v3.svg',
  'icons/ssg-app-icon-v4.svg',
  'icons/ssg-app-icon-v5.svg',
  'icons/ssg-mark.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'v2/index.html',
  'v2/studio.css',
  'v2/image-creator.js',
  'v2/ai-background-removal.js',
  'v2/image-creator-i18n.js'
];

// Keep the app cache bounded so repeated visits and upgrades do not grow storage forever.
async function trimCache(cache) {
  const requests = await cache.keys();
  const shellUrls = new Set(APP_SHELL.map(path => new URL(path, self.registration.scope).href));
  const removable = requests.filter(request => !shellUrls.has(request.url));
  const excess = Math.max(0, requests.length - MAX_CACHE_ENTRIES);
  for (const request of removable.slice(0, excess)) await cache.delete(request);
}

async function cacheIfSmall(cache, request, response) {
  if (!response || !response.ok || response.type !== 'basic') return;
  const length = Number(response.headers.get('content-length') || 0);
  if (length > MAX_CACHEABLE_BYTES) return;
  await cache.put(request, response.clone());
  await trimCache(cache);
}

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL.map(path => new URL(path, self.registration.scope).href)))
      .then(() => undefined)
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok && response.type === 'basic') {
          const cache = await caches.open(CACHE_NAME);
          await cacheIfSmall(cache, request, response);
        }
        return response;
      } catch (error) {
        const cachedPage = await caches.match(request);
        if (cachedPage) return cachedPage;
        const cachedHome = await caches.match(new URL('index.html', self.registration.scope));
        if (cachedHome) return cachedHome;
        return new Response('SSG SMART HUB is currently offline. Please reconnect and try again.', {
          status: 503,
          headers: {'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}
        });
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cachedResponse = await caches.match(request);
    if (cachedResponse) return cachedResponse;
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') {
        const cache = await caches.open(CACHE_NAME);
        await cacheIfSmall(cache, request, response);
      }
      return response;
    } catch (error) {
      return new Response('This resource is unavailable offline.', {
        status: 503,
        headers: {'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}
      });
    }
  })());
});