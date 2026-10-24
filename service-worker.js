const CACHE_NAME = "ponte-do-saber-shell-v2";
const STATIC_ASSETS = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/assets/icons/ponte-do-saber.svg",
  "/assets/images/escola-logo.png",
  "/css/style.css",
  "/css/components.css",
  "/css/responsive.css",
  "/css/modal-fix.css",
  "/js/data.js",
  "/js/storage.js",
  "/js/auth.js",
  "/js/dashboard.js",
  "/js/exercises.js",
  "/js/learning-insights.js",
  "/js/aluno.js",
  "/js/professor.js",
  "/js/app.js",
  "/js/pwa.js",
  "/pages/offline.html",
  "/pages/inicio.html",
  "/pages/login.html",
  "/pages/aluno.html",
  "/pages/disciplinas.html",
  "/pages/exercicios.html",
  "/pages/avisos-aluno.html",
  "/pages/materiais-leves.html",
  "/pages/favoritos.html",
  "/pages/oportunidades.html",
  "/pages/professor.html",
  "/pages/conteudos.html",
  "/pages/exercicios-professor.html",
  "/pages/avisos.html",
  "/pages/admin.html",
  "/pages/usuarios.html",
  "/pages/conteudos-admin.html"
];
const STATIC_ASSET_PATHS = new Set(STATIC_ASSETS.map((asset) =>
  new URL(asset, self.location.origin).pathname
));

function normalisedCacheKey(url) {
  const parsed = new URL(url, self.location.origin);
  parsed.search = "";
  parsed.hash = "";
  if (parsed.pathname === "/") parsed.pathname = "/index.html";
  return parsed.href;
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(STATIC_ASSETS);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) =>
      key.startsWith("ponte-do-saber-shell-") && key !== CACHE_NAME
    ).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const requestUrl = new URL(request.url);
  if (requestUrl.origin !== self.location.origin) return;

  const path = requestUrl.pathname === "/" ? "/index.html" : requestUrl.pathname;
  const isStaticAsset = STATIC_ASSET_PATHS.has(path);
  const isNavigation = request.mode === "navigate";

  // Bypass interception for other same-origin requests. Passing undefined to
  // respondWith would itself fail, so this guard must run before respondWith.
  if (!isStaticAsset && !isNavigation) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const key = normalisedCacheKey(request.url);
    const cached = isStaticAsset ? await cache.match(key) : null;
    if (cached) return cached;

    try {
      const response = await fetch(request);
      if (isStaticAsset && response && response.ok && response.type === "basic") {
        await cache.put(key, response.clone());
      }
      return response;
    } catch (error) {
      if (isNavigation) {
        const fallback = await cache.match(new URL("/pages/offline.html", self.location.origin).href);
        if (fallback) return fallback;
      }
      return new Response("Recurso indisponível sem conexão.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
    }
  })());
});
