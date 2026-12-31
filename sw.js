/* Faz o formulário abrir sem internet: busca sempre a versão mais nova e guarda uma cópia.
   Se a rede falhar ou demorar mais de 4 segundos, usa a cópia guardada. */
const CACHE = "solicitacao-servico";

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add("./")).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", e => {
  if (e.request.mode !== "navigate") return;      // só a página; o resto já está dentro dela
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      // cache:"no-cache" = pergunta ao servidor se mudou (sem isso o navegador podia mostrar
      // a versão antiga por até 10 minutos depois de uma atualização no GitHub)
      const r = await fetch(e.request.url, {cache: "no-cache", signal: AbortSignal.timeout(4000)});
      if (r.ok) await cache.put("./", r.clone());
      return r;
    } catch {
      return (await cache.match("./")) || Response.error();
    }
  })());
});
