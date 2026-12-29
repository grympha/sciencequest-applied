import {mountCloudStatus} from './cloud-status-controller.js';
let language=0,show=()=>{},refreshAccount=()=>{};
export function refreshCloudLanguage(n){language=n===1?1:0;show();refreshAccount()}
export function initCloudStatus({language:n=0,confirmLeave=()=>true}={}){
 language=n===1?1:0;
 show=mountCloudStatus({getLanguage:()=>language,confirmLeave});
 const menu=document.getElementById('account-menu'),toggle=document.getElementById('account-toggle'),label=document.getElementById('account-label'),panel=document.getElementById('beyond-cloud-controls');
 if(!menu||!toggle||!label||!panel)return;
 refreshAccount=()=>{const ms=language===1;label.textContent=ms?'Akaun':'Account';toggle.setAttribute('aria-label',ms?'Akaun dan tetapan':'Account and settings');panel.setAttribute('aria-label',ms?'Simpanan awan':'Cloud saves');menu.dataset.tone=panel.dataset.tone||'neutral'};
 new MutationObserver(refreshAccount).observe(panel,{attributes:true,attributeFilter:['data-tone']});
 document.addEventListener('click',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;toggle.focus()}});
 refreshAccount()
}
