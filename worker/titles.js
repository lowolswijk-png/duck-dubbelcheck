// Exact ISBN matches checked against the Grand Comics Database.
const verified={
 '9789085748700':'Donald Duck Dubbelpocket Extra 1 - Monsters', // https://www.comics.org/issue/833003/
 '9789085748823':'Donald Duck Dubbelpocket Extra 2 - Goudkoorts', // https://www.comics.org/issue/884004/
};
const cache=new Map(),pending=new Map();
export const meaningfulTitle=title=>typeof title==='string'&&title.trim()!==''&&!/^donald duck$/i.test(title.trim());
export function parseTitle(text,ean){const fields=new Map(text.split(/\r?\n/).map(line=>{const colon=line.indexOf(':');return colon<0?['','']:[line.slice(0,colon),line.slice(colon+1).trim()]}));const title=fields.get('title');return fields.get('isbn')===ean&&meaningfulTitle(title)?title.slice(0,160):null;}
export async function findTitle(ean,env,sql){
 if(!/^(978|979)\d{10}$/.test(ean))return null;
 const existing=await sql`SELECT title FROM duck_items WHERE ean=${ean} AND trim(title)<>'' AND lower(trim(title))<>'donald duck' ORDER BY created_at LIMIT 1`;
 if(existing.length)return existing[0].title;
 if(verified[ean])return verified[ean];
 const hit=cache.get(ean);if(hit&&hit.expires>Date.now())return hit.title;
 if(pending.has(ean))return pending.get(ean);
 const request=(async()=>{try{
  let title=null;
  if(env.METADATA_CONTACT){
   try{const response=await fetch('https://easycbapi.nl/isbn/'+ean,{headers:{'User-Agent':'DuckDubbelcheck/1.0',contact:env.METADATA_CONTACT},signal:AbortSignal.timeout(4500)});if(response.ok)title=parseTitle(await response.text(),ean);}catch{}
  }
  if(!title){
   try{const response=await fetch('https://openlibrary.org/api/books?format=json&jscmd=data&bibkeys=ISBN:'+ean,{headers:{'User-Agent':'DuckDubbelcheck/1.0'},signal:AbortSignal.timeout(4500)});if(response.ok){const data=await response.json();const record=data['ISBN:'+ean];if(meaningfulTitle(record?.title))title=[record.title,record.subtitle].filter(Boolean).join(' - ').slice(0,160);}}catch{}
  }
  if(cache.size>2000)cache.clear();cache.set(ean,{title,expires:Date.now()+(title?86400000:3600000)});return title;
 }catch{return null}finally{pending.delete(ean)}})();
 pending.set(ean,request);return request;
}
