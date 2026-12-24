"use strict";
const CACHE = "karar-algoritmalari-v3";
const CORE = [
  "./",
  "./index.html",
  "./en.html",
  "./rehber.css",
  "./rehber.js",
  "./favicon.svg",
  "./manifest.webmanifest",
  "./kapak-levha.jpg",
  "./levha-secim.jpg",
  "./levha-zaman.jpg",
  "./levha-kanit.jpg",
  "./levha-denge.jpg",
  "./og-image.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.allSettled(CORE.map((u) => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request)
      .then((resp) => {
        if (resp && resp.ok && resp.type === "basic") {
          const copy = resp.clone();
          caches.open(CACHE).then((c) => c.put(event.request, copy)).catch(() => {});
        }
        return resp;
      })
      .catch(() =>
        caches.match(event.request, { ignoreSearch: false })
          .then((hit) => hit || caches.match(event.request, { ignoreSearch: true }))
          .then((cached) => cached || (event.request.mode === "navigate" ? caches.match("./index.html") : Response.error()))
      )
  );
});
