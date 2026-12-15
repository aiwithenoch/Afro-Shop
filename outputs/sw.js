const version = 'afroshop-shell-v2'
const files = ['/', '/index.html','/style.css','/app.js','/language.js','/install.js','/icons.svg','/dm.woff2','/market.webp',
  '/icon-180.png','/icon-192.png','/icon-512.png',...Array.from({length:6},(_,n)=>'/'+n+'.webp')]
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(version)
  const manifest = await fetch('/manifest.webmanifest',{cache:'reload'})
  const {start_url} = await manifest.clone().json()
  await cache.put('/manifest.webmanifest',manifest)
  await cache.addAll([...files,start_url === '/shop.html' ? '/shop.html' : '/mobile.html'].map(path=>new Request(path,{cache:'reload'})))
  await self.skipWaiting()
})()))
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith('afroshop-shell-') && key !== version) await caches.delete(key)
  await self.clients.claim()
})()))
self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin) return
  event.respondWith((async () => {
    const cache = await caches.open(version)
    const saved = await cache.match(url.pathname)
    if (!saved) return fetch(request)
    if (request.mode !== 'navigate' && !url.pathname.endsWith('.webmanifest')) return saved
    try {
      const fresh = await fetch(request)
      if (fresh.ok) return fresh
    } catch {}
    return saved
  })())
})
