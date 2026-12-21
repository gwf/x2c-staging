const revision = "pNs2JWJK48oC3rCU0eq3RaUzL+DqMdJsKqr1PTI2Q5I=";
const files = [["app-icon.png","sha256-LkbrDQoosL7/V1iQUxNsjtPm1R0K3YLZwaFnSNgR96Y="],["bindings.json","sha256-+5eInGjqaZit07jFF0TVAKJc+M3Pm1lqAQwzhVz8WD4="],["host.mjs","sha256-WKw4TsIcQAvErBMUEtKGg65CqoEQdyxmUP8QvZbUA7A="],["index.html","sha256-gpxAUf7u6NmKuSVEAYEUQjvxk9geSpwN9NgL+JVFG+k="],["notices.txt","sha256-qrqGzLreZ3TR+lzyX//cf7gSLWIZ0ihXVqRbtKCF1Os="],["player.js","sha256-RDb7LEs425hlTFFfxJDHwUHwLjoe6HQw8IFfmoU7SB0="]];
const singleDocument = false;
// bundle.mjs prepends the file digests and revision. Keep installations
// independent even when an origin hosts several apps in adjacent folders.
const prefix = 'x2c:' + encodeURIComponent(self.registration.scope) + ':';
const cacheName = prefix + revision;
const resources = new Map(files.map(([name, digest]) =>
  [new URL(name, self.registration.scope).href, digest]));

self.oninstall = event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName);
  // A partial upload must not replace a working offline copy.
  await cache.addAll(Array.from(resources, ([url, integrity]) =>
    new Request(url, {cache:'reload', integrity})));
  // An embedded program needs no more files. A multi-file viewer can
  // still start workers, so keep its matching files until it closes.
  if (singleDocument) await self.skipWaiting();
})());

self.onactivate = event => event.waitUntil((async () => {
  for (const name of await caches.keys())
    if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
  await self.clients.claim();
})());

self.onfetch = event => {
  if (event.request.method !== 'GET') return;
  const target = new URL(event.request.url);
  target.search = '';
  target.hash = '';
  if (target.href === self.registration.scope) target.pathname += 'index.html';
  if (!resources.has(target.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(target.href) || fetch(event.request);
  })());
};
