'use strict';

const VERSION = "4a8ae100cf8e5662";
const HASHES = {"index.html":"45195bf7780a1357a97c1b163ce4acf0e1b980460c94cb44ec33669c336bfff3","manifest.webmanifest":"b7f0a5c5e9a2924d9458cdac2706633ed89be3d94bc0d6c52579db5113dcf2e1","v/4a8ae100cf8e5662/instruments.json":"c9b4553864a9b79bd0a79a92d2e21ae70fcfbcb86d35630324dce0f7e342e0dd","v/4a8ae100cf8e5662/app/app.css":"db3e096029850094a31a7c4e2c1328a0698e9545b8390f9a216ec154b0445ede","v/4a8ae100cf8e5662/app/main.mjs":"7d2176ca3f1fa76de64e95c7db7081165eddd5e1f2a59792b516713c3c941a29","v/4a8ae100cf8e5662/app/client.mjs":"65311585a520871f13a241e01b04a48ba3950300588c25c9c0b54a841778e8f4","v/4a8ae100cf8e5662/app/layout.mjs":"14f3013c3a68f14c7539363929b18328044b713deb6e91a4189398c279b620b1","v/4a8ae100cf8e5662/app/store.mjs":"35beae583d273df899ed14e319cad7ae860b9194c7b7a5c46962969456d055d9","v/4a8ae100cf8e5662/app/engrave.mjs":"74a41c17c1419a7f1b509335af755157dd490fffa3002c50cf10cef3fa97eab2","v/4a8ae100cf8e5662/app/follow.mjs":"0b342c035cd9b0e3283a590e4f27f25249279893836298490f9d5d3c62549c50","v/4a8ae100cf8e5662/app/player.mjs":"0995254786f6037e41c2cefd0f4545f0a05db7187e0dc45199e24db9f8df4886","v/4a8ae100cf8e5662/app/score.mjs":"848fac6384f3f029c3caed9942b37abb4f10a05e8e12c3fb5c5706351a845b87","v/4a8ae100cf8e5662/app/pdf.mjs":"214597f5e2f56d7540767b2bf327fa4156d51b51d8c2dacfd84e51bd38d287f3","v/4a8ae100cf8e5662/app/book.mjs":"b5a3476105d1b9d936f94d452d24f37c5e009b29807d75caf5e0aa7c758317fd","v/4a8ae100cf8e5662/app/tools/tuner.mjs":"8469484b804f8dd773a620f76797b801de5f11485934dd043af0f915d2bb9b0b","v/4a8ae100cf8e5662/app/tools/metronome.mjs":"c60e5200193e8bfc812d57ee0ea8dcae11bea1d1fd0f5f9acb39e1e6bd43a48d","v/4a8ae100cf8e5662/app/tools/audio.mjs":"d31fc5bfa1dd9b8a896184d6ff9f9bf803b6d2e8ee68f6b899ed3fe6b8edf500","v/4a8ae100cf8e5662/app/tools/dom.mjs":"dd4ce14b43474caa19217434df108b607fc9f54b15f7202f303568ba23a1c4aa","v/4a8ae100cf8e5662/app/tools/pitch.mjs":"3994067afd5367981809a1fefeb94327eafd0aa3b57144a2bc48804fd7c775c8","v/4a8ae100cf8e5662/app/tools/rhythm.mjs":"196b7b743e441f00e3f5464c29e44423c2e6167edce4413df5b769d7ff1fff43","v/4a8ae100cf8e5662/app/tools/settings.mjs":"8e3f6cc93724cf212f6b81e7cfecaab02c083e0eaaaeac806c66d7fef32b9a34","v/4a8ae100cf8e5662/app/tools/grabber.worklet.mjs":"63426d3d39d3e34b87fe4c4b88badd0d595682938f656131db35f9655f2ed99b","v/4a8ae100cf8e5662/app/tools/tools.css":"8ecbebcacc6af0a651b10973f4436fb3c0ff64261ae055137a4b73df86ccc9f3","app/editor.html":"a640e064e3ae0db8e8e7fc18930a722f09967e3cb3b037cdaaef933d4365df8e","v/4a8ae100cf8e5662/app/editor.css":"f3dd3345bda0948854802964db284119de27b0a2bd6cc2fe48ef03783dbd1f25","v/4a8ae100cf8e5662/app/editor.mjs":"444bdbf12360b47f7b30af52bc4164a91a48dec4f0e5bcffb39263cc42027f0f","v/4a8ae100cf8e5662/app/editor-core.mjs":"55aca001b731c6296412800c0494660184c055861b6aad70a84eb046f395b5ed","v/4a8ae100cf8e5662/app/qr.mjs":"4418d852d907a626422d59aa11afd1b0b04989e675a86c535cb3239d7ab1d2a8","v/4a8ae100cf8e5662/app/admin.mjs":"f30fab7204511d193d0000029e2d62015ff0f1db7cdebc840601937b5af2c14b","v/4a8ae100cf8e5662/app/share.mjs":"a4573b3dcfbea3532872ec4ce968ffa39148ce360f86f409894162b5716f990f","v/4a8ae100cf8e5662/app/card.mjs":"a52a78c9cdad6eaeec6989c92f90e691295cd4ebfcf48d27a757372fe43f8b2b","v/4a8ae100cf8e5662/app/upload-check.mjs":"1dcf50e20caf1578ed740d1c18dbc73e019e0d4cc4029d6ee45419adb7caac16","v/4a8ae100cf8e5662/app/verovio-toolkit-wasm.js":"682b0917fa3b1a4977ed69cc19615816c21a95a71334be261e64d0aa5fa8a584","v/4a8ae100cf8e5662/app/leipzig.woff2":"f3cf12eac5664a00191fb33a7ef63dc26eb130a894358f69913250cbedabe144","v/4a8ae100cf8e5662/app/leipzig-glyphs.json":"cd846c144f899dd48bdfbdad609968403047ee970114153415231cc44ccc94af","v/4a8ae100cf8e5662/app/verovio-notice.txt":"67fdf2718fa81c46c103d7b0ef48399d008be0ae79aa3eeb67dc106a14debd83","v/4a8ae100cf8e5662/lib/crypto.mjs":"96db7dd82f765d6060584bb58dd07ee6c37176718bdc71c4b32c25f3d032b930","v/4a8ae100cf8e5662/lib/tempo.mjs":"c6b2d725933ca8b9d17662b439706a5fba0a88afef5b9a2171e3256e1fd215b4","v/4a8ae100cf8e5662/lib/ensembles.mjs":"ca748db1c1d19cc1586870fd4f22c4509780fe604f7ea31d82e26850caf53ac9","v/4a8ae100cf8e5662/lib/rewrite.mjs":"47ad0a0521aa790f5c46cbadbdce132e339d695b09b0939f5fa625b0a438e256","v/4a8ae100cf8e5662/lib/musicxml.mjs":"6a822eb54a7d9cffce3d2feccbac29f04f8b16434ab6c15d8fc31ba6399b9220","v/4a8ae100cf8e5662/lib/mscx.mjs":"0010287360814a6676b3774b8a74fc79c3712fdcbfaf401d4844d83186f0a713","v/4a8ae100cf8e5662/lib/xml.mjs":"ca15dcd38b6273439a3678c453a6c2974ad61731fbd3a65008a87ad2334b03c3","v/4a8ae100cf8e5662/lib/schema.mjs":"2ecf979a36062b72ef8abb225c932e8ab2f184126c6049be2e2701eb3e80fe02","v/4a8ae100cf8e5662/lib/text.mjs":"982ff5ab4b141ea27bee988b16eb1d32999b7eadbd17bc73d4c6eea7df3f3de3","icons/favicon.svg":"b512bcb2613a46bd161f94c28f6f1126be1dddc79544e8678ec6e59e2b3bb35f","icons/favicon-32.png":"4a862c06e114b9d706f534c336359e419e995d2649a5702237efd270d29273a0","icons/apple-touch-icon.png":"22dbf8001c021f19fb736fc7d3caffc665bbe976b7b6946bd7e0733b815e247e","icons/icon-192.png":"f2c70b162e6dfddf58c04a6a59864179fbc581815d1dbb1e56d2b35cc08edaaf","icons/icon-512.png":"6eb9e807714ad778c651fd225f02281819f667821ee815b646cd7bbae4f8cfab","icons/logo-mark.svg":"67f45d56d31dd7daffa1ad307d528cf044c5a5b46ee1ee0f115bfec18cf057ef"};
const SHELL = Object.keys(HASHES);
const PAGES = ['index.html', 'app/editor.html'];
const SHELL_CACHE = `shell-${VERSION}`;
const META_CACHE = 'meta';
const DATA_CACHE = 'data';
const DATA = /^x\/[A-Za-z0-9_-]{22}\.bin$/;
const VERSIONED = /^v\/[0-9a-f]{16}\//;
const scope = () => self.registration.scope;
const relative = url => (url.startsWith(scope()) ? url.slice(scope().length) : null);
const shellCaches = async () => (await caches.keys()).filter(name => name.startsWith('shell-'));

