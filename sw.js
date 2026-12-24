// Shows notifications and opens the app when one is tapped. It stores nothing,
// so the app is always the latest version.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

// Does nothing on purpose: some browsers only offer to install an app that has one
self.addEventListener('fetch', () => {});

self.addEventListener('push', (e) => {
  let m = {};
  try { m = e.data.json(); } catch (err) { /* no wording came with it: the general text below */ }
  const at = (file) => new URL(file, self.registration.scope).href;
  e.waitUntil(self.registration.showNotification(m.title || 'Calling Tracker', {
    body: m.body || 'A vote or an action item is waiting for you.',
    tag: m.tag || 'waiting', // a newer one replaces the older one instead of piling up
    renotify: true,
    icon: at('icons/icon-192.png'),
    badge: at('icons/badge-96.png')
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((all) => {
    const mine = all.filter((c) => c.url.startsWith(self.registration.scope));
    const app = mine.find((c) => c.visibilityState === 'visible') || mine[0];
    if (!app) return self.clients.openWindow(self.registration.scope);
    app.postMessage({ openDashboard: true });
    return app.focus();
  }));
});
