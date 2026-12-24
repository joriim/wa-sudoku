// Keeps the game playable without a connection. Online visits get the newest version;
// if the network fails or takes over 3 seconds, the saved copy is used.
const PREFIX = 'wa-sudoku-';
const CACHE = PREFIX + 'v2';
const FILES = ['./', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];

self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(CACHE)
        .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
        .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
    e.waitUntil(caches.keys()
        .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
        .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
    const url = new URL(e.request.url);
    if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;

    // Every way of opening the game (./, index.html, ?query) shares one saved copy
    const scope = new URL(self.registration.scope).pathname;
    const isGame = url.pathname === scope || url.pathname === scope + 'index.html';
    const key = isGame ? './' : e.request;
    const fromNetwork = fetch(e.request).then(async (res) => {
        if (res.ok) await (await caches.open(CACHE)).put(key, res.clone());
        return res;
    });
    e.waitUntil(fromNetwork.catch(() => {}));

    const saved = () => caches.match(key);
    const slow = new Promise((resolve) => setTimeout(resolve, 3000)).then(saved);
    e.respondWith(
        Promise.race([fromNetwork, slow.then((res) => res || fromNetwork)])
            .catch(async () => (await saved()) || Response.error())
    );
});
