
'use strict';

/*
 * SSG SMART HUB
 * Production Service Worker
 * Cache version: v4
 */

const CACHE_PREFIX = 'ssg-smart-hub-';
const CACHE_NAME = `${CACHE_PREFIX}shell-v4`;

const APP_SHELL = [
  '/',
  '/index.html',
  '/site.webmanifest',
  '/assets/app.js',
  '/icons/icon-192.png',
  '/icons/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key =>
            key.startsWith(CACHE_PREFIX) &&
            key !== CACHE_NAME
          )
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

  // Never intercept or cache the private owner dashboard or its script.
  // Cloudflare Access must protect /owner/* at the edge; this is an additional safeguard.
  if (url.pathname === '/owner' || url.pathname.startsWith('/owner/') || url.pathname === '/assets/owner.js') return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);

        if (response.ok && response.type === 'basic') {
          const cache = await caches.open(CACHE_NAME);
          await cache.put('/index.html', response.clone());
        }

        return response;
      } catch (error) {
        const cachedPage = await caches.match('/index.html');

        if (cachedPage) return cachedPage;

        return new Response(
          'SSG SMART HUB is currently offline. Please reconnect and try again.',
          {
            status: 503,
            headers: {
              'Content-Type': 'text/plain; charset=utf-8',
              'Cache-Control': 'no-store'
            }
          }
        );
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
        await cache.put(request, response.clone());
      }

      return response;
    } catch (error) {
      return new Response(
        'This resource is unavailable offline.',
        {
          status: 503,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-store'
          }
        }
      );
    }
  })());
});
