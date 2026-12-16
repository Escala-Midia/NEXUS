const CACHE_NAME = 'nexus-os-v7.8.0';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './manifest.json',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png',
  './icon.svg',
  './midia.webp',
  './ebd.webp',
  './nexus-core/config.js',
  './nexus-core/user-scope.js',
  './nexus-core/memory-store.js',
  './nexus-core/integrations-hub.js',
  './nexus-core/custom-model-bridge.js',
  './nexus-core/nexus-orchestrator.js'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => Promise.all(
        ASSETS.map(url =>
          fetch(new Request(url, { cache: 'reload' }))
            .then(res => (res && res.ok ? cache.put(url, res) : null))
            .catch(() => null)
        )
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k.startsWith('nexus-os-') && k !== CACHE_NAME).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  let u;
  try {
    u = new URL(e.request.url);
  } catch (_) {
    return;
  }

  if (
    u.hostname.includes('supabase.co') ||
    u.hostname.includes('groq.com') ||
    (u.hostname.includes('googleapis.com') && !u.hostname.includes('fonts.googleapis.com')) ||
    u.hostname.includes('pollinations.ai') ||
    u.hostname.includes('open-meteo.com')
  ) return;

  if (u.hostname.includes('fonts.googleapis.com') || u.hostname.includes('fonts.gstatic.com')) {
    e.respondWith(
      caches.open(CACHE_NAME).then(cache =>
        cache.match(e.request).then(cached => {
          const net = fetch(e.request)
            .then(res => {
              if (res && res.ok) cache.put(e.request, res.clone());
              return res;
            })
            .catch(() => cached || new Response('', { status: 504, statusText: 'Offline' }));
          return cached || net;
        })
      )
    );
    return;
  }

  if (e.request.mode === 'navigate') {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const fresh = await fetch(new Request('./index.html', { cache: 'no-store' }));
        if (fresh && fresh.ok) {
          cache.put('./index.html', fresh.clone()).catch(() => {});
          return fresh;
        }
      } catch (_) {}
      try {
        const direct = await fetch(e.request);
        if (direct && direct.ok) {
          cache.put('./index.html', direct.clone()).catch(() => {});
          return direct;
        }
      } catch (_) {}
      const cached = (await cache.match('./index.html', { ignoreSearch: true }))
        || (await cache.match('./', { ignoreSearch: true }))
        || (await caches.match('./index.html', { ignoreSearch: true }));
      if (cached) return cached;
      return new Response(
        '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>NEXUS OS</title></head><body style="background:#040507;color:#e8f1ec;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;text-align:center"><div><h2 style="color:#00FF66;margin:0 0 8px">NEXUS OS</h2><p style="opacity:.8;margin:0 0 16px">Sem conexão no momento. Conecte-se à internet e toque para recarregar.</p><button onclick="location.reload()" style="background:#00FF66;color:#040507;border:0;padding:12px 20px;border-radius:12px;font-weight:700;font-size:15px">Recarregar</button></div></body></html>',
        { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
      );
    })());
    return;
  }

  if (u.origin === self.location.origin && /\.(?:js|css|json|html)$/i.test(u.pathname)) {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const res = await fetch(new Request(e.request, { cache: 'no-store' }));
        if (res && res.ok) { cache.put(e.request, res.clone()).catch(() => {}); return res; }
      } catch (_) {}
      return (await cache.match(e.request, { ignoreSearch: true }))
        || new Response('', { status: 504, statusText: 'Offline' });
    })());
    return;
  }

  if (u.origin === self.location.origin) {
    e.respondWith(
      caches.open(CACHE_NAME).then(cache =>
        cache.match(e.request, { ignoreSearch: true }).then(cached => {
          const net = fetch(e.request)
            .then(res => {
              if (res && res.ok) cache.put(e.request, res.clone());
              return res;
            })
            .catch(() => cached || new Response('', { status: 504, statusText: 'Offline' }));
          return cached || net;
        })
      )
    );
  }
});

self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const c of list) {
        if ('focus' in c) return c.focus();
      }
      return self.clients.openWindow('./index.html');
    })
  );
});
