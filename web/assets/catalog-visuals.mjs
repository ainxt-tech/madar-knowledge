// One visual allocator for every section, including results after filtering and "show more".
// Images are illustrative, local files; never accept feed-provided URLs.
import {selectNewsVisuals} from './news-visuals.mjs';
import {getResourceProfile} from './resource-details.mjs';
import {getDiscoveryProfile} from './discovery-details.mjs';
import {getSourceProfile} from './source-visuals.mjs';
const om=x=>'oman-learning/'+x, sub=x=>'subject/'+x, n=x=>'news/'+x, dis=x=>'discover/'+x;
// Replace stock scenes of young learners with culturally appropriate Omani illustrations.
export const STUDENT_REPLACEMENTS=Object.freeze({
 'news/education':om('classroom-teacher'),'news/events':om('science-expo'),
 'learn/circuit':om('breadboard'),'learn/code':om('coding-study'),'learn/field':om('biodiversity-study'),
 'learn/geometry':om('math-study'),'learn/maker':om('maker-workshop'),'learn/molecule':om('molecular-model'),
 'learn/pendulum':om('fluid-lab'),'learn/satellite':om('satellite-project'),'learn/telescope':om('telescope-study'),
 'discover/robot-competition':om('robot-event'),'discover/math-competition':om('math-event'),
 'discover/chemistry-competition':om('chemistry-event'),'discover/biology-competition':om('biology-event'),
 'discover/physics-competition':om('optics-lab'),'discover/science-fair':om('science-expo'),
 'discover/girls-code':om('code-girls'),'discover/computing-challenge':om('code-puzzle'),
 'discover/space-hackathon':om('satellite-project'),'discover/research-conference':om('research-presentation'),
 'news/campus':n('oman-campus')
});
const replacement=x=>STUDENT_REPLACEMENTS[x]||x;
const topicPools=Object.freeze({
 weather:[n('weather'),sub('satellite')],
 marine:[n('marine'),sub('reef')],
 astronomy:[n('astronomy'),sub('nebula'),sub('saturn'),sub('observatory'),om('telescope-study')],
 space:[n('space'),sub('satellite'),dis('nasa-archive'),om('satellite-project')],
 chemistry:[n('chemistry'),sub('chemistry'),sub('molecular-desk'),sub('titration'),om('chemistry-event'),om('molecular-model'),n('oman-chemistry')],
 physics:[n('physics'),sub('prism'),sub('pendulum'),sub('ripple-tank'),sub('spring'),sub('circuit'),om('optics-lab'),om('fluid-lab')],
 biology:[n('biology'),sub('dna'),sub('leaf'),sub('microscope'),om('biology-event'),n('oman-research')],
 research:[sub('journal'),sub('archive'),sub('reference'),sub('journals-desk'),sub('library-aisle'),sub('paper-tablet'),n('research'),om('research-data'),om('research-presentation'),n('oman-research'),sub('analytics')],
 robotics:[n('robotics'),om('robot-event'),sub('robot-chassis'),n('oman-robotics'),om('maker-workshop')],
 education:[om('classroom-teacher'),om('planning-teachers'),om('tablet-class'),n('oman-classroom'),om('self-learning'),om('family-homework'),om('science-reading'),om('family-reading'),om('flashcards'),om('edu-data'),om('math-study'),om('code-girls')],
 math:[n('math'),om('math-event'),om('math-study'),sub('analytics')],
 energy:[n('energy'),sub('renewables'),n('oman-solar'),om('solar-project')],
 medicine:[n('medicine'),n('research'),sub('dna')],
 earth:[n('earth'),sub('oman-wadi'),sub('satellite'),om('research-data')],
 nature:[n('nature'),sub('leaf'),sub('oman-wadi'),om('garden-learning'),om('biodiversity-study'),n('oman-environment')],
 events:[om('science-expo'),om('research-presentation'),n('oman-fair'),om('robot-event'),om('math-event')],
 technology:[n('technology'),sub('microchip'),om('breadboard'),om('coding-study'),om('code-girls'),om('code-puzzle')],
 campus:[n('oman-campus'),om('research-presentation'),om('research-data'),om('planning-teachers')],
 general:[]
});
const omanPools=Object.freeze({
 education:topicPools.education,campus:topicPools.campus,events:topicPools.events,robotics:[n('oman-robotics'),om('robot-event'),om('maker-workshop')],
 research:[n('oman-research'),om('research-data'),om('research-presentation'),sub('journal')],technology:[om('coding-study'),om('breadboard'),n('oman-robotics'),sub('microchip')],
 chemistry:[n('oman-chemistry'),om('chemistry-event'),om('molecular-model'),sub('chemistry')],
 physics:[om('optics-lab'),om('fluid-lab'),sub('prism')],biology:[om('biology-event'),n('oman-research'),sub('leaf'),sub('dna')],
 energy:[n('oman-solar'),om('solar-project'),sub('renewables')],nature:[n('oman-environment'),om('garden-learning'),om('biodiversity-study'),sub('oman-wadi')],
 earth:[sub('oman-wadi'),om('research-data')],astronomy:[n('oman-astronomy'),om('telescope-study'),sub('observatory')],
 space:[om('satellite-project'),sub('satellite')],math:[om('math-event'),om('math-study')],medicine:[n('oman-research'),sub('dna')],marine:[sub('reef')],weather:[sub('satellite')]
});
// Explicit editorial assignments for all 58 resources that previously rendered as text-only cards.
const generic=Object.freeze({
 'Khan Academy':[om('self-learning'),om('tablet-class')],
 'إدراك':[om('tablet-class'),om('classroom-teacher')],
 'OpenStax':[om('science-reading'),sub('reference')],
 'CK-12':[om('classroom-teacher'),om('fluid-lab')],
 'BBC Bitesize':[om('math-study'),om('flashcards')],
 'Siyavula':[n('math'),om('math-event')],
 'DIKSHA':[om('code-girls'),om('tablet-class')],
 'OpenLearn':[om('planning-teachers'),om('research-presentation')],
 'MIT OpenCourseWare':[n('oman-campus'),om('research-data')],
 'Anki':[om('flashcards')],
 'The Learning Scientists':[om('edu-data'),sub('analytics')],
 'Saylor Academy':[om('coding-study'),om('self-learning')],
 'Open University Malaysia':[om('research-presentation'),sub('archive')],
 'Funda Wande':[om('family-reading'),om('science-reading'),sub('reference')],
 'أكاديمية حسوب':[om('code-puzzle'),sub('microchip')],
 'UNICEF Parenting':[om('family-homework')],
 'Common Sense Media':[om('digital-family')],
 'إدراك للمدارس':[om('family-reading'),om('tablet-class')],
 'PBS LearningMedia':[om('family-planets')],
 'Edutopia':[om('classroom-teacher'),om('planning-teachers')],
 'TeachThought':[om('planning-teachers'),om('edu-data')],
 'Cult of Pedagogy':[om('self-learning'),om('planning-teachers')],
 'OER Commons':[sub('archive'),sub('journal')],
 'MERLOT':[sub('reference'),sub('archive')],
 'European School Education Platform':[om('research-presentation'),om('planning-teachers')],
 'EEF Toolkit':[om('edu-data'),sub('analytics')],
 'What Works Clearinghouse':[sub('analytics'),sub('journal')],
 'HundrED':[om('science-expo'),om('solar-project')],
 'AERO':[om('research-data'),sub('journal')],
 'H5P':[om('tablet-class'),om('code-puzzle')],
 'Lumi':[om('coding-study'),om('tablet-class')],
 'eXeLearning':[om('code-puzzle'),om('coding-study')],
 'Common Sense Education':[om('digital-family'),om('tablet-class')],
 'Learning through Landscapes':[om('garden-learning'),om('biodiversity-study')],
 'Science Learning Hub':[om('fluid-lab'),om('science-reading')],
 'UNESCO IBE':[om('research-presentation'),sub('reference'),sub('archive'),sub('journal')],
 'معهد اليونسكو للتعلم مدى الحياة':[om('family-reading'),sub('reference')],
 'OpenAlex':[sub('citation-network'),sub('archive')],
 'Crossref':[sub('citation-search'),sub('archive')],
 'DOAJ':[sub('journals-desk'),sub('reference')],
 'CORE':[sub('bound-volumes'),sub('archive')],
 'BASE':[sub('library-aisle'),dis('european-archive')],
 'OpenAIRE':[sub('paper-tablet'),om('research-data')],
 'arXiv':[sub('prism'),sub('journal')],
 'PubMed':[n('medicine'),sub('dna')],
 'ERIC':[om('edu-data'),sub('journal')],
 'SciELO':[sub('reference'),sub('journal')],
 'Redalyc':[sub('journal'),sub('reference')],
 'AJOL':[dis('biodiversity-books'),sub('reference')],
 'African Journals Online':[sub('archive'),sub('reference')],
 'J-STAGE':[sub('leaf'),sub('journal')],
 'KoreaScience':[sub('microchip'),sub('journal')],
 'GARUDA':[dis('european-archive'),sub('archive')],
 'Zenodo':[sub('analytics'),sub('archive')],
 'Our World in Data':[sub('line-data'),om('research-data')],
 'World Bank Open Data':[sub('map-data'),om('research-data')],
 'Google Scholar':[sub('reference'),sub('citation-search'),sub('archive'),n('research')],
 'Semantic Scholar':[om('research-data'),sub('analytics'),sub('paper-tablet')]
});
export const GENERIC_PROFILE_COUNT=Object.keys(generic).length;
export const homePhotos=Object.freeze({radar:sub('nebula'),lab:om('fluid-lab'),research:sub('reference'),innovation:om('solar-project'),opportunity:'opportunity-oman',oman:sub('oman-wadi'),visual:dis('museum-3d'),explore:om('self-learning'),digest:sub('journal')});
const labels={study:'المذاكرة والتعلم الذاتي',teacher:'التدريس والتطوير المهني',family:'الأسرة والتعلم',research:'الأبحاث والبيانات',lab:'المختبر والتجارب',innovation:'الابتكار والمشاريع',visual:'المكتبة الرقمية',opportunity:'الفرص والفعاليات',source:'مصدر معرفي'};
const marks={study:'▤',teacher:'◈',family:'⌂',research:'◈',lab:'⌬',innovation:'✦',visual:'▥',opportunity:'★',source:'◎'};
function hash(s){let h=2166136261;for(const ch of String(s||''))h=Math.imul(h^ch.codePointAt(0),16777619);return h>>>0}
const typePool={
 'الفيزياء':topicPools.physics,'الكيمياء':topicPools.chemistry,'الأحياء':topicPools.biology,'الرياضيات':topicPools.math,'البيانات':[sub('analytics'),om('research-data'),om('edu-data')],
 'الفلك والفضاء':topicPools.astronomy,'البيئة والأرض':topicPools.nature,'الهندسة والروبوتات':topicPools.robotics,'البرمجة':topicPools.technology
};
const modePool={
 simulate:[om('fluid-lab'),om('tablet-class')],explore:[om('research-data'),sub('reference')],remote:[sub('circuit'),sub('robot-chassis'),sub('microscope')],project:[om('science-expo'),om('solar-project'),om('maker-workshop')],
 maker:[om('maker-workshop'),om('breadboard'),om('solar-project'),sub('microchip'),n('technology')],code:[om('coding-study'),om('code-puzzle'),om('code-girls'),sub('microchip')],
 citizen:[om('biodiversity-study'),om('garden-learning'),om('telescope-study')]
};
const sourceModePool={
 campus:[...topicPools.campus,om('science-reading')],education:topicPools.education,educationMedia:topicPools.education,
 scienceMedia:[sub('journal'),sub('archive'),sub('reference'),...topicPools.research],research:topicPools.research,
 orbit:topicPools.space,astronomy:topicPools.astronomy,physics:topicPools.physics,math:topicPools.math,earth:topicPools.earth,environment:topicPools.nature,
 health:topicPools.medicine,energy:topicPools.energy,engineering:topicPools.technology,competition:topicPools.events,
 omanEducation:topicPools.education,omanResearch:omanPools.research,omanCampus:omanPools.campus,omanInnovation:omanPools.technology,omanEnvironment:omanPools.nature,omanNews:topicPools.events
};
export function visualCandidates(item){
 if(!item)return {choices:[],label:'',mark:'◈'};
 if(item.kind==='news'){
  const base=selectNewsVisuals([item])[0],local=/ع[ُ]?مان/.test(item.country||'');
  // Only explicit headline matches justify a photograph; otherwise contextual graphic.
  const seasonal=/(?:earth.?s seasons|seasonal|فصول الارض|تغير الفصول)/i.test(item.title);
  const vagueResearch=base.topic==='research'&&!/(?:laborator|experiment|research paper|journal|مختبر|تجربة|مجلة علمية)/i.test(item.title);
  const choices=base.label==='مستجدات من المصدر'||vagueResearch?[]:seasonal?[sub('satellite'),n('earth'),sub('oman-wadi')]:(local?(omanPools[base.topic]||[]):topicPools[base.topic]||[]);
  return {...base,choices,label:base.label};
 }
 const source=getSourceProfile(item);if(source){const pool=sourceModePool[source.category]||[];const specific=source.domain==='science.nasa.gov'?dis('nasa-archive'):source.domain==='jpl.nasa.gov'?sub('satellite'):source.domain==='home.cern'?n('physics'):source.domain==='wro-association.org'?om('robot-event'):null;return {...source,mark:'◎',choices:[specific,...source.images,...pool]};}
 const discovery=getDiscoveryProfile(item);if(discovery){const extra=item.kind==='opportunity'?(item.title.includes('صحار')?[om('research-presentation'),om('research-data')]:item.title.includes('Junior Innovators')?[om('solar-project'),om('maker-workshop'),n('oman-fair')]:[]):[];return {choices:[discovery.image,...extra],label:labels[item.kind],mark:marks[item.kind]};}
 const resource=getResourceProfile(item);if(resource){
 const curated={'eBird':[om('garden-learning'),n('nature'),om('biodiversity-study')], 'JSXGraph':[sub('line-data'),sub('analytics')], 'Wolfram Demonstrations':[sub('map-data'),sub('line-data')], 'PhET — الرياضيات':[om('math-study'),sub('line-data'),om('flashcards')], 'PhET — الكيمياء':[sub('molecular-desk'),sub('titration'),om('science-reading')]}[item.title];
 return {choices:curated||[resource.image,...(typePool[item.topic]||[]),...(modePool[resource.mode]||[])],label:item.topic,mark:marks[item.kind]}}
 const choices=generic[item.title]||[];
 return {choices,label:labels[item.kind]||item.topic,mark:marks[item.kind]||'◈'};
}
// Greedy allocation of different topic-compatible photographs for the entire displayed set.
// When none remain, create a source/headline-specific graphic instead of repeating or using unrelated photography.
export function selectCardsVisuals(items,reserved=[]){
 const used=new Set(reserved),plans=items.map(item=>({item,plan:visualCandidates(item)})),result=[];
 for(const {item,plan} of plans){
  const candidates=[...new Set(plan.choices.filter(Boolean).map(replacement))];
  const path=candidates.find(x=>!used.has(x))||null;if(path)used.add(path);
  result.push({...plan,path,image:path,identity:item?.title||'',palette:hash(item?.id||item?.url||item?.title)%8});
 }
 return result;
}
export const ALL_VISUAL_PATHS=Object.freeze([...new Set([...Object.values(topicPools).flat(),...Object.values(omanPools).flat(),...Object.values(generic).flat(),...Object.values(homePhotos),...Object.values(STUDENT_REPLACEMENTS)].map(replacement))]);
