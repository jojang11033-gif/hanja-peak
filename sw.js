/* 한 번 연 뒤에는 인터넷 없이도 열리게 합니다. 파일을 고치면 V를 올리세요. */
const V = 'hanja-peak-2';
const FILES = ['./', 'index.html', 'style.css', 'data.js', 'art.js', 'stroke.js', 'app.js', 'strokes-0.js', 'strokes-1.js', 'strokes-2.js', 'strokes-3.js', 'strokes-4.js', 'strokes-5.js', 'strokes-6.js', 'strokes-7.js', 'strokes-8.js', 'jua-1.woff2', 'jua-2.woff2', 'jua-3.woff2', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'ARPHICPL.TXT', 'OFL.txt'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('hanja-peak-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET') e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });
