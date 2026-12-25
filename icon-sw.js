// Only for people who chose a picture of their own as the app's icon: gives the phone that picture (kept in this browser) when it asks for icons/own.png.
// Every other request goes to the network exactly as without this file.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => { if (new URL(e.request.url).pathname.endsWith('/icons/own.png')) e.respondWith(caches.open('gnt-icon').then(c => c.match('own.png')).then(r => r || new Response('', { status: 404 }))); });
