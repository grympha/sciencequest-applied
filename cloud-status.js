import {mountCloudStatus} from './cloud-status-controller.js';
let language=0,show=()=>{};
export function refreshCloudLanguage(n){language=n===1?1:0;show()}
export function initCloudStatus({language:n=0,confirmLeave=()=>true}={}){
 language=n===1?1:0;
 show=mountCloudStatus({getLanguage:()=>language,confirmLeave})
}
