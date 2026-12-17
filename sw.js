// Офлайн-режим. При каждом обновлении файлов сайта увеличивайте номер версии.
const CACHE = "shagi-v2";
const FILES = ["./", "index.html", "config.js", "icon.svg", "manifest.webmanifest",
  "css/01-base.css", "css/02-processes.css", "css/03-calendar-board.css", "css/04-refinements.css",
  "js/01-templates.js", "js/02-state.js", "js/03-helpers.js", "js/04-processes-1.js", "js/05-processes-2.js", "js/06-render-1.js", "js/07-render-2.js", "js/08-actions-1.js", "js/09-actions-2.js", "js/10-dialogs.js", "js/11-start.js"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Сначала сеть (чтобы видеть свежую версию), при отсутствии интернета — кэш
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match("index.html")))
  );
});
