let K=null,M=null;
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open('k',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>ok(r.result);r.onerror=no});
const get=async k=>{const d=await idb();return new Promise(ok=>{const q=d.transaction('k').objectStore('k').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(null)})};
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin)return;
  const base=new URL('./',self.registration.scope).pathname,p=decodeURIComponent(u.pathname.startsWith(base)?u.pathname.slice(base.length):u.pathname);
  if(!p||p==='index.html'||p==='sw.js'||p==='k.json'||p.startsWith('d/'))return;
  e.respondWith((async()=>{try{if(!K||!M){K=await get('dk');M=await get('mf')}
      const id=M&&M.f[p];if(!K||!id)return fetch(e.request);
      const b=new Uint8Array(await (await fetch('d/'+id+'.bin')).arrayBuffer());
      const o=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},K,b.slice(12));
      const ext=p.split('.').pop().toLowerCase();const T={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',gif:'image/gif',webp:'image/webp',svg:'image/svg+xml',js:'text/javascript',json:'application/json',html:'text/html'};
      return new Response(o,{headers:{'Content-Type':T[ext]||'application/octet-stream','Cache-Control':'no-store'}})}
    catch(x){return new Response('',{status:404})}})())});
