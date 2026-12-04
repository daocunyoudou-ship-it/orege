const DEVELOPER_CACHE_PREFIX = 'ct-developer-';
const DEVELOPER_CACHE = DEVELOPER_CACHE_PREFIX + 'v08a2-pwa-1';
const DEVELOPER_PAGE = new URL('./developer.html', self.location.href);
const DEVELOPER_ASSETS = [
    './developer.html',
    './curses.js',
    './developer.webmanifest',
    './icon-192.png',
    './icon-512.png'
];

self.addEventListener('install', event => {
    event.waitUntil((async () => {
        const cache = await caches.open(DEVELOPER_CACHE);
        await cache.addAll(DEVELOPER_ASSETS.map(asset => new Request(new URL(asset, self.location.href), {cache: 'reload'})));
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        const names = await caches.keys();
        await Promise.all(names
            .filter(name => name.startsWith(DEVELOPER_CACHE_PREFIX) && name !== DEVELOPER_CACHE)
            .map(name => caches.delete(name)));
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', event => {
    const request = event.request;
    const url = new URL(request.url);
    if (request.method !== 'GET' || url.origin !== DEVELOPER_PAGE.origin) return;
    event.respondWith((async () => {
        try {
            return await fetch(request, {cache: 'no-cache'});
        } catch {
            const cache = await caches.open(DEVELOPER_CACHE);
            const key = request.mode === 'navigate' && url.pathname === DEVELOPER_PAGE.pathname
                ? DEVELOPER_PAGE.href
                : request;
            return (await cache.match(key)) || Response.error();
        }
    })());
});
