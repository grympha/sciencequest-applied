let lang=0,registration=null,prompt=null,ready=false,failed=false,help=false,busy=false,activating=false,confirmUpdate=()=>true;
const T=(en,bm)=>lang?bm:en,$=id=>document.getElementById(id);
function paint(){
 $('pwa-title').textContent=T('Offline studio','Studio luar talian');
 $('pwa-status').textContent=registration?.waiting?T('An update is available','Kemas kini tersedia'):ready?T('Ready for offline play','Sedia untuk main luar talian'):failed?T('Offline setup unavailable. Reopen online or repair.','Persediaan luar talian tidak tersedia. Buka dalam talian atau baiki.'):T('Preparing application…','Menyediakan aplikasi…');
 const standalone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 $('pwa-install').textContent=standalone?T('Installed','Dipasang'):prompt?T('Install app','Pasang aplikasi'):T('Install help','Bantuan pemasangan');
 $('pwa-install').disabled=standalone;
 $('pwa-update').textContent=T('Apply update','Guna kemas kini');$('pwa-update').hidden=!registration?.waiting;
 $('pwa-help').hidden=!help;
 $('pwa-help').textContent=T('Android or desktop: open the browser menu and choose Install app or Add to Home screen. On iPhone or iPad: open Safari, choose Share, then Add to Home Screen.','Android atau desktop: buka menu pelayar dan pilih Pasang aplikasi atau Tambah ke skrin utama. Pada iPhone atau iPad: buka Safari, pilih Kongsi, kemudian Tambah ke Skrin Utama.');
 $('pwa-recovery').textContent=T('Repair app files','Baiki fail aplikasi');$('pwa-recovery').hidden=!failed;
}
export function refreshLanguage(n){lang=n===1?1:0;paint()}
async function check(){
 if(busy||!navigator.serviceWorker?.controller)return;busy=true;
 try{const c=new MessageChannel();const result=await new Promise(resolve=>{const timeout=setTimeout(()=>resolve({ready:false}),4500);c.port1.onmessage=e=>{clearTimeout(timeout);resolve(e.data)};navigator.serviceWorker.controller.postMessage({type:'CHECK_APPLIED_OFFLINE'},[c.port2])});ready=!!result.ready;failed=!ready}
 catch{ready=false;failed=true}finally{busy=false;paint()}
}
function watch(r){paint();const w=r.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='installed'||w.state==='activated'){paint();check()}if(w.state==='redundant'&&!navigator.serviceWorker.controller){failed=true;paint()}})}
export function initPwa({language=0,confirmUpdate:ask=()=>true}={}){
 lang=language;confirmUpdate=ask;paint();
 $('pwa-install').onclick=async()=>{if(!prompt){help=!help;paint();return}const request=prompt;prompt=null;try{await request.prompt();await request.userChoice}catch{help=true}paint()};
 $('pwa-update').onclick=()=>{if(!registration?.waiting||!confirmUpdate())return;activating=true;registration.waiting.postMessage({type:'SKIP_WAITING'})};
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;paint()});window.addEventListener('appinstalled',()=>{prompt=null;paint()});
 window.addEventListener('online',()=>{check();registration?.update().catch(()=>{})});
 if(!('serviceWorker'in navigator)){failed=true;paint();return}
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(activating)location.reload();else check()});
 navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(r=>{registration=r;watch(r);r.addEventListener('updatefound',()=>watch(r));navigator.serviceWorker.ready.then(check);r.update().catch(()=>{})}).catch(()=>{failed=true;paint()})
}
