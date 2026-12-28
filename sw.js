/* opens straight away from the phone, then quietly fetches the newest version for next time */
const BOX='arcade';
addEventListener('install',e=>e.waitUntil(caches.open(BOX).then(c=>c.addAll(['./','app.webmanifest','icon-192.png'])).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('fetch',e=>{const q=e.request;if(q.method!='GET'||new URL(q.url).origin!=location.origin||/[.](apk|ipa)$/.test(q.url))return;
 e.respondWith(caches.open(BOX).then(async c=>{const k=q.mode=='navigate'?'./':q,had=await c.match(k),net=fetch(q.url,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(k,r.clone());return r});if(had){e.waitUntil(net.catch(()=>{}));return had}return net}))});
