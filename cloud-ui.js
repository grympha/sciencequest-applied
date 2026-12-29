import {cloudActions} from './cloud-view.js';
import {connect as defaultConnect} from './cloud-api.js';
import {currentProfile,selectProfile,slot,meta,setMeta} from './profile-store.js';
import {SAVE_KEY} from './engine.js';
import {pack,unpack,apply,fresh,hasProgress,summary} from './game-adapter.js';
import {MAX_BYTES} from './cloud-wire.js';
const GAMES=['gaji-challenge','business-adventure','mathquest-applied','sciencequest-applied','scam-shield'];
export function startCloudUI({connect=defaultConnect,go=()=>{location.href='./'},doc=document}={}){
 const $=id=>doc.getElementById(id);
 let language=0,api,user=null,remote=null,ready=false,busy=false,stat=['Connecting securely…','Menyambung dengan selamat…'];
 try{language=JSON.parse(slot().getItem(SAVE_KEY)||'null')?.language===1?1:0}catch{}
 const T=(en,bm)=>language?bm:en;
 function status(en,bm){stat=[en,bm||en];$('status').textContent=T(...stat)}
 function view(){
  const logged=!!user,id=user?.uid,guest=hasProgress(slot(null)),local=logged&&hasProgress(slot(id));
  const a=cloudActions({logged,local,guest,remote:!!remote,ready});
  doc.documentElement.lang=language?'ms':'en';
  const feedbackLink=$('feedback-link');if(feedbackLink)feedbackLink.href='./feedback.html?lang='+(language?'ms':'en');
  for(const el of doc.querySelectorAll('[data-en][data-bm]'))el.textContent=T(el.dataset.en,el.dataset.bm);
  $('language').textContent=language?'EN':'BM';$('language').setAttribute('aria-label',T('Bahasa Melayu','English'));
  $('status').textContent=T(...stat);
  $('who').textContent=logged?(user.email||T('Google account','Akaun Google')):T('Guest','Tetamu');
  $('account-status').textContent=logged?T('Signed in','Telah log masuk'):T('Not signed in','Belum log masuk');
  $('login').hidden=logged;$('logout').hidden=!logged;$('actions').hidden=!logged;
  $('login').disabled=busy;$('logout').disabled=busy;$('refresh').disabled=busy;$('guest').disabled=busy;
  $('guest-export').disabled=busy||!guest;$('guest-import').disabled=busy;
  $('account-import').disabled=busy||!logged;
  $('guest-summary').textContent=summary(slot(null),language);
  $('account-summary').textContent=logged?summary(slot(id),language):T('Sign in to see progress','Log masuk untuk melihat kemajuan');
  $('cloud-summary').textContent=ready?(remote?T('Cloud revision ','Semakan awan ')+remote.revision+' · '+(remote.updatedAt?.toDate()?.toLocaleString()||T('saved','disimpan')):T('No cloud save found','Tiada simpanan awan')):T('Cloud status unavailable','Status awan tidak tersedia');
  $('remote-chip').textContent=ready?(remote?T('Saved','Disimpan'):T('Not saved','Belum disimpan')):T('Unknown','Tidak diketahui');
  const next=!ready?['Check cloud status','Semak status awan','Refresh to check the cloud before replacing progress. Local account play remains available.','Segar semula untuk menyemak awan sebelum menggantikan kemajuan. Main setempat masih tersedia.']:remote?['Resume your portfolio','Sambung portfolio anda','Load the cloud save or keep the local account portfolio.','Muatkan simpanan awan atau kekalkan portfolio akaun setempat.']:local?['Continue learning','Teruskan pembelajaran','Continue locally or sync your progress.','Teruskan setempat atau segerakkan kemajuan.']:guest?['Keep your guest progress','Kekalkan kemajuan tetamu','Copy your guest portfolio or start a separate account portfolio.','Salin portfolio tetamu atau mulakan portfolio akaun berasingan.']:['Start your portfolio','Mulakan portfolio anda','Create an account portfolio and start learning.','Cipta portfolio akaun dan mula belajar.'];
  $('next-title').textContent=T(next[0],next[1]);$('next-desc').textContent=T(next[2],next[3]);
  for(const id of ['load','resume','copy','fresh','sync','export','delete']){const el=$(id);el.hidden=!a[id];el.disabled=busy||!a[id];if(['load','resume','copy','fresh'].includes(id))el.className=id===a.primary?'primary':'secondary'}
 }
 const ask=(en,bm)=>confirm(T(en,bm));
 function uid(){if(!api?.user()||api.user().uid!==user?.uid)throw Error('ACCOUNT_CHANGED');return user.uid}
 function cloudUid(){const id=uid();if(!ready)throw Error('CLOUD_UNKNOWN');return id}
 function err(e){
  if(e.message==='CLOUD_CONFLICT')return status('Cloud changed on another device. Refresh and review both saves.','Awan berubah pada peranti lain. Segar semula dan semak kedua-dua simpanan.');
  if(e.message==='ACCOUNT_CHANGED')return status('Google account changed. Refresh before continuing.','Akaun Google berubah. Segar semula sebelum meneruskan.');
  if(e.message==='CLOUD_UNKNOWN')return status('Cloud status unavailable. Refresh before replacing progress.','Status awan tidak tersedia. Segar semula sebelum menggantikan kemajuan.');
  status('Operation could not finish. Local progress is retained where possible. Refresh or check your backup.','Operasi tidak dapat diselesaikan. Kemajuan setempat dikekalkan jika boleh. Segar semula atau semak sandaran.')
 }
 async function guard(fn){if(busy)return;busy=true;view();try{await fn()}catch(e){err(e)}finally{busy=false;if(api&&api.user()?.uid!==user?.uid){user=api.user();ready=false;remote=null}view()}}
 async function refresh(){user=api.user();remote=null;ready=false;if(user){const id=user.uid;const m=await api.metadata(id);if(api.user()?.uid!==id)throw Error('ACCOUNT_CHANGED');remote=m}ready=true;view()}
 const play=id=>{selectProfile(id);go()};
 const download=async(s,label)=>{const b=await pack(s),u=URL.createObjectURL(new Blob([b.text],{type:'application/json'}));try{const a=doc.createElement('a');a.href=u;a.download='sciencequest-applied-'+label+'-backup.json';a.click()}finally{setTimeout(()=>URL.revokeObjectURL(u),1000)}status('Backup downloaded.','Sandaran dimuat turun.')};
 async function importFile(s,file){if(!file||file.size>MAX_BYTES)throw Error('Invalid backup');const text=await file.text();await unpack(text);if(!ask('Restore this backup into the selected local portfolio? Its previous progress will be replaced.','Pulihkan sandaran ke portfolio setempat yang dipilih? Kemajuan terdahulu akan digantikan.'))return false;await apply(s,text);status('Backup restored locally.','Sandaran dipulihkan setempat.');return true}
 $('language').onclick=()=>{language=1-language;view()};
 $('guest').onclick=()=>{if(!busy)play(null)};
 $('login').onclick=()=>guard(async()=>{api=api||await connect();await api.signIn();await refresh();status('Signed in. Choose your progress.','Telah log masuk. Pilih kemajuan anda.')});
 $('logout').onclick=()=>guard(async()=>{if(!ask('Sign out? Local account progress remains on this device.','Log keluar? Kemajuan akaun setempat kekal pada peranti ini.'))return;await api.signOut();for(const game of GAMES)sessionStorage.removeItem('beyond-games-v1:'+game+':tab');user=null;remote=null;ready=true;status('Signed out. Guest progress is separate.','Telah log keluar. Kemajuan tetamu berasingan.')});
 $('refresh').onclick=()=>guard(async()=>{api=api||await connect();await refresh();status('Cloud status refreshed.','Status awan disegar semula.')});
 $('guest-export').onclick=()=>guard(()=>download(slot(null),'guest'));
 $('guest-import').onchange=()=>guard(async()=>{const file=$('guest-import').files?.[0];try{await importFile(slot(null),file)}finally{$('guest-import').value=''}});
 $('account-import').onchange=()=>guard(async()=>{const id=uid(),file=$('account-import').files?.[0];try{if(await importFile(slot(id),file)){setMeta(id,{revision:null,hash:''});status('Backup restored locally. Choose Sync account save now to upload it.','Sandaran dipulihkan setempat. Pilih Segerakkan simpanan akaun sekarang untuk muat naik.')}}finally{$('account-import').value=''}});
 $('load').onclick=()=>guard(async()=>{const id=cloudUid(),local=slot(id);if(hasProgress(local)&&!ask('Replace this account’s local portfolio with the cloud save? Export a backup first if needed.','Gantikan portfolio akaun setempat dengan simpanan awan? Eksport sandaran dahulu jika perlu.'))return;const b=await api.read(id);if(!b)throw Error('No cloud save');const checked=await unpack(b.text);if(checked.hash!==b.meta.contentHash)throw Error('Hash mismatch');if(uid()!==id)throw Error('ACCOUNT_CHANGED');await apply(local,b.text);setMeta(id,{revision:b.meta.revision,hash:b.meta.contentHash});play(id)});
 $('copy').onclick=()=>guard(async()=>{const id=cloudUid(),local=slot(id);if(!ask(remote?'Copy guest progress and replace the existing account cloud save? Guest progress is preserved.':'Copy guest progress into this account? Guest progress is preserved.',remote?'Salin kemajuan tetamu dan gantikan simpanan awan akaun? Kemajuan tetamu dikekalkan.':'Salin kemajuan tetamu ke akaun? Kemajuan tetamu dikekalkan.'))return;const b=await pack(slot(null));await unpack(b.text);const revision=await api.write(id,remote?.revision||0,b.text,b.hash);if(uid()!==id)throw Error('ACCOUNT_CHANGED');await apply(local,b.text);setMeta(id,{revision,hash:b.hash});play(id)});
 $('resume').onclick=()=>guard(async()=>{const id=uid(),m=meta(id);if((!ready||!m||m.revision!==(remote?.revision||0))&&!ask('Local and cloud status may differ. Continue locally without overwriting another device’s progress until you resolve the conflict?','Status setempat dan awan mungkin berbeza. Teruskan setempat tanpa menggantikan kemajuan peranti lain sehingga konflik diselesaikan?'))return;play(id)});
 $('fresh').onclick=()=>guard(async()=>{const id=cloudUid();if(remote||hasProgress(slot(id)))throw Error('CLOUD_CONFLICT');if(!ask('Start a new account portfolio? Guest progress remains separate.','Mulakan portfolio akaun baharu? Kemajuan tetamu kekal berasingan.'))return;await fresh(slot(id),language);setMeta(id,{revision:0,hash:''});play(id)});
 $('sync').onclick=()=>guard(async()=>{const id=cloudUid(),local=slot(id),m=meta(id);if((!m||m.revision!==(remote?.revision||0))&&!ask('Replace this account’s cloud save with its current local portfolio?','Gantikan simpanan awan akaun dengan portfolio setempat semasa?'))return;const b=await pack(local);const revision=await api.write(id,remote?.revision||0,b.text,b.hash);setMeta(id,{revision,hash:b.hash});await refresh();status('Cloud saved.','Simpanan awan selesai.')});
 $('delete').onclick=()=>guard(async()=>{const id=cloudUid();if(!ask('Delete this game’s cloud save? Local account and guest data stay on this device.','Padam simpanan awan permainan ini? Data akaun dan tetamu setempat kekal pada peranti ini.'))return;await api.erase(id,remote.revision);setMeta(id,{revision:null,hash:''});if(currentProfile()===id)selectProfile(null);await refresh();status('Cloud save deleted. Local progress retained.','Simpanan awan dipadam. Kemajuan setempat dikekalkan.')});
 $('export').onclick=()=>guard(()=>download(slot(uid()),'account'));
 view();
 const init=guard(async()=>{api=await connect();try{await refresh();status(user?'Choose your progress.':'Sign in to save progress across devices.',user?'Pilih kemajuan anda.':'Log masuk untuk menyimpan kemajuan merentas peranti.')}finally{api.observe(async()=>{if(!busy&&api.user()?.uid!==user?.uid)await guard(refresh)})}});
 return {init,view}
}
if(typeof document!=='undefined'&&document.getElementById('account-summary'))startCloudUI();
