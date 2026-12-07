/* Sirati — common interview questions with model answers (Arabic / English), by trade group. */
const INTERVIEW = (() => {
  'use strict';
  const P = LIB.P;
  const q = (qs, a, tip) => ({ q: P(qs), a: P(a), tip: tip ? P(tip) : null });

  const general = [
    q('عرّفنا بنفسك.|Tell us about yourself.',
      'اسمي محمد، أعمل مبلّطًا منذ 6 سنوات، آخرها في مشاريع فلل بالرياض. أهتم بالدقة والتسليم في الموعد، وأبحث عن عمل مستقر أطوّر فيه نفسي.|My name is Mohammed. I have worked as a tiler for 6 years, most recently on villa projects in Riyadh. I care about accuracy and on-time delivery, and I am looking for a stable job where I can grow.',
      'دقيقة واحدة تكفي: من أنت، خبرتك، ولماذا أنت مناسب. لا تحكِ قصة حياتك.|One minute is enough: who you are, your experience, and why you fit. Don\'t tell your life story.'),
    q('لماذا تريد العمل لدينا؟|Why do you want to work with us?',
      'سمعت عن جودة مشاريعكم والتزامكم مع العمال، وأريد أن أعمل في مكان محترم أتعلّم فيه وأقدّم أفضل ما عندي.|I have heard about the quality of your projects and how you treat your staff. I want to work somewhere respected where I can learn and give my best.',
      'اعرف شيئًا واحدًا على الأقل عن الشركة قبل المقابلة.|Know at least one thing about the company before the interview.'),
    q('ما أهم نقاط قوتك؟|What are your main strengths?',
      'الالتزام بالمواعيد والأمانة. في عملي السابق لم أتأخر تقريبًا، وكان صاحب العمل يتركني أستلم الموقع وحدي.|Punctuality and honesty. In my last job I was almost never late, and my employer trusted me to run the site on my own.',
      'اذكر صفة ثم مثالًا حقيقيًا يثبتها.|Name a strength, then give a real example that proves it.'),
    q('ما نقطة ضعفك؟|What is your weakness?',
      'أحيانًا أدقق في التفاصيل أكثر من اللازم فأتأخر قليلًا، وتعلّمت أن أنظّم وقتي حتى أوازن بين الدقة والسرعة.|Sometimes I focus too much on details and lose a little time, so I have learned to plan my time to balance accuracy and speed.',
      'اختر ضعفًا بسيطًا واذكر كيف تعالجه. لا تقل «ليس عندي عيوب».|Pick a small weakness and say how you are fixing it. Never say "I have none".'),
    q('لماذا تركت عملك السابق؟|Why did you leave your last job?',
      'انتهى المشروع الذي كنت أعمل فيه، وأبحث عن فرصة أكثر استقرارًا وتطورًا.|The project I was working on finished, and I am looking for a more stable opportunity with room to grow.',
      'لا تتكلم بسوء عن صاحب العمل السابق أبدًا.|Never speak badly about a former employer.'),
    q('كم الراتب الذي تتوقعه؟|What salary do you expect?',
      'بناءً على خبرتي وما هو معروف في السوق، أتوقع بين 3,500 و4,000 ريال، مع السكن والمواصلات. وأنا منفتح للنقاش.|Based on my experience and the market, I expect SAR 3,500–4,000 with housing and transport, and I am open to discussion.',
      'اسأل من يعمل في نفس المهنة عن الرواتب قبل المقابلة، وأعطِ مدى لا رقمًا واحدًا.|Ask people in the same trade about pay beforehand, and give a range, not one number.'),
    q('هل تستطيع العمل تحت الضغط؟|Can you work under pressure?',
      'نعم. في موسم الذروة كنا نسلّم مشروعين معًا، فقسّمت العمل مع الفريق والتزمنا بالموعد.|Yes. In peak season we delivered two projects at once; I split the work with the team and we met the deadline.'),
    q('أين ترى نفسك بعد 3 سنوات؟|Where do you see yourself in 3 years?',
      'أطمح أن أكون مشرفًا على فريق في نفس مجالي، بعد أن أثبت نفسي لديكم وأتعلّم أكثر.|I hope to be supervising a team in my field, after proving myself here and learning more.'),
    q('متى تستطيع البدء؟|When can you start?',
      'أستطيع البدء فورًا، وإقامتي تسمح بنقل الكفالة.|I can start immediately, and my residence permit allows sponsorship transfer.',
      'كن واضحًا بشأن وضع إقامتك من البداية.|Be clear about your residency status from the start.'),
    q('هل لديك أي سؤال لنا؟|Do you have any questions for us?',
      'نعم: ما ساعات العمل؟ وهل يشمل العقد السكن والمواصلات والتأمين الطبي؟ ومتى يُصرف الراتب؟|Yes: what are the working hours? Does the contract include housing, transport and medical insurance? When is salary paid?',
      'اسأل دائمًا عن العقد والراتب والسكن. هذا يحميك ويُظهر جديتك.|Always ask about the contract, pay and housing. It protects you and shows you are serious.'),
  ];

  const byCat = {
    build: [
      q('كيف تتأكد من جودة عملك قبل التسليم؟|How do you check your work before handing it over?', 'أراجع الاستقامة بالميزان والقدة، وأتأكد من نظافة الفواصل والزوايا، وأصلّح أي ملاحظة قبل أن يراها المشرف.|I check level and straightness with a spirit level and screed, make sure joints and corners are clean, and fix any issue before the supervisor sees it.'),
      q('ماذا تفعل إذا لاحظت خطأ في المخطط؟|What do you do if you spot a mistake in the drawing?', 'أوقف العمل في ذلك الجزء وأبلّغ المهندس فورًا، لأن تصحيح الخطأ قبل التنفيذ أرخص بكثير من بعده.|I stop work on that part and tell the engineer straight away, because fixing it before building is far cheaper than after.'),
      q('كيف تحافظ على سلامتك في الموقع؟|How do you stay safe on site?', 'ألبس الخوذة والحذاء والقفازات، وأتأكد من ثبات السقالة، ولا أعمل على المرتفعات بدون حزام أمان.|I wear a helmet, boots and gloves, check that scaffolding is stable, and never work at height without a harness.'),
    ],
    retail: [
      q('ماذا تفعل إذا غضب منك زبون؟|What do you do if a customer gets angry?', 'أستمع له بهدوء دون مقاطعة، وأعتذر عن الإزعاج، ثم أحل المشكلة أو أطلب المشرف.|I listen calmly without interrupting, apologise for the trouble, then solve it or call the supervisor.'),
      q('كيف ترتب البضاعة على الرفوف؟|How do you arrange stock on the shelves?', 'الأقرب انتهاءً في الأمام، والأحدث في الخلف، مع وضع السعر الصحيح وترتيب الواجهة.|Nearest expiry at the front, newest at the back, with the correct price label and a tidy front.'),
      q('ماذا تفعل إذا وجدت نقصًا في الصندوق؟|What do you do if the till is short?', 'أعيد العد، ثم أبلّغ المشرف مباشرة بكل صدق، لأن الأمانة أهم من أي شيء.|I count again, then tell the supervisor honestly straight away, because honesty matters above all.'),
    ],
    drive: [
      q('كيف تتصرف إذا تأخرت عن موعد بسبب الزحام؟|What do you do if traffic makes you late?', 'أبلّغ العميل أو المشرف قبل الموعد، وأختار طريقًا بديلًا بالخرائط، ولا أسرع بشكل خطير.|I inform the customer or supervisor before the time, take an alternative route on the map, and never speed dangerously.'),
      q('ماذا تفحص في السيارة قبل الانطلاق؟|What do you check on the vehicle before setting off?', 'الإطارات والزيت والماء والأنوار والفرامل، وأوراق السيارة والرخصة سارية.|Tyres, oil, coolant, lights and brakes, and that the papers and licence are valid.'),
      q('هل عندك مخالفات مرورية؟|Do you have traffic violations?', 'سجلي نظيف والحمد لله، وأحرص على الالتزام بالسرعة والأنظمة دائمًا.|My record is clean, and I always keep to speed limits and traffic rules.', 'كن صادقًا، فصاحب العمل يستطيع التحقق.|Be honest; employers can check.'),
    ],
    maint: [
      q('كيف تشخّص عطلًا لا تعرف سببه؟|How do you diagnose a fault you don\'t recognise?', 'أبدأ بالأسهل: الكهرباء والتوصيلات، ثم أفحص خطوة بخطوة، وأستعين بجهاز الفحص أو زميل خبير إذا احتجت.|I start with the simplest: power and connections, then check step by step, using a diagnostic tool or an experienced colleague if needed.'),
      q('كيف تتعامل مع العميل في بيته؟|How do you behave in a customer\'s home?', 'أستأذن قبل الدخول، وأحافظ على النظافة، وأشرح العطل والسعر قبل البدء.|I ask before entering, keep everything clean, and explain the fault and price before starting.'),
    ],
    food: [
      q('ما أهم قواعد النظافة في المطبخ؟|What are the key kitchen hygiene rules?', 'غسل اليدين باستمرار، فصل اللحوم النيئة عن المطبوخة، وتخزين الطعام في درجة الحرارة الصحيحة.|Washing hands often, keeping raw and cooked meat apart, and storing food at the right temperature.'),
      q('كيف تتصرف وقت الذروة؟|How do you cope at rush hour?', 'أجهّز مسبقًا قبل الذروة، وأرتّب الطلبات حسب الوقت، وأتعاون مع الفريق دون توتر.|I prepare in advance, order tickets by time, and work with the team without panicking.'),
    ],
    service: [
      q('كيف تكسب زبائن دائمين؟|How do you win regular customers?', 'بالجودة والنظافة والابتسامة، وتذكّر ما يفضّله كل زبون.|With quality, cleanliness and a smile, and by remembering what each customer likes.'),
      q('ماذا تفعل إذا لم يعجب الزبون عملك؟|What do you do if a customer is unhappy with your work?', 'أسأله بالضبط ما الذي لم يعجبه، وأصلحه فورًا إن أمكن، وأشكره على ملاحظته.|I ask exactly what is wrong, fix it right away if I can, and thank them for the feedback.'),
    ],
    farm: [
      q('كيف تتصرف في موقف طارئ أثناء الحراسة؟|What do you do in an emergency on guard duty?', 'أحافظ على هدوئي، وأبلّغ المشرف والجهات المختصة فورًا، وأسجّل كل التفاصيل.|I stay calm, inform my supervisor and the authorities immediately, and record every detail.'),
      q('هل تستطيع العمل في الحر ولساعات طويلة؟|Can you work long hours in the heat?', 'نعم، تعودت على ذلك، وأحرص على شرب الماء والراحة القصيرة حتى أحافظ على نشاطي.|Yes, I am used to it, and I drink water and take short breaks to keep my energy up.'),
    ],
    office: [
      q('كيف تنظّم مهامك عندما تكثر؟|How do you organise many tasks at once?', 'أكتب قائمة بالأولويات حسب الموعد والأهمية، وأنجز العاجل أولًا، وأبلّغ مديري إن احتجت دعمًا.|I list priorities by deadline and importance, do the urgent first, and tell my manager if I need support.'),
      q('ما البرامج التي تجيدها؟|Which software do you know well?', 'أجيد إكسل ووورد وأنظمة المحاسبة، وأتعلّم أي نظام جديد بسرعة.|I am good with Excel, Word and accounting systems, and I learn new systems quickly.'),
    ],
    pro: [
      q('ليس لديك خبرة، لماذا نوظفك؟|You have no experience, why should we hire you?', 'لأنني سريع التعلّم وملتزم وعندي رغبة حقيقية في العمل. سأعطيكم كل طاقتي، وستجدون نتائج من الشهر الأول.|Because I learn fast, I am reliable and I truly want to work. I will give you all my energy, and you will see results from the first month.', 'ركّز على حماسك وصفاتك وما تعلمته في الدراسة أو التطوع.|Focus on your energy, your qualities and what you learned in school or volunteering.'),
      q('حدّثنا عن موقف صعب واجهته وكيف حللته.|Tell us about a difficult situation and how you solved it.', 'في مشروع التخرج انسحب زميل، فقسّمت عمله على الفريق ونظّمت جدولًا، وسلّمنا في الموعد بدرجة ممتازة.|In my graduation project a teammate dropped out; I shared his work across the team and set a schedule, and we delivered on time with an excellent grade.', 'استخدم الترتيب: الموقف ← ما فعلته ← النتيجة.|Use the order: situation → what you did → result.'),
    ],
  };

  const tips = [
    ['👔', 'المظهر|Appearance', 'ملابس نظيفة ومرتبة تناسب المهنة، وحلاقة مرتبة.|Clean, neat clothes that suit the job, and a tidy grooming.'],
    ['⏰', 'الوقت|Timing', 'احضر قبل الموعد بـ10 دقائق.|Arrive 10 minutes early.'],
    ['📄', 'الأوراق|Papers', 'خذ نسختين من سيرتك، وصور الشهادات والرخصة.|Bring two copies of your CV and copies of certificates and licence.'],
    ['🤝', 'الانطباع|First impression', 'سلّم بثقة، وانظر في العين، وتكلّم بهدوء ووضوح.|Greet confidently, make eye contact, speak calmly and clearly.'],
    ['🛡️', 'احمِ نفسك|Protect yourself', 'لا تدفع أي رسوم، ولا تسلّم جوازك، واطلب العقد في «قوى».|Pay no fees, don\'t hand over your passport, and ask for a Qiwa contract.'],
    ['📲', 'بعد المقابلة|After', 'أرسل رسالة شكر قصيرة في نفس اليوم.|Send a short thank-you message the same day.'],
  ].map(([i, t, d]) => ({ icon: i, t: P(t), d: P(d) }));

  return { general, byCat, tips };
})();
