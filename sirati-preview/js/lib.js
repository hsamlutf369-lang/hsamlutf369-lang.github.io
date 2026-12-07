/*
 * Sirati — profession library. Every phrase is written in both languages ("Arabic|English"),
 * so one tap fills the Arabic and the English CV together. Works offline, no server.
 */
const LIB = (() => {
  'use strict';
  const P = s => { const [ar, en] = s.split('|'); return { ar: ar.trim(), en: (en || ar).trim() }; };
  const L = arr => arr.map(P);

  const cats = [
    { id: 'build',   icon: '🧱', name: P('البناء والتشطيب|Construction & finishing') },
    { id: 'retail',  icon: '🛒', name: P('المحلات والمستودعات|Shops & warehouses') },
    { id: 'drive',   icon: '🚚', name: P('المبيعات والتوصيل والقيادة|Sales, delivery & driving') },
    { id: 'maint',   icon: '🔧', name: P('الصيانة والفنيون|Maintenance & technicians') },
    { id: 'food',    icon: '🍳', name: P('المطاعم والضيافة|Restaurants & hospitality') },
    { id: 'service', icon: '✂️', name: P('الخدمات والنظافة|Services & cleaning') },
    { id: 'farm',    icon: '🛡️', name: P('الأمن والزراعة|Security & farming') },
    { id: 'office',  icon: '🗂️', name: P('المكاتب والإدارة|Office & admin') },
    { id: 'pro',     icon: '🎓', name: P('الخريجون والمهنيون|Graduates & professionals') },
  ];

  // id, cat, icon, title, domain (for the summary), tasks, skills
  const raw = [
    // ── Construction & finishing
    ['plasterer', 'build', '🧱', 'مليّس|Plasterer', 'لياسة الجدران والأسقف الداخلية والخارجية|interior and exterior wall and ceiling plastering',
      ['لياسة الجدران والأسقف بالأسمنت والجبس|Plastering walls and ceilings with cement and gypsum', 'ضبط استقامة الجدران وزواياها بالقدة والميزان|Keeping walls and corners straight using screeds and levels', 'تجهيز الخلطات بالنسب الصحيحة|Mixing mortar in the correct ratios', 'تركيب الزوايا الحديدية والشبك|Installing corner beads and mesh', 'تنظيف الموقع بعد إنهاء العمل|Cleaning the site after finishing'],
      ['لياسة بدقة ونعومة عالية|Smooth, precise plastering', 'قراءة المخططات البسيطة|Reading basic drawings', 'استخدام القدة والميزان والخيط|Using screeds, levels and string lines', 'السرعة مع الجودة|Speed with quality', 'العمل على السقالات بأمان|Working safely on scaffolding']],
    ['tiler', 'build', '◻️', 'مبلّط|Tiler', 'تبليط الأرضيات والجدران وتركيب السيراميك والبورسلان|floor and wall tiling, ceramic and porcelain installation',
      ['تبليط الأرضيات والجدران|Tiling floors and walls', 'قص وتركيب السيراميك والبورسلان والرخام|Cutting and laying ceramic, porcelain and marble', 'ضبط الميول والمناسيب في الحمامات والمطابخ|Setting slopes and levels in bathrooms and kitchens', 'تعبئة الفواصل (الترويب) بنظافة|Grouting joints neatly', 'التشطيب بدقة ونظافة|Finishing with accuracy and cleanliness'],
      ['تركيب البورسلان كبير الحجم|Large-format porcelain installation', 'القص بالصاروخ والمكينة بدقة|Accurate cutting with grinders and tile cutters', 'ضبط المحاذاة والفواصل|Alignment and even joints', 'العزل المائي قبل التبليط|Waterproofing before tiling', 'حساب الكميات وتقليل الهدر|Estimating quantities and reducing waste']],
    ['painter', 'build', '🎨', 'دهّان|Painter', 'دهان المباني الداخلي والخارجي والديكورات|interior and exterior painting and decorative finishes',
      ['تجهيز الجدران بالمعجون والصنفرة|Preparing walls with filler and sanding', 'دهان داخلي وخارجي بالرول والبخاخ|Interior and exterior painting with rollers and sprayers', 'تنفيذ دهانات الديكور والرخامي|Applying decorative and marble-effect paints', 'خلط الألوان ومطابقتها|Mixing and matching colours', 'حماية الأرضيات والأثاث أثناء العمل|Protecting floors and furniture while working'],
      ['تشطيب ناعم بدون آثار|Smooth, mark-free finish', 'استخدام البخاخ (الرشاش)|Spray painting', 'معرفة أنواع الدهانات|Knowledge of paint types', 'دهان الأسقف المرتفعة|Painting high ceilings', 'إصلاح التشققات قبل الدهان|Repairing cracks before painting']],
    ['carpenter', 'build', '🪚', 'نجّار|Carpenter', 'أعمال النجارة والأبواب والمطابخ والأثاث|carpentry, doors, kitchens and furniture',
      ['تصنيع وتركيب الأبواب والنوافذ الخشبية|Making and installing wooden doors and windows', 'تفصيل وتركيب المطابخ والخزائن|Building and installing kitchens and wardrobes', 'صيانة الأثاث والأبواب|Repairing furniture and doors', 'نجارة القوالب للخرسانة|Formwork carpentry for concrete', 'القياس والقص بدقة|Measuring and cutting accurately'],
      ['استخدام أدوات النجارة الكهربائية|Using power woodworking tools', 'قراءة المخططات|Reading drawings', 'التركيب والتشطيب|Fitting and finishing', 'العمل بالخشب والـ MDF|Working with wood and MDF', 'الدقة في المقاسات|Precise measurements']],
    ['smith', 'build', '⚒️', 'حدّاد|Blacksmith / steel fixer', 'أعمال الحدادة وتشكيل وتركيب الحديد|metalwork and steel fabrication and fixing',
      ['تصنيع الأبواب والشبابيك الحديدية|Fabricating steel doors and window grilles', 'تقطيع وتشكيل حديد التسليح وربطه|Cutting, bending and tying rebar', 'تركيب الهناجر والمظلات|Installing steel sheds and shades', 'اللحام والتجميع|Welding and assembly', 'الدهان المضاد للصدأ|Applying anti-rust coating'],
      ['قراءة مخططات التسليح|Reading reinforcement drawings', 'اللحام الكهربائي|Arc welding', 'استخدام الصاروخ والمثقاب|Using grinders and drills', 'العمل على المرتفعات بأمان|Working safely at height', 'دقة القياس|Accurate measuring']],
    ['plumber', 'build', '🚰', 'سبّاك|Plumber', 'تمديدات وصيانة شبكات المياه والصرف|water supply and drainage installation and repair',
      ['تمديد مواسير المياه والصرف|Installing water and drainage pipes', 'تركيب الأطقم الصحية والسخانات|Installing sanitary fixtures and water heaters', 'كشف التسربات وإصلاحها|Detecting and fixing leaks', 'تركيب المضخات والخزانات|Installing pumps and tanks', 'تسليك المجاري|Clearing blocked drains'],
      ['لحام مواسير PPR|PPR pipe welding', 'قراءة المخططات الصحية|Reading plumbing drawings', 'اختبار الضغط|Pressure testing', 'صيانة السخانات|Water heater maintenance', 'العمل النظيف والمرتب|Clean, tidy work']],
    ['electrician', 'build', '⚡', 'كهربائي|Electrician', 'التمديدات الكهربائية وصيانة المباني|building electrical installation and maintenance',
      ['تمديد الأسلاك والمواسير الكهربائية|Installing wiring and conduits', 'تركيب اللوحات والقواطع|Installing distribution boards and breakers', 'تركيب الإنارة والأفياش والمراوح|Installing lighting, sockets and fans', 'كشف الأعطال وإصلاحها|Finding and fixing faults', 'الالتزام بقواعد السلامة الكهربائية|Following electrical safety rules'],
      ['قراءة المخططات الكهربائية|Reading electrical drawings', 'استخدام جهاز الفحص (الملتيميتر)|Using a multimeter', 'التمديد الأرضي والعلوي|Concealed and surface wiring', 'أنظمة الطاقة الشمسية البسيطة|Basic solar power systems', 'السلامة المهنية|Occupational safety']],
    ['welder', 'build', '🔥', 'لحّام|Welder', 'لحام الحديد والهياكل المعدنية|steel and metal structure welding',
      ['لحام الهياكل والأنابيب المعدنية|Welding steel structures and pipes', 'تجهيز القطع وتنظيف اللحام|Preparing parts and cleaning welds', 'اللحام بالأرجون والكهرباء|TIG and arc welding', 'قص المعادن بالأكسجين|Oxy-fuel cutting', 'فحص جودة اللحام|Checking weld quality'],
      ['لحام بأوضاع مختلفة|Welding in multiple positions', 'قراءة الرسومات الفنية|Reading technical drawings', 'لحام الألمنيوم والستانلس|Aluminium and stainless welding', 'الالتزام بمعدات الوقاية|Using protective equipment', 'الدقة والصبر|Precision and patience']],
    ['laborer', 'build', '👷', 'عامل بناء|Construction worker', 'أعمال البناء ومساعدة الفنيين في المواقع|construction work and supporting skilled trades on site',
      ['خلط الخرسانة والمونة|Mixing concrete and mortar', 'نقل المواد ومناولتها للفنيين|Moving materials and supplying tradesmen', 'المساعدة في البناء بالطوب والبلك|Helping with brick and block laying', 'تنظيف وترتيب الموقع|Cleaning and organising the site', 'المساعدة في الحفر والردم|Assisting with digging and backfilling'],
      ['القوة البدنية والتحمل|Physical strength and stamina', 'سرعة التعلم من الفنيين|Learning quickly from tradesmen', 'اتباع تعليمات السلامة|Following safety instructions', 'استخدام أدوات البناء|Using construction tools', 'الالتزام بالدوام|Reliable attendance']],
    ['gypsum', 'build', '🏛️', 'فني جبس وديكور|Gypsum & ceiling technician', 'أعمال الجبس بورد والأسقف المعلقة والديكورات|gypsum board, false ceilings and decor',
      ['تركيب الجبس بورد للأسقف والجدران|Installing gypsum board ceilings and partitions', 'تنفيذ الأسقف المعلقة والكرانيش|Building false ceilings and cornices', 'تركيب الإنارة المخفية في الديكور|Fitting concealed lighting in ceilings', 'معالجة الفواصل والتشطيب|Taping, jointing and finishing', 'تنفيذ تصاميم حسب طلب العميل|Building designs to client requests'],
      ['التركيب بالمستوى الليزري|Installing with laser levels', 'تنفيذ المنحنيات والأشكال|Curves and shaped designs', 'قراءة المخطط|Reading plans', 'تشطيب نظيف|Clean finishing', 'السرعة في التنفيذ|Fast execution']],
    ['aluminium', 'build', '🪟', 'فني ألمنيوم وزجاج|Aluminium & glass technician', 'تصنيع وتركيب الألمنيوم والزجاج|aluminium and glass fabrication and installation',
      ['تصنيع النوافذ والأبواب الألمنيوم|Fabricating aluminium windows and doors', 'تركيب الواجهات الزجاجية|Installing glass facades', 'تركيب كبائن الشاور|Installing shower enclosures', 'القص والتجميع بالمكائن|Cutting and assembly with machines', 'صيانة الأقفال والعجلات|Repairing locks and rollers'],
      ['قراءة القطاعات والمقاسات|Reading profiles and dimensions', 'التركيب المحكم ضد الماء والغبار|Weather-tight installation', 'التعامل الآمن مع الزجاج|Safe glass handling', 'استخدام مكائن القص|Operating cutting machines', 'الدقة|Accuracy']],
    ['operator', 'build', '🚜', 'مشغّل معدات ثقيلة|Heavy equipment operator', 'تشغيل المعدات الثقيلة في مواقع البناء والمشاريع|operating heavy equipment on construction sites',
      ['تشغيل الشيول والبوكلين والقريدر|Operating loaders, excavators and graders', 'الحفر والتسوية ونقل التربة|Digging, levelling and moving soil', 'الفحص اليومي للمعدة|Daily equipment checks', 'الصيانة الخفيفة والتشحيم|Light maintenance and greasing', 'العمل وفق تعليمات المهندس|Working to engineer instructions'],
      ['رخصة معدات ثقيلة|Heavy equipment licence', 'التحكم الدقيق|Precise control', 'السلامة في الموقع|Site safety', 'قراءة الإشارات|Reading signals', 'العمل لساعات طويلة|Long working hours']],

    // ── Shops & warehouses
    ['stocker', 'retail', '📦', 'مرتّب ورص رفوف|Shelf stocker', 'ترتيب الرفوف وعرض البضائع في المحلات والأسواق|shelf stocking and product display in shops and supermarkets',
      ['رص البضائع وترتيبها على الرفوف|Stocking and arranging products on shelves', 'تدوير البضاعة حسب تاريخ الانتهاء|Rotating stock by expiry date', 'وضع ملصقات الأسعار|Applying price labels', 'استلام البضائع وتفريغها|Receiving and unloading deliveries', 'الحفاظ على نظافة الممرات|Keeping aisles clean and tidy'],
      ['الترتيب والتنظيم|Order and organisation', 'سرعة الحركة|Working quickly', 'الانتباه للتفاصيل|Attention to detail', 'خدمة الزبائن وإرشادهم|Helping and guiding customers', 'العمل بنظام الورديات|Shift work']],
    ['storekeeper', 'retail', '🏬', 'أمين مستودع|Storekeeper', 'إدارة المستودعات واستلام وصرف المواد|warehouse management, receiving and issuing goods',
      ['استلام البضائع ومطابقتها مع الفواتير|Receiving goods and checking them against invoices', 'صرف المواد وتسجيلها|Issuing and recording materials', 'الجرد الدوري|Running regular stock counts', 'ترتيب المستودع وتصنيف المواد|Organising and labelling stock', 'متابعة الحد الأدنى للمخزون|Monitoring minimum stock levels'],
      ['أنظمة المخزون والإكسل|Inventory systems and Excel', 'الدقة في العد|Accurate counting', 'تشغيل الرافعة الشوكية|Forklift operation', 'تنظيم المستودعات|Warehouse organisation', 'الأمانة والمسؤولية|Honesty and responsibility']],
    ['loader', 'retail', '🏋️', 'عامل تحميل وتنزيل|Loader / warehouse worker', 'التحميل والتنزيل والعمل في المستودعات|loading, unloading and warehouse work',
      ['تحميل وتنزيل الشاحنات|Loading and unloading trucks', 'ترتيب البضائع في المستودع|Arranging goods in the warehouse', 'تغليف الطلبات وتجهيزها|Packing and preparing orders', 'استخدام الطبلية اليدوية|Using pallet jacks', 'الحفاظ على سلامة البضائع|Handling goods without damage'],
      ['القوة البدنية|Physical strength', 'السرعة والنشاط|Speed and energy', 'العمل ضمن فريق|Teamwork', 'طرق الرفع الآمنة|Safe lifting techniques', 'الالتزام بالمواعيد|Punctuality']],
    ['cashier', 'retail', '🧾', 'كاشير|Cashier', 'العمل على الكاشير وخدمة العملاء|cashier work and customer service',
      ['إدارة عمليات الدفع نقدًا وبالبطاقات|Handling cash and card payments', 'خدمة أكثر من 200 عميل يوميًا بدقة|Serving 200+ customers a day accurately', 'إقفال الصندوق ومطابقة المبالغ|Closing the till and balancing cash', 'التعامل مع المرتجعات والاستفسارات|Handling returns and enquiries', 'الترحيب بالعملاء بلباقة|Greeting customers politely'],
      ['أنظمة نقاط البيع|Point-of-sale systems', 'الدقة في الحساب|Accurate with money', 'التعامل اللبق|Friendly manner', 'سرعة الإنجاز|Fast service', 'الأمانة|Honesty']],
    ['seller', 'retail', '🛍️', 'بائع|Salesperson', 'البيع المباشر وخدمة العملاء في المحلات والمعارض|retail sales and customer service',
      ['استقبال العملاء ومعرفة احتياجاتهم|Welcoming customers and understanding their needs', 'شرح مزايا المنتجات وإقناع العملاء|Explaining products and closing sales', 'تحقيق أهداف المبيعات الشهرية|Meeting monthly sales targets', 'ترتيب المعروضات|Arranging displays', 'متابعة العملاء بعد البيع|Following up after the sale'],
      ['مهارة الإقناع|Persuasion', 'التواصل الجيد|Good communication', 'معرفة المنتجات|Product knowledge', 'الصبر مع العملاء|Patience with customers', 'المظهر اللائق|Professional appearance']],
    ['shopsup', 'retail', '🧑‍💼', 'مشرف محل|Store supervisor', 'الإشراف على المحلات وإدارة الموظفين والمبيعات|store supervision, staff and sales management',
      ['إدارة فريق المحل وتوزيع الورديات|Managing store staff and shifts', 'متابعة المبيعات والمخزون اليومي|Tracking daily sales and stock', 'حل مشكلات العملاء|Resolving customer issues', 'تدريب الموظفين الجدد|Training new staff', 'تقارير المبيعات للإدارة|Reporting sales to management'],
      ['القيادة|Leadership', 'التنظيم|Organisation', 'حل المشكلات|Problem solving', 'أنظمة نقاط البيع والمخزون|POS and stock systems', 'التواصل|Communication']],

    // ── Sales, delivery & driving
    ['salesrep', 'drive', '🤝', 'مندوب مبيعات|Sales representative', 'المبيعات الميدانية وزيارة العملاء وفتح أسواق جديدة|field sales, client visits and new markets',
      ['زيارة العملاء والمحلات يوميًا|Visiting clients and shops daily', 'فتح عملاء جدد وزيادة الحصة السوقية|Winning new clients and growing market share', 'تحقيق أهداف المبيعات الشهرية|Meeting monthly sales targets', 'تحصيل المبالغ ومتابعة المديونيات|Collecting payments and following up debts', 'رفع تقارير الزيارات والطلبات|Reporting visits and orders'],
      ['مهارة الإقناع والتفاوض|Persuasion and negotiation', 'معرفة السوق والمناطق|Knowledge of the market and areas', 'رخصة قيادة|Driving licence', 'بناء علاقات مع العملاء|Building client relationships', 'العمل تحت ضغط الأهداف|Working to targets']],
    ['driver', 'drive', '🚗', 'سائق خاص|Private driver', 'القيادة الآمنة والتوصيل داخل المدن وبينها|safe driving within and between cities',
      ['قيادة آمنة داخل المدينة وبين المدن|Safe driving in the city and between cities', 'توصيل الأفراد والأطفال بمسؤولية|Driving family members and children responsibly', 'العناية بالسيارة ونظافتها|Keeping the car clean and maintained', 'متابعة مواعيد الصيانة|Tracking service schedules', 'الالتزام بالمواعيد|Being on time'],
      ['معرفة الطرق والمدن|Knowledge of roads and cities', 'سجل قيادة نظيف|Clean driving record', 'استخدام تطبيقات الخرائط|Using map apps', 'الأمانة والكتمان|Honesty and discretion', 'الهدوء في الزحام|Calm in traffic']],
    ['truck', 'drive', '🚛', 'سائق نقل ثقيل|Heavy truck driver', 'قيادة الشاحنات والنقل الثقيل بين المدن|heavy truck and long-distance haulage',
      ['قيادة الشاحنات والتريلات لمسافات طويلة|Driving trucks and trailers long distances', 'تأمين الحمولة وربطها|Securing and strapping loads', 'الفحص اليومي للشاحنة|Daily truck inspections', 'تسليم الشحنات في مواعيدها|Delivering loads on time', 'التعامل مع مستندات الشحن|Handling shipping documents'],
      ['رخصة نقل ثقيل|Heavy vehicle licence', 'معرفة طرق المملكة|Knowledge of national highways', 'القيادة الليلية|Night driving', 'الصيانة البسيطة|Basic maintenance', 'الالتزام بأنظمة المرور|Following traffic rules']],
    ['courier', 'drive', '🛵', 'مندوب توصيل|Delivery driver', 'توصيل الطلبات للعملاء بسرعة وأمان|fast, safe delivery to customers',
      ['توصيل الطلبات في الوقت المحدد|Delivering orders on time', 'استخدام تطبيقات التوصيل والخرائط|Using delivery and map apps', 'التعامل اللبق مع العملاء|Polite customer handling', 'تحصيل المبالغ بدقة|Collecting payments accurately', 'الحفاظ على سلامة الطلبات|Keeping orders intact'],
      ['معرفة أحياء المدينة|Knowledge of city districts', 'سرعة وأمان|Fast and safe', 'رخصة قيادة سيارة أو دراجة|Car or motorcycle licence', 'العمل بنظام الورديات|Shift work', 'التحمل في الحر|Working in hot weather']],
    ['busdriver', 'drive', '🚌', 'سائق حافلة|Bus driver', 'نقل الركاب والطلاب والعمال بأمان|safe transport of passengers, students and workers',
      ['نقل الطلاب والموظفين في الرحلات اليومية|Driving students and staff on daily routes', 'الالتزام بخط السير والمواعيد|Keeping to routes and schedules', 'فحص الحافلة قبل الرحلة|Pre-trip bus inspections', 'المحافظة على سلامة الركاب|Keeping passengers safe', 'نظافة الحافلة|Keeping the bus clean'],
      ['رخصة عمومية|Public transport licence', 'القيادة الدفاعية|Defensive driving', 'الصبر والهدوء|Patience and calm', 'معرفة الطرق|Road knowledge', 'الانضباط|Discipline']],

    // ── Maintenance & technicians
    ['ac', 'maint', '❄️', 'فني تكييف وتبريد|AC & refrigeration technician', 'تركيب وصيانة أجهزة التكييف والتبريد|installing and servicing air conditioning and refrigeration',
      ['تركيب المكيفات السبليت والشباك|Installing split and window AC units', 'صيانة دورية وتنظيف الوحدات|Routine servicing and cleaning', 'تعبئة الفريون وكشف التسربات|Refrigerant charging and leak detection', 'إصلاح أعطال الكمبروسر والكهرباء|Repairing compressor and electrical faults', 'صيانة الثلاجات والبرادات|Servicing fridges and coolers'],
      ['المكيفات المركزية والوحدات المجمعة|Central and package units', 'قراءة ضغط الفريون|Reading refrigerant pressures', 'اللحام بالأكسجين للنحاس|Brazing copper pipes', 'كهرباء التكييف|AC electrics', 'خدمة العملاء في المنازل|In-home customer service']],
    ['mechanic', 'maint', '🔩', 'ميكانيكي سيارات|Auto mechanic', 'صيانة وإصلاح السيارات والمحركات|car and engine repair and maintenance',
      ['تشخيص أعطال المحرك وإصلاحها|Diagnosing and repairing engine faults', 'تغيير الزيوت والفلاتر|Oil and filter changes', 'صيانة الفرامل والعفشة|Brake and suspension repair', 'صيانة ناقل الحركة|Gearbox servicing', 'الفحص الدوري للسيارات|Routine vehicle inspections'],
      ['استخدام جهاز الفحص (الكمبيوتر)|Using diagnostic scanners', 'السيارات اليابانية والكورية والأمريكية|Japanese, Korean and American cars', 'الديزل والبنزين|Diesel and petrol engines', 'سرعة التشخيص|Fast diagnosis', 'الأمانة مع العميل|Honesty with customers']],
    ['tyre', 'maint', '🛞', 'فني إطارات (بنشرجي)|Tyre technician', 'إصلاح وتغيير الإطارات وضبط الميزان|tyre repair, fitting and balancing',
      ['إصلاح وتغيير الإطارات|Repairing and changing tyres', 'وزن الإطارات وترصيصها|Wheel balancing', 'ضبط ضغط الهواء|Checking tyre pressure', 'خدمة الطريق للأعطال|Roadside assistance', 'فحص سلامة الإطارات|Inspecting tyre safety'],
      ['استخدام مكائن الفك والترصيص|Using tyre changers and balancers', 'السرعة|Speed', 'إطارات الشاحنات|Truck tyres', 'خدمة العملاء|Customer service', 'العمل في الحر|Working in heat']],
    ['phonetech', 'maint', '📱', 'فني جوالات|Mobile phone technician', 'صيانة الجوالات والأجهزة الذكية وبرمجتها|repairing and programming smartphones',
      ['تغيير الشاشات والبطاريات|Replacing screens and batteries', 'إصلاح أعطال الشحن والصوت|Fixing charging and audio faults', 'تحديث وبرمجة الأجهزة|Updating and flashing devices', 'استعادة البيانات|Recovering data', 'تشخيص الأعطال بسرعة|Fast fault diagnosis'],
      ['اللحام الدقيق للبوردات|Micro-soldering', 'أجهزة آيفون وسامسونج|iPhone and Samsung devices', 'برامج الصيانة|Repair software', 'الأمانة مع بيانات العملاء|Respecting customer data', 'التعامل مع العملاء|Customer handling']],
    ['autoelec', 'maint', '🔋', 'كهربائي سيارات|Auto electrician', 'كهرباء السيارات وأنظمتها الإلكترونية|vehicle electrical and electronic systems',
      ['تشخيص أعطال الكهرباء بالكمبيوتر|Diagnosing electrical faults with scanners', 'إصلاح الدينمو والسلف|Repairing alternators and starters', 'تركيب الإضاءة والإكسسوارات|Installing lights and accessories', 'إصلاح التكييف الكهربائي للسيارات|Repairing car AC electrics', 'فحص البطاريات|Battery testing'],
      ['قراءة الدوائر الكهربائية|Reading wiring diagrams', 'أجهزة الفحص|Diagnostic tools', 'الدقة|Precision', 'السيارات الحديثة|Modern vehicles', 'سرعة الإنجاز|Fast turnaround']],
    ['maintenance', 'maint', '🛠️', 'فني صيانة عامة|General maintenance technician', 'الصيانة العامة للمباني والمرافق|general building and facility maintenance',
      ['صيانة السباكة والكهرباء البسيطة|Basic plumbing and electrical repairs', 'إصلاح الأبواب والأقفال|Repairing doors and locks', 'الدهانات واللمسات الأخيرة|Painting and touch-ups', 'متابعة طلبات الصيانة|Handling maintenance requests', 'الصيانة الوقائية للمعدات|Preventive equipment maintenance'],
      ['تعدد المهارات|Multi-skilled', 'حل المشكلات|Problem solving', 'استخدام العدد اليدوية والكهربائية|Hand and power tools', 'الالتزام بالسلامة|Safety-minded', 'سرعة الاستجابة|Quick response']],

    // ── Restaurants & hospitality
    ['cook', 'food', '👨‍🍳', 'طباخ|Cook', 'إعداد الأطباق في المطاعم والمطابخ|preparing dishes in restaurants and kitchens',
      ['إعداد الأطباق العربية والشعبية|Preparing Arabic and traditional dishes', 'تحضير المشويات والمندي والكبسة|Cooking grills, mandi and kabsa', 'الالتزام بمعايير النظافة وسلامة الغذاء|Following hygiene and food safety standards', 'ضبط الكميات وتقليل الهدر|Controlling portions and reducing waste', 'العمل في أوقات الذروة|Working during rush hours'],
      ['المطبخ العربي|Arabic cuisine', 'المطبخ العالمي|International cuisine', 'شهادة صحية سارية|Valid health certificate', 'السرعة والتنظيم|Speed and organisation', 'ابتكار الأطباق|Creating dishes']],
    ['kitchenhelper', 'food', '🥗', 'مساعد طباخ|Kitchen helper', 'مساعدة الطباخين وتجهيز المطبخ|supporting cooks and preparing the kitchen',
      ['تقطيع وتجهيز الخضار واللحوم|Cutting and preparing vegetables and meat', 'غسل الأواني وتنظيف المطبخ|Washing dishes and cleaning the kitchen', 'ترتيب المخزن والثلاجات|Organising the store and fridges', 'مساعدة الطباخ في التحضير|Helping the cook with prep', 'الالتزام بالنظافة|Keeping high hygiene'],
      ['السرعة|Speed', 'النظافة|Cleanliness', 'سرعة التعلم|Quick learner', 'العمل ضمن فريق|Teamwork', 'الوقوف لساعات|Standing for long hours']],
    ['barista', 'food', '☕', 'باريستا|Barista', 'تحضير القهوة والمشروبات وخدمة العملاء|coffee preparation and customer service',
      ['تحضير الإسبريسو والمشروبات الساخنة والباردة|Making espresso, hot and cold drinks', 'الرسم على القهوة (لاتيه آرت)|Latte art', 'ضبط مطحنة القهوة وتنظيف الماكينة|Calibrating grinders and cleaning machines', 'خدمة العملاء بابتسامة|Serving customers with a smile', 'الكاشير وإقفال الصندوق|Cashier duties and closing'],
      ['القهوة المختصة|Specialty coffee', 'التعامل مع الزبائن|Customer care', 'النظافة|Hygiene', 'السرعة في الذروة|Speed at peak times', 'المظهر اللائق|Neat appearance']],
    ['waiter', 'food', '🍽️', 'نادل (ويتر)|Waiter', 'خدمة الطاولات واستقبال الضيوف في المطاعم|table service and guest care in restaurants',
      ['استقبال الضيوف وتوجيههم للطاولات|Welcoming guests and seating them', 'أخذ الطلبات وتقديمها بدقة|Taking and serving orders accurately', 'شرح قائمة الطعام واقتراح الأطباق|Explaining the menu and recommending dishes', 'تجهيز الطاولات وترتيبها|Setting and clearing tables', 'التعامل مع الملاحظات بلباقة|Handling feedback politely'],
      ['اللباقة|Courtesy', 'سرعة البديهة|Quick thinking', 'العمل تحت ضغط|Working under pressure', 'التعاون|Cooperation', 'المظهر اللائق|Neat appearance']],
    ['baker', 'food', '🥖', 'خباز|Baker', 'إعداد الخبز والمعجنات والحلويات|baking bread, pastries and sweets',
      ['عجن وتخمير العجين|Kneading and proofing dough', 'خبز التميس والصامولي والمعجنات|Baking tamees, samoli and pastries', 'تشغيل الأفران وضبط الحرارة|Operating ovens and controlling heat', 'تجهيز الحلويات الشرقية|Making Middle Eastern sweets', 'النظافة وسلامة الغذاء|Hygiene and food safety'],
      ['الأفران التقليدية والحديثة|Traditional and modern ovens', 'دقة المقادير|Accurate measurements', 'العمل المبكر والليلي|Early and night shifts', 'السرعة|Speed', 'الابتكار|Creativity']],

    // ── Services & cleaning
    ['barber', 'service', '💈', 'حلاق|Barber', 'الحلاقة الرجالية والعناية بالشعر واللحية|men\'s haircuts, hair and beard care',
      ['قص الشعر بالقصات الحديثة والكلاسيكية|Modern and classic haircuts', 'تحديد وتشذيب اللحية|Beard shaping and trimming', 'العناية بالبشرة|Facial care', 'تعقيم الأدوات|Sterilising tools', 'كسب ثقة الزبائن الدائمين|Building a loyal client base'],
      ['الدقة والذوق|Precision and style', 'النظافة|Hygiene', 'التعامل اللطيف|Friendly manner', 'استخدام الماكينات والموس|Clippers and razors', 'متابعة الموضة|Keeping up with trends']],
    ['tailor', 'service', '🧵', 'خيّاط|Tailor', 'تفصيل وخياطة الملابس وتعديلها|tailoring, sewing and alterations',
      ['أخذ المقاسات بدقة|Taking accurate measurements', 'تفصيل الثياب والملابس الرجالية والنسائية|Tailoring thobes, men\'s and women\'s garments', 'تعديل وتقصير الملابس|Alterations and hemming', 'تشغيل مكائن الخياطة|Operating sewing machines', 'التسليم في الموعد|Delivering on time'],
      ['التطريز|Embroidery', 'قص القماش|Fabric cutting', 'الدقة|Precision', 'الذوق|Good taste', 'الصبر|Patience']],
    ['cleaner', 'service', '🧹', 'عامل نظافة|Cleaner', 'النظافة العامة للمباني والمكاتب والمرافق|cleaning buildings, offices and facilities',
      ['تنظيف المكاتب والممرات ودورات المياه|Cleaning offices, corridors and washrooms', 'استخدام مواد التنظيف بأمان|Using cleaning chemicals safely', 'تشغيل مكائن التنظيف والتلميع|Operating cleaning and polishing machines', 'جمع النفايات وفرزها|Collecting and sorting waste', 'العناية بالتفاصيل|Paying attention to detail'],
      ['النشاط|Energy', 'الأمانة|Honesty', 'الالتزام بالجدول|Following schedules', 'العمل الليلي|Night shifts', 'السلامة|Safety']],
    ['officeboy', 'service', '🫖', 'عامل خدمات (مراسل)|Office assistant / tea boy', 'خدمات المكاتب والضيافة وتوصيل المعاملات|office services, hospitality and errands',
      ['تقديم القهوة والشاي للموظفين والضيوف|Serving coffee and tea to staff and guests', 'توصيل المعاملات والأوراق|Delivering documents and errands', 'ترتيب قاعات الاجتماعات|Preparing meeting rooms', 'متابعة مستلزمات المطبخ|Managing pantry supplies', 'النظافة الخفيفة|Light cleaning'],
      ['اللباقة|Courtesy', 'السرعة|Speed', 'الأمانة|Honesty', 'المظهر اللائق|Neat appearance', 'رخصة قيادة (ميزة)|Driving licence (plus)']],
    ['laundry', 'service', '👔', 'عامل مغسلة وكوي|Laundry worker', 'غسيل وكي الملابس والمفروشات|washing and ironing clothes and linens',
      ['فرز الملابس حسب النوع والقماش|Sorting garments by type and fabric', 'تشغيل غسالات ومجففات تجارية|Operating commercial washers and dryers', 'الكي بالبخار وتغليف الملابس|Steam ironing and packaging', 'إزالة البقع|Stain removal', 'تسليم الطلبات للعملاء|Handing orders to customers'],
      ['العناية بالأقمشة|Fabric care', 'السرعة|Speed', 'التنظيم|Organisation', 'الأمانة|Honesty', 'الوقوف لساعات|Standing for long hours']],

    // ── Security & farming
    ['guard', 'farm', '🛡️', 'حارس أمن|Security guard', 'الحراسة الأمنية وحماية المنشآت|security and facility protection',
      ['حراسة البوابات والمداخل|Guarding gates and entrances', 'تسجيل الزوار والمركبات|Logging visitors and vehicles', 'الجولات التفقدية المنتظمة|Regular patrols', 'مراقبة الكاميرات|Monitoring CCTV', 'التعامل مع الطوارئ والإبلاغ|Handling and reporting emergencies'],
      ['اليقظة والانتباه|Alertness', 'الانضباط|Discipline', 'الإسعافات الأولية|First aid', 'التعامل الحازم المهذب|Firm but polite manner', 'العمل الليلي|Night shifts']],
    ['farm', 'farm', '🌾', 'عامل مزرعة|Farm worker', 'الزراعة والعناية بالمحاصيل والمزارع|farming and crop care',
      ['الزراعة والري والتسميد|Planting, irrigation and fertilising', 'الحصاد والتعبئة|Harvesting and packing', 'العناية بالنخيل وتلقيحه|Palm tree care and pollination', 'صيانة شبكات الري بالتنقيط|Maintaining drip irrigation', 'مكافحة الآفات|Pest control'],
      ['التحمل في الحر|Working in heat', 'معرفة المحاصيل|Crop knowledge', 'تشغيل المعدات الزراعية|Farm machinery', 'النشاط|Energy', 'الأمانة|Honesty']],
    ['shepherd', 'farm', '🐑', 'راعٍ ومربي مواشي|Shepherd / livestock keeper', 'رعي الأغنام والإبل ورعاية المواشي|herding and caring for sheep, camels and livestock',
      ['رعي الأغنام والإبل|Herding sheep and camels', 'إطعام المواشي وسقيها|Feeding and watering livestock', 'ملاحظة الأمراض وإبلاغ البيطري|Spotting illness and alerting the vet', 'المساعدة في الولادة|Assisting with births', 'تنظيف الحظائر|Cleaning pens'],
      ['الصبر|Patience', 'التحمل في البر|Endurance outdoors', 'الخبرة بالمواشي|Livestock experience', 'الأمانة|Honesty', 'العمل لساعات طويلة|Long hours']],
    ['gardener', 'farm', '🌳', 'منسق حدائق|Gardener / landscaper', 'تنسيق الحدائق والعناية بالمسطحات الخضراء|landscaping and garden care',
      ['زراعة الأشجار والزهور والنجيل|Planting trees, flowers and lawns', 'قص وتشكيل الأشجار|Pruning and shaping trees', 'تركيب وصيانة الري|Installing and maintaining irrigation', 'التسميد ومكافحة الآفات|Fertilising and pest control', 'تنسيق الحدائق المنزلية|Designing home gardens'],
      ['الذوق في التنسيق|Eye for design', 'معرفة النباتات|Plant knowledge', 'استخدام ماكينات القص|Using mowers and trimmers', 'العمل في الحر|Working in heat', 'النشاط|Energy']],

    // ── Office & admin
    ['accountant', 'office', '🧮', 'محاسب|Accountant', 'المحاسبة المالية وإعداد القيود والتقارير|financial accounting, journal entries and reports',
      ['إعداد القيود اليومية والتسويات البنكية|Preparing journal entries and bank reconciliations', 'إعداد القوائم المالية الشهرية|Preparing monthly financial statements', 'متابعة الحسابات المدينة والدائنة|Managing receivables and payables', 'إعداد إقرارات ضريبة القيمة المضافة|Preparing VAT returns', 'إدارة العهد والمصروفات|Managing petty cash and expenses'],
      ['برامج المحاسبة (مثل قيود وأودو)|Accounting software (e.g. Qoyod, Odoo)', 'إكسل متقدم|Advanced Excel', 'الزكاة وضريبة القيمة المضافة|Zakat and VAT', 'الدقة والتحليل|Accuracy and analysis', 'السرية|Confidentiality']],
    ['secretary', 'office', '📋', 'سكرتير|Secretary', 'الأعمال الإدارية والسكرتارية وتنظيم المكاتب|administrative and secretarial work',
      ['تنظيم المواعيد والاجتماعات|Managing schedules and meetings', 'كتابة الخطابات والمراسلات|Drafting letters and correspondence', 'أرشفة الملفات ورقيًا وإلكترونيًا|Paper and digital filing', 'الرد على الاتصالات واستقبال الزوار|Answering calls and receiving visitors', 'متابعة المعاملات|Following up on paperwork'],
      ['حزمة أوفيس|Microsoft Office', 'الطباعة السريعة|Fast typing', 'التنظيم|Organisation', 'اللباقة|Courtesy', 'الكتمان|Discretion']],
    ['dataentry', 'office', '⌨️', 'مدخل بيانات|Data entry clerk', 'إدخال البيانات ومراجعتها وتنظيمها|data entry, checking and organisation',
      ['إدخال البيانات في الأنظمة بدقة|Entering data accurately into systems', 'مراجعة البيانات وتصحيح الأخطاء|Checking and correcting data', 'إعداد جداول وتقارير على إكسل|Building Excel sheets and reports', 'مسح المستندات وأرشفتها|Scanning and archiving documents', 'الالتزام بالسرية|Maintaining confidentiality'],
      ['طباعة سريعة بالعربي والإنجليزي|Fast Arabic and English typing', 'إكسل|Excel', 'الدقة|Accuracy', 'التركيز|Focus', 'إدارة الوقت|Time management']],
    ['reception', 'office', '🛎️', 'موظف استقبال|Receptionist', 'استقبال العملاء والزوار وتنظيم المواعيد|front desk, visitors and appointments',
      ['استقبال الزوار وتوجيههم|Welcoming and directing visitors', 'الرد على الاتصالات وتحويلها|Answering and transferring calls', 'حجز المواعيد وتنظيمها|Booking and managing appointments', 'تسجيل النزلاء أو المراجعين|Checking in guests or clients', 'الإجابة على الاستفسارات|Answering enquiries'],
      ['اللباقة والابتسامة|Courtesy and a warm smile', 'التواصل الجيد|Good communication', 'أنظمة الحجز|Booking systems', 'الإنجليزية|English', 'المظهر اللائق|Professional appearance']],
    ['customerservice', 'office', '🎧', 'موظف خدمة عملاء|Customer service agent', 'خدمة العملاء والرد على الاستفسارات وحل الشكاوى|customer service, enquiries and complaints',
      ['الرد على العملاء هاتفيًا وعبر المحادثة|Handling customers by phone and chat', 'حل الشكاوى بسرعة واحترافية|Resolving complaints quickly and professionally', 'تسجيل الطلبات في النظام|Logging requests in the system', 'تحقيق مؤشرات رضا العملاء|Meeting customer satisfaction targets', 'متابعة الحالات حتى إغلاقها|Following cases to closure'],
      ['التواصل الفعال|Effective communication', 'الصبر|Patience', 'حل المشكلات|Problem solving', 'أنظمة CRM|CRM systems', 'العمل بنظام الورديات|Shift work']],
    ['hr', 'office', '🪪', 'أخصائي موارد بشرية|HR specialist', 'شؤون الموظفين والتوظيف ومنصات العمل|personnel affairs, recruitment and labour platforms',
      ['إدارة ملفات الموظفين والعقود|Managing employee files and contracts', 'الفرز وترتيب المقابلات|Screening and scheduling interviews', 'التعامل مع منصات قوى ومدد والتأمينات|Using Qiwa, Mudad and GOSI platforms', 'إعداد مسيرات الرواتب|Preparing payroll', 'متابعة الإجازات والحضور|Tracking leave and attendance'],
      ['نظام العمل|Labour law', 'السرية|Confidentiality', 'التواصل|Communication', 'إكسل|Excel', 'التنظيم|Organisation']],

    // ── Graduates & professionals
    ['highschool', 'pro', '🎒', 'خريج ثانوية|High school graduate', 'بداية مسيرتي المهنية وأي عمل يتيح لي التعلم والتطور|starting my career in any role where I can learn and grow',
      ['المشاركة في الأنشطة المدرسية والتطوعية|Taking part in school and volunteer activities', 'مساعدة العائلة في العمل التجاري|Helping in the family business', 'تنظيم الفعاليات المدرسية|Organising school events', 'إنجاز المهام في وقتها|Completing tasks on time', 'التعامل مع الحاسب والجوال بمهارة|Confident with computers and smartphones'],
      ['سرعة التعلم|Quick learner', 'الالتزام بالمواعيد|Punctual', 'الأمانة|Honesty', 'العمل ضمن فريق|Teamwork', 'الحماس والطموح|Motivation and ambition']],
    ['graduate', 'pro', '🎓', 'خريج جامعي|University graduate', 'تطبيق ما تعلمته في الجامعة وبناء خبرة عملية|applying my studies and building practical experience',
      ['التدريب التعاوني لدى جهة عمل|Completing a co-op training placement', 'مشروع تخرج متميز|Delivering a strong graduation project', 'العمل التطوعي|Volunteering', 'العروض التقديمية والبحث|Presentations and research', 'التعلم الذاتي بالدورات|Self-learning through courses'],
      ['مهارات الحاسب|Computer skills', 'الإنجليزية|English', 'التفكير التحليلي|Analytical thinking', 'التواصل|Communication', 'إدارة الوقت|Time management']],
    ['engineer', 'pro', '📐', 'مهندس|Engineer', 'الإشراف الهندسي وتنفيذ المشاريع|engineering supervision and project delivery',
      ['الإشراف على تنفيذ المشاريع ومتابعة الجودة|Supervising projects and quality control', 'إعداد الجداول الزمنية والكميات|Preparing schedules and quantities', 'مراجعة المخططات والمواصفات|Reviewing drawings and specifications', 'التنسيق مع المقاولين والاستشاريين|Coordinating contractors and consultants', 'كتابة التقارير الفنية|Writing technical reports'],
      ['أوتوكاد|AutoCAD', 'بريمافيرا أو MS Project|Primavera or MS Project', 'السلامة المهنية|HSE awareness', 'القيادة|Leadership', 'عضوية الهيئة السعودية للمهندسين|Saudi Council of Engineers membership']],
    ['nurse', 'pro', '🩺', 'ممرض|Nurse', 'التمريض ورعاية المرضى|nursing and patient care',
      ['تقديم الرعاية التمريضية للمرضى|Providing nursing care to patients', 'إعطاء الأدوية ومتابعة العلامات الحيوية|Giving medication and monitoring vital signs', 'توثيق الحالات في الملف الطبي|Documenting care in medical records', 'تثقيف المرضى وذويهم|Educating patients and families', 'الالتزام بمكافحة العدوى|Following infection control'],
      ['الإنعاش القلبي (BLS)|Basic Life Support (BLS)', 'التعامل الإنساني|Compassionate care', 'العمل تحت ضغط|Working under pressure', 'الدقة|Accuracy', 'تصنيف الهيئة السعودية للتخصصات الصحية|Saudi Commission for Health Specialties licence']],
    ['teacher', 'pro', '📚', 'معلم|Teacher', 'التدريس وتنمية مهارات الطلاب|teaching and developing students\' skills',
      ['تخطيط الدروس وتنفيذها|Planning and delivering lessons', 'تقييم الطلاب ومتابعة مستواهم|Assessing and tracking students', 'استخدام الوسائل التعليمية الحديثة|Using modern teaching tools', 'التواصل مع أولياء الأمور|Communicating with parents', 'إدارة الصف بفاعلية|Effective classroom management'],
      ['شرح مبسط|Clear explanations', 'التعليم الإلكتروني|E-learning', 'الصبر|Patience', 'الإبداع|Creativity', 'رخصة مهنية للمعلمين|Teaching licence']],
    ['it', 'pro', '💻', 'فني دعم تقني|IT support technician', 'الدعم الفني وصيانة الحاسبات والشبكات|IT support, computers and networks',
      ['تجهيز الأجهزة وتثبيت البرامج|Setting up devices and installing software', 'حل مشكلات المستخدمين|Solving user issues', 'صيانة الشبكات والطابعات|Maintaining networks and printers', 'إدارة حسابات البريد والمستخدمين|Managing email and user accounts', 'النسخ الاحتياطي|Running backups'],
      ['ويندوز وأوفيس|Windows and Office', 'الشبكات|Networking', 'حل المشكلات|Troubleshooting', 'التواصل مع المستخدمين|User communication', 'التعلم المستمر|Continuous learning']],
  ];

  const profs = raw.map(([id, cat, icon, title, domain, tasks, skills]) =>
    ({ id, cat, icon, title: P(title), domain: P(domain), tasks: L(tasks), skills: L(skills) }));

  // ── shared lists
  const soft = L(['الالتزام بالمواعيد|Punctual', 'الأمانة|Honest', 'سرعة التعلم|Quick learner', 'العمل ضمن فريق|Team player',
    'تحمّل المسؤولية|Responsible', 'حسن التعامل|Friendly and polite', 'الصبر|Patient', 'النظافة والترتيب|Clean and tidy',
    'الحماس للعمل|Motivated', 'اتباع التعليمات|Follows instructions', 'حل المشكلات|Problem solver', 'إدارة الوقت|Good time management']);
  const abilities = L(['أتحمل العمل البدني الشاق|Can do heavy physical work', 'العمل في الحر والمواقع المفتوحة|Can work in heat and outdoor sites',
    'الوقوف ساعات طويلة|Can stand for long hours', 'العمل بشفتات ليلية|Available for night shifts', 'السفر والانتقال بين المدن|Willing to travel and relocate',
    'العمل في المرتفعات|Comfortable working at height', 'العمل أيام العطل عند الحاجة|Can work weekends when needed', 'أعمل بدون إشراف مباشر|Can work without supervision']);
  const officeAbilities = L(['أعمل بدون إشراف مباشر|Can work without supervision', 'العمل أيام العطل عند الحاجة (إقفال نهاية الشهر)|Can work weekends when needed (month-end closing)',
    'العمل تحت ضغط المواعيد النهائية|Comfortable working to tight deadlines', 'العمل لساعات إضافية عند الحاجة|Available for overtime when needed',
    'العمل بنظام الورديات|Available for shift work', 'السفر والانتقال بين المدن|Willing to travel and relocate', 'العمل عن بُعد أو بنظام مرن|Open to remote or flexible work']);
  const isOffice = prof => !!prof && ['office', 'pro'].includes(prof.cat);
  const eduLevels = [
    { id: 'none', t: P('بدون شهادة|No formal certificate') }, { id: 'primary', t: P('ابتدائي|Primary school') },
    { id: 'middle', t: P('متوسط (إعدادي)|Middle school') }, { id: 'secondary', t: P('ثانوي|High school diploma') },
    { id: 'diploma', t: P('دبلوم|Diploma') }, { id: 'bachelor', t: P('بكالوريوس|Bachelor\'s degree') },
    { id: 'master', t: P('ماجستير|Master\'s degree') }, { id: 'phd', t: P('دكتوراه|PhD') },
  ];
  const licences = [
    { id: 'private', t: P('رخصة قيادة خاصة|Private driving licence') }, { id: 'public', t: P('رخصة عمومية|Public transport licence') },
    { id: 'heavy', t: P('رخصة نقل ثقيل|Heavy vehicle licence') }, { id: 'moto', t: P('رخصة دراجة نارية|Motorcycle licence') },
    { id: 'equip', t: P('رخصة معدات ثقيلة|Heavy equipment licence') }, { id: 'forklift', t: P('رخصة رافعة شوكية|Forklift licence') },
  ];
  const languages = L(['العربية|Arabic', 'الإنجليزية|English', 'الأردية|Urdu', 'الهندية|Hindi', 'البنغالية|Bengali', 'الفلبينية|Filipino',
    'الفرنسية|French', 'التركية|Turkish', 'السواحيلية|Swahili', 'الأمهرية|Amharic']);
  const levels = [
    { id: 'native', t: P('اللغة الأم|Native') }, { id: 'fluent', t: P('ممتاز|Fluent') },
    { id: 'good', t: P('جيد|Good') }, { id: 'basic', t: P('مبتدئ|Basic') },
  ];
  const residency = [
    { id: '', t: P('—|—') }, { id: 'citizen', t: P('مواطن|Citizen') }, { id: 'iqama', t: P('مقيم بإقامة سارية|Valid residence permit (Iqama)') },
    { id: 'expired', t: P('إقامة منتهية|Residence permit expired') }, { id: 'noiqama', t: P('بدون إقامة|No residence permit') },
    { id: 'visit', t: P('تأشيرة زيارة|Visit visa') }, { id: 'abroad', t: P('خارج البلد (أحتاج تأشيرة عمل)|Outside the country (need a work visa)') },
  ];
  const availability = [
    { id: 'now', t: P('متاح للعمل فورًا|Available immediately') }, { id: 'week', t: P('متاح خلال أسبوع|Available within a week') },
    { id: 'month', t: P('متاح خلال شهر|Available within a month') }, { id: 'employed', t: P('موظف حاليًا وأبحث عن فرصة أفضل|Employed, open to better offers') },
  ];
  const cities = L(['الرياض|Riyadh', 'جدة|Jeddah', 'مكة المكرمة|Makkah', 'المدينة المنورة|Madinah', 'الدمام|Dammam', 'الخبر|Khobar',
    'الطائف|Taif', 'أبها|Abha', 'تبوك|Tabuk', 'بريدة|Buraydah', 'الخرج|Al-Kharj', 'جازان|Jazan', 'نجران|Najran', 'حائل|Hail',
    'صنعاء|Sanaa', 'عدن|Aden', 'تعز|Taiz', 'المكلا|Mukalla', 'إب|Ibb', 'الحديدة|Hodeidah']);
  const nationalities = L(['سعودي|Saudi', 'يمني|Yemeni', 'مصري|Egyptian', 'سوداني|Sudanese', 'سوري|Syrian', 'أردني|Jordanian',
    'باكستاني|Pakistani', 'هندي|Indian', 'بنغلاديشي|Bangladeshi', 'فلبيني|Filipino']);

  // ── summary writer: one input, two languages
  function yearsText(y, lang) {
    if (!y) return '';
    if (lang === 'en') return y >= 10 ? '10+ years' : y === 1 ? '1 year' : `${y} years`;
    if (y >= 10) return 'أكثر من 10 سنوات';
    return y === 1 ? 'سنة واحدة' : y === 2 ? 'سنتين' : `${y} سنوات`;
  }
  const closings = {
    ar: ['أحرص على الجودة والالتزام بالمواعيد، وأبحث عن فرصة أضيف فيها قيمة حقيقية لفريق العمل.',
      'معروف بالأمانة وسرعة الإنجاز، ومستعد للعمل فورًا والتعلم المستمر.',
      'أهتم بالتفاصيل ورضا العميل، وأتعامل مع ضغط العمل بهدوء ومسؤولية.'],
    en: ['I care about quality and deadlines, and I am looking for a role where I can add real value to the team.',
      'Known for honesty and fast delivery, ready to start immediately and keep learning.',
      'I pay attention to detail and customer satisfaction, and handle pressure calmly and responsibly.'],
  };
  function summary(prof, title, years, variant = 0) {
    const t = title || (prof ? prof.title : P('باحث عن عمل|Job seeker'));
    const d = prof ? prof.domain : P('العمل والتعلم|work and learning');
    const v = ((variant % 3) + 3) % 3;
    const ar = years
      ? `${t.ar} بخبرة ${yearsText(years, 'ar')} في ${d.ar}. ${closings.ar[v]}`
      : `${t.ar} جادّ ومتحمّس للعمل في ${d.ar}. ${closings.ar[v]}`;
    const en = years
      ? `${t.en} with ${yearsText(years, 'en')} of experience in ${d.en}. ${closings.en[v]}`
      : `Motivated ${t.en.toLowerCase().startsWith('high school') || t.en.toLowerCase().startsWith('university') ? t.en.toLowerCase() : t.en} eager to work in ${d.en}. ${closings.en[v]}`;
    return { ar, en };
  }

  const byId = id => profs.find(p => p.id === id) || null;
  return { cats, profs, byId, soft, abilities, officeAbilities, isOffice, eduLevels, licences, languages, levels, residency, availability, cities, nationalities, summary, yearsText, P };
})();
