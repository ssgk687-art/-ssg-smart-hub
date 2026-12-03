'use strict';

/* SSG SMART HUB — GitHub Pages project-site compatible service worker. */
const CACHE_PREFIX = 'ssg-smart-hub-';
const CACHE_NAME = `${CACHE_PREFIX}shell-v5`;
const APP_BASE_URL = new URL('./', self.registration.scope);
const APP_SHELL = ['./','index.html','site.webmanifest','assets/app.js','icons/icon-192.png','icons/icon-512.png'].map(path => new URL(path, APP_BASE_URL).href);
const INDEX_URL = new URL('index.html', APP_BASE_URL).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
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
        if (response.ok && response.type === 'basic') { const cache = await caches.open(CACHE_NAME); await cache.put(INDEX_URL, response.clone()); }
        return response;
      } catch (error) {
        const cached = await caches.match(INDEX_URL);
        return cached || new Response('SSG SMART HUB is currently offline. Please reconnect and try again.', {status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
      }
    })());
    return;
  }
  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') { const cache = await caches.open(CACHE_NAME); await cache.put(request, response.clone()); }
      return response;
    } catch (error) {
      return new Response('This resource is unavailable offline.', {status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
    }
  })());
});
