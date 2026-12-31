const REV="analytics-v1";
const PREFIX="sciencequest-applied-pages-shell-";
const CACHE=PREFIX+REV;
const ASSETS=["/sciencequest-applied/analytics.js","/sciencequest-applied/app.js","/sciencequest-applied/cloud-api.js","/sciencequest-applied/cloud-page.css","/sciencequest-applied/cloud-status-controller.js","/sciencequest-applied/cloud-status-model.js","/sciencequest-applied/cloud-status.css","/sciencequest-applied/cloud-status.js","/sciencequest-applied/cloud-sync.js","/sciencequest-applied/cloud-ui.js","/sciencequest-applied/cloud-view.js","/sciencequest-applied/cloud-wire.js","/sciencequest-applied/cloud.html","/sciencequest-applied/data.js","/sciencequest-applied/engine.js","/sciencequest-applied/feedback-model.js","/sciencequest-applied/feedback.css","/sciencequest-applied/feedback.html","/sciencequest-applied/feedback.js","/sciencequest-applied/firebase-config.js","/sciencequest-applied/game-adapter.js","/sciencequest-applied/game-config.js","/sciencequest-applied/icon-192.png","/sciencequest-applied/icon-512.png","/sciencequest-applied/icon-maskable-512.png","/sciencequest-applied/icon.svg","/sciencequest-applied/","/sciencequest-applied/labs.js","/sciencequest-applied/manifest.webmanifest","/sciencequest-applied/profile-store.js","/sciencequest-applied/pwa.js","/sciencequest-applied/style.css"];
const paths=new Set(ASSETS);
const absolute=path=>new URL(path,self.location.origin).href;
function good(path,response){
 if(!response.ok||response.redirected||!response.url||new URL(response.url).origin!==self.location.origin||new URL(response.url).pathname!==path)return false;
 const type=(response.headers.get('content-type')||'').toLowerCase();
 if(path==='/sciencequest-applied/'||path.endsWith('.html'))return type.includes('text/html');
 if(path.endsWith('.js'))return type.includes('javascript')||type.includes('ecmascript');
 if(path.endsWith('.css'))return type.includes('text/css');
 if(path.endsWith('.webmanifest'))return type.includes('manifest')||type.includes('json');
 if(path.endsWith('.svg'))return type.includes('svg');
 if(path.endsWith('.png'))return type.includes('image/png');
 return false
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 try{for(const path of ASSETS){const response=await fetch(absolute(path),{cache:'reload',redirect:'error'});if(!good(path,response))throw Error('Invalid offline asset: '+path);
 if(path==='/sciencequest-applied/'&&!(await response.clone().text()).includes('data-applied-science-shell'))throw Error('Invalid offline app shell');
 await c.put(absolute(path),response)}}
 catch(error){await caches.delete(CACHE);throw error}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('message',event=>{
 if(event.data?.type==='SKIP_WAITING')self.skipWaiting();
 if(event.data?.type==='CHECK_APPLIED_OFFLINE')event.waitUntil((async()=>{
 let ready=false;try{const c=await caches.open(CACHE);ready=(await Promise.all(ASSETS.map(p=>c.match(absolute(p))))).every(Boolean)}catch{}event.ports?.[0]?.postMessage({ready,revision:REV})
 })())
});
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);if(req.method!=='GET'||u.origin!==self.location.origin||!paths.has(u.pathname))return;
 if(u.search&&!(u.pathname==='/sciencequest-applied/feedback.html'&&['?lang=en','?lang=ms'].includes(u.search)))return;
 event.respondWith((async()=>{const c=await caches.open(CACHE);const hit=await c.match(absolute(u.pathname));if(hit)return hit;return fetch(req)})())
});
