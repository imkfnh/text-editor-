// Service worker: saves the app's files on your device so it opens offline.
// If you change index.html later, change the number below (v1 -> v2) so
// phones throw away the old saved copy and pick up the new one.
const CACHE = "line-editor-v1";

const FILES = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon.png"
];

// First visit: save the core files.
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(FILES))
  );
  self.skipWaiting();
});

// Clean up saved copies from older versions.
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(names =>
      Promise.all(names.filter(n => n !== CACHE).map(n => caches.delete(n)))
    )
  );
  self.clients.claim();
});

// Every request: show the saved copy right away, and quietly refresh it
// from the internet in the background when there is a connection.
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.open(CACHE).then(cache =>
      cache.match(event.request, { ignoreSearch: true }).then(saved => {
        const fresh = fetch(event.request)
          .then(response => {
            if (response && (response.ok || response.type === "opaque")) {
              cache.put(event.request, response.clone());
            }
            return response;
          })
          .catch(() => saved);
        return saved || fresh;
      })
    )
  );
});
