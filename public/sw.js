// Service Worker — network-first na navegação (atualiza sozinho),
// cache-first nos demais arquivos (assets com hash) para offline completo.
// A versão só precisa mudar se a estratégia de cache mudar.
const CACHE = "copa2026-v4";

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(["./", "./index.html"])));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;

  // navegação: tenta a rede (com timeout) e guarda a resposta; offline → cache
  if (e.request.mode === "navigate") {
    e.respondWith(
      redeComTimeout(e.request).then(resp => {
        const clone = resp.clone();
        caches.open(CACHE).then(c => { c.put("./", clone.clone()); c.put("./index.html", clone); });
        return resp;
      }).catch(() => caches.match("./index.html"))
    );
    return;
  }

  // demais GETs: cache-first
  e.respondWith(
    caches.match(e.request).then(hit =>
      hit ||
      fetch(e.request).then(resp => {
        // cacheia mesma origem e as fontes do Google (para offline completo)
        const url = new URL(e.request.url);
        const cacheavel = url.origin === location.origin || url.hostname.endsWith("gstatic.com") || url.hostname.endsWith("googleapis.com");
        if (resp.ok && cacheavel) {
          const clone = resp.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return resp;
      }).catch(() => caches.match("./index.html"))
    )
  );
});

function redeComTimeout(req, ms = 3000) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timeout")), ms);
    fetch(req).then(
      resp => { clearTimeout(t); resp.ok ? resolve(resp) : reject(new Error(String(resp.status))); },
      err => { clearTimeout(t); reject(err); }
    );
  });
}
