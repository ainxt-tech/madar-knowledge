// Local, editorial illustration selection. Never loads a URL taken from a news feed.
// Headline evidence takes precedence over the publisher's broad subject category.
const topics=Object.freeze({
 weather:{label:'الطقس والمناخ',mark:'☁',image:'weather'},
 marine:{label:'البحار والأحياء البحرية',mark:'≈',image:'marine'},
 astronomy:{label:'الفلك والكون',mark:'✦',image:'astronomy'},
 space:{label:'استكشاف الفضاء',mark:'◈',image:'space'},
 chemistry:{label:'الكيمياء والمواد',mark:'⌬',image:'chemistry'},
 physics:{label:'الفيزياء',mark:'∿',image:'physics'},
 biology:{label:'علم الأحياء',mark:'⊕',image:'biology'},
 research:{label:'الأبحاث العلمية',mark:'◈',image:'research'},
 robotics:{label:'الروبوتات والهندسة',mark:'⚙',image:'robotics'},
 education:{label:'التعليم والتربية',mark:'▤',image:'education'},
 math:{label:'الرياضيات',mark:'∑',image:'math'},
 energy:{label:'الطاقة',mark:'☀',image:'energy'},
 medicine:{label:'الصحة والعلوم الطبية',mark:'✚',image:'medicine'},
 earth:{label:'علوم الأرض',mark:'◇',image:'earth'},
 nature:{label:'البيئة والتنوع الحيوي',mark:'❋',image:'nature'},
 events:{label:'الفرص والفعاليات',mark:'★',image:'events'},
 technology:{label:'التقنية والابتكار',mark:'▦',image:'technology'},
 campus:{label:'الجامعات والتعليم العالي',mark:'▥',image:'campus'},
 general:{label:'مستجدات معرفية',mark:'◈',image:null}
});
const norm=v=>String(v??'').normalize('NFKD').replace(/\p{M}/gu,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').toLowerCase();
// Terms in Arabic, English, and common European feed languages. Only explicit subject signals.
const rules=[
 ['weather',/\b(?:storms?|hurricanes?|cyclones?|typhoons?|flood(?:s|ing|ed)?|blizzards?|snowstorms?|heatwaves?|weather|tornado(?:es)?|rainfall|drought(?:s)?|wildfires?)\b|عواصف|عاصف|اعصار|اعاصير|فيضانات|فيضان|امطار|موجة حر|طقس|جفاف|tempestade|tormenta|inundacion|inondation|uberflutung|sturm|orkan/iu],
 ['marine',/\b(?:ocean(?:s|ic)?|marine|seas?|coral|reefs?|fish(?:es)?|crab(?:s)?|shark(?:s)?|whale(?:s)?|dolphins?|seals?|octopus|squid|jellyfish|seabed|seaweed|underwater|undersea|coastal)\b|البحار|بحري|البحرية|المحيط|محيطات|سرطان البحر|الشعاب|الاسماك|حيتان|الدلافين|قنديل البحر|oceano|oceanos|marino|marinho|ballena|delfin|meerestier|koralle|pesci/iu],
 ['space',/\b(?:astronauts?|cosmonauts?|spacecraft|spaceflight|spacewalk|rocket(?:s)?|satellites?|launch vehicle|space station|space photo|artemis|mars rover|lunar mission|space mission|nasa mission|orbit(?:al|ing|ed)?|spacex)\b|رائد الفضاء|رواد الفضاء|طاقم الفضاء|السير في الفضاء|محطة الفضاء|مركبة فضائية|قمر صناعي|اقمار صناعية|صاروخ|صواريخ|اطلاق فضائي|مسبار|مهمه فضائيه|astronauta|satelite|raumfahrt|satellit|sonde|spaziale/iu],
 ['astronomy',/\b(?:astronomy|astrophysics|galax(?:y|ies)|nebula(?:e|s)?|black holes?|exoplanets?|asteroids?|comets?|cosmos|supernova(?:e|s)?|stellar|star formation|dwarf stars?|dwarf galaxies|telescopes?|milky way|solar system|night sky|celestial|star(?:s)?[ -]forming|dark matter|dark energy|planets?|moon|constellation)\b|فلك|الفلك|الكون|مجرة|مجرات|سديم|سدم|نجوم|كويكب|كواكب|كوكب|مذنبات|ثقب اسود|ثقوب سوداء|المادة المظلمة|المجموعة الشمسية|تلسكوب|مرصد فلكي|galaxia|nebulosa|asteroide|telescopio|astronomia|universo|galaxie|sternentstehung|schwarzes loch/iu],
 ['medicine',/\b(?:cancer|tumou?rs?|disease(?:s)?|health|medicine|medical|vaccines?|virus(?:es)?|viral|diabetes|patients?|clinical|antibiotic(?:s)?|pandemic|infection(?:s)?|therapy|therapies|brain|alzheimer|dementia|hospitals?|drug discovery|mental health|hair.loss|follicles?)\b|سرطان(?! البحر)|امراض|مرض|الصحة|الطب|طبيا|لقاح|لقاحات|فيروس|عدوى|علاج|المخ|الدماغ|المستشفى|مرضى|salud|saude|medicin|vacuna|vacina|enfermedad|doenca|krankheit|krebs|sante|maladie/iu],
 ['robotics',/\b(?:robot(?:s|ic|ics)?|humanoid(?:s)?|robotic arm|autonomous vehicle|prosthetic|drones?|mechatronics|mechanical engineering)\b|روبوت|الروبوتات|انسان الي|ذراع الي|طائرات مسيرة|ميكاترون|robotica|robotique|roboter|dron/iu],
 ['energy',/\b(?:renewable(?:s)?|solar power|solar panels?|wind power|wind turbines?|clean energy|energy storage|electricity|batteries|battery|hydrogen|nuclear energy|fusion energy|fuel cells?|power grid|photovoltaics?)\b|الطاقة|طاقة شمسية|طاقة الرياح|هيدروجين|بطارية|بطاريات|الكهرباء|الطاقة النووية|الاندماج النووي|energia|eolica|fotovoltaic|wasserstoff|batterie|stromnetz/iu],
 ['math',/\b(?:math(?:s|ematics|ematical)?|geometry|algebra|calculus|prime numbers?|theorem(?:s)?|number theory|statistics|probability|combinatorics|topology|equations?|fraction(?:s)?|geometric)\b|رياضيات|الرياضيات|هندسة رياضية|معادلات|معادلة|الجبر|التفاضل|التكامل|الاحتمالات|احصاء|نظرية الاعداد|اعداد اولية|matematica|mathemati|matematy|geometria|geometrie|algebre/iu],
 ['chemistry',/\b(?:chemistry|chemical(?:s)?|molecules?|molecular reaction|catalysts?|polymer(?:s)?|compounds?|synthesis|synthetic chemistry|crystals?|nanomaterials?|periodic table|biochemistry|electrochemistry|solvents?)\b|كيمياء|كيميائي|الكيميائية|جزيئات|جزيء|محفزات|محفز|بوليمر|مركبات|الجدول الدوري|بلورات|quimica|chimie|chemie|chimica|molecula|molekular/iu],
 ['physics',/\b(?:physics|quantum|particles?|laser(?:s)?|optics|photons?|electron(?:s)?|protons?|neutrinos?|magnet(?:s|ic|ism)?|superconduct(?:or|ing|ivity)|relativity|gravity|gravitational|wave mechanics|brownian motion|isaac newton|accelerators?)\b|فيزياء|الفيزياء|فيزيائي|الكم|كميه|جسيمات|فوتونات|الليزر|الكترونات|مغناطيس|الجاذبية|النسبية|فيزيا|fisica|physik|quantique|quantique|quantica|quanten|fizyka/iu],
 ['biology',/\b(?:biology|biological|genes?|genetic(?:s)?|genome(?:s)?|dna|rna|cells?|microbes?|bacteria|protein(?:s)?|enzymes?|evolution|microbiome|microbiology|crispr|organisms?)\b|احياء|الاحياء|الجينات|جينات|الجينوم|حمض نووي|الخلية|خلايا|بكتيريا|ميكروبات|بروتين|انزيم|التطور|كائنات|احافير|biologia|biologie|genoma|genetik|celulas|cellule|bakterien/iu],
 ['earth',/\b(?:geology|geological|earthquake(?:s)?|volcano(?:es)?|volcanic|landslides?|tectonic|soil|rocks?|minerals?|mountain(?:s)?|glaciers?|permafrost|paleontology|palaeontology|archaeology|fossils?|neanderthals?|ancient bones)\b|جيولوجيا|زلزال|زلازل|بركان|براكين|انهيار ارضي|صخور|معادن|تربة|الجبال|الانهار الجليدية|اثار|archeologi|geologia|geologie|vulkan|terremoto|glaciares/iu],
 ['nature',/\b(?:biodiversity|ecosystem(?:s)?|wildlife|forest(?:s|ry)?|conservation|climate change|carbon emissions|environment(?:al)?|habitat(?:s)?|pollution|extinction|agriculture|plant(?:s|ing)?|pollinators?|insects?|birds?|animals?|species|mammals?|amphibians?|frogs?|reptiles?)\b|البيئه|البيئة|تنوع حيوي|غابات|الغابة|الحياة البرية|انقراض|المناخ|انبعاثات|تلوث|زراعة|نباتات|الطيور|حشرات|حيوانات|biodiversidade|biodiversidad|floresta|bosque|umwelt|miljo|naturaleza|ambiental/iu],
 ['events',/\b(?:olympiads?|science fair|robotics competition|student competition|scholarships?|fellowships?|call for proposals|science festival|science contest|science challenge|workshops?|conference(?:s)?|award ceremony)\b|مسابقة|مسابقات|اولمبياد|منح دراسية|منحة دراسية|مؤتمر|مؤتمرات|ورشة|ورش عمل|معرض علمي|فعاليات|ملتقى|concurso|olimpiada|becas|conferencia|bourse|concours|wettbewerb/iu],
 ['education',/\b(?:schools?|teachers?|teaching|classrooms?|students?|education(?:al)?|learning outcomes|learning environments?|learning disabilities|learning skills|pedagog(?:y|ical)|curriculum|literacy|homework|lessons?|pupils?|children|kindergarten|campus|assessment|instruction)\b|التعليم|تعليمي|التعلم|التربية|تربوي|معلم|معلمين|طلاب|(?:^|[^\p{L}])(?:ال)?طالب(?=$|[^\p{L}])|مدرسة|مدارس|صف دراسي|مناهج|درس|دروس|طفل|اطفال|educacion|educacao|educati|schule|lernen|lehrer|unterricht|schuler|enseign|scolaire|insegn/iu],
 ['technology',/\b(?:artificial intelligence|ai|machine learning|comput(?:ing|er|ers|ational)|microchips?|semiconductors?|algorithms?|software|cybersecurity|data science|electronics|internet|digital|innovations?|virtual reality)\b|ذكاء اصطناعي|الذكاء الاصطناعي|خوارزمية|خوارزميات|الحاسوب|الكمبيوتر|البرمجة|تقنية|تقنيات|تكنولوجيا|الابتكار|الالكترونيات|الواقع الافتراضي|inteligencia artificial|inteligencia|tecnologia|technologie|kunstliche intelligenz|informatik/iu],
 ['campus',/\b(?:universit(?:y|ies)|college(?:s)?|higher education|campus|academi(?:a|c)|graduate students?|research institute)\b|جامعة|جامعات|التعليم العالي|اكاديمية|universidad|universidade|universite|universitat|universita/iu],
 ['research',/\b(?:research(?:ers?)?|scientists?|laborator(?:y|ies)|experiments?|stud(?:y|ies)|discovery|scientific)\b|بحث علمي|ابحاث|باحث|دراسة|دراسات|مختبر|اكتشاف|cientific|pesquisa|recherche|forschung|ricerca/iu]
];
const categoryRules=[
 ['weather',/الطقس|مناخ/],['marine',/البحار|بحري|محيط/],['space',/فضاء/],['astronomy',/فلك/],['medicine',/الصحه|الصحة|الطب/],['robotics',/روبوت|هندسة/],['energy',/الطاقة/],['math',/رياضيات/],['chemistry',/كيمياء/],['physics',/فيزياء/],['biology',/الاحياء/],['earth',/الارض/],['nature',/البيئة|البيئه|تنوع حيوي/],['events',/مسابق|فرص|فعاليات/],['education',/التربية|التعليم|تعلم/],['technology',/التقنية|التكنولوجيا|برمجة/],['research',/الابحاث|ابحاث|البحث العلمي/]
];
const headlineTopic=item=>{const title=norm(item.title);if(/\b(?:earth'?s? seasons|seasonal shifts?|seasons? (?:are|have|shift)|seasonal cycles?)\b|فصول الارض|تغير الفصول/.test(title))return 'earth';return rules.find(([,re])=>re.test(title))?.[0]||null;};
export function classifyNews(item={}){
 const byTitle=headlineTopic(item);
 if(byTitle)return byTitle;
 const category=norm(item.category||item.topic);
 const byCategory=categoryRules.find(([,re])=>re.test(category));
 return byCategory?.[0]||'general';
}
function hash(value){let h=2166136261;for(const c of String(value??'')){h=Math.imul(h^c.charCodeAt(0),16777619)}return h>>>0}
export const NEWS_IMAGES=Object.freeze(Object.values(topics).map(t=>t.image).filter(Boolean));
export const OMAN_IMAGES=Object.freeze(['oman-classroom','oman-robotics','oman-research','oman-fair','oman-campus','oman-chemistry','oman-environment','oman-astronomy','oman-solar']);
const localPools={
 weather:['oman-environment','oman-research'],marine:['oman-environment','oman-research'],astronomy:['oman-astronomy','oman-classroom'],space:['oman-astronomy','oman-robotics'],chemistry:['oman-chemistry','oman-research'],physics:['oman-solar','oman-classroom','oman-chemistry'],biology:['oman-research','oman-environment'],research:['oman-research','oman-campus','oman-chemistry'],robotics:['oman-robotics','oman-classroom','oman-solar'],education:['oman-classroom','oman-campus','oman-fair'],math:['oman-campus','oman-classroom'],energy:['oman-solar','oman-classroom'],medicine:['oman-research','oman-chemistry'],earth:['oman-environment','oman-solar'],nature:['oman-environment','oman-research'],events:['oman-fair','oman-classroom','oman-robotics'],technology:['oman-robotics','oman-solar','oman-campus'],campus:['oman-campus','oman-classroom','oman-research'],general:['oman-classroom','oman-campus','oman-research']
};
export function selectNewsVisuals(items){
 const recent=[], result=[];let previousPalette=-1;
 for(const item of items){
  if(!item||item.kind&&item.kind!=='news'){result.push(null);continue}
  const explicit=headlineTopic(item),topic=classifyNews(item),entry=topics[topic],label=explicit?entry.label:'مستجدات من المصدر';
  let image=explicit&&entry.image&&!recent.includes(entry.image)?entry.image:null;
  if(norm(item.country)==='عمان'){
   const primary=localPools[topic]||localPools.general,start=hash(item.id||item.url||item.title)%primary.length;
   const ordered=[...primary.slice(start),...primary.slice(0,start)];
   image=ordered.find(x=>!recent.includes(x))||null;
  }
  let palette=hash(item.id||item.url||item.title)%8;if(palette===previousPalette)palette=(palette+1)%8;previousPalette=palette;
  result.push({topic,label,mark:entry.mark,image,palette});
  recent.push(image);if(recent.length>5)recent.shift();
 }
 return result;
}
