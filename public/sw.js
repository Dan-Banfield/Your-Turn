// Keep visited guides across deployments. Refresh cached responses while online.
const cacheName = 'your-turn-visited-v1'
self.addEventListener('install', (event) => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', (event) =>
  event.waitUntil(self.clients.claim()),
)
function localAsset(url) {
  return (
    url.origin === location.origin &&
    /^\/(?:_astro\/|art\/|icon\.svg$|grain\.svg$)/.test(url.pathname)
  )
}
function guide(url) {
  return (
    url.origin === location.origin &&
    (url.pathname === '/' || /^\/games\/[a-z0-9-]+\/?$/.test(url.pathname))
  )
}
// A first visit can precede installation. Save that page and its dependencies too.
self.addEventListener('message', (event) => {
  if (!event.data?.page) return
  const page = new URL(event.data.page, location.origin)
  if (!guide(page)) return
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName)
      const urls = event.data.assets.map((s) => new URL(s)).filter(localAsset)
      await Promise.allSettled(
        urls.map(async (url) => {
          if (!(await cache.match(url.href))) await cache.add(url.href)
        }),
      )
      // On first load, make the page available after its assets settle.
      if (!(await cache.match(page.href))) await cache.add(page.href)
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || (!guide(url) && !localAsset(url)))
    return
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName)
      const key = guide(url)
        ? url.origin + url.pathname.replace(/(\/games\/[^/]+)$/, '$1/')
        : url.href
      const saved = await cache.match(key)
      if (saved && url.pathname.startsWith('/_astro/')) return saved
      try {
        const response = await fetch(event.request)
        if (response.ok) await cache.put(key, response.clone()).catch(() => {})
        return response
      } catch {
        return (
          saved ||
          new Response(
            'This guide is not saved yet. Connect to the internet and try again.',
            { status: 503, headers: { 'Content-Type': 'text/plain' } },
          )
        )
      }
    })(),
  )
})
