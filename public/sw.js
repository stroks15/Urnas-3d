const CACHE_NAME = "nextli-urnas-v7-fase6";
const APP_SHELL = ["/", "/manifest.json", "/icon.svg", "/icon-192.png", "/icon-512.png", "/fonts/DejaVuSans.ttf"];
// Modelos GLB reales (Fase 6): se precargan para la APK offline, pero sin
// tumbar la instalación si un binario aún no está subido al servidor.
const GLB_MODELS = ["/models/urnas/clasica.glb", "/models/urnas/corazon.glb", "/models/urnas/casita-lisa.glb", "/models/urnas/huesito.glb", "/models/animales/perro.glb", "/models/animales/gato.glb","/models/urnas/luna.glb","/models/animales/conejo.glb","/models/animales/loro.glb","/models/animales/hamster.glb","/models/animales/tortuga.glb"];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL);
    await Promise.all(GLB_MODELS.map(async (path) => { try { await cache.add(path); } catch { /* el estudio usa el modelo procedural */ } }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  // Never serve Next.js/React bundles from an old offline cache.
  if (url.pathname.startsWith("/_next/")) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(request, { cache: "no-store" });
        if (fresh.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put("/", fresh.clone());
        }
        return fresh;
      } catch {
        return (await caches.match("/")) || Response.error();
      }
    })());
    return;
  }

  if (APP_SHELL.includes(url.pathname) || GLB_MODELS.includes(url.pathname)) {
    event.respondWith((async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      const fresh = await fetch(request);
      if (fresh.ok) (await caches.open(CACHE_NAME)).put(request, fresh.clone());
      return fresh;
    })());
  }
});
