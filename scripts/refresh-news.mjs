// Fetch only a fixed roster of official sources. No paid services or API keys.
import {readFile,writeFile,rename} from 'node:fs/promises';
import {FEEDS,directoryFeed,checkSource,articleURL} from './radar.mjs';
import {sources} from './registry.mjs';
const ROSTER=[...FEEDS,...sources.map(directoryFeed)];
const previous=JSON.parse(await readFile('data/news.json','utf8'));
const sourceMap=new Map(ROSTER.map(f=>[f.id,f]));
const oldMeta=new Map((previous.meta?.sources||[]).map(x=>[x.id,x]));
const matchSource=item=>{for(const f of ROSTER)if(item.id?.startsWith('feed-'+f.id+'-')&&articleURL(item.url,f))return f.id;return null};
const oldItems=new Map();
for(const item of (previous.items||[])){const id=matchSource(item);if(id){if(!oldItems.has(id))oldItems.set(id,[]);oldItems.get(id).push(item)}}
const checkedAt=new Date().toISOString(),results=[];
for(let start=0;start<ROSTER.length;start+=10){
 const batch=ROSTER.slice(start,start+10);
 results.push(...await Promise.all(batch.map(async f=>{
  try{return await checkSource(f)}catch{return {id:f.id,ok:false,items:[],method:'اكتشاف',message:'تعذّر الاتصال مؤقتًا'}}
 })));
 console.log('Progress:',results.length,'/',ROSTER.length,'sources, active',results.filter(x=>x.ok).length);
}
const dateCutoff=Date.now()-180*86400000;
const items=[];const seen=new Set(),titles=new Set();
const merged=results.flatMap(r=>r.ok?r.items:oldItems.get(r.id)||[]).filter(x=>x&&typeof x.title==='string'&&x.title.length>=4&&typeof x.date==='string'&&Date.parse(x.date)>=dateCutoff&&Date.parse(x.date)<=Date.now()+86400000&&matchSource(x)).sort((a,b)=>b.date.localeCompare(a.date));
for(const item of merged){const t=item.title.toLowerCase().replace(/\s+/g,' ');if(seen.has(item.url)||titles.has(t))continue;seen.add(item.url);titles.add(t);items.push(item);if(items.length>=250)break}
const meta={ok:results.filter(r=>r.ok).length,total:ROSTER.length,checked:results.length,directoryTotal:sources.length,directoryChecked:results.filter(r=>r.id.startsWith('source-')).length,checkedAt,scheduled:true,sources:results.map(r=>({id:r.id,name:sourceMap.get(r.id).name,ok:r.ok,checkedAt,method:r.method,message:r.message}))};
if(!items.length&&previous.items?.length)throw Error('Refusing to overwrite last good snapshot with an empty collection.');
await writeFile('data/news.json.tmp',JSON.stringify({items,meta},null,2)+'\n');await rename('data/news.json.tmp','data/news.json');
console.log(JSON.stringify({checked:meta.checked,connected:meta.ok,items:items.length,checkedAt}));
