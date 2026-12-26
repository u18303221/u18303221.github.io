// Cambia VERSION en cada despliegue: es lo que dispara la actualización de los archivos en caché.
const PREFIX='espalda-',VERSION=PREFIX+'3';
const FILES=['./','index.html','figura.js','datos.js','app.js','rubik.woff2','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png','apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
// El origen se comparte con el sitio principal: solo se borran las cachés propias.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(PREFIX)&&n!==VERSION).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(caches.open(VERSION).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
