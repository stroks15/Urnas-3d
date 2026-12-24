const CACHE_NAME = "nextli-urnas-imagenes-v7";
const APP_SHELL = ["/", "/manifest.json", "/icon.svg", "/icon-192.png", "/icon-512.png", "/fonts/DejaVuSans.ttf"];
// Modelos GLB reales (Fase 6): se precargan para la APK offline, pero sin
// tumbar la instalación si un binario aún no está subido al servidor.
const GLB_MODELS = ["/images/urnas/luna.webp", "/images/urnas/clasica.webp", "/images/urnas/corazon.webp", "/images/urnas/casita-lisa.webp", "/images/urnas/casita-teja.webp", "/images/urnas/hueso-cromado.webp", "/images/urnas/talavera-pewter.webp", "/images/urnas/talavera.webp", "/images/urnas/cofre.webp", "/images/urnas/estrella.webp", "/images/urnas/nube.webp", "/images/urnas/esfera.webp", "/images/urnas/cilindro.webp", "/images/urnas/sol.webp", "/images/urnas/cruz.webp", "/images/urnas/ala.webp", "/images/urnas/arcoiris.webp", "/images/urnas/libro.webp", "/images/figuras/sol.webp", "/images/figuras/sol-fondo.webp", "/images/figuras/cruz.webp", "/images/figuras/cruz-fondo.webp", "/images/figuras/ala.webp", "/images/figuras/ala-fondo.webp", "/images/figuras/arcoiris.webp", "/images/figuras/arcoiris-fondo.webp", "/images/figuras/estrella.webp", "/images/figuras/estrella-fondo.webp", "/images/figuras/luna.webp", "/images/figuras/luna-fondo.webp", "/images/figuras/corazon.webp", "/images/figuras/corazon-fondo.webp", "/images/figuras/hueso.webp", "/images/figuras/hueso-fondo.webp", "/images/figuras/huella.webp", "/images/figuras/huella-fondo.webp", "/images/figuras/flor.webp", "/images/figuras/flor-fondo.webp", "/images/figuras/mariposa.webp", "/images/figuras/mariposa-fondo.webp", "/images/figuras/pluma.webp", "/images/figuras/pluma-fondo.webp", "/images/animales/perro.webp", "/images/animales/perro-fondo.webp", "/images/animales/gato.webp", "/images/animales/gato-fondo.webp", "/images/animales/conejo.webp", "/images/animales/conejo-fondo.webp", "/images/animales/loro.webp", "/images/animales/loro-fondo.webp", "/images/animales/hamster.webp", "/images/animales/hamster-fondo.webp", "/images/animales/tortuga.webp", "/images/animales/tortuga-fondo.webp", "/images/animales/huron.webp", "/images/animales/huron-fondo.webp", "/images/animales/cuyo.webp", "/images/animales/cuyo-fondo.webp", "/images/animales/erizo.webp", "/images/animales/erizo-fondo.webp", "/images/animales/iguana.webp", "/images/animales/iguana-fondo.webp", "/images/animales/chinchilla.webp", "/images/animales/chinchilla-fondo.webp", "/images/animales/cerdo.webp", "/images/animales/cerdo-fondo.webp"];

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
