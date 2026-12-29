import {firebaseConfig} from './firebase-config.js';
import {GAME} from './game-config.js';
import {frame,unframe,validMeta,nextRevision} from './cloud-wire.js';
const sdk='https://www.gstatic.com/firebasejs/13.5.1/';let init;
export async function connect(){
 if(!firebaseConfig?.projectId)throw Error('Cloud saves are not configured yet.');
 if(!navigator.onLine)throw Error('Offline. Your local progress is safe.');
 if(!init)init=(async()=>{
  const [app,A,F]=await Promise.all([import(sdk+'firebase-app.js'),import(sdk+'firebase-auth.js'),import(sdk+'firebase-firestore.js')]);
  const instance=app.getApps().length?app.getApp():app.initializeApp(firebaseConfig);
  const auth=A.getAuth(instance),db=F.getFirestore(instance);await auth.authStateReady();
  function ref(uid){if(!auth.currentUser||auth.currentUser.uid!==uid)throw Error('Sign into the correct Google account.');return F.doc(db,'players',uid,'saves',GAME)}
  function part(r,i){return F.doc(r,'parts',String(i))}
  return {auth,user:()=>auth.currentUser,observe:fn=>A.onAuthStateChanged(auth,fn),
   signIn:()=>A.signInWithPopup(auth,new A.GoogleAuthProvider()),signOut:()=>A.signOut(auth),
   metadata:async uid=>{const r=await F.getDocFromServer(ref(uid));if(!r.exists())return null;const m=r.data();if(!validMeta(m))throw Error('Invalid cloud save');return m},
   read:async uid=>{const r=ref(uid);const result=await F.runTransaction(db,async tx=>{const snap=await tx.get(r);if(!snap.exists())return null;const m=snap.data();if(!validMeta(m))throw Error('Invalid cloud save');const parts=await Promise.all(Array.from({length:m.parts},(_,i)=>tx.get(part(r,i))));return {meta:m,parts:parts.map(p=>p.data())}});if(!result)return null;return {meta:result.meta,text:await unframe(result.meta,result.parts)}},
   write:async(uid,expected,text,contentHash)=>{const box=await frame(text),r=ref(uid);return F.runTransaction(db,async tx=>{const snap=await tx.get(r),old=snap.exists()?snap.data():null;if(old&&!validMeta(old))throw Error('Invalid cloud save');const revision=nextRevision(expected,old);for(let i=0;i<box.parts.length;i++)tx.set(part(r,i),{revision,index:i,data:box.parts[i]});for(let i=box.parts.length;i<(old?.parts||0);i++)tx.delete(part(r,i));tx.set(r,{schema:1,revision,parts:box.parts.length,bytes:box.bytes,digest:box.digest,contentHash,updatedAt:F.serverTimestamp()});return revision})},
   erase:async(uid,expected)=>{const r=ref(uid);return F.runTransaction(db,async tx=>{const snap=await tx.get(r);if(!snap.exists())return;const m=snap.data();if(!validMeta(m)||m.revision!==expected)throw Error('CLOUD_CONFLICT');for(let i=0;i<m.parts;i++)tx.delete(part(r,i));tx.delete(r)})}
  }
 })().catch(e=>{init=null;throw e});
 return init
}
