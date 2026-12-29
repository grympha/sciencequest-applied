const p=document.querySelector('#status'),b=document.querySelector('#repair');
b.onclick=async()=>{
 b.disabled=true;
 try{
 if('serviceWorker'in navigator){for(const r of await navigator.serviceWorker.getRegistrations()){
 const w=r.active||r.waiting||r.installing;
 if(r.scope===new URL('./',location.href).href&&w&&new URL(w.scriptURL).pathname==='/sciencequest-applied/sw.js'&&new URL(w.scriptURL).origin===location.origin)await r.unregister()
 }}
 if('caches'in window){for(const k of await caches.keys())if(k.startsWith('sciencequest-applied-pages-shell-'))await caches.delete(k)}
 p.textContent='App files repaired. Reopen online. · Fail dibaiki. Buka semula dalam talian.';
 }catch{p.textContent='Repair could not finish. · Pembaikan tidak selesai.';b.disabled=false}
}
