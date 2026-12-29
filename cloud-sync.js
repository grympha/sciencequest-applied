import {connect} from './cloud-api.js';
import {currentProfile,slot,meta,setMeta} from './profile-store.js';
import {pack,hasProgress} from './game-adapter.js';
let running=false,lastTry=0;
export async function syncNow({force=false}={}){
 const uid=currentProfile();
 if(!uid)return 'Guest mode · progress saved on this device';
 if(!navigator.onLine)return 'Offline · progress saved on this device';
 if(running)return 'Cloud sync in progress';
 if(!force&&Date.now()-lastTry<120000)return 'Progress saved locally · sync shortly';
 running=true;lastTry=Date.now();
 try{const api=await connect();if(api.user()?.uid!==uid)return 'Sign in to resume cloud sync';
 const previous=meta(uid);if(!previous||!Number.isSafeInteger(previous.revision))return 'Open Cloud saves to connect this progress';
 const local=slot(uid);if(!hasProgress(local))return 'No game progress to sync';
 const b=await pack(local);if(currentProfile()!==uid||api.user()?.uid!==uid)return 'Account changed · local save retained';
 if(b.hash===previous.hash){const remote=await api.metadata(uid);if((remote?.revision||0)!==previous.revision)return 'Cloud save changed on another device · review Cloud saves';return 'Cloud save up to date'}
 const revision=await api.write(uid,previous.revision,b.text,b.hash);
 setMeta(uid,{revision,hash:b.hash});return 'Cloud saved · '+new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})
 }catch(e){return e.message==='CLOUD_CONFLICT'?'Two devices have different saves · review Cloud saves':'Cloud sync unavailable · local progress retained'}
 finally{running=false}
}
