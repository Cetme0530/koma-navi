/* コマ図ナビ: 圏外での起動用。index.html と同じ場所に置く。保存する中身は index.html が決める */
const APP='koma-app',TMP='koma-tmp';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  if(r.mode==='navigate'&&u.href.startsWith(self.registration.scope))return e.respondWith(page(u.href));
  if(u.origin===location.origin||u.host==='cdnjs.cloudflare.com'||u.host==='cdn.jsdelivr.net')return e.respondWith(file(r));
  if(u.host==='cyberjapandata.gsi.go.jp')return e.respondWith(photo(r));
});
async function page(url){
  const c=await caches.open(APP),key=self.registration.scope,old=await c.match(key);
  const net=fetch(url,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(key,r.clone());return r});
  if(!old)return net;
  net.catch(()=>{});
  const r=await Promise.race([net.catch(()=>null),new Promise(f=>setTimeout(()=>f(null),5000))]);
  return r&&r.ok?r:old;
}
async function file(r){const c=await caches.open(APP),h=await c.match(r.url);return h||fetch(r)}
async function photo(r){
  const c=await caches.open(TMP),h=await c.match(r.url);if(h)return h;
  let x;try{x=await fetch(r.url,{mode:'cors'})}catch{return fetch(r)}
  if(x.ok)c.put(r.url,x.clone()).catch(()=>{});
  return x;
}
