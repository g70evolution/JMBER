// หน้าแอป: ดึงของใหม่จากเน็ตก่อน ถ้าไม่มีเน็ตใช้ของที่เก็บไว้ · ไฟล์ใบหน้า (lib/) ใหญ่และไม่เปลี่ยน ใช้ของที่เก็บไว้ก่อน
const CACHE = 'jmmember-v10', LIB = 'jmmember-lib-1';
const FILES = ['./', './index.html', './style.css', './config.js', './js/api.js', './js/face.js', './js/form.js', './js/admin.js', './js/app.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^jmmember-/.test(x) && x !== CACHE && x !== LIB).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const keep = n => r => { if (r.ok) { const c = r.clone(); caches.open(n).then(x => x.put(e.request, c)); } return r; };
  if (u.pathname.includes('/lib/')) return e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(keep(LIB))));
  e.respondWith(fetch(e.request).then(keep(CACHE)).catch(() => caches.match(e.request)));
});