async function hex(body) {
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', body)), b => b.toString(16).padStart(2, '0')).join('');
}

async function reuse(file, older) {
  const logical = file.replace(VERSIONED, '');
  for (const name of older) {
    const cache = await caches.open(name);
    for (const candidate of [`v/${name.slice(6)}/${logical}`, logical]) {
      const cached = await cache.match(new URL(candidate, scope()).href);
      if (!cached) continue;
      const body = await cached.arrayBuffer();
      if (await hex(body) === HASHES[file]) return { body, type: cached.headers.get('Content-Type') };
    }
  }
  return null;
}

async function download(file) {
  const response = await fetch(new URL(file, scope()).href, { cache: 'no-store', credentials: 'omit', redirect: 'error' });
  if (response.status !== 200) throw new Error('shell file missing');
  const body = await response.arrayBuffer();
  if (await hex(body) !== HASHES[file]) throw new Error('shell file has the wrong version');
  return { body, type: response.headers.get('Content-Type') };
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const older = (await shellCaches()).filter(name => name !== SHELL_CACHE);
    const fetched = await Promise.all(SHELL.map(async file => [file, (await reuse(file, older)) || (await download(file))]));
    const cache = await caches.open(SHELL_CACHE);
    for (const [file, { body, type }] of fetched) {
      await cache.put(new URL(file, scope()).href, new Response(body, { headers: { 'Content-Type': type || 'application/octet-stream' } }));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const meta = await caches.open(META_CACHE);
    const stored = await meta.match('current');
    const previous = stored ? await stored.text() : null;
    if (previous && previous !== VERSION) {
      const keep = new Set([SHELL_CACHE, `shell-${previous}`]);
      for (const name of await shellCaches()) if (!keep.has(name)) await caches.delete(name);
    }
    if (previous !== VERSION) await meta.put('current', new Response(VERSION));
    await self.clients.claim();
  })());
});

