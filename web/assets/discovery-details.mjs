// Editorial descriptions and illustrative imagery for the opportunity and digital library directories.
export const DISCOVERY_MODES=Object.freeze({
 'all':{label:'الكل',mark:'◈'}, 'dated':{label:'مواعيد معلنة',mark:'▣'}, 'oman':{label:'فرص عُمانية',mark:'◆'},
 robotics:{label:'روبوتات وبرمجة',mark:'⌘',action:'تحقق من المشاركة'},
 olympiad:{label:'أولمبيادات علمية',mark:'✦',action:'تحقق من المشاركة'},
 challenge:{label:'ابتكار ومشاريع',mark:'⚙',action:'تحقق من المشاركة'},
 events:{label:'مؤتمرات وورش',mark:'▤',action:'استكشف الفعاليات'},
 scholarship:{label:'منح وتبادل',mark:'◇',action:'استكشف الفرص'},
 model:{label:'نماذج ثلاثية الأبعاد',mark:'⬡',action:'استكشف النماذج'},
 gallery:{label:'متاحف وجولات',mark:'▤',action:'ابدأ الاستكشاف'},
 archive:{label:'كتب وأرشيفات',mark:'▧',action:'افتح الأرشيف'},
 space:{label:'صور الفضاء',mark:'◉',action:'استكشف الصور'},
 nature:{label:'التاريخ الطبيعي',mark:'❋',action:'استكشف المقتنيات'}
});
export const DISCOVERY_HUBS=Object.freeze({
 opportunity:{title:'كيف تريد أن تشارك؟',description:'اختر مسار الفرصة المناسب، أو ابدأ بالمواعيد المعلنة.',all:'كل الفرص',modes:['dated','oman','robotics','olympiad','challenge','events','scholarship']},
 visual:{title:'ماذا تريد أن تستكشف؟',description:'انتقل مباشرة إلى نوع المقتنيات أو التجربة البصرية التي تناسب درسك.',all:'كل المكتبة',modes:['model','gallery','archive','space','nature']}
});
// | name | mode | local image | audience | description | suggested use/preparation | access/eligibility guidance
const rows=`
World Robot Olympiad|robotics|discover/robot-competition|طلبة المدارس وفرق الروبوتات|أولمبياد دولي يشجع الطلاب على تصميم الروبوتات وبرمجتها لحل تحديات هندسية، ضمن فئات تختلف بحسب النسخة والعمر.|ابدأ بتجربة بناء روبوت صغير، ثم كوّن فريقًا وتدرّب على حل التحديات وإدارة الوقت.|تختلف الفئات والأعمار ومسارات التأهل؛ ارجع إلى الجهة المنظمة والممثل المحلي في بلدك.
International Mathematical Olympiad|olympiad|discover/math-competition|طلبة المدارس المهتمون بالرياضيات|أولمبياد دولي للتفكير الرياضي المتقدم، يركز على الاستدلال والبرهان وحل المشكلات في مجالات متعددة.|جرّب مسائل السنوات السابقة، وناقش استراتيجيات البرهان مع المعلم وزملائك.|المشاركة الدولية تخضع لاختيار الفرق الوطنية وشروط الأولمبياد؛ تحقق من إجراءات بلدك.
International Physics Olympiad|olympiad|discover/physics-competition|طلبة المرحلة الثانوية المهتمون بالفيزياء|أولمبياد دولي يربط التفكير الفيزيائي بحل المسائل والتجارب العملية وتحليل القياسات.|تدرّب على مسائل القوى والطاقة والكهرباء، ثم ناقش مصادر الخطأ في تجربة آمنة.|راجع شروط اختيار الفريق الوطني والمواعيد والقواعد من الجهة المختصة.
International Chemistry Olympiad|olympiad|discover/chemistry-competition|طلبة المرحلة الثانوية المهتمون بالكيمياء|أولمبياد دولي للمعارف الكيميائية والمهارات التحليلية، يتضمن تحديات نظرية وعملية وفق اللائحة الرسمية.|راجع مفاهيم التفاعلات والحسابات الكيميائية، وتدرّب على مسائل منشورة بإشراف المعلم.|التأهل عبر الجهة الوطنية؛ لا تنفذ التجارب غير الآمنة أو المتقدمة دون مختبر وإشراف مؤهل.
Society for Science|challenge|discover/science-fair|طلاب المشاريع العلمية والمرشدون|جهة تنظم المعرض الدولي للعلوم والهندسة ISEF وتتيح معلومات عن إعداد المشروعات البحثية وأسس المشاركة والتقييم.|ابدأ بسؤال بحثي محدد وخطة قياس واضحة، واحتفظ بدفتر توثيق لنتائج مشروعك.|يُرجع إلى معارض التأهل المعتمدة، وقواعد الأخلاقيات والسلامة والفئات العمرية الرسمية.
FIRST|robotics|news/robotics|فرق الروبوتات والطلاب والمعلمون|برامج ومسابقات هندسية تجمع التصميم والبرمجة والعمل الجماعي والتوثيق؛ تختلف مسارات المشاركة حسب البرنامج والبلد.|كوّن فريقًا يتوزع فيه الأدوار بين التصميم والبرمجة والاختبار، ثم جرّب نموذجًا أوليًا.|تحقق من البرنامج المناسب للعمر، ومن توفر جهة محلية، والتكاليف وشروط التسجيل.
Technovation|robotics|discover/girls-code|الطالبات والمرشدات|تحديات تعليمية تشجع الفتيات على ابتكار حلول تقنية لمشكلات مجتمعية وتطوير أفكار وتطبيقات رقمية.|اختاري مشكلة في المدرسة، صممي مسارًا بسيطًا للتطبيق واختبري الفكرة مع المعلمة.|الأعمار والتسجيل والفرق والدعم تختلف حسب البرنامج والدورة؛ راجعي الموقع الرسمي.
Bebras|robotics|discover/computing-challenge|طلبة المدارس والمعلمون|مبادرة دولية لتطوير التفكير الحاسوبي والمنطقي عبر مسائل وأنشطة قصيرة، لا تعتمد دائمًا على معرفة سابقة بالبرمجة.|ناقش مع الطلاب أكثر من استراتيجية لحل لغز، ثم اشرح الخوارزمية بالكلمات.|تختلف الجهة المنظمة محليًا والفئات ومواعيد التحدي؛ تحقق من المسار الرسمي لبلدك.
International Biology Olympiad|olympiad|discover/biology-competition|طلبة المرحلة الثانوية المهتمون بالأحياء|أولمبياد دولي يستكشف مفاهيم علوم الحياة والاستدلال العلمي والتطبيقات العملية وفق ضوابطه.|راجع موضوعات الخلية والوراثة والبيئة، وحلل رسمًا أو بيانات تجربة بسيطة.|يخضع الاشتراك لآلية اختيار ممثلي الدول وشروط الأهلية الرسمية.
NASA Space Apps Challenge|challenge|discover/space-hackathon|الطلاب والباحثون والمبتكرون والفرق|هاكاثون يطرح تحديات مرتبطة بالفضاء والأرض والبيانات، ويشجع الفرق على ابتكار حلول وتصميم نماذج وأفكار.|استكشف مشكلة مرتبطة بالأرض أو الفضاء وحدد البيانات التي تحتاجها قبل بناء نموذج الحل.|راجع التحديات الحالية وموعد النسخة وشروط الفريق والعمر والمشاركة المحلية أو عن بُعد.
UNESCO Events|events|discover/research-conference|المعلمون والتربويون والباحثون|بوابة فعاليات وندوات ومؤتمرات تدخل ضمن مجالات التعليم والعلوم والثقافة والمعرفة والتنمية.|ابحث عن جلسة تخدم تخصصك، وسجل الأسئلة والأفكار التي يمكن توظيفها في بيئتك التعليمية.|تختلف لغة الفعالية وطريقة المشاركة والأهلية؛ تحقق من صفحة الفعالية الأصلية.
CERN Events|events|news/physics|المعلمون والباحثون وطلبة العلوم|تقويم فعاليات علمية وأكاديمية في مجالات فيزياء الجسيمات والتقنيات المرتبطة بها، مع تفاصيل لكل فعالية.|اختر فعالية تمهيدية في الفيزياء ودوّن المفاهيم المرتبطة بالمناهج قبل متابعتها.|قد تتطلب الفعاليات تسجيلًا أو شروطًا خاصة؛ راجع صفحتها الأصلية.
DAAD|scholarship|news/campus|طلبة التعليم العالي والباحثون|بوابة منح وتبادل ودعم الدراسة والبحث في ألمانيا، تتيح استكشاف البرامج والجهات والمسارات المناسبة.|حدد تخصصك ومرحلتك الدراسية، ثم جهز قائمة بمتطلبات اللغة والوثائق قبل التقديم.|الأهلية والتمويل والمواعيد تختلف بين البرامج؛ لا تعني هذه البطاقة وجود منحة مفتوحة.
Erasmus+|scholarship|news/education|الطلبة والمعلمون والمؤسسات التعليمية|برامج أوروبية للتعليم والتدريب والتبادل والتعاون وتطوير المهارات، تشمل فرصًا متنوعة بحسب البرنامج والجهة.|ناقش مع مؤسستك التعليمية البرامج التي يمكن المشاركة فيها وحدد هدفك من التبادل.|تختلف أهلية الدول والمؤسسات والبرامج والتمويل، فراجع الدعوة الرسمية المناسبة.
British Council|events|learn/geometry|المعلمون والطلاب والتربويون|بوابة مبادرات وموارد وبرامج تعليمية وثقافية وتطوير مهني، مع أنشطة متفاوتة حسب الدولة.|استكشف فرصة لتطوير اللغة أو أساليب التدريس واختر نشاطًا يناسب احتياجاتك.|تحقق من توفر البرنامج محليًا ومواعيده وتكلفته وشروطه.
المؤتمر الطلابي البحثي السابع — جامعة صحار|events|news/oman-campus|الطلبة الباحثون والمرشدون في عُمان|مؤتمر طلابي بحثي معلن بجامعة صحار، يتيح للطلبة الاطلاع على المشاركة البحثية وتقديم مخرجات دراساتهم بحسب شروط المؤتمر.|أعد ملخصًا يوضح مشكلة البحث والمنهج والنتائج، وراجعه مع مشرفك قبل التقديم.|تواريخ المؤتمر ونهاية تقديم الملخصات محفوظة من الإعلان المدرج؛ تحقق من الشروط والموعد لدى الجامعة.
Pitch Night 2027 — عُمان|challenge|news/oman-fair|طلبة الصفوف 9–12 في عُمان بحسب الإعلان|تحدٍّ لأفكار ريادة الأعمال والابتكار الطلابي، يساعد على تحويل الفكرة إلى عرض واضح يشرح المشكلة والحل والقيمة.|جهز عرضًا موجزًا يبين لماذا فكرتك مهمة وكيف يمكن اختبارها، واطلب رأي المعلم.|التاريخ والأهلية وفق الإعلان المدرج؛ راجع الجهة والمدرسة لتأكيد التسجيل والمتطلبات.
Junior Innovators Challenge 2027|challenge|news/events|طلاب مؤهلون من معارض العلوم الأمريكية|تحدٍّ للمبتكرين الصغار يستند إلى الترشيح من معارض علوم مؤهلة في الولايات المتحدة، ويُبرز مهارات البحث والمشروعات.|ركّز على توثيق تجربة علمية وشرح خطواتك ونتائجك، واستكشف قواعد الترشيح الأصلية.|ليس مسار تسجيل مفتوحًا عالميًا؛ المشاركة مخصصة للمرشحين المؤهلين وفق القواعد الأمريكية المنشورة.
Smithsonian 3D|model|discover/museum-3d|الطلاب والمعلمون ومحبو التاريخ العلمي|مقتنيات رقمية ثلاثية الأبعاد مرتبطة بالمجموعات المتحفية، تتيح معاينة بعض القطع والنماذج من زوايا مختلفة بدل الصورة الثابتة.|اختر نموذجًا وقارن بين شكله من منظورين، ثم اشرح ما تستطيع ملاحظته من تفاصيله.|قد تتفاوت خصائص العرض والتنزيل والترخيص بين النماذج والأجهزة.
Google Arts & Culture|gallery|discover/art-gallery|الطلاب والمعلمون والأسرة|بوابة للاستكشاف البصري للمقتنيات والمواقع والمتاحف والمعارض الرقمية من جهات متعددة حول العالم.|استكشف معرضًا مرتبطًا بتاريخ العلوم أو الحضارات، واختر قطعة واشرح سياقها وماذا تعلمت منها.|بعض التجارب تتطلب متصفحًا حديثًا أو تختلف بحسب الجهاز؛ راجع حقوق المقتنيات.
Biodiversity Heritage Library|archive|discover/biodiversity-books|الطلاب والباحثون ومعلمو الأحياء|مكتبة رقمية متخصصة في أدبيات التنوع الحيوي والتاريخ الطبيعي؛ تجمع كتبًا ورسومًا وأوصافًا تاريخية للكائنات.|قارن رسمًا نباتيًا أو حيوانيًا قديمًا بصورة حديثة، وابحث عن الاسم العلمي والمصدر.|راجع حقوق كل مادة، وميّز بين المعرفة التاريخية والتصنيف العلمي الحديث.
NASA Image Library|space|discover/nasa-archive|طلاب الفلك والعلوم والمعلمون|مكتبة وسائط علمية تتضمن صورًا وعروضًا ومواد مرتبطة بمهام الفضاء والأرض والكواكب؛ تساعد في بناء دروس مرئية.|اختر صورتين من مهام مختلفة، واقرأ وصفهما لتفسير ما تُظهرانه من ظواهر علمية.|راجع حقوق الاستخدام والإسناد الخاصة بالمادة، ولا تفترض أن كل عنصر متاح لإعادة الاستخدام دون شروط.
Natural History Museum|nature|discover/dinosaur-museum|الطلاب والمعلمون ومحبو علوم الحياة والأرض|موارد ومقتنيات في التاريخ الطبيعي، تتناول الأحافير والحياة والتنوع الحيوي والظواهر الجيولوجية، بحسب المحتوى الرقمي المتاح.|اختر كائنًا أو أحفورة، ثم صمم بطاقة معرفية عن خصائصه والدليل الذي تعلمت منه.|قد تتفاوت المواد المتاحة رقميًا والتراخيص، وتختلف زيارة المتحف الفعلية عن الاستكشاف عبر الموقع.
Europeana|archive|discover/european-archive|الطلاب والباحثون والمعلمون|بوابة رقمية لمقتنيات ثقافية وتاريخية وعلمية من مؤسسات أوروبية، ومنها صور وخرائط ووثائق وكتب رقمية.|اختر وثيقة أو خريطة من فترة تاريخية ومادة من فترة أخرى وقارن السياق والأدلة.|تختلف لغة السجلات ومصدرها وترخيص كل مقتنى، فراجع وصفه قبل إعادة الاستخدام.
Australian Museum|nature|discover/australian-museum|الطلاب والمعلمون والمهتمون بالتنوع الحيوي|موارد معرفية مرتبطة بالتاريخ الطبيعي والبيئة والكائنات والأرض، مع موضوعات تساعد على فهم تنوع الحياة في أستراليا.|اختر كائنًا من بيئة أسترالية وقارنه بكائن يعيش في البيئة العُمانية من حيث التكيفات.|راجع المحتوى الرقمي المتاح والحقوق؛ لا تفترض أن جميع مقتنيات المعرض متاحة رقميًا.
National Museum of Nature and Science|gallery|discover/japanese-museum|الطلاب والمعلمون والأسر|موقع المتحف الوطني الياباني للطبيعة والعلوم، يعرّف بمجموعات علمية وموضوعات في الطبيعة والتاريخ والتكنولوجيا بحسب الموارد المتاحة.|استكشف موضوعًا علميًا وقارن طريقة عرضه بما تعرفه من المنهج الدراسي.|تختلف لغة المحتوى وتوفر الزيارات الرقمية والمواد التعليمية؛ راجع الموقع قبل النشاط.
`.trim().split('\n');
const profiles=new Map(rows.map(row=>{
 const [title,mode,image,audience,description,activity,setup]=row.split('|');
 if(!title||!DISCOVERY_MODES[mode]||!image||!audience||!description||!activity||!setup)throw Error('Invalid discovery profile '+title);
 return [title,Object.freeze({mode,image,audience,description,activity,setup})];
}));
export function getDiscoveryProfile(item){return DISCOVERY_HUBS[item?.kind]?profiles.get(item.title)||null:null}
export const DISCOVERY_PROFILE_COUNT=profiles.size;
export function todayInOman(now=new Date()){
 try{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Muscat',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day}catch{return now.toISOString().slice(0,10)}
}
const validDate=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value));
export function deadlineStatus(item,today=todayInOman()){
 const date=validDate(item?.deadline)?item.deadline:validDate(item?.eventDate)?item.eventDate:null;
 if(!date)return 'unknown';return date<today?'elapsed':date===today?'today':'upcoming';
}
export function matchesDiscoveryMode(item,mode){
 if(mode==='all')return true;
 if(mode==='dated')return validDate(item.deadline)||validDate(item.eventDate);
 if(mode==='oman')return item.country==='عُمان';
 return getDiscoveryProfile(item)?.mode===mode;
}
const opportunityPriority=['World Robot Olympiad','International Mathematical Olympiad','International Physics Olympiad','International Chemistry Olympiad','International Biology Olympiad','Society for Science','FIRST','Technovation','Bebras','NASA Space Apps Challenge','UNESCO Events','CERN Events','DAAD','Erasmus+','British Council'];
const visualPriority=['Smithsonian 3D','NASA Image Library','Natural History Museum','Google Arts & Culture','Biodiversity Heritage Library','Europeana','Australian Museum','National Museum of Nature and Science'];
export function compareDiscovery(a,b,today=todayInOman()){
 if(a.kind==='opportunity'&&b.kind==='opportunity'){
  const rank=x=>({today:0,upcoming:0,unknown:1,elapsed:2})[deadlineStatus(x,today)];
  const d=rank(a)-rank(b);if(d)return d;
  if(rank(a)===0)return (a.deadline||a.eventDate).localeCompare(b.deadline||b.eventDate);
  if(rank(a)===2)return (b.deadline||b.eventDate).localeCompare(a.deadline||a.eventDate);
  return opportunityPriority.indexOf(a.title)-opportunityPriority.indexOf(b.title);
 }
 if(a.kind==='visual'&&b.kind==='visual')return visualPriority.indexOf(a.title)-visualPriority.indexOf(b.title);
 return 0;
}
