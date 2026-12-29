import {bank,levels,tracks,pair as p} from './data.js';
export const SAVE_KEY='sciencequest-applied-v1';
export const validLevel=id=>levels.some(x=>x.id===id),validTrack=id=>tracks.some(x=>x.id===id);
const bounded=(value,max=999999)=>Number.isSafeInteger(value)?Math.min(max,Math.max(0,value)):0;
export const shuffle=(a,r=Math.random)=>{let b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
const int=(r,a,b)=>a+Math.floor(r()*(b-a+1));
const question=(en,bm,answer,wrong1,wrong2,unit,whyEn,whyBm)=>({prompt:p(en,bm),options:[answer,wrong1,wrong2].map(x=>p(x+' '+unit,x+' '+unit)),correct:0,why:p(whyEn,whyBm)});
const neat=x=>Number(x.toFixed(3));
export function generated(level,track,r=Math.random){
 const a=int(r,3,9),b=int(r,2,5),c=int(r,2,4);
 if(track==='measure'){
  if(level==='foundation')return question('A meter changes from '+a*10+' L to '+(a*10+b*3)+' L. What is the increase?','Meter berubah daripada '+a*10+' L kepada '+(a*10+b*3)+' L. Berapakah peningkatan?',b*3,a*10+b*3,a*10,'L','Subtract initial from final: '+(a*10+b*3)+' − '+a*10+' = '+b*3+' L.','Tolak awal daripada akhir: '+(a*10+b*3)+' − '+a*10+' = '+b*3+' L.');
  if(level==='intermediate')return question('Three readings are '+(a-1)+', '+a+', '+(a+1)+' units. Find the mean.','Tiga bacaan ialah '+(a-1)+', '+a+', '+(a+1)+' unit. Cari purata.',a,a-1,a+1,'units / unit','Sum the readings and divide by 3: the mean is '+a+'.','Jumlahkan bacaan dan bahagi dengan 3: purata ialah '+a+'.');
  if(level==='advanced')return question('Reference value is 100 units, observed value '+(100+b)+' units. Find percentage error.','Nilai rujukan 100 unit, nilai diperhati '+(100+b)+' unit. Cari peratus ralat.',b,-b,b*10,'%','(Observed − reference) / reference × 100% = '+b+'%.','(Pemerhatian − rujukan) / rujukan × 100% = '+b+'%.');
  return question('Two independent standard uncertainties are ±'+a+' and ±'+b+' units. Combine them; round to 3 decimal places.','Dua ketidakpastian piawai bebas ialah ±'+a+' dan ±'+b+' unit. Gabungkannya; bundar kepada 3 tempat perpuluhan.',neat(Math.hypot(a,b)),a+b,Math.abs(a-b),'units / unit','Use root sum of squares: √('+a+'² + '+b+'²) = '+neat(Math.hypot(a,b))+'.','Guna punca jumlah kuasa dua: √('+a+'² + '+b+'²) = '+neat(Math.hypot(a,b))+'.');
 }
 if(track==='systems'){
  if(level==='foundation'||level==='intermediate'){
   const w=a*100,h=b,k=neat(w*h/1000);
   return question('A device rated '+w+' W operates at that power for '+h+' hours. Find energy use.','Peranti berkadar '+w+' W beroperasi pada kuasa itu selama '+h+' jam. Cari penggunaan tenaga.',k,neat(k*10),neat(k/10),'kWh',w+' W = '+w/1000+' kW; multiply by '+h+' h to get '+k+' kWh.',w+' W = '+w/1000+' kW; darab dengan '+h+' jam untuk '+k+' kWh.');
  }
  if(level==='advanced'){
   const mass=a,speed=b,k=neat(.5*mass*speed*speed);
   return question('A virtual cart has mass '+mass+' kg and speed '+speed+' m/s. What is its kinetic energy?','Troli maya berjisim '+mass+' kg dan laju '+speed+' m/s. Berapakah tenaga kinetik?',k,k*2,neat(k/100),'J','½mv² = ½ × '+mass+' × '+speed+'² = '+k+' J.','½mv² = ½ × '+mass+' × '+speed+'² = '+k+' J.');
  }
  return question('A model system draws '+a+' kW with two sequential stages each '+b*10+'% efficient. Useful output?','Sistem model menarik '+a+' kW dengan dua peringkat berturutan setiap satu cekap '+b*10+'%. Berapakah output berguna?',neat(a*(b/10)**2),neat(a*b/10),a,'kW','Multiply both efficiencies as fractions: '+a+' × '+b/10+' × '+b/10+' = '+neat(a*(b/10)**2)+' kW.','Darab kedua-dua kecekapan sebagai pecahan: '+a+' × '+b/10+' × '+b/10+' = '+neat(a*(b/10)**2)+' kW.');
 }
 if(track==='materials'){
  if(level==='foundation'||level==='intermediate')return question('A fictional sample has mass '+a*b+' g in '+b+' cm³. Find its density.','Sampel rekaan berjisim '+a*b+' g dalam '+b+' cm³. Cari ketumpatannya.',a,a*b,a*b*b,'g/cm³','Density = mass/volume = '+a*b+'/'+b+' = '+a+' g/cm³.','Ketumpatan = jisim/isi padu = '+a*b+'/'+b+' = '+a+' g/cm³.');
  if(level==='advanced')return question('A virtual solution has '+a*b+' g of solute in '+b+' L of solution. Find mass concentration.','Larutan maya mempunyai '+a*b+' g zat terlarut dalam '+b+' L larutan. Cari kepekatan jisim.',a,a*b,a*b*b,'g/L','Concentration = solute mass / solution volume = '+a*b+'/'+b+' = '+a+' g/L.','Kepekatan = jisim zat terlarut / isi padu larutan = '+a*b+'/'+b+' = '+a+' g/L.');
  return question('In an ideal conserved-solute model, final solution volume becomes '+b+' times its original volume. Original concentration is '+a*b+' g/L. Final concentration?','Dalam model zat terlarut kekal ideal, isi padu akhir menjadi '+b+' kali asal. Kepekatan asal '+a*b+' g/L. Kepekatan akhir?',a,a*b,a*b*b,'g/L','With constant solute amount, concentration is inversely proportional to volume: '+a*b+'/'+b+' = '+a+' g/L.','Dengan kuantiti zat terlarut tetap, kepekatan berkadar songsang dengan isi padu: '+a*b+'/'+b+' = '+a+' g/L.');
 }
 if(level==='foundation'||level==='intermediate')return question('A facility uses '+a*b*10+' L of water for '+b+' identical units of output. Find intensity.','Kemudahan menggunakan '+a*b*10+' L air untuk '+b+' unit keluaran seiras. Cari keamatan.',a*10,a*b*10,a*b*100,'L/unit','Water intensity = '+a*b*10+'/'+b+' = '+a*10+' L per unit.','Keamatan air = '+a*b*10+'/'+b+' = '+a*10+' L per unit.');
 if(level==='advanced')return question('A process uses '+a*100+' kWh. Assume a fictional emissions factor of 0.'+b+' kg CO₂e/kWh. Find estimated emissions.','Proses menggunakan '+a*100+' kWh. Andaikan faktor pelepasan rekaan 0.'+b+' kg CO₂e/kWh. Cari anggaran pelepasan.',a*b*10,a*b*100,a*b,'kg CO₂e','Multiply stated energy and factor: '+a*100+' × 0.'+b+' = '+a*b*10+' kg CO₂e.','Darab tenaga dan faktor dinyatakan: '+a*100+' × 0.'+b+' = '+a*b*10+' kg CO₂e.');
 const area=b*10,total=100,first=a,second=a+c,density=neat((area*first+(total-area)*second)/total);
 return question('A 100 m² habitat has '+area+' m² at '+first+' plants/m², the remainder at '+second+' plants/m². Area-weighted density?','Habitat 100 m² mempunyai '+area+' m² pada '+first+' tumbuhan/m², baki pada '+second+' tumbuhan/m². Ketumpatan wajaran luas?',density,first,second,'plants/m² / tumbuhan/m²','Weighted density = ('+area+'×'+first+' + '+(100-area)+'×'+second+')/100 = '+density+'.','Ketumpatan wajaran = ('+area+'×'+first+' + '+(100-area)+'×'+second+')/100 = '+density+'.');
}
function optionOrder(q,r){return {...q,order:shuffle([0,1,2],r)}}
export function createSession(level,track,rng=Math.random){
 if(!validLevel(level)||!(track==='mixed'||validTrack(track)))return null;
 let questions=[];
 const selected=track==='mixed'?tracks.map(t=>t.id):[track];
 for(const id of selected){
   const base=bank[level][id],g=generated(level,id,rng);
   questions.push(...shuffle([...base,g].map(q=>({...q,track:id})),rng).slice(0,track==='mixed'?2:5))
 }
 return {level,track,questions:shuffle(questions,rng).map(q=>optionOrder(q,rng)),index:0,answers:[],selectedAnswers:[],selected:null,locked:false,complete:false};
}
export function respond(s,choice){if(!s||s.complete||s.locked||!s.questions[s.index]?.order.includes(choice))return null;s.selected=choice;s.locked=true;const good=choice===s.questions[s.index].correct;s.answers.push(good);s.selectedAnswers.push(choice);return good}
export function continueSession(s){if(!s||s.complete||!s.locked)return false;s.index++;s.locked=false;s.selected=null;s.complete=s.index===s.questions.length;return true}
export const blank=()=>({v:1,language:0,level:'foundation',sessions:0,correct:0,attempted:0,stats:{},history:[],labs:{},labHistory:[]});
const safeStat=v=>({runs:bounded(v?.runs),best:bounded(v?.best,100),correct:bounded(v?.correct),attempted:bounded(v?.attempted)});
export function normalize(raw){
 const s=blank();if(!raw||raw.v!==1)return s;
 s.language=raw.language===1?1:0;s.level=validLevel(raw.level)?raw.level:'foundation';s.sessions=bounded(raw.sessions);s.attempted=bounded(raw.attempted);s.correct=Math.min(s.attempted,bounded(raw.correct));
 for(const l of levels)for(const t of [...tracks,{id:'mixed'}]){const k=l.id+':'+t.id;if(raw.stats?.[k]&&typeof raw.stats[k]==='object')s.stats[k]=safeStat(raw.stats[k])}
 if(Array.isArray(raw.history))s.history=raw.history.filter(x=>x&&validLevel(x.level)&&(validTrack(x.track)||x.track==='mixed')&&Number.isInteger(x.total)&&x.total>=1&&x.total<=8&&Number.isInteger(x.score)&&x.score>=0&&x.score<=x.total).slice(-30).map(({level,track,score,total})=>({level,track,score,total}));
 for(const id of ['calibration','thermal','concentration','sampling']){if(Number.isSafeInteger(raw.labs?.[id])&&raw.labs[id]>0)s.labs[id]=bounded(raw.labs[id])}
 if(Array.isArray(raw.labHistory))s.labHistory=raw.labHistory.filter(x=>x&&['calibration','thermal','concentration','sampling'].includes(x.id)&&Number.isInteger(x.observations)&&x.observations>=2&&x.observations<=3).slice(-30).map(({id,observations})=>({id,observations}));return s
}
export function recordSession(state,s){
 if(!s?.complete||s.recorded||s.answers.length!==s.questions.length)return false;
 s.recorded=true;const score=s.answers.filter(Boolean).length,total=s.questions.length,k=s.level+':'+s.track,v=state.stats[k]??safeStat();
 v.runs++;v.correct+=score;v.attempted+=total;v.best=Math.max(v.best,Math.round(100*score/total));state.stats[k]=v;
 state.sessions++;state.correct+=score;state.attempted+=total;state.history.push({level:s.level,track:s.track,score,total});state.history=state.history.slice(-30);return true
}
export function achievements(s){return [
 {id:'first',earned:s.sessions>0,label:p('First briefing','Taklimat pertama'),desc:p('Complete a practice session','Lengkapkan sesi latihan')},
 {id:'breadth',earned:tracks.every(t=>levels.some(l=>s.stats[l.id+':'+t.id]?.runs)),label:p('Cross-discipline','Rentas disiplin'),desc:p('Complete one session in each discipline','Lengkapkan satu sesi setiap disiplin')},
 {id:'research',earned:Object.keys(s.labs).length>=2,label:p('Evidence builder','Pembina bukti'),desc:p('Complete two different virtual labs','Lengkapkan dua makmal maya berbeza')},
 {id:'alllabs',earned:Object.keys(s.labs).length===4,label:p('Research portfolio','Portfolio penyelidikan'),desc:p('Complete all four virtual labs','Lengkapkan semua empat makmal maya')},
 {id:'precision',earned:Object.values(s.stats).some(x=>x.best===100),label:p('Precision','Kejituan'),desc:p('Score 100% in any practice session','Capai 100% dalam mana-mana sesi latihan')},
 {id:'expert',earned:tracks.every(t=>s.stats['expert:'+t.id]?.runs),label:p('Expert review','Semakan pakar'),desc:p('Complete all four Expert disciplines','Lengkapkan semua empat disiplin Pakar')}
]}
