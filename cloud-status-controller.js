import {currentProfile} from './profile-store.js';
import {connect} from './cloud-api.js';
import {syncNow} from './cloud-sync.js';
import {cloudStatusModel} from './cloud-status-model.js';
// Standard visual layout, original game styles selected through CSS variables.
export function mountCloudStatus({target=document.getElementById('beyond-cloud-controls'),getLanguage=()=>document.documentElement.lang==='ms'?1:0,confirmLeave=()=>true}={}){
 if(!target)return ()=>{};
 const profile=currentProfile();let authUid=null,known=false,dirty=!!profile,busy=false,msg='',change=0,api,unobserve,checking=false;
 const existingLink=target.querySelector('#cloud-link, a[href="./cloud.html"], a[href="cloud.html"]');
 const existingFeedback=target.querySelector('[data-feedback-link]');
 const status=target.querySelector('#cloud-status,[data-sync-status]')||document.createElement('span');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const mode=target.querySelector('#cloud-mode')||document.createElement('strong');
 const now=target.querySelector('#cloud-sync-now,[data-sync-now]')||document.createElement('button');now.type='button';
 const link=existingLink||document.createElement('a');link.href='./cloud.html';
 const feedback=existingFeedback||document.createElement('a');feedback.href='./feedback.html';feedback.setAttribute('data-feedback-link','');
 const support=target.querySelector('[data-support-link]')||document.createElement('a');support.href='https://grympha.github.io/support.html';support.target='_blank';support.rel='noopener noreferrer';support.setAttribute('data-support-link','');support.classList.add('beyond-status-link','beyond-support-link');
 const copy=document.createElement('div'),head=document.createElement('div'),actions=document.createElement('div'),dot=document.createElement('span');
 target.classList.add('beyond-status-v2');copy.className='beyond-status-copy';head.className='beyond-status-head';actions.className='beyond-status-actions';dot.className='beyond-status-dot';dot.setAttribute('aria-hidden','true');mode.className='beyond-status-mode';status.className='beyond-status-detail';link.classList.add('beyond-status-link');feedback.classList.add('beyond-status-link','beyond-feedback-link');now.classList.add('beyond-status-sync');
 head.append(dot,mode);copy.append(head,status);actions.append(link,now,feedback,support);target.replaceChildren(copy,actions);
 const show=()=>{let n=getLanguage()===1?1:0;const state=cloudStatusModel({profile,authUid,known,online:navigator.onLine,message:msg,dirty,busy});target.dataset.tone=state.tone;mode.textContent=state.mode[n];status.textContent=state.detail[n];link.textContent=state.action[n];feedback.textContent=n?'Maklum balas':'Feedback & suggestions';feedback.href='./feedback.html?lang='+(n?'ms':'en');support.textContent=n?'♡ Sokong Beyond Games':'♡ Support Beyond Games';support.setAttribute('aria-label',n?'Sokong Beyond Games (dibuka dalam tab baharu)':'Support Beyond Games (opens in a new tab)');now.textContent=n?'Segerak sekarang':'Sync now';now.hidden=!profile;now.disabled=!state.canSync};
 const run=async(force=false)=>{if(!profile||!navigator.onLine||authUid!==profile||busy){show();return}busy=true;const before=change;show();try{const next=await syncNow({force});if(!(next.startsWith('Progress saved')&&!dirty&&(msg.startsWith('Cloud saved')||msg.startsWith('Cloud save up'))))msg=next}catch{msg='Cloud sync unavailable · local progress retained'}finally{busy=false;if(change===before&&(msg.startsWith('Cloud saved')||msg.startsWith('Cloud save up')))dirty=false;show()}};
 async function check(){if(checking||!navigator.onLine)return;checking=true;try{api=await connect();authUid=api.user()?.uid||null;known=true;if(!unobserve)unobserve=api.observe(u=>{authUid=u?.uid||null;known=true;show();if(profile&&authUid===profile)run()});if(profile&&authUid===profile)run()}catch{known=false;msg='Cloud sync unavailable · local progress retained'}finally{checking=false;show()}}
 link.addEventListener('click',e=>{if(!confirmLeave())e.preventDefault()});feedback.addEventListener('click',e=>{if(!confirmLeave())e.preventDefault()});now.addEventListener('click',()=>run(true));
 window.addEventListener('beyond-save-changed',()=>{if(profile){change++;dirty=true;show()}});
 window.addEventListener('storage',()=>{if(profile){change++;dirty=true;show()}});
 window.addEventListener('online',()=>{show();check();run(true)});window.addEventListener('offline',show);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){check();run()}});
 new MutationObserver(show).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 if(profile)setInterval(()=>{if(!document.hidden){check();run()}},120000);
 show();check();return show
}
