import {SAVE_KEY,blank,normalize} from './engine.js';
import {sha,MAX_BYTES} from './cloud-wire.js';
import {GAME} from './game-config.js';
export const SAFETY_KEY=SAVE_KEY+':previous';
function parse(raw){const data=JSON.parse(raw);if(!data||Array.isArray(data)||data.v!==1)throw Error('Invalid ScienceQuest Applied progress');return normalize(data)}
export function hasProgress(s){try{return !!s.getItem(SAVE_KEY)&&!!parse(s.getItem(SAVE_KEY))}catch{return false}}
async function envelope(state){const payload=JSON.stringify(normalize(state));const hash=await sha(payload);return {text:JSON.stringify({schema:1,game:GAME,payload,checksum:hash}),hash}}
export async function pack(s){if(!hasProgress(s))throw Error('No valid learning progress');return envelope(parse(s.getItem(SAVE_KEY)))}
export async function unpack(text){
 if(typeof text!=='string'||new TextEncoder().encode(text).length>MAX_BYTES)throw Error('Invalid or oversized backup');
 const box=JSON.parse(text);
 if(!box||box.schema!==1||box.game!==GAME||typeof box.payload!=='string'||typeof box.checksum!=='string'||Object.keys(box).sort().join(',')!=='checksum,game,payload,schema')throw Error('This backup is not for ScienceQuest Applied');
 const state=parse(box.payload),canonical=JSON.stringify(state);
 if(canonical!==box.payload||await sha(canonical)!==box.checksum)throw Error('Backup integrity or validation mismatch');
 return {state,hash:box.checksum}
}
export async function apply(s,text){
 const {state}=await unpack(text),previous=s.getItem(SAVE_KEY),oldSafety=s.getItem(SAFETY_KEY);
 try{if(previous!==null)s.setItem(SAFETY_KEY,previous);s.setItem(SAVE_KEY,JSON.stringify(state))}
 catch(e){try{if(previous===null)s.removeItem(SAVE_KEY);else s.setItem(SAVE_KEY,previous);if(oldSafety===null)s.removeItem(SAFETY_KEY);else s.setItem(SAFETY_KEY,oldSafety)}catch{}throw Error('Local storage could not restore learning progress')}
}
export async function fresh(s,language=0){const state=blank();state.language=language===1?1:0;const b=await envelope(state);await apply(s,b.text);return b}
export function summary(s,language=0){
 try{const v=parse(s.getItem(SAVE_KEY)),labs=Object.keys(v.labs).length,acc=v.attempted?Math.round(v.correct/v.attempted*100)+'%':'—';
 return language?v.sessions+' taklimat · '+labs+'/4 makmal · '+acc:v.sessions+' briefings · '+labs+'/4 labs · '+acc
 }catch{return language?'Tiada kemajuan disimpan':'No saved learning progress'}
}
