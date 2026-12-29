// Explicitly distinguish Google authentication from the chosen local save slot.
export function cloudStatusModel({profile=null,authUid=null,known=false,online=true,message='',dirty=false,busy=false}={}){
 const account=!!profile, matched=account&&known&&authUid===profile;
 let mode=account?['ACCOUNT PLAY','MAIN AKAUN']:['GUEST PLAY','MAIN TETAMU'];
 let detail, tone='neutral',action=['Cloud saves / Google','Simpanan awan / Google'];
 if(!account){
  if(known&&authUid){detail=['Google signed in · Guest progress stays on this device','Google telah log masuk · Kemajuan tetamu kekal pada peranti'];action=['Connect guest progress','Sambungkan kemajuan tetamu'];tone='pending'}
  else if(!online)detail=['Offline · Progress stays on this device','Luar talian · Kemajuan kekal pada peranti'];
  else if(!known&&message.startsWith('Cloud sync unavailable'))detail=['Guest progress stays on this device · Google unavailable','Kemajuan tetamu kekal pada peranti · Google tidak tersedia'];
  else if(!known)detail=['Progress stays on this device · Checking Google session','Kemajuan kekal pada peranti · Menyemak sesi Google'];
  else {detail=['Progress stays on this device · Sign in to enable cloud saves','Kemajuan kekal pada peranti · Log masuk untuk simpanan awan'];action=['Sign in / Cloud saves','Log masuk / Simpanan awan']}
 }else if(!online){detail=['Offline · Account progress saved on this device','Luar talian · Kemajuan akaun disimpan pada peranti'];tone='pending'}
 else if(!known){detail=message.startsWith('Cloud sync unavailable')?['Google unavailable · Account progress stays local','Google tidak tersedia · Kemajuan akaun kekal setempat']:['Checking Google session · Account progress stays local','Menyemak sesi Google · Kemajuan akaun kekal setempat'];tone='pending'}
 else if(!matched){detail=['Google session disconnected · Sign in to sync your account','Sesi Google terputus · Log masuk untuk segerak akaun'];action=['Reconnect Google account','Sambungkan semula akaun Google'];tone='warning'}
 else if(busy){detail=['Syncing your account progress…','Menyegerakkan kemajuan akaun…'];tone='pending'}
 else if(message.startsWith('Cloud save changed')||message.startsWith('Two devices')){detail=['Different cloud progress · Review before replacing','Kemajuan awan berbeza · Semak sebelum mengganti'];tone='warning'}
 else if(message.startsWith('Open Cloud saves')){detail=['Account selected · Connect your cloud record','Akaun dipilih · Sambungkan rekod awan'];tone='pending'}
 else if(message.startsWith('Cloud sync unavailable')){detail=['Cloud sync unavailable · Local progress retained','Segerakan awan tidak tersedia · Kemajuan setempat dikekalkan'];tone='warning'}
 else if(message.startsWith('No game')){detail=['No valid progress to sync yet','Belum ada kemajuan sah untuk disegerakkan'];tone='neutral'}
 else if(dirty||message.startsWith('Progress saved')||!message){detail=['Changes saved on device · Cloud sync pending','Perubahan disimpan pada peranti · Segerakan awan menunggu'];tone='pending'}
 else if(message.startsWith('Cloud saved')){let at=message.split('·').at(-1)?.trim();detail=['Cloud saved'+(at?' · '+at:''),'Disimpan dalam awan'+(at?' · '+at:'')];tone='success'}
 else if(message.startsWith('Cloud save up')){detail=['Cloud save up to date','Simpanan awan terkini'];tone='success'}
 else if(message.startsWith('Sign in')||message.startsWith('Account changed')){detail=['Account changed · Local progress retained','Akaun berubah · Kemajuan setempat dikekalkan'];tone='warning'}
 else {detail=['Account progress saved locally · Review cloud status','Kemajuan akaun disimpan setempat · Semak status awan'];tone='pending'}
 return {mode,detail,tone,action,canSync:matched&&online&&!busy}
}
