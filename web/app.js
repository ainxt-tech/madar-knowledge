'use strict';
import {isRelevantNews} from './assets/news-policy.mjs';
import {DISCOVERY_MODES,DISCOVERY_HUBS,getDiscoveryProfile,matchesDiscoveryMode,compareDiscovery,deadlineStatus} from './assets/discovery-details.mjs';
import {makeExcerpt} from './assets/news-excerpt.mjs';
import {selectCardsVisuals,homePhotos} from './assets/catalog-visuals.mjs';
import {MODES,HUBS,getResourceProfile,resourceMode,resourcePriority} from './assets/resource-details.mjs';
const byId=id=>document.getElementById(id);
// The timer works on Safari/Android versions that predate AbortSignal.timeout().
async function fetchJSON(path,timeout=25000){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
 try{const response=await fetch(path,{headers:{Accept:'application/json'},signal:controller.signal,cache:'no-cache'});if(!response.ok)throw Error('تعذّر التحميل');return await response.json()}finally{clearTimeout(timer)}
}
const filterIds=['filterTopic','filterRegion','filterCountry','filterLanguage','filterAccess'];
function setMobileMenu(open){const nav=document.querySelector('.nav'),b=byId('mobileMenu');nav.classList.toggle('menu-open',open);b.setAttribute('aria-expanded',String(open))}
function setFilterPanel(open){byId('filters').classList.toggle('filters-open',open);byId('filterToggle').setAttribute('aria-expanded',String(open))}
function updateFilterToggle(){const n=filterIds.filter(id=>byId(id).value).length;byId('filterToggleText').textContent=n?'الفلاتر ('+n+')':'الفلاتر'}
let dialogFocus=null;
function restoreDialogFocus(){const target=dialogFocus;dialogFocus=null;if(target&&target.isConnected)target.focus()}
function openDetailDialog(d){
 if(d.open||d.hasAttribute('open'))return;
 dialogFocus=document.activeElement;
 if(typeof d.showModal==='function')d.showModal();
 else{d.classList.add('dialog-fallback');d.setAttribute('open','');d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');document.body.classList.add('dialog-fallback-open');byId('closeDialog').focus()}
}
function closeDetailDialog(){const d=byId('detailDialog');if(!d.open&&!d.hasAttribute('open'))return;if(typeof d.close==='function')d.close();else{d.removeAttribute('open');document.body.classList.remove('dialog-fallback-open');restoreDialogFocus()}}

const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=String(txt);return e};
const append=(parent,...children)=>{for(const child of children) if(child)parent.append(child);return parent};
const safeURL=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null}catch{return null}};
const external=(text,url,cls='subtle-btn')=>{const href=safeURL(url);if(!href)return el('span','notice','رابط غير صالح');const a=el('a',cls,text);a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.referrerPolicy='no-referrer';return a};
const routeLink=(text,route,cls='subtle-btn')=>{const a=el('a',cls,text);a.href='#'+route;return a};
const btn=(text,cls,fn)=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b};
const pictures=new Set(['science','lab','research','innovation','opportunity','oman','visual','education','plant']);
const sprite=(name,cls)=>el('div','sprite '+(pictures.has(name)?name:'science')+' '+cls);
// Shared visual cover for every card: a local photo or a unique contextual title graphic.
function cardArt(item,visual,cls,options={}){
 const v=visual||selectCardsVisuals([item])[0],art=el('div','news-art universal-art '+cls+' tone-'+v.palette);
 const graphic=()=>{art.classList.add('news-graphic');art.replaceChildren(append(el('div','art-copy'),el('span','art-topic',options.label||v.label),el('span','art-identity',item.title),el('span','art-source',item.source||v.domain||item.country||'مدار المعرفة')),el('span','art-mark',options.mark||v.mark||'◈'))};
 art.setAttribute('aria-hidden','true');
 if(v.path){const img=el('img','news-picture');img.src='./assets/'+v.path+'.webp';img.alt='';img.decoding='async';if(cls!=='feature-image')img.loading='lazy';img.addEventListener('error',graphic,{once:true});art.append(img);if(cls.includes('card-thumb'))art.append(el('span','art-caption','صورة توضيحية'))}
 else graphic();
 return art
}
const newsArt=(item,visual,cls)=>cardArt(item,visual,cls);
function newsDescription(i){const p=el('p','news-excerpt',i.excerpt||i.desc||'اقرأ التفاصيل في المصدر الأصلي.');if(i.excerpt)p.dir='auto';const block=el('div','news-excerpt-block');if(i.excerpt)block.append(el('small','excerpt-label','نبذة قصيرة من المصدر · باللغة الأصلية'));block.append(p);return block}
const homeReserved=Object.values(homePhotos);
function homeMedia(){const items=getFeed().slice(0,10);if(!items.length)return {item:null,others:[],art:[]};const ix=((featured%items.length)+items.length)%items.length;const item=items[ix],others=items.filter((_,j)=>j!==ix).slice(0,3);return {item,others,art:selectCardsVisuals([item,...others],homeReserved)}}
const worlds=[
 ['radar','science','◉','المرصد العالمي','أخبار العلوم والتعليم والتطورات الحديثة'],
 ['lab','lab','⌬','المختبر العالمي','تجارب ومحاكاة ومختبرات عن بُعد'],
 ['research','research','◈','الأبحاث','دراسات علمية وتربوية وبيانات'],
 ['innovation','innovation','✦','الابتكار','اختراعات ومشاريع طلابية ملهمة'],
 ['opportunity','opportunity','▣','الفرص والفعاليات','مسابقات ومنح ومؤتمرات وورش'],
 ['oman','oman','◆','عُمان','المستجدات والابتكارات المحلية'],
 ['visual','visual','▤','المكتبة الرقمية','متاحف ونماذج ومعارض افتراضية']
];
const specs={
 radar:['المرصد العالمي','مستجدات علمية وتربوية من المصادر الأصلية، مع فصل اللقطة التحريرية عن النتائج التي تصل من خلاصات الرصد.','علوم، تعليم، أبحاث'],
 lab:['المختبر العالمي','تجارب ومحاكاة من منصات عالمية. اختر تخصصًا لتصل إلى التجربة أو الأداة المناسبة.','جرّب واستكشف'],
 research:['عالم الأبحاث','اكتشف قواعد بيانات ومجلات وأبحاثًا وموارد علمية؛ لا تُعد الأوراق الأولية جميعها دراسات محكّمة.','الأبحاث والبيانات'],
 innovation:['عالم الابتكار','أفكار المشاريع والتصميم والهندسة والبرمجة والمشاركة في العلم الحقيقي.','المشاريع والاختراعات'],
 opportunity:['الفرص والفعاليات','اكتشف المسابقات والأولمبيادات والمنح والمؤتمرات العلمية والتربوية. ابدأ بالمواعيد المعلنة ثم استكشف الجهات المنظمة.','دليل الفرص'],
 oman:['عُمان في مدار المعرفة','المؤسسات العلمية والتعليمية والابتكار والبيئة في سلطنة عُمان.','المعرفة المحلية'],
 visual:['المكتبة الرقمية','استكشف المتاحف والمعارض والصور العلمية والنماذج ثلاثية الأبعاد، ووظّف المقتنيات الرقمية في التعلم.','استكشف بصريًا'],
 teacher:['عالم المعلم','أدلة وممارسات وأفكار وأدوات تدريس ومختبرات مناسبة لتطوير التعلم.','التدريس والتطوير المهني'],
 student:['عالم الطالب','تعلم بنفسك، جرّب العلوم، طوّر مهارات المذاكرة، واكتشف مشروعك القادم.','التعلم والاستكشاف والابتكار'],
 educator:['عالم التربوي','أبحاث وأدلة ومراكز معرفية وسياسات ومصادر تطوير مهني.','البحث والتطوير التربوي'],
 family:['عالم الأسرة','موارد تساعد الأسرة في التعلم الذاتي والتربية الرقمية ودعم مواهب الأبناء.','ولي الأمر'],
 sources:['دليل المصادر العالمية','مصادر مرشحة موزعة عبر مناطق العالم. ليست جميعها متصلة بالرصد الآلي بعد؛ الوصول والحقوق والمجانية يخضعان لشروط كل جهة.','تغطية عالمية مفتوحة'],
 favorites:['المفضلة','المواد والمصادر التي حفظتها في هذا المتصفح فقط. لا نطلب تسجيل الدخول.','اختياراتك'],
 search:['نتائج البحث','ابحث في المستجدات والموارد والخدمات والجهات المعرفية من مكان واحد.','البحث الموحد'],
 explore:['مستكشف المعرفة','ابدأ بالشيء الذي تريد إنجازه، ثم اختر التخصص واللغة.','اختر هدفك'],
 digest:['حصاد المعرفة','مختارات تحريرية من الأخبار الحالية في اللقطة، ومعها مصادر للفرص والمختبرات والتعلم.','مختارات المعرفة'],
 about:['عن مَدار المعرفة','مرصد معرفي عالمي ينطلق من سلطنة عُمان ويطل على العالم.','الرؤية والرسالة'],
 privacy:['الخصوصية والأمان','بنية خفيفة مصممة لتقليل المخاطر الأمنية وحماية خصوصية المجتمع التعليمي.','الأمان والخصوصية']
};
const catLabel={lab:'مختبر ومحاكاة',innovation:'ابتكار ومشاريع',research:'أبحاث وبيانات',teacher:'أدوات وممارسات',study:'مذاكرة وتعلّم',visual:'مكتبة رقمية',family:'الأسرة',opportunity:'مصدر للفرص',source:'مصدر معرفي',news:'خبر علمي'};
const picMap={lab:'lab',innovation:'innovation',research:'research',teacher:'education',study:'education',visual:'visual',family:'education',opportunity:'opportunity',source:'science'};
let catalog=[],snapshot=[],live=[],all=[],newsFeed=[],base=[],filtered=[],shown=24,featured=0,route='home',pendingSearch='',goals='lab',topicOverride='',feedState='loading',feedMeta=null,loading=false,activityFilter='all';
let favorites=new Set();
try{const a=JSON.parse(localStorage.getItem('madar-favorites-v1')||'[]');if(Array.isArray(a))favorites=new Set(a.filter(x=>typeof x==='string'&&x.length<=200).slice(0,500))}catch{}
const normal=s=>String(s??'').normalize('NFKD').replace(/[\u064B-\u065F\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').toLowerCase();
const dateLabel=value=>{try{const d=new Date(value);return Number.isFinite(+d)?new Intl.DateTimeFormat('ar-OM',{year:'numeric',month:'short',day:'numeric',timeZone:'Asia/Muscat'}).format(d):'تاريخ غير محدد'}catch{return 'تاريخ غير محدد'}};
const timeLabel=value=>{try{const d=new Date(value);return value&&Number.isFinite(+d)?new Intl.DateTimeFormat('ar-OM',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Muscat'}).format(d):'لم يُفحص بعد'}catch{return 'لم يُفحص بعد'}};
const safeData=a=>Array.isArray(a)?a.filter(i=>i&&typeof i.id==='string'&&typeof i.title==='string'&&safeURL(i.url)):[];
const getFeed=()=>newsFeed;
const newsRecord=n=>({...n,kind:'news',topic:n.category||'العلوم العامة',region:n.region||({'عُمان':'العالم العربي','البرازيل':'أمريكا اللاتينية','الصين':'آسيا','اليابان':'آسيا','الولايات المتحدة':'أمريكا الشمالية','سويسرا':'أوروبا','أوروبا / اليابان':'دولي'}[n.country]||'دولي'),language:n.language||'عربي',access:'حسب المصدر'});
function updateAll(){const urls=new Set(),titles=new Set();newsFeed=[...live,...snapshot].map(i=>{if(!i.excerpt)return i;const excerpt=makeExcerpt(i.excerpt,i.title);return {...i,excerpt:excerpt||null,desc:excerpt||'اقرأ التفاصيل في المصدر الأصلي.'}}).filter(i=>{if(!isRelevantNews(i))return false;const title=normal(i.title);if(urls.has(i.url)||titles.has(title))return false;urls.add(i.url);titles.add(title);return true}).sort((a,b)=>(b.date||'').localeCompare(a.date||''));all=[...newsFeed.map(newsRecord),...catalog]}
function updateFav(){byId('favCount').textContent=favorites.size}
function toggleSave(item){if(favorites.has(item.id))favorites.delete(item.id);else if(favorites.size<500)favorites.add(item.id);try{localStorage.setItem('madar-favorites-v1',JSON.stringify([...favorites]))}catch{}updateFav();if(route!=='home'){if(route==='favorites')setBase();renderResults()}else renderFeature()}
function favControl(i){const saved=favorites.has(i.id);const b=btn(saved?'★':'☆','save-btn'+(saved?' saved':''),()=>{toggleSave(i);const now=favorites.has(i.id);b.textContent=now?'★':'☆';b.classList.toggle('saved',now);b.setAttribute('aria-label',now?'إزالة من المفضلة':'حفظ في المفضلة');b.setAttribute('aria-pressed',String(now))});b.setAttribute('aria-label',saved?'إزالة من المفضلة':'حفظ في المفضلة');b.setAttribute('aria-pressed',String(saved));return b}
function renderWorlds(){const root=byId('worlds');root.replaceChildren();for(const [r,p,s,t,d] of worlds){const a=el('a','world-card');a.href='#'+r;const photo=el('div','world-photo home-world-photo');const img=el('img','news-picture');img.src='./assets/'+homePhotos[r]+'.webp';img.alt='';img.loading='lazy';img.decoding='async';photo.append(img);photo.setAttribute('aria-hidden','true');append(a,photo,append(el('div','world-copy'),el('div','world-symbol',s),el('b','',t),el('p','',d)));root.append(a)}}
function renderFeature(){const root=byId('feature');root.replaceChildren();const items=getFeed().slice(0,10); if(!items.length){append(root,append(el('div','feature-content'),el('h2','','أخبار العالم العلمي'),el('p','','جارٍ إعداد المحتوى أو لم يتوفر بعد.')));return}const index=((featured%items.length)+items.length)%items.length;const media=homeMedia(),i=media.item,visual=media.art[0];append(root,newsArt(i,visual,'feature-image'),el('div','feature-gradient'));const copy=el('div','feature-content');append(copy,el('span','chip',i.category),el('h2','',i.title),el('p','',i.excerpt||i.desc),append(el('div','feature-meta'),el('span','',i.source),el('span','','•'),el('span','',dateLabel(i.date)),el('span','',visual.path?'صورة توضيحية':'تصنيف بصري')),btn('اقرأ التفاصيل','primary-btn',()=>showDetail(newsRecord(i))));root.append(copy);const dots=el('div','dots');for(let j=0;j<items.length;j++){const b=btn('','dot'+(j===index?' active':''),()=>{featured=j;renderFeature();renderHeadlines()});b.setAttribute('aria-label','عرض الخبر '+(j+1));b.setAttribute('aria-pressed',String(j===index));dots.append(b)};const controls=el('div','feature-buttons');const prev=btn('‹','circle-button',()=>{featured=index-1;renderFeature();renderHeadlines()});prev.setAttribute('aria-label','الخبر السابق');const next=btn('›','circle-button',()=>{featured=index+1;renderFeature();renderHeadlines()});next.setAttribute('aria-label','الخبر التالي');append(controls,prev,next);append(root,dots,controls)}
function renderHeadlines(){const root=byId('headlines');root.replaceChildren();const media=homeMedia(),items=media.others,visuals=media.art.slice(1);for(let j=0;j<items.length;j++){const i=items[j],b=btn('','headline',()=>showDetail(newsRecord(i)));append(b,newsArt(i,visuals[j],'thumb'),append(el('span'),el('b','',i.title),el('small','',i.source+' · '+dateLabel(i.date))));root.append(b)}if(!root.children.length)root.append(el('p','notice','لا توجد أخبار متاحة الآن.'));const stat=byId('feedStatus');if(feedState==='loading')stat.textContent='جارٍ قراءة آخر تحديث…';else if(feedMeta?.scheduled)stat.textContent='آخر فحص: '+timeLabel(feedMeta.checkedAt)+' • '+feedMeta.checked+' / '+feedMeta.total+' مسارات فُحصت';else if(feedMeta?.ok>0)stat.textContent='الرصد: '+feedMeta.ok+' من '+feedMeta.total+' مصادر • '+timeLabel(feedMeta.checkedAt);else stat.textContent='اللقطة التحريرية: 25 ديسمبر 2026 • لا توجد نتائج آلية جديدة الآن'}
function setCounts(){const ss=catalog.filter(i=>i.kind==='source');byId('sourceNumber').textContent=ss.length;byId('resourceNumber').textContent=catalog.length-ss.length;byId('countryNumber').textContent=new Set(ss.map(x=>x.country).filter(x=>x!=='دولي')).size}
const getRoute=()=>{const x=location.hash.slice(1);return Object.prototype.hasOwnProperty.call(specs,x)||x==='home'?x:'home'};
function pickRoute(r){if(location.hash==='#'+r){openPage(r)}else location.hash=r}
function goTopic(topic,group='explore'){goals='lab';topicOverride=topic;pickRoute(group)}
function chooseBase(){switch(route){case 'radar':return all.filter(i=>i.kind==='news');case 'lab':case 'visual':case 'innovation':case 'opportunity':return catalog.filter(i=>i.kind===route);case 'research':return all.filter(i=>i.kind==='research'||i.kind==='news'&&i.type==='الأبحاث');case 'oman':return all.filter(i=>i.country==='عُمان');case 'teacher':return catalog.filter(i=>['teacher','lab'].includes(i.kind));case 'student':return catalog.filter(i=>['study','lab','innovation'].includes(i.kind));case 'educator':return all.filter(i=>i.kind==='teacher'||i.kind==='research'||i.kind==='news'&&i.type==='التعليم');case 'family':return [...catalog.filter(i=>i.kind==='family'),...catalog.filter(i=>i.kind==='study')];case 'sources':return catalog.filter(i=>i.kind==='source');case 'favorites':return all.filter(i=>favorites.has(i.id));case 'search':return all;case 'digest':return snapshot.map(newsRecord);case 'explore':return catalog.filter(i=>i.kind===goals);default:return []}}
function selectOptions(select,values,value=''){select.replaceChildren(el('option','','الكل'));select.firstElementChild.value='';for(const v of [...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ar'))){const o=el('option','',v);o.value=v;select.append(o)}if([...select.options].some(o=>o.value===value))select.value=value}
function setBase(keep=false){base=chooseBase();const sorter=byId('sort'),dateOption=sorter.querySelector('[value=date]'),defaultOption=sorter.querySelector('[value=default]');dateOption.textContent=route==='opportunity'?'أقرب موعد معلن':'الأحدث';dateOption.disabled=route==='visual';dateOption.hidden=route==='visual';defaultOption.textContent=route==='opportunity'?'المواعيد ثم دليل الجهات':route==='visual'?'مقترح للاستكشاف':'الافتراضي';if(route==='visual'&&sorter.value==='date')sorter.value='default';const t=keep?byId('filterTopic').value:topicOverride;const r=keep?byId('filterRegion').value:'';const l=keep?byId('filterLanguage').value:'';const c=keep?byId('filterCountry').value:'';const a=keep?byId('filterAccess').value:'';selectOptions(byId('filterTopic'),base.map(i=>i.topic),t);selectOptions(byId('filterRegion'),base.map(i=>i.region),r);selectOptions(byId('filterLanguage'),base.map(i=>i.language),l);selectOptions(byId('filterCountry'),base.map(i=>i.country),c);selectOptions(byId('filterAccess'),base.map(i=>i.access),a);if(!keep){byId('filterText').value=route==='search'?pendingSearch:'';byId('filterAccess').value='';byId('sort').value=route==='radar'?'date':'default'}topicOverride='';shown=24}
function addNotice(text){byId('specialPanel').append(el('div','notice',text))}
function renderExplorer(){const root=byId('specialPanel');const form=el('form','explore-form');const options=[['lab','أريد إجراء تجربة أو محاكاة'],['innovation','أريد فكرة مشروع أو ابتكار'],['study','أريد المذاكرة والتعلم الذاتي'],['teacher','أريد أفكارًا وموارد للتدريس'],['research','أريد إجراء بحث أو تحليل بيانات'],['visual','أريد استكشاف متحف أو نموذج'],['opportunity','أبحث عن مسابقة أو فرصة']];const goal=el('select');for(const [v,t] of options){const o=el('option','',t);o.value=v;goal.append(o)}goal.value=goals;const topics=el('select');const langs=el('select');const refresh=()=>{const list=catalog.filter(i=>i.kind===goal.value);selectOptions(topics,list.map(i=>i.topic),topicOverride||byId('filterTopic').value);selectOptions(langs,list.map(i=>i.language),byId('filterLanguage').value)};refresh();goal.addEventListener('change',refresh);const submit=el('button','primary-btn','اعثر على الموارد');submit.type='submit';form.addEventListener('submit',e=>{e.preventDefault();goals=goal.value;topicOverride=topics.value;const desired=langs.value;setBase();byId('filterLanguage').value=desired;renderResults()});append(form,el('h3','','ماذا تريد أن تفعل اليوم؟'),append(el('div','explore-fields'),append(el('label'),el('span','','الهدف'),goal),append(el('label'),el('span','','المجال'),topics),append(el('label'),el('span','','اللغة'),langs),submit));root.append(form)}
function renderResourceHub(parent){
 const modes=HUBS[route];if(!modes)return;
 const selected=activityFilter,resources=catalog.filter(i=>i.kind===route);
 const panel=el('section','resource-hub');panel.setAttribute('aria-label','استكشاف بحسب النشاط');
 const heading=append(el('div','hub-heading'),el('h3','',route==='lab'?'ماذا تريد أن تستكشف؟':'كيف تريد أن تبتكر؟'),el('p','',route==='lab'?'اختر نوع التجربة أو الاستقصاء المناسب لدرسك.':'اختر طريقة العمل التي تريد أن تبدأ بها مشروعك.'));
 const choices=el('div','hub-choices');
 const labels=route==='lab'?{all:'كل المختبرات',simulate:'جرّب محاكاة',hands:'استقصاء وتجارب',explore:'استكشف نموذجًا',data:'حلّل البيانات',remote:'مختبرات عن بُعد'}:{all:'كل الأفكار',project:'ابدأ مشروعًا علميًا',maker:'صمّم واصنع',code:'برمج وابتكر',citizen:'شارك في البحث'};
 const counts=new Map([['all',resources.length],...modes.map(m=>[m,resources.filter(i=>resourceMode(i)===m).length])]);
 for(const m of ['all',...modes]){
  const control=btn('','hub-choice'+(m===selected?' selected':''),()=>{activityFilter=m;shown=24;renderSpecial();renderResults();document.querySelector('.hub-choice.selected')?.focus({preventScroll:true})});
  control.setAttribute('aria-pressed',String(m===selected));append(control,el('span','hub-icon',m==='all'?'◈':MODES[m].mark),append(el('span','hub-choice-copy'),el('b','',labels[m]||MODES[m].label),el('small','',counts.get(m)+' موردًا')));choices.append(control)
 }
 append(panel,heading,choices);parent.append(panel)
}
function renderLearningCard(i,profile,resourceImage){
 const m=MODES[profile.mode],a=el('article','result-card learning-card');
 const art=cardArt(i,resourceImage,'learning-art card-thumb',{label:m.label,mark:m.mark});
 const top=append(el('div','card-top'),el('span','chip',i.topic),favControl(i));
 const title=el('h3','learning-title',i.title);
 const activity=append(el('div','learning-activity'),el('b','','فكرة تطبيقية مقترحة'),el('p','',profile.activity));
 const meta=el('div','meta learning-meta');for(const t of ['مستوى مقترح: '+profile.level,i.language,i.access,i.country])if(t)meta.append(el('span','',t));
 const details=el('details','learning-details');const summary=el('summary','','كيف تستفيد منه؟');
 append(details,summary,append(el('div','learning-detail-content'),el('b','','للمعلم'),el('p','',profile.teacher),el('b','','متطلبات الاستخدام'),el('p','',profile.setup)));
 const actions=append(el('div','card-actions'),external(m.action,i.url,'primary-btn'));
 append(a,art,top,title,el('p','learning-description',profile.description),activity,meta,details,actions);return a
}

function renderDiscoveryHub(parent){
 const hub=DISCOVERY_HUBS[route];if(!hub)return;
 const resources=catalog.filter(i=>i.kind===route),opportunity=route==='opportunity';
 const panel=el('section','resource-hub discovery-hub');panel.setAttribute('aria-label',opportunity?'تصفية الفرص حسب النوع':'استكشاف المكتبة حسب النوع');
 const heading=append(el('div','hub-heading'),el('h3','',hub.title),el('p','',hub.description));
 const choices=el('div','hub-choices discovery-choices');
 for(const key of ['all',...hub.modes]){
  const mode=DISCOVERY_MODES[key],count=resources.filter(i=>matchesDiscoveryMode(i,key)).length;
  const control=btn('','hub-choice'+(activityFilter===key?' selected':''),()=>{activityFilter=key;shown=24;renderSpecial();renderResults();document.querySelector('.discovery-hub .hub-choice.selected')?.focus({preventScroll:true})});
  control.setAttribute('aria-pressed',String(activityFilter===key));
  append(control,el('span','hub-icon',mode.mark),append(el('span','hub-choice-copy'),el('b','',key==='all'?hub.all:mode.label),el('small','',count+(opportunity?' فرصة / جهة':' مورد'))));choices.append(control);
 }
 append(panel,heading,choices);
 if(opportunity){
  const dated=resources.filter(i=>matchesDiscoveryMode(i,'dated')),coming=dated.filter(i=>['today','upcoming'].includes(deadlineStatus(i))).length;
  const line=append(el('div','discovery-guidance'),el('span','guidance-dot'),el('span','',coming+' موعدًا معلنًا لم ينقضِ بعد • وجود تاريخ لا يعني أن التسجيل مفتوح. يُرجى التحقق من الجهة المنظمة.'));
  panel.append(line)
 }else panel.append(append(el('div','discovery-guidance'),el('span','guidance-dot'),el('span','','الموارد تفتح في المواقع الأصلية. تحقق من حقوق استخدام الصور والمقتنيات قبل مشاركتها.')));
 parent.append(panel)
}
function renderDiscoveryCard(i,profile,visual){
 const mode=DISCOVERY_MODES[profile.mode],opportunity=i.kind==='opportunity',status=deadlineStatus(i);
 const a=el('article','result-card learning-card discovery-card'+(opportunity?' opportunity-card':' library-card'));
 const art=cardArt(i,visual,'learning-art card-thumb discovery-art',{label:mode.label,mark:mode.mark});
 const stateLabel=opportunity?(status==='elapsed'?'انقضى الموعد المعلن':status==='today'?'الموعد المعلن اليوم':status==='upcoming'?'موعد معلن':'دليل جهة'):'مورد رقمي';
 const top=append(el('div','card-top'),el('span','chip discovery-state state-'+(opportunity?status:'resource'),stateLabel),favControl(i));
 append(a,art,top,el('h3','learning-title',i.title),el('p','learning-description',profile.description));
 if(opportunity&&(i.deadline||i.eventDate)){
  const dateBox=el('div','opportunity-dates'+(status==='elapsed'?' expired':''));
  if(i.deadline){const date=el('time','',dateLabel(i.deadline));date.dateTime=i.deadline;dateBox.append(append(el('div'),el('small','','آخر موعد معلن'),date))}
  if(i.eventDate){const date=el('time','',dateLabel(i.eventDate));date.dateTime=i.eventDate;dateBox.append(append(el('div'),el('small','','تاريخ الفعالية'),date))}
  a.append(dateBox);
 }
 const info=append(el('div','discovery-audience'),el('b','',opportunity?'لمن تناسب؟':'الفئة المستفيدة'),el('p','',profile.audience));
 const meta=el('div','meta learning-meta');for(const t of [i.country,i.language,i.access])if(t)meta.append(el('span','',t));
 const details=el('details','learning-details');append(details,el('summary','',opportunity?'كيف تستعد للمشاركة؟':'كيف توظف المورد في التعلم؟'),append(el('div','learning-detail-content'),el('b','',opportunity?'خطوة مقترحة':'نشاط تعليمي مقترح'),el('p','',profile.activity),el('b','',opportunity?'الأهلية والمواعيد':'الوصول والحقوق'),el('p','',profile.setup)));
 const actions=append(el('div','card-actions'),external(mode.action,i.url,'primary-btn'));
 append(a,info,meta,details,actions);return a
}

function renderSpecial(){const p=byId('specialPanel');p.replaceChildren();
 if(route==='radar'){if(feedMeta?.scheduled){const panel=el('div','monitor-status');append(panel,append(el('div'),el('b','',feedMeta.checked+' / '+feedMeta.total),el('small','','مسارات فُحصت')),append(el('div'),el('b','',feedMeta.ok),el('small','','مسارات أعادت أخبارًا حديثة'+(Number.isInteger(feedMeta.activePublishers)?' • '+feedMeta.activePublishers+' جهة':''))),append(el('div'),el('b','','آخر فحص'),el('small','',timeLabel(feedMeta.checkedAt))));p.append(panel);addNotice('يتجدد المرصد تلقائيًا عبر GitHub Actions، ويعرض العناوين والنبذات القصيرة المتاحة بلغتها الأصلية، مع روابطها من المصادر العلمية والتعليمية.')}else addNotice(feedState==='loading'?'جارٍ قراءة آخر نتائج الرصد…':'لم تتوفر بيانات الرصد المحفوظة الآن. تظهر اللقطة التحريرية والأخبار المتاحة.');}
 if(route==='sources'){addNotice('دليل عالمي للمؤسسات العلمية والتعليمية. الصور مرتبطة باختصاص الجهة وليست صورًا رسمية لها؛ وعند عدم توفر صورة مختلفة ملائمة يظهر غلاف معرفي باسم المصدر. تظهر علامة الرصد النشط للمصادر التي أعادت أخبارًا في آخر تحديث؛ ويمكن زيارة جميع الجهات عبر روابطها الأصلية.');const links=el('div','related-links');append(links,external('OpenAlex — اكتشف المؤسسات','https://openalex.org/institutions'),external('DOAJ — اكتشف المجلات','https://doaj.org/'),external('UNESCO — اكتشف المبادرات','https://www.unesco.org/'));p.append(links)}
 if(HUBS[route])renderResourceHub(p);
 if(DISCOVERY_HUBS[route])renderDiscoveryHub(p);
 if(route==='explore')renderExplorer();
 if(['about','privacy'].includes(route)){const a=el('article','article-page');if(route==='about'){append(a,el('h3','','رؤيتنا'),el('p','','تقريب المعرفة العلمية والتربوية العالمية إلى المعلمين والطلاب والتربويين وأولياء الأمور، وربطهم بالموارد والفرص من كل مكان.'),el('h3','','كيف يعمل مدار المعرفة؟'),el('p','','يجمع بين لقطة تحريرية موثقة بالرابط والتاريخ، ومحرك رصد من خلاصات معلنة وبيانات خبرية منظمة مع تخزين النتائج وفحص المصادر بالتناوب، ودليل موارد ومصادر مرشحة للتوسع. تُفتح الخدمات عند جهة المصدر.'),el('h3','','إعداد وتصميم'),el('p','','مسعود العبدلي — مدرب معتمد بوزارة التعليم'),external('تابعنا على Instagram • ai.nxt','https://www.instagram.com/ai.nxt/','primary-btn'))}else{append(a,el('h3','','الخصوصية'),el('p','','لا توجد حسابات داخل الموقع أو تعليقات أو رفع ملفات أو قاعدة بيانات شخصية. المفضلة محفوظة محليًا في متصفحك فقط. قد تحتفظ الاستضافة بسجلات تشغيل لأغراض الحماية.'),el('h3','','الأمان'),el('p','','تعتمد واجهة الموقع على HTTPS، وضوابط تحميل صارمة، وعدم تنفيذ محتوى المصادر كبرمجيات. محرك الرصد يستخدم قائمة ثابتة من المصادر ولا يقبل روابط جلب من الزائر.'),el('h3','','الخدمات الخارجية'),el('p','','يتم فتح الموارد التعليمية على المواقع الأصلية. لها شروطها وسياسات خصوصيتها الخاصة؛ تحقق من التكلفة والعمر ومتطلبات التسجيل قبل المشاركة.'),el('p','','لا يمكن ضمان خلو أي موقع أو خدمة خارجية من جميع الثغرات. تُراجع المنصة وتُحدّث إجراءات الحماية بشكل دوري.'))}p.append(a)}
}
// Source cards show the institution’s own registered domain over topic-matched local art.
function renderSourceCard(i,v){
 if(!v)v=selectCardsVisuals([i])[0];
 const a=el('article','result-card source-card');
 const art=external('',i.url,'source-art card-thumb');
 if(art.tagName==='A')art.setAttribute('aria-label','زيارة '+i.title+' (يفتح في تبويب جديد)');
 const image=v.path?el('img','news-picture'):null;
 if(image){image.src='./assets/'+v.path+'.webp';image.alt='';image.loading='lazy';image.decoding='async';image.addEventListener('error',()=>{image.remove();art.classList.add('source-art-fallback')},{once:true})}
 else art.classList.add('source-art-fallback');
 const domain=el('bdi','source-domain',v.domain);domain.dir='ltr';
 append(art,image,el('span','source-art-label',v.label),!v.path?el('span','source-graphic-identity',i.title):el('span','source-art-note','صورة توضيحية'),append(el('span','source-domain-row'),domain,el('span','source-external-mark','↗')));
 const top=append(el('div','card-top'),el('span','chip',i.topic),favControl(i));
 const title=el('h3','source-title',i.title);title.dir='auto';
 const desc=el('p','source-description',i.desc);
 const meta=el('div','meta');for(const tag of [i.country,i.region,i.language,i.access].filter(Boolean))meta.append(el('span','',tag));
 append(a,art,top,title,desc,meta);
 if(feedMeta?.scheduled&&feedMeta.sources?.some(x=>(x.id===i.id||x.directoryId===i.id)&&x.ok))a.append(el('div','source-status source-ok','رصد نشط'));
 append(a,append(el('div','card-actions'),external('زيارة المصدر',i.url,'primary-btn'),btn('التفاصيل','subtle-btn',()=>showDetail(i))));return a
}

function renderCard(i,visual){
 if(i.kind==='source')return renderSourceCard(i,visual);
 const discovery=getDiscoveryProfile(i);if(discovery)return renderDiscoveryCard(i,discovery,visual);
 const profile=getResourceProfile(i);if(profile)return renderLearningCard(i,profile,visual);
 const a=el('article','result-card universal-card'+(i.kind==='news'?' news-card':''));
 a.append(cardArt(i,visual,'card-thumb'));
 const top=append(el('div','card-top'),el('span','chip',i.topic||catLabel[i.kind]||'مورد'),favControl(i));
 const title=el('h3','',i.title);title.dir='auto';
 append(a,top,title,i.kind==='news'?newsDescription(i):el('p','',i.desc));
 const meta=el('div','meta');for(const t of (i.kind==='news'?[i.source,i.country,dateLabel(i.date),i.live?'رصد آلي':'مختار تحريريًا']:[i.topic,i.country,i.language,i.access]).filter(Boolean))meta.append(el('span','',t));a.append(meta);
 const actions=el('div','card-actions');if(i.kind==='news')actions.append(btn('اقرأ التفاصيل','primary-btn',()=>showDetail(i)));else append(actions,external('افتح المورد',i.url,'primary-btn'),btn('التفاصيل','subtle-btn',()=>showDetail(i)));a.append(actions);return a
}
function renderResults(){const q=normal(byId('filterText').value).trim().split(/\s+/).filter(Boolean);const topic=byId('filterTopic').value;const region=byId('filterRegion').value;const country=byId('filterCountry').value;const lang=byId('filterLanguage').value;const access=byId('filterAccess').value;const sort=byId('sort').value;filtered=base.filter(i=>(!HUBS[route]||activityFilter==='all'||resourceMode(i)===activityFilter)&&(!DISCOVERY_HUBS[route]||matchesDiscoveryMode(i,activityFilter))&&(!topic||i.topic===topic)&&(!region||i.region===region)&&(!country||i.country===country)&&(!lang||i.language===lang)&&(!access||i.access===access)&&q.every(w=>normal([i.title,i.desc,i.topic,i.country,i.source,i.language,i.region,i.kind,catLabel[i.kind],getResourceProfile(i)?.description,getResourceProfile(i)?.activity,getResourceProfile(i)?.teacher,getDiscoveryProfile(i)?.description,getDiscoveryProfile(i)?.audience,getDiscoveryProfile(i)?.activity,getDiscoveryProfile(i)?.setup].join(' ')).includes(w)));if(sort==='default'&&HUBS[route])filtered.sort((a,b)=>resourcePriority(a)-resourcePriority(b));if(sort==='default'&&DISCOVERY_HUBS[route])filtered.sort((a,b)=>compareDiscovery(a,b));if(sort==='alpha')filtered.sort((a,b)=>a.title.localeCompare(b.title,'ar'));if(sort==='date')filtered.sort(route==='opportunity'?(a,b)=>compareDiscovery(a,b):(a,b)=>(b.date||'').localeCompare(a.date||''));const root=byId('results');const visible=filtered.slice(0,shown),visuals=selectCardsVisuals(visible);root.replaceChildren(...visible.map((i,j)=>renderCard(i,visuals[j])));byId('resultCount').textContent=filtered.length+' نتيجة'+(filtered.length>shown?' • عرض '+shown:'');byId('empty').hidden=filtered.length!==0;byId('more').hidden=shown>=filtered.length;updateFilterToggle()}
function reset(){activityFilter='all';if(HUBS[route]||DISCOVERY_HUBS[route])renderSpecial();byId('filterText').value='';byId('filterTopic').value='';byId('filterRegion').value='';byId('filterCountry').value='';byId('filterLanguage').value='';byId('filterAccess').value='';pendingSearch='';shown=24;renderResults()}
function openPage(r,{scroll=true}={}){if(route!==r){activityFilter='all';setFilterPanel(false)}route=r;setMobileMenu(false);byId('mobileRoute').textContent=r==='home'?'الرئيسية':(specs[r]?.[0]||'مدار المعرفة');const home=r==='home';byId('homeView').hidden=!home;byId('catalogView').hidden=home;for(const a of document.querySelectorAll('[data-route]')){const current=a.dataset.route===r;a.classList.toggle('current',current);if(current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}if(!home){const spec=specs[r]||specs.search;byId('pageTitle').textContent=spec[0];byId('crumb').textContent=spec[0];byId('pageDescription').textContent=spec[1];byId('pageContext').textContent=spec[2];document.title=spec[0]+' | مَدار المعرفة';const article=['about','privacy'].includes(route);byId('filters').hidden=article;document.querySelector('.result-header').hidden=article;byId('results').hidden=article;byId('refreshNews').hidden=r!=='radar';setBase();renderSpecial();if(!article)renderResults();else {byId('empty').hidden=true;byId('more').hidden=true}}else{document.title='مَدار المعرفة | عالم من المعرفة وأفق من الفرص';renderFeature();renderHeadlines()}if(scroll){if(home)window.scrollTo({top:0,behavior:'auto'});else{const main=byId('main'),nav=document.querySelector('.nav'),top=window.scrollY+main.getBoundingClientRect().top-nav.offsetHeight;window.scrollTo({top:Math.max(0,top),behavior:'auto'})}}}
function showDetail(i){const d=byId('detailDialog'),root=byId('detailBody');root.replaceChildren();const wrap=el('div','dialog-body');const title=el('h2','',i.title);title.id='detailTitle';append(wrap,el('span','chip',i.topic||catLabel[i.kind]),title,el('div','meta',i.kind==='news'?[i.source,i.country,dateLabel(i.date)].join(' • '):[i.country,i.language,i.access].join(' • ')),i.kind==='news'?newsDescription(i):el('p','',i.desc));
 if(i.kind==='news'){if(i.concepts){const rev=el('div','review');append(rev,el('h3','','من المعرفة إلى التطبيق'),el('p','','المفاهيم المرتبطة: '+i.concepts),el('p','',i.idea));wrap.append(rev)}else wrap.append(el('p','notice','المحتوى مرصود آليًا؛ النبذة إن وجدت مقتطف قصير من المصدر بلغته الأصلية، لا ترجمة آلية ولا مراجعة تحريرية مستقلة. افتح المصدر لقراءة التفاصيل.'));const rel=el('div','related-links');append(rel,btn('استكشف مختبرات المجال','',()=>{closeDetailDialog();goTopic(i.topic)}),routeLink('أفكار ابتكار','innovation',''),routeLink('مصادر الأبحاث','research',''));for(const a of rel.querySelectorAll('a'))a.addEventListener('click',()=>closeDetailDialog());wrap.append(rel)}else wrap.append(el('p','notice','مورد خارجي مرشح. تحقق من إتاحته وتكلفته وترخيصه وشروط العمر قبل الاستخدام.'));
 const actions=el('div','detail-links');append(actions,external(i.kind==='news'?'اقرأ المصدر الأصلي':'افتح الموقع الأصلي',i.url,'primary-btn'),favControl(i));wrap.append(actions);root.append(wrap);openDetailDialog(d)}
async function loadNews(){if(loading)return;loading=true;feedState='loading';byId('refreshNews').disabled=true;renderHeadlines();try{const data=await fetchJSON('./data/news.json',30000);live=safeData(data.items).map(x=>({...x,kind:'news',live:true}));feedMeta=data.meta&&typeof data.meta==='object'?data.meta:null;feedState='done'}catch{feedState='failed';feedMeta=null}finally{loading=false;byId('refreshNews').disabled=false;updateAll();renderHeadlines();if(route==='home')renderFeature();if(route==='radar'){setBase(true);renderSpecial();renderResults()}else if(['research','educator','search','favorites','sources','oman'].includes(route)){setBase(true);renderResults()}}}
async function boot(){try{const data=await fetchJSON('./data/catalog.json',25000);catalog=safeData(data.catalog);snapshot=safeData(data.news);updateAll();renderWorlds();setCounts();updateFav();openPage(getRoute(),{scroll:getRoute()!=='home'});loadNews()}catch{byId('homeView').replaceChildren(append(el('div','empty'),el('h3','','تعذّر تحميل دليل المعرفة'),el('p','','حاول إعادة تحميل الصفحة.'),btn('إعادة التحميل','primary-btn',()=>location.reload())))}}
byId('mobileMenu').addEventListener('click',()=>setMobileMenu(byId('mobileMenu').getAttribute('aria-expanded')!=='true'));
byId('nav').addEventListener('click',e=>{const link=e.target.closest('a[data-route]');if(link){setMobileMenu(false);if(location.hash===link.getAttribute('href')){e.preventDefault();openPage(getRoute())}}});
document.addEventListener('click',e=>{if(!e.target.closest('.nav'))setMobileMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){setMobileMenu(false);if(byId('detailDialog').classList.contains('dialog-fallback'))closeDetailDialog()}});
byId('filterToggle').addEventListener('click',()=>setFilterPanel(byId('filterToggle').getAttribute('aria-expanded')!=='true'));
byId('heroSearch').addEventListener('submit',e=>{e.preventDefault();pendingSearch=byId('globalSearch').value.trim().slice(0,120);pickRoute('search')});
byId('favoriteBtn').addEventListener('click',()=>pickRoute('favorites'));
byId('focusSearch').addEventListener('click',()=>{window.scrollTo({top:0,behavior:'smooth'});byId('globalSearch').focus()});
byId('refreshNews').addEventListener('click',loadNews);
byId('resetFilters').addEventListener('click',reset);byId('emptyReset').addEventListener('click',reset);
for(const id of ['filterTopic','filterRegion','filterCountry','filterLanguage','filterAccess','sort'])byId(id).addEventListener('change',()=>{shown=24;renderResults()});
let queryTimer;byId('filterText').addEventListener('input',()=>{clearTimeout(queryTimer);const page=route;queryTimer=setTimeout(()=>{if(route===page&&!byId('catalogView').hidden){shown=24;renderResults()}},140)});
byId('more').addEventListener('click',()=>{shown+=24;renderResults()});
byId('closeDialog').addEventListener('click',closeDetailDialog);
byId('detailDialog').addEventListener('click',e=>{if(e.target===byId('detailDialog')&&!byId('detailDialog').classList.contains('dialog-fallback'))closeDetailDialog()});
byId('detailDialog').addEventListener('close',restoreDialogFocus);
addEventListener('hashchange',()=>{closeDetailDialog();openPage(getRoute())});
boot();
setInterval(()=>{if(!document.hidden)loadNews()},3600000);

