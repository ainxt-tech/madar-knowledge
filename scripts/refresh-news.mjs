// Fetch only a fixed roster of official sources. No paid services or API keys.
import {readFile,writeFile,rename} from 'node:fs/promises';
import {FEEDS,directoryFeed,checkSource,articleURL} from './radar.mjs';
import {sources} from './registry.mjs';
import {isRelevantNews,filterNews,PAUSED_FEED_IDS,NEWS_POLICY_VERSION} from '../web/assets/news-policy.mjs';
// Use a verified direct endpoint instead of the homepage when the source is already in the directory.
const directIds=new Set(FEEDS.map(f=>f.id));
const ROSTER=[...FEEDS,...sources.filter(s=>!directIds.has(s.id)).map(directoryFeed)].filter(f=>!PAUSED_FEED_IDS.includes(f.id));
const aliases={admoedu:'admo', 'source-167':'admo',unevoc:'unevoc','source-168':'unevoc',riken:'riken','source-90':'riken',jpl:'jpl','source-37':'jpl',nasa:'nasa','source-36':'nasa',sdscience:'sciencedaily',sdenv:'sciencedaily','source-40':'sciencedaily',mit:'mit','source-39':'mit',bbc:'bbc',bbcar:'bbc','source-57':'bbc',nature:'nature','source-54':'nature',scidev:'scidev','source-60':'scidev',esa:'esa','source-158':'esa'};
const publisherKey=f=>f.publisher||({'source-41':'aaas','source-204':'plos','source-223':'scielo'}[f.id])||aliases[f.id]||f.name.toLowerCase().trim();
const directoryAlias={admoedu:'source-167',unevoc:'source-168',riken:'source-90',jpl:'source-37',nasa:'source-36',sdscience:'source-40',sdenv:'source-40',mit:'source-39',bbc:'source-57',nature:'source-54',scidev:'source-60',esa:'source-158'};
const directoryId=f=>f.id.startsWith('source-')?f.id:directoryAlias[f.id]||null;
const previous=JSON.parse(await readFile('data/news.json','utf8'));
const sourceMap=new Map(ROSTER.map(f=>[f.id,f]));
const matchSource=item=>{for(const f of ROSTER)if(item.id?.startsWith('feed-'+f.id+'-')&&articleURL(item.url,f))return f.id;return null};
const oldItems=new Map();
const reviewedPrevious=filterNews(previous.items);
for(const item of reviewedPrevious.items){const id=matchSource(item);if(id){if(!oldItems.has(id))oldItems.set(id,[]);oldItems.get(id).push(item)}}
const checkedAt=new Date().toISOString(),results=[];
for(let start=0;start<ROSTER.length;start+=10){
 const batch=ROSTER.slice(start,start+10);
 results.push(...await Promise.all(batch.map(async f=>{
  try{return await checkSource(f)}catch{return {id:f.id,ok:false,items:[],method:'اكتشاف',message:'تعذّر الاتصال مؤقتًا'}}
 })));
 console.log('Progress:',results.length,'/',ROSTER.length,'sources, active',results.filter(x=>x.ok).length);
}
const dateCutoff=Date.now()-180*86400000;
const items=[];const seen=new Set(),titles=new Set(),publisherCounts=new Map(),feedCounts=new Map();
const merged=results.flatMap(r=>r.ok?r.items:oldItems.get(r.id)||[]).filter(x=>x&&typeof x.title==='string'&&x.title.length>=4&&typeof x.date==='string'&&Date.parse(x.date)>=dateCutoff&&Date.parse(x.date)<=Date.now()+86400000&&matchSource(x)&&isRelevantNews(x)).sort((a,b)=>b.date.localeCompare(a.date));
for(const item of merged){const t=item.title.toLowerCase().replace(/\s+/g,' ');const key=publisherKey(sourceMap.get(matchSource(item)));const feedId=matchSource(item),count=publisherCounts.get(key)||0,feedCount=feedCounts.get(feedId)||0;if(count>=24||feedCount>=12||seen.has(item.url)||titles.has(t))continue;seen.add(item.url);titles.add(t);publisherCounts.set(key,count+1);feedCounts.set(feedId,feedCount+1);items.push(item);if(items.length>=1000)break}
const meta={ok:results.filter(r=>r.ok).length,activePublishers:new Set(results.filter(r=>r.ok).map(r=>publisherKey(sourceMap.get(r.id)))).size,total:ROSTER.length,checked:results.length,directoryTotal:sources.length,directoryChecked:results.filter(r=>r.id.startsWith('source-')).length,checkedAt,scheduled:true,editorialPolicy:NEWS_POLICY_VERSION,removedFromPrevious:reviewedPrevious.removed,sources:results.map(r=>({id:r.id,name:sourceMap.get(r.id).name,directoryId:directoryId(sourceMap.get(r.id)),ok:r.ok,checkedAt,method:r.method,message:r.message,items:r.items.length}))};
// Fail closed: even if every candidate is excluded, never restore an unfiltered snapshot.
if(!items.length)console.warn('No eligible current headlines. Publishing an empty safe snapshot.');
await writeFile('data/news.json.tmp',JSON.stringify({items,meta},null,2)+'\n');await rename('data/news.json.tmp','data/news.json');
console.log(JSON.stringify({checked:meta.checked,connected:meta.ok,activePublishers:meta.activePublishers,items:items.length,removedFromPrevious:reviewedPrevious.removed,checkedAt}));
