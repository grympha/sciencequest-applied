import {GAME} from './game-config.js';
import {firebaseConfig} from './firebase-config.js';
import {GAME_NAMES,submitFeedback,feedbackPayload,MAX_TEXT} from './feedback-model.js';
const $=id=>document.getElementById(id);
let lang='en',user=null,api=null,busy=false,sent=false,failed=false;
try{lang=localStorage.getItem('beyond-feedback-language')==='ms'?'ms':'en';const q=new URLSearchParams(location.search).get('lang');if(['en','ms'].includes(q))lang=q}catch{}
const T=(en,ms)=>lang==='ms'?ms:en;
let status=['Preparing secure feedback…','Menyediakan maklum balas selamat…'];
const message=(en,ms)=>{status=[en,ms];render()};
function render(){
 document.documentElement.lang=lang;$('game-name').textContent=GAME_NAMES[GAME]||'Beyond Games';$('lang').textContent=T('BM','EN');
 for(const el of document.querySelectorAll('[data-en][data-ms]'))el.textContent=T(el.dataset.en,el.dataset.ms);
 $('feedback').placeholder=T('What worked well? What problem did you experience?','Apa yang berfungsi dengan baik? Apakah masalah anda?');
 $('suggestion').placeholder=T('What would make the game better?','Apakah yang boleh menambah baik permainan?');
 $('auth-status').textContent=user?T('Google account connected · game profile unchanged','Akaun Google disambungkan · profil permainan tidak berubah'):T('Google sign-in required to submit','Log masuk Google diperlukan untuk menghantar');
 $('auth-button').hidden=!!user;$('auth-button').disabled=busy;$('submit').disabled=busy||!user||sent||!navigator.onLine;
 $('submit').textContent=sent?T('Feedback sent','Maklum balas dihantar'):busy?T('Please wait…','Sila tunggu…'):T('Send feedback','Hantar maklum balas');
 $('status').textContent=T(...status);$('status').dataset.state=sent?'success':failed?'error':'info';
 $('count-feedback').textContent=$('feedback').value.length+'/'+MAX_TEXT;$('count-suggestion').textContent=$('suggestion').value.length+'/'+MAX_TEXT;
 $('lang').setAttribute('aria-label',T('Tukar ke Bahasa Melayu','Switch to English'));
}
let connecting;
async function connect(){
 if(api)return api;if(!navigator.onLine)throw Error('offline');
 if(!connecting)connecting=(async()=>{
  const base='https://www.gstatic.com/firebasejs/13.5.1/';
  const [App,A,F]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);
  const app=App.getApps().length?App.getApp():App.initializeApp(firebaseConfig),auth=A.getAuth(app),db=F.getFirestore(app);
  await auth.authStateReady();
  api={A,F,auth,db};user=auth.currentUser;
  A.onAuthStateChanged(auth,u=>{user=u;render()});
  return api
 })().catch(e=>{connecting=null;throw e});
 return connecting
}
function err(e){
 failed=true;
 if(!navigator.onLine||e?.message==='offline')message('You are offline. Your draft remains in this open tab.','Anda luar talian. Draf kekal dalam tab ini.');
 else if(e?.code==='permission-denied')message('Feedback could not be accepted. Please wait at least 10 minutes between submissions, or try again later. Your draft is kept.','Maklum balas tidak dapat diterima. Tunggu sekurang-kurangnya 10 minit antara penghantaran atau cuba lagi. Draf dikekalkan.');
 else if(e?.message==='text')message('Write at least 10 characters in feedback or suggestion (max 1,000 each).','Tulis sekurang-kurangnya 10 aksara dalam maklum balas atau cadangan (maksimum 1,000 setiap satu).');
 else if(e?.message==='auth'||e?.code==='auth/popup-closed-by-user')message('Google sign-in was not completed. Your draft is kept.','Log masuk Google belum selesai. Draf dikekalkan.');
 else message('Could not connect. Please try again. Your draft is kept.','Sambungan gagal. Sila cuba lagi. Draf dikekalkan.')
}
$('lang').onclick=()=>{lang=T('ms','en');try{localStorage.setItem('beyond-feedback-language',lang)}catch{}render()};
$('auth-button').onclick=async()=>{if(busy)return;busy=true;failed=false;render();try{const a=await connect();if(!a.auth.currentUser)await a.A.signInWithPopup(a.auth,new a.A.GoogleAuthProvider());user=a.auth.currentUser;if(!user)throw Error('auth');message('You can submit your feedback now.','Anda boleh menghantar maklum balas sekarang.')}catch(e){err(e)}finally{busy=false;render()}};
$('form').onsubmit=async e=>{e.preventDefault();if(busy||sent||!user)return;busy=true;failed=false;render();
 try{if(!navigator.onLine)throw Error('offline');const a=await connect();const current=a.auth.currentUser;if(!current||current.uid!==user.uid)throw Error('auth');
 const payload={game:GAME,rating:Number($('rating').value),category:$('category').value,feedback:$('feedback').value,suggestion:$('suggestion').value,language:lang};
 feedbackPayload({...payload,uid:current.uid});await submitFeedback({F:a.F,db:a.db,user:current,...payload});
 sent=true;$('feedback').value='';$('suggestion').value='';message('Thank you! Your feedback has been saved privately for the game owner.','Terima kasih! Maklum balas disimpan secara peribadi untuk pemilik permainan.')
 }catch(e){err(e)}finally{busy=false;render()}
};
for(const el of [$('feedback'),$('suggestion')])el.addEventListener('input',()=>{if(sent){sent=false;message('New submissions are allowed after 10 minutes.','Penghantaran baharu dibenarkan selepas 10 minit.')}render()});
window.addEventListener('offline',()=>message('Offline. You can write your draft; reconnect to submit.','Luar talian. Anda boleh menulis draf; sambung semula untuk menghantar.'));
window.addEventListener('online',()=>{failed=false;message('Connected. Sign in or submit your feedback.','Disambungkan. Log masuk atau hantar maklum balas.');connect().then(render).catch(err)});
render();connect().then(()=>message(user?'Account connected. Your feedback will be sent privately.':'Sign in with Google to submit; gameplay remains available as a guest.',user?'Akaun disambungkan. Maklum balas dihantar secara peribadi.':'Log masuk Google untuk menghantar; permainan kekal tersedia sebagai tetamu.')).catch(err);
