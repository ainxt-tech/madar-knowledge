// Locally hosted illustrative photography. Never use publisher-supplied image URLs,
// remote favicon services, or arbitrary paths. The exact registered domain identifies each source.
const mode=(label,images)=>Object.freeze({label,images:Object.freeze(images)});
export const SOURCE_MODES=Object.freeze({
 omanEducation:mode('التعليم والتربية',['news/oman-classroom']),
 omanResearch:mode('البحث العلمي والابتكار',['news/oman-research','news/oman-chemistry','news/oman-solar']),
 omanCampus:mode('التعليم العالي',['news/oman-campus','news/oman-chemistry','news/oman-research']),
 omanInnovation:mode('التعليم التقني والابتكار',['news/oman-robotics','news/oman-solar','news/oman-fair']),
 omanNews:mode('الأخبار العلمية والتربوية',['news/oman-fair','news/oman-classroom','news/oman-campus']),
 omanEnvironment:mode('البيئة العُمانية',['news/oman-environment']),
 museum:mode('المتاحف والتراث',['discover/museum-3d','discover/art-gallery','discover/dinosaur-museum']),
 campus:mode('الجامعات والتعليم العالي',['news/campus','news/research','news/education','discover/research-conference','discover/chemistry-competition','discover/biology-competition']),
 education:mode('التعليم والتربية',['news/education','learn/geometry','discover/girls-code','discover/research-conference','news/campus']),
 research:mode('البحث العلمي والابتكار',['news/research','news/chemistry','news/physics','news/biology','discover/research-conference','news/technology','news/campus','news/robotics']),
 scienceMedia:mode('الإعلام والنشر العلمي',['news/research','news/biology','discover/biodiversity-books','discover/european-archive','news/chemistry','news/astronomy','news/earth']),
 educationMedia:mode('الإعلام والتطوير التربوي',['news/education','discover/research-conference','learn/geometry','discover/girls-code','learn/code']),
 orbit:mode('الفضاء وعلوم الفلك',['news/space','discover/nasa-archive','learn/satellite','news/astronomy']),
 astronomy:mode('الفلك والرصد الفضائي',['news/astronomy','learn/telescope','discover/nasa-archive']),
 physics:mode('الفيزياء',['news/physics','discover/physics-competition','learn/pendulum','learn/circuit']),
 math:mode('الرياضيات',['news/math','learn/geometry','discover/math-competition']),
 earth:mode('الأرض والمناخ',['news/earth','news/weather','learn/satellite','news/nature']),
 environment:mode('البيئة والطبيعة والزراعة',['news/nature','learn/field','news/marine','discover/biodiversity-books']),
 health:mode('الأحياء والصحة',['news/medicine','news/biology','news/research','learn/molecule']),
 energy:mode('الطاقة',['news/energy']),
 engineering:mode('الهندسة والتقنية',['news/robotics','news/technology','learn/circuit','discover/robot-competition']),
 competition:mode('المسابقات والابتكار',['discover/robot-competition','discover/science-fair','news/events']),
 general:mode('العلوم والمعرفة',['news/research','news/education','news/chemistry','news/campus'])
});
// Curated assignments by registered hostname, independent of row order and source ID.
const SOURCES_BY_MODE=Object.freeze({
  omanEducation: ["moe.gov.om"],
  omanResearch: ["moheri.gov.om","squjs.squ.edu.om"],
  omanCampus: ["squ.edu.om","su.edu.om"],
  omanInnovation: ["utas.edu.om"],
  omanNews: ["omannews.gov.om","omandaily.om"],
  omanEnvironment: ["ea.gov.om"],
  museum: ["nm.gov.om","si.edu"],
  campus: ["kaust.edu.sa","ku.ac.ae","qu.edu.qa","ku.edu.kw","uob.edu.bh","just.edu.jo","um6p.ma","aub.edu.lb","birzeit.edu","uofk.edu","su.edu.ye","uot.edu.ly","una.mr","snu.edu.so","univ.edu.dj","news.mit.edu","news.stanford.edu","news.harvard.edu","mcgill.ca","ox.ac.uk","cam.ac.uk","ethz.ch","epfl.ch","kuleuven.be","helsinki.fi","ku.dk","u-tokyo.ac.jp","tsinghua.edu.cn","english.pku.edu.cn","kaist.ac.kr","iisc.ac.in","nus.edu.sg","hkust.edu.hk","nu.edu.kz","anu.edu.au","usp.ac.fj","unam.mx","epn.edu.ec","ucr.ac.cr","uct.ac.za","aau.edu.et","ug.edu.gh","ucad.sn","ur.ac.rw","mak.ac.ug","udsm.ac.tz","ub.bw","unam.edu.na","unza.zm","uom.ac.mu","caltech.edu","news.berkeley.edu","news.umich.edu","source.washu.edu","news.uci.edu","news.ubc.ca","kyoto-u.ac.jp","cienciauanl.uanl.mx","ciencia.unam.mx","jornal.usp.br"],
  education: ["moe.gov.sa","moe.gov.ae","qf.org.qa","ekb.eg","ncert.nic.in","hec.gov.pk","science.org.au","sciencelearn.org.nz","unesco.org","unicef.org","oecd.org","worldbank.org","icesco.org","alecso.org","connect.unevoc.unesco.org","oeglobal.org","theeducationhub.org.nz","esera.org"],
  research: ["kacst.gov.sa","kfas.org","asrt.sci.eg","rss.jo","mes.tn","mesrs.dz","mohesr.gov.iq","nsf.gov","nrc.canada.ca","royalsociety.org","mpg.de","helmholtz.de","cnrs.fr","cnr.it","csic.es","fct.pt","nwo.nl","forskningsradet.no","researchireland.ie","oeaw.ac.at","pan.pl","avcr.cz","tubitak.gov.tr","ras.ru","nas.gov.ua","riken.jp","jst.go.jp","english.cas.cn","ibs.re.kr","csir.res.in","bcsir.gov.bd","nsf.gov.lk","nast.gov.np","akademisains.gov.my","mosti.gov.my","brin.go.id","nstda.or.th","dost.gov.ph","vast.gov.vn","sinica.edu.tw","academy.uz","csiro.au","royalsociety.org.nz","gov.br","conicet.gov.ar","anid.cl","minciencias.gov.co","gob.pe","anii.org.uy","csir.co.za","nrf.ac.za","aasciences.africa","nas.org.ng","council.science","researchictafrica.net","jstem.org","frontiersin.org","comciencia.br","twas.org","idrc-crdi.ca"],
  scienceMedia: ["sciencedaily.com","science.org","eurekalert.org","nature.com","newscientist.com","bbc.com","scidev.net","agencia.fapesp.br","phys.org","sciencenews.org","sciencealert.com","livescience.com","futurity.org","sciencemediacentre.co.nz","forskning.se","sciencemediacentre.org","scienceinpoland.pl","asianscientist.com","australiangeographic.com.au","blog.scielo.org","agenciacyta.org.ar","cienciasdelsur.com","cienciaenchile.cl","scinexx.de","scienzainrete.it","arstechnica.com","knowablemagazine.org","theconversation.com"],
  educationMedia: ["mediaoffice.abudhabi","snexplores.org","hechingerreport.org","the74million.org","edsurge.com","educationnext.org","gettingsmart.com","teachthought.com","teachertoolkit.co.uk","teachwire.net","edtechreview.in","techlearning.com","news.un.org","educaciontrespuntocero.com","learningscientists.org","thejournal.com","teachmag.com","edtechmagazine.com"],
  orbit: ["mbrsc.ae","science.nasa.gov","jpl.nasa.gov","asc-csa.gc.ca","dlr.de","asi.it","global.jaxa.jp","isro.gov.in","esa.int","space.com"],
  astronomy: ["noa.gr","eso.org","astronomy.com","universetoday.com","media.inaf.it"],
  physics: ["aps.org","home.cern","physicsworld.com","iop.org"],
  math: ["ams.org","siam.org","quantamagazine.org","mathscareers.org.uk"],
  earth: ["noaa.gov","usgs.gov","ipcc.ch","eos.org","sanbi.org","dialogue.earth","carbonbrief.org"],
  environment: ["icipe.org","unep.org","cabi.org","fao.org","news.mongabay.com","india.mongabay.com","anthropocenemagazine.org"],
  health: ["inserm.fr","ki.se","portal.fiocruz.br","who.int","journals.plos.org","elifesciences.org","indiabioscience.org"],
  energy: ["cea.fr","iea.org","irena.org","renewableenergyworld.com"],
  engineering: ["fraunhofer.de","a-star.edu.sg","spectrum.ieee.org","roboticsandautomationnews.com","technologyreview.com"],
  competition: ["mawhiba.org","societyforscience.org","wro-association.org"],
});
const MODES_BY_HOST=new Map(Object.entries(SOURCES_BY_MODE).flatMap(([category,hosts])=>hosts.map(host=>[host,category])));
export const CURATED_SOURCE_COUNT=MODES_BY_HOST.size;
export const SOURCE_IMAGE_PATHS=Object.freeze([...new Set(Object.values(SOURCE_MODES).flatMap(x=>x.images))]);
const normalize=s=>String(s??'').normalize('NFKD').replace(/[\u064B-\u065F\u0670]/g,'').replace(/[أإآ]/g,'ا');
export function sourceDomain(value){
 try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.hostname.replace(/^www\./,''):''}catch{return ''}
}
function fallbackMode(item){
 const text=normalize(item.title+' '+item.topic);
 if(/جامعة|University|universit[éea]|College|Polytechnic/i.test(text))return item.country==='عُمان'?'omanCampus':'campus';
 if(/فلك|فضاء|space|astronomy/i.test(text))return 'orbit';
 if(/فيزياء|physics/i.test(text))return 'physics';
 if(/رياضيات|mathematics/i.test(text))return 'math';
 if(/الطاقة|energy/i.test(text))return 'energy';
 if(/البيئة|الارض|المناخ|environment|climate/i.test(text))return 'environment';
 if(/الصحة|الاحياء|health|biology/i.test(text))return 'health';
 if(/المتاحف|متحف|museum/i.test(text))return 'museum';
 if(/مسابقات|olympiad|competition/i.test(text))return 'competition';
 if(/الهندسة|الروبوت|engineering|robotics/i.test(text))return 'engineering';
 if(/التعليم|التربية|education/i.test(text))return item.country==='عُمان'?'omanEducation':'education';
 if(/الابحاث|البحث|research/i.test(text))return item.country==='عُمان'?'omanResearch':'research';
 return 'general';
}
export function getSourceProfile(item){
 if(item?.kind!=='source')return null;
 const domain=sourceDomain(item.url),curated=MODES_BY_HOST.has(domain);
 const category=item.title==='The Conversation AU Education'?'educationMedia':item.title==='Frontiers in Education'||item.title==='Journal of STEM Education'?'education':MODES_BY_HOST.get(domain)||fallbackMode(item),profile=SOURCE_MODES[category];
 return {domain,category,curated,label:profile.label,images:profile.images};
}
const hash=s=>Array.from(s||'').reduce((n,c)=>(Math.imul(n,31)+c.codePointAt(0))>>>0,0);
const preferred=new Map([
 ['science.nasa.gov','discover/nasa-archive'],['jpl.nasa.gov','news/space'],
 ['mbrsc.ae','news/space'],['home.cern','news/physics'],
 ['wro-association.org','discover/robot-competition'],['mawhiba.org','discover/science-fair'],
 ['nm.gov.om','discover/museum-3d'],['si.edu','discover/dinosaur-museum'],
 ['noaa.gov','news/weather'],['usgs.gov','news/earth'],['sanbi.org','news/nature'],
 ['who.int','news/medicine'],['quantamagazine.org','news/math']
]);
// Select only topic-matched photos, preferring variety within the current result set.
export function selectSourceVisuals(items){
 const counts=new Map(),recent=[];
 return items.map(item=>{
  const profile=getSourceProfile(item);if(!profile)return null;
  const choices=profile.images;
  const offset=hash(profile.domain||item.title)%choices.length;
  const ordered=[...choices.slice(offset),...choices.slice(0,offset)];
  const specific=preferred.get(profile.domain);
  const image=specific&&choices.includes(specific)?specific:ordered.sort((a,b)=>
   Number(recent.includes(a))-Number(recent.includes(b))||
   (counts.get(a)||0)-(counts.get(b)||0)
  )[0];
  counts.set(image,(counts.get(image)||0)+1);recent.push(image);if(recent.length>5)recent.shift();
  return {...profile,image};
 });
}
