import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {classifyNews,selectNewsVisuals,NEWS_IMAGES,OMAN_IMAGES} from '../web/assets/news-visuals.mjs';
import {parseFeed,fetchOne,findFeedLinks,checkSource,FEEDS,directoryFeed,articleURL} from './radar.mjs';
import {registry,sources} from './registry.mjs';
import {MODES,HUBS,getResourceProfile,resourceMode,resourcePriority,RESOURCE_PROFILE_COUNT} from '../web/assets/resource-details.mjs';
assert(sources.length>=170);assert(FEEDS.length>=13);assert.equal(registry.catalog.length-sources.length,151);
assert.equal(new Set(FEEDS.map(f=>f.id)).size,FEEDS.length);
for(const f of FEEDS){assert(articleURL(f.url,f));if(f.id.startsWith('source-'))assert(sources.some(s=>s.id===f.id));}
const rosterSize=FEEDS.length+sources.filter(s=>!FEEDS.some(f=>f.id===s.id)).length;
const f={id:'test',name:'Test',url:'https://science.example/',hosts:['science.example'],country:'x',region:'x',category:'العلوم',photo:'science',language:'إنجليزي',discover:true};
const iso=new Date().toISOString();const item=(url,title='Science discovery')=>'<item><title>'+title+'</title><link>'+url+'</link><pubDate>'+iso+'</pubDate></item>';
const rss='<rss>'+item('https://science.example/article')+'</rss>';
assert.equal(parseFeed(rss,f).length,1);
assert.equal(parseFeed('<html><body>'+rss+'</body></html>',f).length,0);
assert.equal(parseFeed('<rss>'+item('')+'</rss>',f).length,0);
assert.equal(parseFeed('<?xml version="1.0"?><?xml-stylesheet href="/style.xsl"?>'+rss,f).length,1);
assert.equal(parseFeed('<rss><item><title>Recent research</title><link>https://science.example/article</link><dc:date>'+iso.replace('T','\nT').replace('Z','\nZ')+'</dc:date></item></rss>',f).length,1);
let directCalls=0;
assert((await fetchOne(f,async(u)=>++directCalls===1?new Response(null,{status:302,headers:{Location:'/rss.xml'}}):new Response(rss))).ok);
assert.equal(directCalls,2);
assert(!(await fetchOne(f,async()=>new Response(null,{status:302,headers:{Location:'https://evil.example/'}}))).ok);
for(const bad of ['javascript:alert(1)','https://evil.example/article','http://science.example/article','https://science.example@evil.example/a','https://science.example:444/article','https://127.0.0.1/','https://science.example.evil.example/article'])assert.equal(parseFeed('<rss>'+item(bad)+'</rss>',f).length,0,bad);
assert.equal(parseFeed('<!DOCTYPE rss [<!ENTITY x SYSTEM "file:///etc/passwd">]>'+rss,f).length,0);assert.equal(parseFeed('<rss>'+'a'.repeat(1600001)+'</rss>',f).length,0);
assert.deepEqual(findFeedLinks('<link rel="alternate" type="application/rss+xml" href="/rss.xml"><link rel="alternate" type="application/atom+xml" href="https://evil.example/feed">',f),['https://science.example/rss.xml']);
let seen=[];const r=await checkSource(f,async(u,opts)=>{seen.push(u);assert.equal(opts.redirect,'manual');return u.endsWith('/rss.xml')?new Response(rss,{headers:{'Content-Type':'application/rss+xml'}}):new Response('<link rel="alternate" type="application/rss+xml" href="/rss.xml">')});assert(r.ok);assert.equal(seen.length,2);
seen=[];const bad=await checkSource(f,async(u)=>{seen.push(u);return new Response(null,{status:302,headers:{Location:'https://evil.example/'}})});assert(!bad.ok);assert.equal(seen.length,1);
const news=await checkSource(f,async(u)=>u.endsWith('/news')?new Response('<article><time datetime="'+iso+'"></time><h2><a href="/news/discovery">New Science Discovery</a></h2></article>'):new Response('<a href="/news">News</a>'));assert(news.ok);
const js=await readFile('web/app.js','utf8');assert(!/\.innerHTML|\.outerHTML|document\.write\(|\beval\(|new Function\(/.test(js));assert(js.includes("fetchJSON('./data/news.json'"));assert(js.includes("fetchJSON('./data/catalog.json'"));assert(!js.includes('تعذّر الرصد'));
const html=await readFile('web/index.html','utf8');assert(!html.includes('src="/app.js"'));assert(html.includes('Content-Security-Policy'));
const data=JSON.parse(await readFile('data/news.json','utf8'));assert(data.meta.total>=183&&data.meta.total<=rosterSize);assert(data.items.every(x=>x.url.startsWith('https://')));
// Photos must reflect explicit headline evidence, never a generic publisher image.
assert.equal(classifyNews({title:'US storms leave thousands without power'}),'weather');
assert.equal(classifyNews({title:'100 million crabs on Christmas Island'}),'marine');
assert.equal(classifyNews({title:'منطقة تشكل النجوم والمجرات'}),'astronomy');
assert.equal(classifyNews({title:'العواصف والفيضانات في المنطقة'}),'weather');
assert.equal(classifyNews({title:'معلمون يتحدثون عن التعليم المدرسي'}),'education');
assert.equal(classifyNews({title:'يحذر علماء من سرطان البحر'}),'marine');
const visualCases=[{title:'Storm warnings',id:'1'},{title:'Another storm',id:'2'},{title:'Galaxies discovered',id:'3'},{title:'Unrelated headline',category:'العلوم العامة',id:'4'}];
const visuals=selectNewsVisuals(visualCases);
assert.equal(visuals[0].image,'weather');assert.equal(visuals[1].image,null);assert.equal(visuals[2].image,'astronomy');assert.equal(visuals[3].image,null);
assert.equal(selectNewsVisuals([{title:'General headline',category:'العلوم والتقنية'}])[0].image,null);
assert.equal(NEWS_IMAGES.length,18);
for(const name of NEWS_IMAGES)assert((await stat('web/assets/news/'+name+'.webp')).size>1000);
assert((await stat('web/assets/opportunity-oman.webp')).size>1000);
assert(html.includes('type="module"'));
for(const name of OMAN_IMAGES)assert((await stat('web/assets/news/'+name+'.webp')).size>1000);
const oman=selectNewsVisuals([{id:'oman-1',country:'عُمان',title:'تكريم المشاريع العلمية للطلبة'},{id:'oman-2',country:'عُمان',title:'احتفاء بالابتكار الطلابي'}]);
assert(oman.every(v=>v.image.startsWith('oman-')));assert.notEqual(oman[0].image,oman[1].image);
const learningResources=registry.catalog.filter(x=>HUBS[x.kind]);
assert.equal(learningResources.length,RESOURCE_PROFILE_COUNT);
assert.equal(RESOURCE_PROFILE_COUNT,67);
for(const r of learningResources){const p=getResourceProfile(r);assert(p&&p.description.length>50&&p.activity.length>20&&p.teacher.length>20&&p.setup.length>3,r.title);assert(MODES[p.mode]);assert(HUBS[r.kind].includes(resourceMode(r)));assert((await stat('web/assets/'+p.image+'.webp')).size>1000)}
assert.equal(resourcePriority(learningResources.find(x=>x.title==='Science Buddies')),0);
assert.equal(getResourceProfile(learningResources.find(x=>x.title==='Science Buddies')).mode,'project');
const css=await readFile('web/app.css','utf8');
assert(html.includes('viewport-fit=cover'));assert(html.includes('id="mobileMenu"'));assert(html.includes('aria-controls="nav"'));
assert(html.includes('id="filterOptions"'));assert(html.includes('aria-controls="filterOptions"'));
assert(js.includes('new AbortController()'));assert(!js.includes('signal:AbortSignal.timeout('));assert(js.includes('function closeDetailDialog'));
assert(css.includes('@media(max-width:1050px)'));assert(css.includes('@media(max-width:600px)'));assert(css.includes('safe-area-inset-left'));
assert(css.includes('.nav.menu-open .nav-inner'));assert(css.includes('.filters:not(.filters-open) .filter-options'));
console.log('PASS: source registry, URL policy, XML, redirect limits, official-feed discovery, safe DOM, Pages-relative resources and CSP.');

// News editorial policy: actual title evidence, exclusion overrides, multilingual and fail-closed.
const {reviewNews,isRelevantNews,filterNews,NEWS_POLICY_VERSION}=await import('../web/assets/news-policy.mjs');
const safeArticle=title=>({title,url:'https://science.example/news/article'});
const rejected=[
 'حزب الله العراقي يتبنى هجوماً بمسيّرات استهدفت الكويت',
 'محبو هاري بوتر والنقاد يُدلون بآرائهم حول المسلسل التلفزيوني الجديد',
 'الجيش السوداني يُعلن صد هجمات من قوات الدعم السريع انطلاقاً من إثيوبيا، ومصر تدين انتهاك حدود السودان',
 'الجيش يختبر تقنية الذكاء الاصطناعي في الحرب','الملك تشارلز يتحدث عن التكنولوجيا',
 'Army develops AI drone technology for combat','Scientists research missile technology for military use',
 'Harry Potter television series uses new technology','Unknown general headline','Celebrity discusses AI technology',
 'El ejército desarrolla tecnología para la guerra','L’armée développe une technologie militaire',
 'Neue Technologie für den Krieg','Армия тестирует новую технологию','军事人工智能技术研究',
 'Tentera menguji teknologi baharu','Tecnologia para a guerra','Tecnologia militare e ricerca',
 '新しい軍事技術の研究','군사 인공지능 연구','युद्ध में नई तकनीक'
];
const allowed=[
 'تطوير روبوت تعليمي جديد','اكتشاف بحثي في حماية النباتات','جزيئات جديدة لدراسة الطاقة الشمسية',
 'Scientists create a new solar cell','Students build robots for a science fair','A new quantum physics discovery',
 'Científicos descubren nuevas bacterias','Des chercheurs développent un laboratoire de physique',
 'Forschende entwickeln neue Solarzellen','Студенты разработали новый робот','科学家开发新型太阳能电池',
 'Pelajar membina robot untuk pendidikan','Pesquisa sobre energia renovável','Nuova ricerca in fisica quantistica',
 '新しい物理学の研究','과학 연구와 교육','वैज्ञानिक अनुसंधान और शिक्षा'
];
for(const title of rejected)assert(!isRelevantNews(safeArticle(title)),title);
for(const title of allowed)assert(isRelevantNews(safeArticle(title)),title);
assert(!isRelevantNews({...safeArticle('New technology'),url:'https://science.example/news/politics/123'}));
assert(!isRelevantNews(safeArticle('A promising scientific discovery'),{context:'Military research into weapons'}));
assert(!isRelevantNews(safeArticle('Scientific discovery'),{sections:['Entertainment']}));
assert(!isRelevantNews({...safeArticle('Scientific discovery'),id:'feed-bbcar-example'}));
assert(!isRelevantNews({...safeArticle('General announcement'),category:'العلوم العامة'}));
assert.equal(filterNews([...allowed.map(safeArticle),...rejected.map(safeArticle)]).items.length,allowed.length);
const unsafeRss='<rss>'+item('https://science.example/war','Research into military weapons')+item('https://science.example/article','Harry Potter television series')+item('https://science.example/article2','Unknown headline')+item('https://science.example/valid','New physics discovery')+'</rss>';
assert.equal(parseFeed(unsafeRss,f).length,1);
const rssDisguised='<rss><item><title>New technology</title><link>https://science.example/new</link><pubDate>'+iso+'</pubDate><description>Military weapons research</description></item></rss>';
assert.equal(parseFeed(rssDisguised,f).length,0);
const rssSection='<rss><item><title>New technology</title><link>https://science.example/new</link><pubDate>'+iso+'</pubDate><category>Entertainment</category></item></rss>';
assert.equal(parseFeed(rssSection,f).length,0);
const maliciousStructured=await checkSource(f,async()=>new Response('<script type="application/ld+json">'+JSON.stringify({'@type':'NewsArticle',headline:'New technology',url:'https://science.example/entry',datePublished:iso,articleSection:'Politics'})+'</script>'));
assert(!maliciousStructured.ok);
assert(js.includes("if(!isRelevantNews(i))return false"));
assert((await readFile('scripts/refresh-news.mjs','utf8')).includes('filterNews(previous.items)'));
assert((await readFile('scripts/build-pages.mjs','utf8')).includes('filterNews(json.items)'));
assert(NEWS_POLICY_VERSION.startsWith('strict-'));
console.log('PASS: strict multilingual editorial policy, denied topics, section and summary vetoes, RSS/JSON-LD, stale snapshots and publication safeguards.');

// Opportunity and digital-library profiles, images, category filtering and date semantics.
const {DISCOVERY_PROFILE_COUNT,DISCOVERY_HUBS,DISCOVERY_MODES,getDiscoveryProfile,matchesDiscoveryMode,compareDiscovery,deadlineStatus,todayInOman}=await import('../web/assets/discovery-details.mjs');
const discovered=registry.catalog.filter(x=>DISCOVERY_HUBS[x.kind]);
assert.equal(DISCOVERY_PROFILE_COUNT,26);assert.equal(discovered.length,26);
assert.equal(discovered.filter(x=>x.kind==='opportunity').length,18);assert.equal(discovered.filter(x=>x.kind==='visual').length,8);
const coverImages=new Set();
for(const item of discovered){
 const profile=getDiscoveryProfile(item);assert(profile,item.title);assert(DISCOVERY_MODES[profile.mode]);assert(DISCOVERY_HUBS[item.kind].modes.includes(profile.mode));
 assert(profile.description.length>50&&profile.audience.length>5&&profile.activity.length>30&&profile.setup.length>30,item.title);
 assert((await stat('web/assets/'+profile.image+'.webp')).size>1000,item.title);
 assert(!coverImages.has(profile.image),'Repeated cover: '+item.title);coverImages.add(profile.image);
 assert(matchesDiscoveryMode(item,profile.mode));assert(matchesDiscoveryMode(item,'all'));
}
const opportunities=discovered.filter(x=>x.kind==='opportunity'),dated=opportunities.filter(x=>matchesDiscoveryMode(x,'dated'));
assert.equal(dated.length,3);assert.equal(opportunities.filter(x=>matchesDiscoveryMode(x,'oman')).length,2);
assert.equal(todayInOman(new Date('2026-12-25T22:00:00Z')),'2026-12-26');
const upcoming=[...opportunities].sort((a,b)=>compareDiscovery(a,b,'2026-12-26'));
assert(upcoming[0].title.includes('Pitch Night'));assert(upcoming[1].title.includes('جامعة صحار'));assert(upcoming[2].title.includes('Junior Innovators'));
assert.equal(deadlineStatus(upcoming[0],'2027-01-29'),'elapsed');assert.equal(deadlineStatus(upcoming[0],'2027-01-28'),'today');
assert.equal(deadlineStatus(opportunities.find(x=>x.title==='FIRST'),'2026-12-26'),'unknown');
const later=[...opportunities].sort((a,b)=>compareDiscovery(a,b,'2027-07-01'));assert.equal(deadlineStatus(later[0],'2027-07-01'),'unknown');assert.equal(deadlineStatus(later.at(-1),'2027-07-01'),'elapsed');
assert.equal(getDiscoveryProfile(discovered.find(x=>x.title==='NASA Image Library')).mode,'space');
assert(js.includes('renderDiscoveryCard')&&js.includes('renderDiscoveryHub')&&js.includes('matchesDiscoveryMode(i,activityFilter)'));
assert(html.includes('المكتبة الرقمية'));assert(css.includes('.discovery-card .discovery-art.card-thumb'));
console.log('PASS: 26 discovery profiles, distinctive appropriate local images, accessible categories, date order and expired-date states.');

// Every registered source has a reviewed identity and a locally bundled, context-matched photograph.
const {SOURCE_MODES,SOURCE_IMAGE_PATHS,CURATED_SOURCE_COUNT,getSourceProfile,selectSourceVisuals,sourceDomain}=await import('../web/assets/source-visuals.mjs');
const sourceVisuals=selectSourceVisuals(sources);
assert.equal(sourceVisuals.length,sources.length);
assert(CURATED_SOURCE_COUNT>=234);
for(const [j,source] of sources.entries()){
 const v=sourceVisuals[j];assert(v?.curated,source.title);assert.equal(v.domain,new URL(source.url).hostname.replace(/^www\./,''));
 assert(SOURCE_MODES[v.category]);assert(v.images.includes(v.image));assert(!v.image.includes('://'));assert((await stat('web/assets/'+v.image+'.webp')).size>1000);
}
for(const image of SOURCE_IMAGE_PATHS)assert((await stat('web/assets/'+image+'.webp')).size>1000);
const localSource=title=>sources.find(x=>x.title===title);
assert.equal(getSourceProfile(localSource('جامعة السلطان قابوس')).category,'omanCampus');
assert.equal(getSourceProfile(localSource('CERN')).category,'physics');
assert.equal(getSourceProfile(localSource('NASA')).category,'orbit');
assert.equal(getSourceProfile(localSource('World Robot Olympiad')).category,'competition');
assert.equal(getSourceProfile(localSource('WHO')).category,'health');
assert.equal(getSourceProfile(localSource('IEA')).category,'energy');
assert.equal(getSourceProfile({kind:'news'}),null);
assert.equal(sourceDomain('javascript:alert(1)'),'');assert.equal(sourceDomain('https://user@example.com/'),'');
assert.equal(getSourceProfile({kind:'source',title:'New University',url:'https://example.edu/',topic:'العلوم'}).category,'campus');
assert(new Set(sourceVisuals.slice(0,24).map(v=>v.image)).size>=15);
assert(js.includes('renderSourceCard')&&js.includes('selectCardsVisuals(visible)')&&js.includes("image.loading='lazy'"));
assert(css.includes('.source-card .source-art.card-thumb'));assert(html.includes("img-src 'self'"));
console.log('PASS: '+sources.length+' source identities, curated categories, diverse local photographs, safe links and responsive source cards.');

// Section-wide allocation, cultural replacements, and bounded source descriptions.
const {selectCardsVisuals,ALL_VISUAL_PATHS,GENERIC_PROFILE_COUNT,STUDENT_REPLACEMENTS}=await import('../web/assets/catalog-visuals.mjs');
assert.equal(GENERIC_PROFILE_COUNT,58);
for(const p of ALL_VISUAL_PATHS)assert((await stat('web/assets/'+p+'.webp')).size>1000,p);
const families=[...registry.catalog.filter(i=>i.kind==='family'),...registry.catalog.filter(i=>i.kind==='study')];
assert.equal(families.length,19);assert(selectCardsVisuals(families).every(v=>v.path));
for(const k of ['study','family','teacher','research','opportunity','visual','lab','innovation','source']){
 const items=registry.catalog.filter(i=>i.kind===k),plans=selectCardsVisuals(items),photos=plans.map(v=>v.path).filter(Boolean);
 assert.equal(new Set(photos).size,photos.length,k);assert(plans.every(v=>v.identity),k);
 for(const photo of photos){assert(!Object.hasOwn(STUDENT_REPLACEMENTS,photo),photo);assert((await stat('web/assets/'+photo+'.webp')).size>1000,photo)}
 if(['teacher','opportunity','visual','innovation','research'].includes(k))assert.equal(photos.length,items.length,k);
 console.log('Visual review:',k,items.length,'cards,',photos.length,'distinct photographs');
}
const {makeExcerpt,feedRestricted}=await import('./news-excerpt.mjs');
assert.equal(makeExcerpt('Science discovery','Science discovery'),'');
assert.equal(makeExcerpt('<script>alert(1)</script>'),'');
const sample='Researchers measured how light affects photosynthesis in leaves using calibrated sensors and compared the readings across multiple experimental groups with three separate controls in the laboratory.';
const excerpt=makeExcerpt(sample);
assert(excerpt.endsWith('…'));assert(excerpt.split(/\s+/).length<=22);assert([...excerpt].length<=206);
assert(!makeExcerpt('<p>'+sample+'</p> https://example.org/').includes('<'));
const sourceRss='<rss><channel><item><title>Photosynthesis research using sensors</title><link>https://science.example/article</link><pubDate>'+iso+'</pubDate><description>'+sample+'</description></item></channel></rss>';
assert.equal(parseFeed(sourceRss,f)[0].excerpt,excerpt);
assert(feedRestricted('<rss>For personal use only</rss>'));assert.equal(parseFeed(sourceRss.replace('<channel>','<channel><copyright>For personal use only</copyright>'),f).length,0);
const {VERIFIED_FEEDS}=await import('./verified-feeds-v8.mjs');
assert.equal(VERIFIED_FEEDS.length,26);
assert(VERIFIED_FEEDS.every(v=>FEEDS.some(x=>x.id===v.id)&&sources.some(s=>s.id===v.id)&&articleURL(v.url,v)));
assert(!isRelevantNews({title:'Artificial intelligence study',excerpt:'An armed military attack and combat operations.',url:'https://science.example/a'}));
console.log('PASS: section-wide images, Omani illustrations, unique assignment, verified source endpoints and short original-language excerpts.');
assert.equal(makeExcerpt("These mismatches have surprising consequences. ScienceAlert stories are written, fact-checked, and edited by humans, never generated by AI."),'');
assert.equal(makeExcerpt("You could start right now. ScienceAlert stories are written, fact-checked, and edited by humans."),'');
assert.equal(classifyNews({title:"Earth's Seasons Are Strangely Out of Sync, Scientists Detect From Space"}),'earth');
