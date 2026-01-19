/// <reference lib="webworker" />

// Minimal SW for dev (injectManifest strategy in dev)
// This keeps dev clean (no glob warnings) while still letting you test SW registration.

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Optional: network pass-through (no caching)
self.addEventListener('fetch', () => {
  // do nothing; default network behavior
});
