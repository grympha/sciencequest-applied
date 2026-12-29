import {currentProfile} from './profile-store.js';
import {syncNow} from './cloud-sync.js';
let language=0,show=()=>{};
export function refreshCloudLanguage(n){language=n===1?1:0;show()}
export function initCloudStatus({language:n=0,confirmLeave=()=>true}={}){
 language=n===1?1:0;const target=document.getElementById('beyond-cloud-controls');
 if(!target||typeof target.querySelector!=='function')return;
 const active=currentProfile(),mode=target.querySelector('#cloud-mode'),status=target.querySelector('#cloud-status'),now=target.querySelector('#cloud-sync-now'),link=target.querySelector('#cloud-link');
 const T=(en,bm)=>language?bm:en;
 let msg=active?'Progress saved locally · sync shortly':'Guest mode · progress saved on this device';
 function translate(s){
  if(!language)return s;
  if(s.startsWith('Guest'))return 'Tetamu · kemajuan disimpan pada peranti ini';
  if(s.startsWith('Cloud saved'))return 'Disimpan dalam awan · '+s.split('·').at(-1);
  if(s.startsWith('Cloud save up'))return 'Sandaran awan terkini';
  if(s.startsWith('Progress saved'))return 'Disimpan pada peranti · penyegerakan sebentar lagi';
  if(s.startsWith('Offline'))return 'Luar talian · kemajuan disimpan pada peranti';
  if(s.startsWith('Sign in'))return 'Log masuk untuk meneruskan penyegerakan';
  if(s.startsWith('Cloud save changed')||s.startsWith('Two devices'))return 'Kemajuan berbeza · semak simpanan awan';
  if(s.startsWith('No game'))return 'Belum ada kemajuan untuk disimpan';
  return 'Simpanan awan belum tersedia · kemajuan peranti selamat'
 }
 show=()=>{mode.textContent=active?T('Google account progress','Kemajuan akaun Google'):T('Guest mode','Mod tetamu');status.textContent=translate(msg);link.textContent=T('Cloud saves / Google','Simpanan awan / Google');now.textContent=T('Sync now','Segerak sekarang')};
 show();now.hidden=!active;link.onclick=e=>{if(!confirmLeave())e.preventDefault()};
 const run=async(force=false)=>{msg=await syncNow({force});show()};
 if(active){setTimeout(()=>run(),5000);setInterval(()=>{if(!document.hidden)run()},120000);window.addEventListener('online',()=>run(true));document.addEventListener('visibilitychange',()=>{if(!document.hidden)run()});now.onclick=()=>run(true)}
}
