/* Currículo DEZ — deixa o app abrir sem internet. Com internet, sempre busca a versão nova. */
const CAIXA = 'tocontratado-0023';
const ARQ = ['./', 'index.html', 'dicas.html', 'profissoes.html', 'entrevista.html', 'erros.html', 'mensagens.html', 'mensagens.js', 'profissoes.js', 'contato.html', 'privacidade.html', 'estilo.css', 'comum.js', 'acesso.js', 'curriculo.js', 'pdf.js', 'app.webmanifest', 'icones/app-192.png', 'icones/app-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CAIXA).then((c) => c.addAll(ARQ.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('tocontratado-') && n !== CAIXA).map((n) => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // planilha nunca passa por aqui
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CAIXA).then((x) => x.put(u.origin + u.pathname, c))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
