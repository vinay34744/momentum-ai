/**
 * Momentum AI — Service Worker (v2.0.0 Multi-Page PWA)
 * - Network-first for HTML pages (prevents stale HTML indefinitely)
 * - Cache-first with background refresh for static CSS/JS/assets
 * - Automatic cleanup of outdated cache versions
 * - Reliable offline fallback
 */

const CACHE_NAME = 'momentum-ai-v3.1.0';

const HTML_PAGES = [
    './',
    './index.html',
    './quests.html',
    './focus.html',
    './timetable.html',
    './recovery.html',
    './coach.html',
    './wellness.html',
    './progress.html',
    './achievements.html',
    './reminders.html',
    './profile.html',
    './settings.html',
    './privacy.html',
    './terms.html'
];

const STATIC_ASSETS = [
    './css/style.css',
    './css/components.css',
    './css/dashboard.css',
    './css/responsive.css',
    './js/script.js',
    './js/navigation.js',
    './js/focus.js',
    './js/recovery.js',
    './js/coach.js',
    './manifest.json',
    './assets/icon-192.png',
    './assets/icon-512.png'
];

const ASSETS_TO_CACHE = [...HTML_PAGES, ...STATIC_ASSETS];

// Install: pre-cache app shell safely
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(ASSETS_TO_CACHE))
            .then(() => self.skipWaiting())
            .catch((err) => {
                console.warn('[ServiceWorker] Pre-cache warning:', err);
            })
    );
});

// Activate: remove outdated caches and claim clients immediately
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((cacheNames) =>
                Promise.all(
                    cacheNames
                        .filter((name) => name !== CACHE_NAME)
                        .map((oldName) => caches.delete(oldName))
                )
            )
            .then(() => self.clients.claim())
    );
});

// Fetch: network-first for HTML navigations; stale-while-revalidate for static assets
self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;

    const url = new URL(event.request.url);
    if (url.origin !== self.location.origin) return;
    // Never cache live API routes
    if (url.pathname.startsWith('/api/')) return;

    const isHtmlRequest =
        event.request.mode === 'navigate' ||
        (event.request.headers.get('accept') || '').includes('text/html') ||
        url.pathname.endsWith('.html');

    if (isHtmlRequest) {
        // Network-first for HTML to avoid serving stale pages indefinitely
        event.respondWith(
            fetch(event.request)
                .then((networkResponse) => {
                    if (networkResponse && networkResponse.status === 200) {
                        const clone = networkResponse.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
                    }
                    return networkResponse;
                })
                .catch(() =>
                    caches.match(event.request).then((cached) => cached || caches.match('./index.html'))
                )
        );
        return;
    }

    // Stale-while-revalidate for CSS, JS, images, and manifest
    event.respondWith(
        caches.match(event.request).then((cachedResponse) => {
            const fetchPromise = fetch(event.request)
                .then((networkResponse) => {
                    if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
                        const clone = networkResponse.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
                    }
                    return networkResponse;
                })
                .catch(() => cachedResponse);

            return cachedResponse || fetchPromise;
        })
    );
});
