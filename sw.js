const V=2,CG='g1',CS='s1';let K=null,I=null,M=null;
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open('k',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>ok(r.result);r.onerror=no});
const get=async k=>{const d=await idb();return new Promise(ok=>{const q=d.transaction('k').objectStore('k').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(null)})};
const load=async()=>{K=await get('dk');I=await get('ik');M=await get('mf')};
const purge=async()=>{try{const keep=M&&M.b?'c-'+M.b:null;for(const n of await caches.keys())if(n.startsWith('c-')&&n!==keep)await caches.delete(n)}catch(e){}};
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{const d=e.data||{};if(d.t==='r')e.waitUntil((async()=>{K=I=M=null;try{await load();await purge()}catch(x){}e.ports&&e.ports[0]&&e.ports[0].postMessage({v:V})})())});
const T={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',gif:'image/gif',webp:'image/webp',svg:'image/svg+xml',js:'text/javascript',json:'application/json',html:'text/html'};
async function raw(path,cn,q){const c=await caches.open(cn);let r=await c.match(path);
  if(!r){r=await fetch(path+(q||''),{cache:'no-store'});if(!r.ok)throw 0;try{await c.put(path,r.clone())}catch(x){}}
  return r}
async function shell(u){const c=await caches.open(CS),key=u.pathname;
  try{const r=await Promise.race([fetch(u.href,{cache:'no-store'}),new Promise((_,no)=>setTimeout(no,5000))]);if(r&&r.ok){try{await c.put(key,r.clone())}catch(x){}}return r}
  catch(x){const m=await c.match(key);if(m)return m;throw x}}
async function plain(p){const t=M&&M.f&&M.f[p];if(!t)return null;const g=t.startsWith('g/');const key=g?I:K;if(!key)return null;
  const r=await raw(t,g?CG:'c-'+M.b,g?'':'?b='+M.b);const b=new Uint8Array(await r.arrayBuffer());
  return crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12))}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin||e.request.method!=='GET')return;
  const base=new URL('./',self.registration.scope).pathname;if(!u.pathname.startsWith(base))return;
  let p;try{p=decodeURIComponent(u.pathname.slice(base.length))}catch(x){return}
  if(p==='sw.js'||p.startsWith('d/'))return;
  if(!p||p==='index.html'||p==='k.json'||p==='m.json'||p==='c/h.json'||p.startsWith('i/')){e.respondWith(shell(u));return}
  if(p.startsWith('g/')){e.respondWith(raw(p,CG,'').catch(()=>new Response('',{status:404})));return}
  if(p.startsWith('c/')){const b=u.searchParams.get('b')||'0';e.respondWith(raw(p,'c-'+b,'?b='+b).catch(()=>new Response('',{status:404})));return}
  e.respondWith((async()=>{try{if(!K||!M)await load();let o=null;
      try{o=await plain(p)}catch(x){await load();o=await plain(p)}
      if(!o){if(M&&M.f&&!M.f[p])return fetch(e.request);return new Response('',{status:404})}
      const ext=p.split('.').pop().toLowerCase();
      return new Response(o,{headers:{'Content-Type':T[ext]||'application/octet-stream','Cache-Control':'no-store'}})}
    catch(x){return new Response('',{status:404})}})())});
