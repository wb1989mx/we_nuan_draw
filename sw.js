var CACHE = 'nuannuan-draw-v3';

var ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css',
  './js/content/catalog.js',
  './js/core/brushes.js',
  './js/core/board.js',
  './js/platform/storage.js',
  './js/platform/exporter.js',
  './js/platform/install.js',
  './js/app.js',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/apple-touch-icon.png',
  './assets/outlines/nailong.svg',
  './assets/outlines/kuromi.svg',
  './assets/outlines/judy.svg',
  './assets/outlines/pika.svg',
  './assets/outlines/cinnamoroll.svg',
  './assets/outlines/melody.svg',
  './assets/outlines/cloudpup.svg',
  './assets/outlines/starbear.svg',
  './assets/outlines/unicorn.svg',
  './assets/outlines/mermaid.svg',
  './assets/outlines/princess.svg',
  './assets/outlines/castle.svg',
  './assets/outlines/fairy.svg',
  './assets/outlines/rainbow.svg',
  './assets/outlines/crown.svg',
  './assets/outlines/star.svg',
  './assets/outlines/cat.svg',
  './assets/outlines/rabbit.svg',
  './assets/outlines/panda.svg',
  './assets/outlines/deer.svg',
  './assets/outlines/owl.svg',
  './assets/outlines/fox.svg',
  './assets/outlines/puppy.svg',
  './assets/outlines/flamingo.svg',
  './assets/outlines/icecream.svg',
  './assets/outlines/cupcake.svg',
  './assets/outlines/donut.svg',
  './assets/outlines/strawberry.svg',
  './assets/outlines/macaron.svg',
  './assets/outlines/lollipop.svg',
  './assets/outlines/birthdaycake.svg',
  './assets/outlines/cookie.svg',
  './assets/outlines/butterfly.svg',
  './assets/outlines/ladybug.svg',
  './assets/outlines/bee.svg',
  './assets/outlines/dragonfly.svg',
  './assets/outlines/firefly.svg',
  './assets/outlines/ant.svg',
  './assets/outlines/caterpillar.svg',
  './assets/outlines/mantis.svg',
  './assets/outlines/sunflower.svg',
  './assets/outlines/cactus.svg',
  './assets/outlines/mushroom.svg',
  './assets/outlines/rose.svg',
  './assets/outlines/sakura.svg',
  './assets/outlines/tulip.svg',
  './assets/outlines/lavender.svg',
  './assets/outlines/clover.svg'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) {
        return caches.delete(k);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') { return; }
  var url;
  try { url = new URL(e.request.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) { return; }

  e.respondWith(
    caches.match(e.request).then(function (cached) {
      if (cached) { return cached; }
      return fetch(e.request).then(function (response) {
        if (response && response.status === 200) {
          var copy = response.clone();
          caches.open(CACHE).then(function (cache) { cache.put(e.request, copy); });
        }
        return response;
      }).catch(function () {
        return caches.match('./index.html');
      });
    })
  );
});
