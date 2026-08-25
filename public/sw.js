/* Service Worker Marché Central
   - Assets statiques + images : cache-first (chargement rapide)
   - Pages publiques : network-first + copie cache (offline limité)
   - Pages privées / admin / API : JAMAIS mises en cache
   
   ⚠️ À CHAQUE DÉPLOIEMENT : incrémenter VERSION (v2 → v3 → v4…)
   pour forcer le renouvellement du cache chez les utilisateurs */

const VERSION = "v3"; // ← à incrémenter à chaque déploiement
const CACHE_APP = `marchecentral-app-${VERSION}`;
const CACHE_STATIC = `marchecentral-static-${VERSION}`;

const PRECACHE = [
  "/manifest.webmanifest",
  "/icon-192.png",
  "/icon-512.png",
  "/apple-icon.png",
];

const EXCLUS = [
  "/admin",
  "/api",
  "/profil",
  "/catalogue",
  "/auth",
  "/connexion-admin",
  "/negocier",
  "/demande",
  "/boutique/nouvelle",
];

function estExclu(pathname) {
  return EXCLUS.some((p) => pathname.startsWith(p));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_APP)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cles) =>
        Promise.all(
          cles
            .filter((c) => c !== CACHE_APP && c !== CACHE_STATIC)
            .map((c) => caches.delete(c)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (!url.protocol.startsWith("http")) return;
  if (estExclu(url.pathname)) return;

  // Assets Next.js (hashés, immuables) → cache-first
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request));
    return;
  }

  // Images locales + photos Supabase Storage → cache-first
  const imageLocale =
    url.origin === self.location.origin &&
    /\.(png|jpe?g|svg|webp|ico|gif)$/i.test(url.pathname);
  const imageSupabase =
    url.hostname.endsWith("supabase.co") && url.pathname.includes("/storage/");

  if (imageLocale || imageSupabase) {
    event.respondWith(cacheFirst(request));
    return;
  }

  // Navigations → network-first avec repli sur le cache
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copie = response.clone();
            caches.open(CACHE_APP).then((cache) => cache.put(request, copie));
          }
          return response;
        })
        .catch(() => caches.match(request)),
    );
  }
});

async function cacheFirst(request) {
  const enCache = await caches.match(request);
  if (enCache) return enCache;

  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(CACHE_STATIC);
    cache.put(request, response.clone());
    await limiterCache(CACHE_STATIC, 150);
  }
  return response;
}

async function limiterCache(nomCache, maxEntrees) {
  const cache = await caches.open(nomCache);
  const cles = await cache.keys();
  if (cles.length > maxEntrees) {
    await cache.delete(cles[0]);
    return limiterCache(nomCache, maxEntrees);
  }
}