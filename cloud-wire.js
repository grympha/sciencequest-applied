// No SDK dependency: deterministic save framing, bounded decompression and revision decisions.
export const CHUNK=180000,MAX_PARTS=64,MAX_BYTES=8*1024*1024;
const te=new TextEncoder(),td=new TextDecoder();
export async function sha(v){let a=typeof v==='string'?te.encode(v):v;const b=await crypto.subtle.digest('SHA-256',a);return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
function b64(bytes){let out='';for(let i=0;i<bytes.length;i+=8192)out+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(out)}
function unb64(s){return Uint8Array.from(atob(s),x=>x.charCodeAt(0))}
export async function frame(text){
 const bytes=te.encode(text);if(bytes.length>MAX_BYTES)throw Error('Save is too large for cloud sync. Keep an offline backup.');
 const compressed=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
 const data=b64(compressed),parts=[];for(let i=0;i<data.length;i+=CHUNK)parts.push(data.slice(i,i+CHUNK));
 if(!parts.length||parts.length>MAX_PARTS)throw Error('Save is too large for cloud sync.');
 return {parts,digest:await sha(compressed),bytes:bytes.length}
}
export function validMeta(m){return m?.schema===1&&Number.isSafeInteger(m.revision)&&m.revision>=1&&Number.isInteger(m.parts)&&m.parts>=1&&m.parts<=MAX_PARTS&&Number.isInteger(m.bytes)&&m.bytes>=1&&m.bytes<=MAX_BYTES&&/^[a-f0-9]{64}$/.test(m.digest)&&/^[a-f0-9]{64}$/.test(m.contentHash)}
export async function unframe(meta,parts){
 if(!validMeta(meta)||parts.length!==meta.parts||parts.some((p,i)=>p?.revision!==meta.revision||p.index!==i||typeof p.data!=='string'||p.data.length>CHUNK||!/^[A-Za-z0-9+/=]+$/.test(p.data)))throw Error('Incomplete cloud save');
 const bytes=unb64(parts.map(p=>p.data).join(''));if(await sha(bytes)!==meta.digest)throw Error('Cloud save checksum mismatch');
 const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();let size=0,out=[];
 try{for(;;){const x=await reader.read();if(x.done)break;size+=x.value.length;if(size>MAX_BYTES||size>meta.bytes)throw Error('Cloud save exceeds size limit');out.push(x.value)}}finally{await reader.cancel().catch(()=>{})}
 if(size!==meta.bytes)throw Error('Cloud save size mismatch');return td.decode(await new Blob(out).arrayBuffer())
}
export const nextRevision=(expected,current)=>{if((current?.revision||0)!==expected)throw Error('CLOUD_CONFLICT');return expected+1};
