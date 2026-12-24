/* Travel — abre sem internet com a última versão guardada; vai buscar a nova quando há rede. */
var CACHE='travel-v5',FOTOS_C='travel-fotos-v1';
var ASSETS=['./','./index.html','./app.js?v=5','./guias.js?v=3','./fotos.js?v=4','./mapa.js?v=3','./letra.woff2','./supabase.js?v=2.120.0','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(ASSETS)}).then(function(){return self.skipWaiting()}))});
/* caches.keys é partilhado por todas as apps em mcsal.github.io: só apagar as desta */
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf('travel-')===0&&k!==CACHE&&k!==FOTOS_C}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
function cached(req){return caches.open(CACHE).then(function(c){return c.match(req,{ignoreSearch:true}).then(function(m){return m||(req.mode==='navigate'?c.match('./index.html'):undefined)})})}
self.addEventListener('fetch',function(e){
  var req=e.request,u=new URL(req.url);if(req.method!=='GET')return;
  if(u.hostname==='thumb.wikimedia.org'){ // uma fotografia vista fica guardada para ver sem rede
    e.respondWith(caches.open(FOTOS_C).then(function(c){return c.match(req.url).then(function(m){return m||fetch(req.url,{mode:'cors',credentials:'omit'}).then(function(r){if(r.ok)c.put(req.url,r.clone()).catch(function(){});return r})})}));return}
  if(u.origin!==self.location.origin)return; // a base de dados vai sempre à rede
  e.respondWith(new Promise(function(resolve){
    var s=false;function fim(r){if(!s){s=true;resolve(r||Response.error())}}
    var t=setTimeout(function(){cached(req).then(function(m){if(m)fim(m)})},3000);
    (req.mode==='navigate'?fetch(req.url,{cache:'no-cache',credentials:'same-origin'}):fetch(req,{cache:'no-cache'})).then(function(r){clearTimeout(t);if(r&&r.ok){var cp=r.clone();caches.open(CACHE).then(function(c){c.put(req,cp)})}fim(r)}).catch(function(){clearTimeout(t);cached(req).then(fim)})}))});
