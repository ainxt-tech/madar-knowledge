import {makeExcerpt,feedRestricted} from './news-excerpt.mjs';
import {isRelevantNews,PAUSED_FEED_IDS} from '../web/assets/news-policy.mjs';
import {EXTRA_FEEDS} from './extra-feeds.mjs';
import {VERIFIED_FEEDS} from './verified-feeds-v8.mjs';
const FEEDS=Object.freeze([
 {id:'admoedu',name:'Abu Dhabi Media Office — Education',url:'https://www.mediaoffice.abudhabi/en/education/rss/',hosts:['www.mediaoffice.abudhabi','mediaoffice.abudhabi'],country:'الإمارات',region:'العالم العربي',category:'التربية',photo:'education',language:'إنجليزي'},
 {id:'unevoc',name:'UNESCO-UNEVOC',url:'https://connect.unevoc.unesco.org/unevoc_news.xml',hosts:['connect.unevoc.unesco.org','unevoc.unesco.org'],country:'دولي',region:'دولي',category:'التربية',photo:'education',language:'إنجليزي'},
 {id:'riken',name:'RIKEN',url:'https://www.riken.jp/en/feed/riken_research_feed/',hosts:['www.riken.jp','riken.jp'],country:'اليابان',region:'آسيا',category:'الأبحاث',photo:'research',language:'إنجليزي'},
 {id:'jpl',name:'NASA JPL',url:'https://www.jpl.nasa.gov/feeds/news/',hosts:['www.jpl.nasa.gov','jpl.nasa.gov'],country:'الولايات المتحدة',region:'أمريكا الشمالية',category:'الفلك والفضاء',photo:'science',language:'إنجليزي'},
 {id:'nasa',name:'NASA',url:'https://www.nasa.gov/news-release/feed/',hosts:['www.nasa.gov','science.nasa.gov','nasa.gov'],country:'الولايات المتحدة',region:'أمريكا الشمالية',category:'الفلك والفضاء',photo:'science',language:'إنجليزي'},
 {id:'sdscience',name:'ScienceDaily',url:'https://www.sciencedaily.com/rss/top/science.xml',hosts:['www.sciencedaily.com','sciencedaily.com'],country:'الولايات المتحدة',region:'أمريكا الشمالية',category:'العلوم العامة',photo:'research',language:'إنجليزي'},
 {id:'sdenv',name:'ScienceDaily',url:'https://www.sciencedaily.com/rss/top/environment.xml',hosts:['www.sciencedaily.com','sciencedaily.com'],country:'الولايات المتحدة',region:'أمريكا الشمالية',category:'البيئة والأرض',photo:'plant',language:'إنجليزي'},
 {id:'mit',name:'MIT News',url:'https://news.mit.edu/rss/research',hosts:['news.mit.edu'],country:'الولايات المتحدة',region:'أمريكا الشمالية',category:'الأبحاث',photo:'research',language:'إنجليزي'},
 {id:'bbc',name:'BBC Science',url:'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml',hosts:['feeds.bbci.co.uk','www.bbc.co.uk','www.bbc.com','bbc.com','bbc.co.uk'],country:'بريطانيا',region:'أوروبا',category:'العلوم العامة',photo:'science',language:'إنجليزي'},
 {id:'bbcar',name:'BBC عربي',url:'https://feeds.bbci.co.uk/arabic/science-and-tech/rss.xml',hosts:['feeds.bbci.co.uk','www.bbc.co.uk','www.bbc.com','bbc.com','bbc.co.uk'],country:'بريطانيا',region:'أوروبا',category:'العلوم والتقنية',photo:'science',language:'عربي'},
 {id:'nature',name:'Nature',url:'https://www.nature.com/nature.rss',hosts:['www.nature.com','nature.com'],country:'بريطانيا',region:'أوروبا',category:'الأبحاث',photo:'research',language:'إنجليزي'},
 {id:'scidev',name:'SciDev.Net',url:'https://www.scidev.net/global/feed/',hosts:['www.scidev.net','scidev.net'],country:'دولي',region:'دولي',category:'العلوم والتنمية',photo:'plant',language:'إنجليزي'},
 {id:'esa',name:'ESA',url:'https://www.esa.int/rss/latest-news-homepage.rss',hosts:['www.esa.int','esa.int'],country:'أوروبا',region:'أوروبا',category:'الفلك والفضاء',photo:'science',language:'إنجليزي'}
,...EXTRA_FEEDS,...VERIFIED_FEEDS
]);

