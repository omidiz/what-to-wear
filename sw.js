// The app has moved. This ends the service worker of the older version.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e =>
  e.waitUntil(
    caches
      .keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith("wear-")).map(k => caches.delete(k))))
      .then(() => self.registration.unregister()),
  ),
);
