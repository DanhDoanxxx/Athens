const CACHE_PREFIX = 'athens-399-pwa-';
const CACHE_NAME = `${CACHE_PREFIX}v20`;
const FONT_CACHE_NAME = `${CACHE_PREFIX}fonts-v1`;
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './src/css/athens.css',
  './src/data/sources_db.js',
  './src/data/codex_db.js',
  './src/data/socrates_acts.js',
  './src/data/reverse_scenarios.js',
  './src/data/cases_registry.js',
  './src/data/scenarios_library.js',
  './src/data/micro_drills.js',
  './src/engine/diagnostics.js',
  './src/engine/a11y_modal.js',
  './src/engine/progress_timeline.js',
  './src/engine/multi_device_sync.js',
  './src/engine/thinking_card.js',
  './src/engine/pwa_engine.js',
  './src/engine/open_share.js',
  './src/engine/cloud_backend.js',
  './src/app.js'
];

function offlineResponse(message = '') {
  return new Response(message, {
    status: 503,
    statusText: 'Offline',
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME && k !== FONT_CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  // Runtime cache cho Google Fonts để giữ nguyên chữ mỹ thuật & Thẻ Tư Duy khi Offline
  if (url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com') {
    event.respondWith(
      caches.open(FONT_CACHE_NAME).then((cache) =>
        cache.match(event.request).then((cached) => {
          const networkFetch = fetch(event.request)
            .then((res) => {
              if (res && (res.status === 200 || res.type === 'opaque')) {
                cache.put(event.request, res.clone()).catch(() => {});
              }
              return res;
            })
            .catch(() => cached || offlineResponse());
          if (cached) {
            if (typeof event.waitUntil === 'function') event.waitUntil(networkFetch);
            return cached;
          }
          return networkFetch;
        })
      )
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Điều hướng trang (HTML): Network-First kèm timeout 5 giây để không treo trên mạng yếu
  if (event.request.mode === 'navigate') {
    event.respondWith((async () => {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), 5000) : null;
      try {
        const res = await fetch(event.request, ctrl ? { signal: ctrl.signal } : undefined);
        if (timer) clearTimeout(timer);
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME)
            .then((cache) => cache.put(event.request, copy))
            .catch(() => {});
        }
        return res;
      } catch {
        if (timer) clearTimeout(timer);
        const hit = await caches.match(event.request);
        if (hit) return hit;
        const idx = await caches.match('./index.html');
        if (idx) return idx;
        const root = await caches.match('./');
        return root || offlineResponse('ATHENS 399 hiện đang ngoại tuyến và chưa kịp lưu đệm trang này. Vui lòng kết nối mạng và tải lại.');
      }
    })());
    return;
  }

  // Tài sản tĩnh cùng origin (CSS, JS, icons, manifest): Stale-While-Revalidate mở tức thì & cập nhật nền
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(event.request).then((cached) => {
        const networkFetch = fetch(event.request)
          .then((res) => {
            if (res && res.status === 200 && res.type === 'basic') {
              cache.put(event.request, res.clone()).catch(() => {});
            }
            return res;
          })
          .catch(() => cached || offlineResponse());
        if (cached) {
          if (typeof event.waitUntil === 'function') event.waitUntil(networkFetch);
          return cached;
        }
        return networkFetch;
      })
    )
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
