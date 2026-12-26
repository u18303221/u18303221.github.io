// Persistencia en IndexedDB. Si el navegador la bloquea, la app sigue en memoria y Datos.ok queda en false.
const Datos=(()=>{
let db=null;
const wrap=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const store=(n,m='readonly')=>db.transaction(n,m).objectStore(n);
return{
 get ok(){return!!db},
 async open(){try{const r=indexedDB.open('espalda',1);r.onupgradeneeded=()=>{r.result.createObjectStore('sesiones',{keyPath:'id'});r.result.createObjectStore('ajustes')};db=await wrap(r);db.onversionchange=()=>db.close()}catch{db=null}},
 async sessions(){try{return(await wrap(store('sesiones').getAll())).sort((a,b)=>b.id-a.id)}catch{return[]}},
 async saveSession(s){try{await wrap(store('sesiones','readwrite').put(structuredClone(s)))}catch(e){console.warn('No se guardó la sesión',e)}},
 async clear(){try{await wrap(store('sesiones','readwrite').clear())}catch(e){console.warn('No se borró el historial',e)}},
 async settings(){try{return(await wrap(store('ajustes').get('app')))||{}}catch{return{}}},
 async saveSettings(v){try{await wrap(store('ajustes','readwrite').put(v,'app'))}catch(e){console.warn('No se guardaron los ajustes',e)}}
}})();
