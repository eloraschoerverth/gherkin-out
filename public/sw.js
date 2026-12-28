const CACHE = 'workouts-v2'

async function cacheApp() {
  const cache = await caches.open(CACHE)
  const page = await fetch('./', { cache: 'no-cache' })
  const html = await page.clone().text()
  const files = [...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map(match => match[1])
  await cache.put('./', page)
  await cache.addAll(files)
  for (const file of files.filter(name => name.endsWith('.css'))) {
    const css = await (await cache.match(file)).text()
    const fonts = [...css.matchAll(/url\(["']?([^"')]+latin-wght[^"')]+)["']?\)/g)].map(match => match[1])
    await cache.addAll(fonts.map(font => new URL(font, new URL(file, location.href)).href))
  }
}

self.addEventListener('install', event => event.waitUntil(cacheApp().then(() => self.skipWaiting())))
self.addEventListener('activate', event => event.waitUntil(removeOldCaches().then(() => self.clients.claim())))

async function removeOldCaches() {
  const names = await caches.keys()
  await Promise.all(names.filter(name => name !== CACHE).map(name => caches.delete(name)))
}

/** Pages: network first so updates arrive; the saved copy also covers a moved or missing page. Files have hashed names: cache first. */
self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return
  event.respondWith(request.mode === 'navigate' ? freshPage(request) : cachedFile(request))
})

async function freshPage(request) {
  const cache = await caches.open(CACHE)
  try {
    const response = await fetch(request)
    if (!response.ok) return (await cache.match('./')) ?? response
    await cache.put('./', response.clone())
    return response
  } catch {
    return (await cache.match('./')) ?? Response.error()
  }
}

async function cachedFile(request) {
  const cache = await caches.open(CACHE)
  const cached = await cache.match(request)
  if (cached) return cached
  const response = await fetch(request)
  if (response.ok) await cache.put(request, response.clone())
  return response
}
