var CACHE = 'operator-v1';
var ASSETS = [
  './',
  './index.html',
  'https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&family=Barlow+Condensed:wght@400;600;700;900&family=Share+Tech+Mono&display=swap'
];

self.addEventListener('install', function(e){
  e.waitUntil(
    caches.open(CACHE).then(function(c){
      // cache app shell — fonts may fail offline, that's ok
      return c.addAll(['./','./index.html']).then(function(){
        return c.add('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&family=Barlow+Condensed:wght@400;600;700;900&family=Share+Tech+Mono&display=swap').catch(function(){});
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function(e){
  // AI API calls — always go to network, never cache
  if(e.request.url.indexOf('api.anthropic.com')>=0){return;}
  // fonts — network first, fall back to cache
  if(e.request.url.indexOf('fonts.g')>=0||e.request.url.indexOf('fonts.gstatic')>=0){
    e.respondWith(
      fetch(e.request).then(function(r){
        var rc=r.clone();
        caches.open(CACHE).then(function(c){c.put(e.request,rc);});
        return r;
      }).catch(function(){return caches.match(e.request);})
    );
    return;
  }
  // everything else — cache first
  e.respondWith(
    caches.match(e.request).then(function(r){
      return r || fetch(e.request).then(function(nr){
        var rc=nr.clone();
        caches.open(CACHE).then(function(c){c.put(e.request,rc);});
        return nr;
      });
    }).catch(function(){return caches.match('./index.html');})
  );
});
