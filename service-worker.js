/**
 * Permite jugar sin conexión. Siempre se pide primero a la red, así que las versiones nuevas llegan como
 * si esto no existiera; la copia solo se usa cuando la red falla. Está en la raíz porque solo puede
 * atender las peticiones de su carpeta y las de dentro.
 */

/** Lleva el nombre del juego porque en GitHub Pages lo comparten todas las páginas del mismo usuario. */
const CACHE_NAME = 'flappy-bird';

self.addEventListener('install', () => self.skipWaiting());

/** La primera visita se carga antes de que esto funcione: core/offline.js manda la lista de lo que ha usado. */
self.addEventListener('message', (event) => {
  const ownUrls = event.data.urls.filter(isOwn);
  event.waitUntil(Promise.allSettled(ownUrls.map(fetchAndStore)));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method === 'GET' && isOwn(request.url)) event.respondWith(respond(event));
});

async function respond(event) {
  const { request } = event;
  try {
    const response = await fetch(request);
    // Se guarda aparte: si falla, por ejemplo por falta de espacio, la página carga igual.
    event.waitUntil(store(request.url, response.clone()));
    return response;
  } catch (error) {
    const copy = await caches.match(getKey(request.url), { cacheName: CACHE_NAME });
    if (copy) return copy;
    throw error;
  }
}

async function fetchAndStore(url) {
  await store(url, await fetch(url));
}

/** Solo se guardan las respuestas completas: ni errores ni redirecciones. */
async function store(url, response) {
  if (response.status !== 200) return;
  const cache = await caches.open(CACHE_NAME);
  await cache.put(getKey(url), response);
}

function isOwn(url) {
  return url.startsWith(self.registration.scope);
}

/** Sin los parámetros de la dirección, que no cambian el archivo y repetirían la copia. */
function getKey(url) {
  return url.split(/[?#]/)[0];
}
