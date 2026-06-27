// Self-destroying service worker.
//
// The previous erluxman.dev site (a Gatsby blog) registered a service worker
// here that cached the whole site and served it offline-first. After migrating
// to this Vite app, returning visitors stayed stuck on the old cached site.
//
// This no-op SW takes over from the old one, deletes all its caches,
// unregisters itself, and reloads open tabs so they fetch the live site.
// Once every old client has updated, this file can be removed.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
      await self.registration.unregister();
      const clients = await self.clients.matchAll({ type: "window" });
      for (const client of clients) {
        client.navigate(client.url);
      }
    })(),
  );
});