const MAX_BYTES=1600000;
const clean=s=>String(s??'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]{0,2048}>/g,' ').replace(/&(#x[0-9a-f]{1,6}|#\d{1,7}|amp|lt|gt|quot|apos|nbsp);/gi,(m,x)=>{const table={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '};if(x[0]!=='#')return table[x.toLowerCase()]??' ';const n=x[1].toLowerCase()==='x'?parseInt(x.slice(2),16):parseInt(x.slice(1),10);return Number.isInteger(n)&&n>31&&n<=0x10ffff&&!(n>=0xd800&&n<=0xdfff)?String.fromCodePoint(n):' '}).replace(/<[^>]{0,2048}>/g,' ').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim();
function extract(block,tags){for(const tag of tags){const m=new RegExp('<'+tag+'(?:\\s[^>]*)?>([\\s\\S]*?)<\\/'+tag+'\\s*>','i').exec(block);if(m)return clean(m[1])}return ''}
function articleURL(s,feed){if(typeof s!=='string'||!s.trim())return null;try{const u=new URL(s,feed.url);if(u.protocol!=='https:'||u.username||u.password||u.port||!feed.hosts.includes(u.hostname))return null;u.hash='';for(const k of [...u.searchParams.keys()])if(k.startsWith('utm_')||['ref','ocid','fbclid','gclid'].includes(k))u.searchParams.delete(k);return u.href.length<=1500?u.href:null}catch{return null}}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0).toString(36)}
export function parseFeed(xml,feed,now=Date.now()){
 if(typeof xml!=='string'||xml.length>MAX_BYTES||/<!DOCTYPE|<!ENTITY/i.test(xml)||!/^\s*(?:<\?xml[^>]{0,1000}\?>\s*)?(?:(?:<!--[\s\S]{0,3000}?-->|<\?xml-stylesheet[^>]{0,1000}\?>)\s*)*<(?:rss|feed|rdf:RDF)(?:\s|>)/i.test(xml))return [];
 if(PAUSED_FEED_IDS.includes(feed.id)||feedRestricted(xml))return [];
 const out=[];const blocks=xml.matchAll(/<(item|entry)(?:\s[^>]{0,2048})?>([\s\S]*?)<\/\1\s*>/gi);
 for(const m of blocks){if(out.length>=12)break;const b=m[2];if(b.length>90000)continue;const fullTitle=extract(b,['title']),title=fullTitle.slice(0,230);let link=extract(b,['link']);if(!link){for(const tag of b.match(/<link\b[^>]{0,2048}>/gi)||[]){const rel=attr(tag,'rel');if(rel&&rel!=='alternate')continue;const href=attr(tag,'href');if(href){link=href;break}}}const url=articleURL(link,feed);const rawDate=extract(b,['pubDate','published','updated','dc:date']);const stamp=Date.parse(rawDate.replace(/(\d)\s+T\s*(\d)/,'$1T$2').replace(/(\d)\s+Z$/,'$1Z'));if(title.length<4||!url||!Number.isFinite(stamp)||stamp>now+86400000||stamp<now-1000*60*60*24*180)continue;const sections=[...b.matchAll(/<category(?:\s[^>]{0,1000})?>([\s\S]{0,1000}?)<\/category\s*>/gi)].map(x=>clean(x[1]));for(const tag of b.match(/<category\b[^>]{0,1000}>/gi)||[]){const term=attr(tag,'term');if(term)sections.push(term)}let sourceDescription=extract(b,['description','summary']);if(!sourceDescription&&feed.hosts.includes('journals.plos.org')&&/All PLOS articles are Open Access/i.test(xml.slice(0,4000))){const content=b.match(/<content(?:\s[^>]*)?>([\s\S]*?)<\/content\s*>/i)?.[1]||'';sourceDescription=clean(content.replace(/^\s*&lt;p&gt;by[\s\S]*?&lt;\/p&gt;/i,''));}const context=extract(b,['description','summary','content:encoded','content'])+' '+sections.join(' ');if(!isRelevantNews({id:'feed-'+feed.id+'-',title:fullTitle,url,source:feed.name},{context,sections}))continue;const date=new Date(stamp).toISOString();const excerpt=makeExcerpt(sourceDescription,fullTitle);out.push({id:'feed-'+feed.id+'-'+hash(url),title,desc:excerpt||'لم ينشر المصدر نبذة مختصرة؛ اقرأ التفاصيل في المصدر الأصلي.',excerpt:excerpt||null,url,date,source:feed.name,country:feed.country,region:feed.region,category:feed.category,type:feed.category==='الأبحاث'?'الأبحاث':feed.category==='التربية'?'التعليم':'العلوم',language:feed.language,photo:feed.photo,live:true})}
 return out
}
async function boundedText(response,maxBytes=MAX_BYTES){const declared=Number(response.headers.get('content-length')||0);if(declared>maxBytes)throw Error('limit');if(!response.body)throw Error('missing');const reader=response.body.getReader();const decoder=new TextDecoder('utf-8');let read=0,text='';try{while(true){const a=await reader.read();if(a.done)break;read+=a.value.byteLength;if(read>maxBytes){await reader.cancel();throw Error('limit')}text+=decoder.decode(a.value,{stream:true})}text+=decoder.decode();return text}catch(e){try{await reader.cancel()}catch{}throw e}}
// Only approved HTTPS hostnames, even after redirects; never trust arbitrary feed links.
export async function fetchOne(feed,fetcher=fetch){
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),8000);
 try{
  let url=articleURL(feed.url,feed);
  if(!url)throw Error('host not allowed');
  for(let hop=0;hop<3;hop++){
   const r=await fetcher(url,{method:'GET',redirect:'manual',headers:{Accept:'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9','User-Agent':'MadarKnowledge/1.1 (educational news index)'},signal:controller.signal});
   if(r.status>=300&&r.status<400){const loc=r.headers.get('location');const next=loc?articleURL(new URL(loc,url).href,feed):null;await r.body?.cancel();if(!next||next===url||hop===2)throw Error('redirect refused');url=next;continue}
   if(!r.ok){await r.body?.cancel();throw Error('not feed')}
   const xml=await boundedText(r);const items=parseFeed(xml,{...feed,url});return {id:feed.id,ok:items.length>0,items}
  }
  throw Error('redirect limit')
 }catch{return {id:feed.id,ok:false,items:[]}}finally{clearTimeout(timeout)}
}
const PHOTO_FOR=t=>/الفضاء|الفلك/.test(t)?'science':/البيئة|المناخ|الأرض/.test(t)?'plant':/التعليم|التربية/.test(t)?'education':'research';
function directoryFeed(x){
 const u=new URL(x.url),host=u.hostname;
 const hosts=[...new Set([host,host.startsWith('www.')?host.slice(4):'www.'+host])];
 return {id:x.id,name:x.title,url:x.url,hosts,country:x.country,region:x.region,category:x.topic,photo:PHOTO_FOR(x.topic),language:x.language,discover:true};
}
const FEED_HINTS=/application\/(?:rss|atom)\+xml|text\/xml/i;
const PAGE_LIMIT=950000;
function attr(tag,name){const m=new RegExp('(?:^|\\s)'+name+'\\s*=\\s*(?:"([^"]{0,2048})"|\x27([^\x27]{0,2048})\x27|([^\\s>]{1,2048}))','i').exec(tag);return m?clean(m[1]??m[2]??m[3]):''}
function discoveredURL(candidate,feed){return articleURL(candidate,feed)}
export function findFeedLinks(html,feed){
 const links=[]; for(const tag of html.match(/<link\b[^>]{0,3500}>/gi)||[]){if(!/\balternate\b/i.test(attr(tag,'rel'))||!FEED_HINTS.test(attr(tag,'type')))continue;const link=discoveredURL(attr(tag,'href'),feed);if(link&&!links.includes(link))links.push(link);if(links.length===2)break}
 return links;
}
async function getBoundedDocument(feed,url,fetcher=fetch){
 let safe=articleURL(url,feed);if(!safe)throw Error('host not allowed');const c=new AbortController();const t=setTimeout(()=>c.abort(),4200);
 try{for(let hop=0;hop<2;hop++){const response=await fetcher(safe,{method:'GET',redirect:'manual',headers:{Accept:'application/rss+xml, application/atom+xml, application/xml, text/xml, text/html;q=0.8'},signal:c.signal});if(response.status>=300&&response.status<400&&hop===0){const loc=response.headers.get('location');const next=loc?articleURL(new URL(loc,safe).href,feed):null;if(!next||next===safe)throw Error('redirect refused');safe=next;continue}if(!response.ok||response.status>=300)throw Error('unavailable');return {html:await boundedText(response,PAGE_LIMIT),url:safe}}throw Error('redirect limit')}finally{clearTimeout(t)}
}
function newsPageLink(html,feed){
 const parts=/^(?:news|newsroom|news-and-events|news-events|latest-news|press|press-releases|media|media-centre|media-center|actualites|actualités|noticias|notizie|novidades|aktuelles|nyheter|nieuws|berita|أخبار|اخبار|الأخبار|المركز-الإعلامي)$/i;
 for(const tag of html.match(/<a\b[^>]{0,2500}>/gi)||[]){const href=attr(tag,'href');if(!href)continue;const url=articleURL(href,feed);if(!url||url===feed.url)continue;try{const u=new URL(url);const part=decodeURIComponent(u.pathname).split('/').filter(Boolean).at(-1)||'';if(parts.test(part)&&u.pathname.length<160&&!u.search)return url}catch{}}
 return null
}
function newsCards(html,feed,now=Date.now()){
 const found=[];
 for(const m of html.matchAll(/<article\b[^>]{0,2048}>([\s\S]{1,40000}?)<\/article\s*>/gi)){if(found.length>=12)break;const b=m[1],tm=b.match(/<time\b[^>]{0,1800}>/i),hm=b.match(/<h[23]\b[^>]{0,1000}>([\s\S]{1,3000}?)<\/h[23]>/i);if(!tm||!hm)continue;const stamp=Date.parse(attr(tm[0],'datetime'));if(!Number.isFinite(stamp)||stamp>now+86400000||stamp<now-180*86400000)continue;const a=hm[1].match(/<a\b[^>]{0,2000}>/i);if(!a)continue;const url=articleURL(attr(a[0],'href'),feed),fullTitle=clean(hm[1]),title=fullTitle.slice(0,230);if(!url||title.length<6||!isRelevantNews({id:'feed-'+feed.id+'-',title:fullTitle,url,source:feed.name},{context:clean(b).slice(0,4000)}))continue;found.push({id:'feed-'+feed.id+'-'+hash(url),title,desc:makeExcerpt(extract(b,['p']),fullTitle)||'لم ينشر المصدر نبذة مختصرة؛ اقرأ التفاصيل في المصدر الأصلي.',excerpt:makeExcerpt(extract(b,['p']),fullTitle)||null,url,date:new Date(stamp).toISOString(),source:feed.name,country:feed.country,region:feed.region,category:feed.category,type:/التربية|التعليم/.test(feed.category)?'التعليم':/الأبحاث/.test(feed.category)?'الأبحاث':'العلوم',language:feed.language,photo:feed.photo,live:true})}
 return found
}
function newsFromStructuredData(html,feed,now=Date.now()){
 const found=[];let visited=0;
 function walk(o,depth=0){
  if(depth>12||++visited>1500||!o||typeof o!=='object'||found.length>=12)return;
  if(Array.isArray(o)){for(const x of o.slice(0,150))walk(x,depth+1);return}
  const kinds=Array.isArray(o['@type'])?o['@type']:[o['@type']];
  if(kinds.some(k=>typeof k==='string'&&/^(?:NewsArticle|ScienceArticle|ScholarlyArticle|ReportageNewsArticle|Article)$/.test(k.replace(/^https?:\/\/schema.org\//,'')))){
   const fullTitle=clean(o.headline||o.name||''),title=fullTitle.slice(0,230);
   const raw=typeof o.url==='string'?o.url:typeof o.mainEntityOfPage==='string'?o.mainEntityOfPage:o.mainEntityOfPage?.['@id'];
   const url=typeof raw==='string'?articleURL(raw,feed):null;
   const stamp=Date.parse(typeof o.datePublished==='string'?o.datePublished:'');
   const context=[o.description,o.articleSection,o.keywords].flat().filter(x=>typeof x==='string').map(clean).join(' ');
   if(title.length>4&&url&&isRelevantNews({id:'feed-'+feed.id+'-',title:fullTitle,url,source:feed.name},{context,sections:[o.articleSection].flat().filter(x=>typeof x==='string')})&&Number.isFinite(stamp)&&stamp<=now+86400000&&stamp>=now-180*86400000)found.push({id:'feed-'+feed.id+'-'+hash(url),title,desc:makeExcerpt(clean(o.description||''),fullTitle)||'لم ينشر المصدر نبذة مختصرة؛ اقرأ التفاصيل في المصدر الأصلي.',excerpt:makeExcerpt(clean(o.description||''),fullTitle)||null,url,date:new Date(stamp).toISOString(),source:feed.name,country:feed.country,region:feed.region,category:feed.category,type:/التربية|التعليم/.test(feed.category)?'التعليم':/الأبحاث/.test(feed.category)?'الأبحاث':'العلوم',language:feed.language,photo:feed.photo,live:true});
  }
  for(const v of Object.values(o).slice(0,80))if(v&&typeof v==='object')walk(v,depth+1);
 }
 for(const m of html.matchAll(/<script\b([^>]{0,2048})>([\s\S]*?)<\/script\s*>/gi)){if(attr(m[1],'type').toLowerCase()!=='application/ld+json'||m[2].length>200000)continue;try{walk(JSON.parse(m[2]))}catch{}if(found.length>=12)break}
 return found;
}
export async function checkSource(feed,fetcher=fetch){
 if(PAUSED_FEED_IDS.includes(feed.id))return {id:feed.id,ok:false,items:[],method:'سياسة التحرير',message:'إيقاف مسار الأخبار العامة'};
 if(!feed.discover){const r=await fetchOne(feed,fetcher);return {...r,method:'RSS',message:r.ok?'خلاصة صالحة':'الخلاصة غير متاحة أو لا تتضمن أخبارًا حديثة'}}
 let n=0;
 const boundedFetch=(url,opts)=>{if(++n>3)throw Error('request limit');return fetcher(url,opts)};
 try{
  const doc=await getBoundedDocument(feed,feed.url,boundedFetch);
  let f={...feed,url:doc.url};
  const rss=parseFeed(doc.html,f);if(rss.length)return {id:f.id,ok:true,items:rss,method:'RSS',message:'خلاصة صالحة'};
  const candidate=findFeedLinks(doc.html,f)[0];
  if(candidate&&n<3){const r=await fetchOne({...f,url:candidate},boundedFetch);if(r.ok)return {...r,method:'RSS',message:'خلاصة معلنة في موقع الجهة'}}
  const structured=newsFromStructuredData(doc.html,f);if(structured.length)return {id:f.id,ok:true,items:structured,method:'بيانات خبرية منظمة',message:'عناوين وتواريخ منشورة في بيانات الصفحة'};
  const page=newsPageLink(doc.html,f);
  if(page&&n<3){try{const d=await getBoundedDocument(f,page,boundedFetch);f={...f,url:d.url};let r=newsFromStructuredData(d.html,f);if(!r.length)r=newsCards(d.html,f);if(r.length)return {id:f.id,ok:true,items:r,method:'صفحة الأخبار الرسمية',message:'أخبار مؤرخة من صفحة الجهة'};const child=findFeedLinks(d.html,f)[0];if(child&&n<3){const feedResult=await fetchOne({...f,url:child},boundedFetch);if(feedResult.ok)return {...feedResult,method:'RSS',message:'خلاصة معلنة في صفحة أخبار الجهة'}}}catch{}}
  return {id:feed.id,ok:false,items:[],method:candidate?'RSS':'اكتشاف',message:candidate?'الخلاصة المعلنة فارغة أو غير متاحة':'لم تُكتشف خلاصة أو أخبار ذات تاريخ نشر'};
 }catch{return {id:feed.id,ok:false,items:[],method:'اكتشاف',message:'الموقع غير متاح آليًا أو يرفض الجلب'}}
}

export { FEEDS, directoryFeed, articleURL };