async function page(request, path) {
  const cache = await caches.open(SHELL_CACHE);
  const cached = await cache.match(new URL(path, scope()).href);
  return cached || fetch(request);
}

async function shellFile(request, path) {
  const current = await caches.open(SHELL_CACHE);
  const hit = await current.match(request.url);
  if (hit) return hit;
  for (const name of await shellCaches()) {
    if (name === SHELL_CACHE) continue;
    const older = await (await caches.open(name)).match(request.url);
    if (older) return older;
  }
  if (!Object.hasOwn(HASHES, path)) return fetch(request);
  const response = await fetch(request.url, { cache: 'no-cache', credentials: 'omit', redirect: 'error' });
  if (response.status !== 200) return response;
  const body = await response.arrayBuffer();
  const repaired = new Response(body, { headers: { 'Content-Type': response.headers.get('Content-Type') || 'application/octet-stream' } });
  if (await hex(body) !== HASHES[path]) return new Response('shell file has the wrong version', { status: 502 });
  await current.put(request.url, repaired.clone());
  return repaired;
}

async function data(request) {
  const cache = await caches.open(DATA_CACHE);
  const cached = await cache.match(request.url);
  if (cached) return cached;
  const response = await fetch(request.url, { cache: 'no-cache', credentials: 'omit', redirect: 'error' });
  if (response.status === 200) await cache.put(request.url, response.clone());
  return response;
}

async function keep(files) {
  const wanted = new Set(files.filter(file => typeof file === 'string' && DATA.test(file)).map(file => new URL(file, scope()).href));
  const cache = await caches.open(DATA_CACHE);
  for (const request of await cache.keys()) if (!wanted.has(request.url)) await cache.delete(request);
}

self.addEventListener('message', event => {
  if (event.origin && event.origin !== self.location.origin) return;
  if (event.data?.type === 'keep' && Array.isArray(event.data.files) && event.data.files.length <= 100000) event.waitUntil(keep(event.data.files));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const path = relative(url.origin + url.pathname);
  if (path === null) return;
  if (request.mode === 'navigate') {
    const target = path === '' ? 'index.html' : path;
    if (PAGES.includes(target)) event.respondWith(page(request, target));
    return;
  }
  if (url.search) return;
  if (DATA.test(path)) {
    event.respondWith(data(request));
    return;
  }
  if (path === 'sw.js' || path === 'state.json' || path === 'vault.json') return;
  event.respondWith(shellFile(request, path));
});
