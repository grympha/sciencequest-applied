export const GAME_IDS=['gaji-challenge','business-adventure','mathquest-applied','sciencequest-applied','scam-shield'];
export const CATEGORIES=['experience','suggestion','bug','balance','accessibility','other'];
export const MAX_TEXT=1000;
export const GAME_NAMES={'gaji-challenge':'Gaji Challenge','business-adventure':'Business Adventure','mathquest-applied':'MathQuest Applied','sciencequest-applied':'ScienceQuest Applied','scam-shield':'Scam Shield: Digital Survival'};
export function feedbackPayload({game,uid,rating,category,feedback,suggestion,language}){
 if(!GAME_IDS.includes(game)||typeof uid!=='string'||!uid||uid.length>128)throw Error('auth');
 if(!Number.isInteger(rating)||rating<0||rating>5||!CATEGORIES.includes(category)||!['en','ms'].includes(language))throw Error('fields');
 if(typeof feedback!=='string'||typeof suggestion!=='string')throw Error('fields');
 feedback=feedback.trim();suggestion=suggestion.trim();
 if(feedback.length>MAX_TEXT||suggestion.length>MAX_TEXT||Math.max(feedback.length,suggestion.length)<10)throw Error('text');
 return {game,uid,rating,category,feedback,suggestion,language};
}
export async function submitFeedback({F,db,user,game,rating,category,feedback,suggestion,language}){
 const data=feedbackPayload({game,uid:user?.uid,rating,category,feedback,suggestion,language});
 const ref=F.doc(F.collection(db,'gameFeedback'));
 const rate=F.doc(db,'feedbackRate',game,'users',data.uid);
 const batch=F.writeBatch(db);
 batch.set(rate,{lastAt:F.serverTimestamp(),lastId:ref.id});
 batch.set(ref,{...data,createdAt:F.serverTimestamp()});
 await batch.commit();
 return ref.id;
}
