// Service worker do PulseGoal.
// Faz cache apenas de arquivos estáticos públicos (ícones, logo e bundles imutáveis).
// Navegação, APIs, Supabase, sessões e qualquer dado privado passam direto pela rede.
const CACHE_NAME = 'pulsegoal-static-v1'

const CACHEABLE_PREFIXES = ['/_next/static/', '/icons/']
const CACHEABLE_FILES = ['/logo.svg', '/icon.svg', '/apple-icon.png']

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

function isCacheable(request) {
  if (request.method !== 'GET') return false
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return false
  if (request.headers.has('authorization')) return false
  return CACHEABLE_FILES.includes(url.pathname) || CACHEABLE_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (!isCacheable(request)) return

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request)
      if (cached) return cached
      const response = await fetch(request)
      if (response.ok && response.type === 'basic') cache.put(request, response.clone())
      return response
    }),
  )
})
