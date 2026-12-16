var CACHE = 'nuannuan-draw-v7';

var ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css',
  './js/content/catalog.js',
  './js/core/brushes.js',
  './js/core/board.js',
  './js/core/mask.js',
  './js/core/effects.js',
  './js/platform/storage.js',
  './js/platform/exporter.js',
  './js/platform/install.js',
  './js/app.js',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/apple-touch-icon.png',
  './assets/generated/nailong.webp',
  './assets/generated/kuromi.webp',
  './assets/generated/judy.webp',
  './assets/generated/pika.webp',
  './assets/generated/cinnamoroll.webp',
  './assets/generated/melody.webp',
  './assets/generated/cloudpup.webp',
  './assets/generated/starbear.webp',
  './assets/generated/unicorn.webp',
  './assets/generated/mermaid.webp',
  './assets/generated/princess.webp',
  './assets/generated/castle.webp',
  './assets/generated/fairy.webp',
  './assets/generated/rainbow.webp',
  './assets/generated/crown.webp',
  './assets/generated/star.webp',
  './assets/generated/cat.webp',
  './assets/generated/rabbit.webp',
  './assets/generated/panda.webp',
  './assets/generated/deer.webp',
  './assets/generated/owl.webp',
  './assets/generated/fox.webp',
  './assets/generated/puppy.webp',
  './assets/generated/flamingo.webp',
  './assets/generated/icecream.webp',
  './assets/generated/cupcake.webp',
  './assets/generated/donut.webp',
  './assets/generated/strawberry.webp',
  './assets/generated/macaron.webp',
  './assets/generated/lollipop.webp',
  './assets/generated/birthdaycake.webp',
  './assets/generated/cookie.webp',
  './assets/generated/butterfly.webp',
  './assets/generated/ladybug.webp',
  './assets/generated/bee.webp',
  './assets/generated/dragonfly.webp',
  './assets/generated/firefly.webp',
  './assets/generated/ant.webp',
  './assets/generated/caterpillar.webp',
  './assets/generated/mantis.webp',
  './assets/generated/sunflower.webp',
  './assets/generated/cactus.webp',
  './assets/generated/mushroom.webp',
  './assets/generated/rose.webp',
  './assets/generated/sakura.webp',
  './assets/generated/tulip.webp',
  './assets/generated/lavender.webp',
  './assets/generated/clover.webp',
  './assets/generated/icequeen.webp',
  './assets/generated/wishprincess.webp',
  './assets/generated/roseprincess.webp',
  './assets/generated/moonfairy.webp',
  './assets/generated/pearlprincess.webp',
  './assets/generated/littleangel.webp',
  './assets/generated/flowerfairy.webp',
  './assets/generated/candywitch.webp',
  './assets/generated/sparkbeast.webp',
  './assets/generated/pocketcat.webp',
  './assets/generated/redhero.webp',
  './assets/generated/webhero.webp',
  './assets/generated/starninja.webp',
  './assets/generated/magicschoolgirl.webp',
  './assets/generated/cowboydoll.webp',
  './assets/generated/spacekid.webp',
  './assets/generated/rainbowpony.webp',
  './assets/generated/puddingcat.webp',
  './assets/generated/donutpup.webp',
  './assets/generated/cottonlamb.webp',
  './assets/generated/mushroomsprite.webp',
  './assets/generated/cherrydoll.webp',
  './assets/generated/gemrobot.webp',
  './assets/generated/cloudbear.webp'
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
