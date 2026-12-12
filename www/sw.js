// Funcionament sense connexió (només a la versió web; l'APK porta els fitxers a dins).
const CACHE = 'xoriguer-soci-v1.2.3-csp';
const FITXERS = ['./', 'index.html', 'style.css', 'i18n.js', 'traduccions.js', 'interpret.js', 'xoriguer-actualitza.js', 'app.js', 'manifest.webmanifest', 'fonts/Montserrat-ExtraBold.ttf',
  'icons/simbol.png', 'icons/favicon.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FITXERS)).then(() => self.skipWaiting())));
// només les memòries velles d'AQUESTA app (el domini xoriguer.dev el comparteixen altres apps Xoriguer)
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('xoriguer-soci-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // només les peticions de la carpeta d'aquesta app (ni altres orígens, ni altres apps, ni /versions/)
  if (url.origin !== location.origin || !url.href.startsWith(self.registration.scope) || url.pathname.includes('/versions/')) return;
  e.respondWith(caches.match(e.request).then((r) => {
    const xarxa = fetch(e.request).then((resp) => {
      if (resp.ok) { const cp = resp.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); }
      return resp;
    }).catch(() => r);
    return r || xarxa;
  }));
});
