/*
 * Sirati — job-seeker safety: golden rules, common scams, and an offline scam checker
 * that reads a pasted job message and flags warning signs. Nothing leaves the phone.
 */
const SAFETY = (() => {
  'use strict';
  const P = LIB.P;

  // weight: 3 = serious, 2 = suspicious, 1 = worth checking
  const rules = [
    { id: 'fee', w: 3, re: /(رسوم|رسم|مبلغ|دفع|ادفع|تدفع|حول|تحويل|حوّل|إيداع|ايداع)\s*(.{0,25})(تسجيل|توظيف|التوظيف|التأشيرة|التاشيرة|فيزا|الفيزا|ملف|الملف|تأمين|التامين|التأمين|حجز|الحجز|معاملة|المعاملة|تدريب|التدريب|تفعيل)|registration fee|processing fee|visa fee|pay (a|the)? ?(small )?fee|deposit to (start|secure)|training fee|security deposit/i,
      t: P('يطلب مالًا مقابل الوظيفة أو التأشيرة|Asks for money for the job or visa'),
      d: P('الوظيفة الحقيقية لا تطلب منك أن تدفع لتعمل. في السعودية تكاليف التأشيرة والاستقدام على صاحب العمل.|A real job never asks you to pay to work. In Saudi Arabia, visa and recruitment costs are the employer\'s responsibility.') },
    { id: 'otp', w: 3, re: /(رمز|كود|الرمز|الكود)\s*(التحقق|التفعيل|السري|أبشر|ابشر|نفاذ|الدخول)|(أرسل|ارسل|ابعث|عطني|اعطني)\s*(لي)?\s*(الرمز|الكود)|\bOTP\b|verification code|send (me )?the code|absher|nafath/i,
      t: P('يطلب رمز تحقق أو رمز أبشر ونفاذ|Asks for a verification or Absher/Nafath code'),
      d: P('لا ترسل رمز التحقق لأي أحد مهما كان. بهذا الرمز يستطيعون فتح حساباتك البنكية أو إصدار قروض باسمك.|Never share a verification code with anyone. With it they can open your bank accounts or take loans in your name.') },
    { id: 'bank', w: 3, re: /(رقم|بيانات)\s*(البطاقة|بطاقتك|الحساب البنكي|حسابك|الآيبان|الايبان)|(الرقم السري|كلمة المرور|كلمة السر)|card number|\bCVV\b|bank (login|password)|online banking|\bPIN\b/i,
      t: P('يطلب بيانات بطاقتك أو حسابك البنكي|Asks for your card or bank details'),
      d: P('صاحب العمل يحتاج رقم الآيبان فقط عند توقيع العقد لتحويل الراتب، ولا يحتاج أبدًا الرقم السري أو رقم البطاقة.|An employer only needs your IBAN after you sign a contract, never your PIN or card number.') },
  { id: 'docs', w: 2, re: /(صورة|صوره|نسخة|نسخه|أرسل|ارسل|ابعث)\s*(.{0,12})(الجواز|جوازك|الإقامة|الاقامة|إقامتك|اقامتك|الهوية|هويتك|البطاقة الشخصية)|passport (copy|photo|scan)|send (your|a) (passport|iqama|id)/i,
      t: P('يطلب صورة جوازك أو إقامتك من أول رسالة|Asks for your passport or ID in the first message'),
      d: P('لا ترسل صور وثائقك قبل مقابلة حقيقية والتأكد من الشركة. وإذا أرسلتها، اكتب عليها: «لغرض التوظيف لدى شركة كذا فقط».|Don\'t send document photos before a real interview and checking the company. If you must, write on the image: "For employment at company X only".') },
    { id: 'tooGood', w: 2, re: /(راتب|رواتب)\s*(مغري|مغرية|خيالي|عالي جدا|ضخم)|بدون خبرة\s*(.{0,20})(\d{4,5})\s*(ريال|ر\.س)|ربح يومي|دخل يومي|اربح\s*\d+|من (البيت|المنزل)\s*(.{0,20})(\d{3,5})\s*(ريال|يوميا|يوميًا)|earn \$?\d{3,}\s*(a|per)\s*day|no experience.{0,40}\$?\d{4,}|easy money|guaranteed income/i,
      t: P('راتب أو ربح أكبر من المعقول|Pay that sounds too good to be true'),
      d: P('العروض المبالغ فيها، خصوصًا «بدون خبرة» أو «من البيت»، أشهر طعم للاحتيال.|Exaggerated offers, especially "no experience" or "work from home", are the most common bait.') },
    { id: 'urgent', w: 1, re: /(آخر فرصة|اخر فرصة|عدد محدود|خلال ساعة|اليوم فقط|سارع|بسرعة قبل|فرصة لا تعوض|ينتهي اليوم)|last chance|limited (seats|places)|today only|act now|hurry/i,
      t: P('يستعجلك ويضغط عليك|Pressures you to hurry'),
      d: P('المحتال يستعجلك حتى لا تفكر أو تسأل أحدًا. الشركات الحقيقية تمنحك وقتًا.|Scammers rush you so you don\'t think or ask anyone. Real companies give you time.') },
    { id: 'tasks', w: 3, re: /(لايك|لايكات|متابعة حسابات|تقييم (منتجات|فنادق|مطاعم)|مهام يومية مدفوعة|اعمل من جوالك|مهمة بسيطة.{0,20}(ريال|ربح))|like (videos|posts) and earn|rate (products|hotels) for money|task-based job|telegram task/i,
      t: P('وظيفة «مهام» أو «لايكات» مقابل مال|"Task" or "likes for money" job'),
      d: P('هذا من أشهر أنواع الاحتيال: يدفعون لك مبالغ صغيرة في البداية، ثم يطلبون منك إيداع مال لتسحب أرباحك.|One of the most common scams: they pay small amounts first, then ask you to deposit money to "unlock" your earnings.') },
    { id: 'chatOnly', w: 1, re: /(تواصل|راسلني|راسلنا)\s*(واتساب|واتس|تيليجرام|تلجرام)\s*(فقط)|(بدون|لا يوجد)\s*(مقابلة|مقابله)|telegram only|whatsapp only|no interview/i,
      t: P('بدون مقابلة أو التواصل بالمحادثة فقط|No interview, chat only'),
      d: P('الوظيفة الحقيقية فيها مقابلة واسم شركة وعنوان واضح ويمكن التحقق منه.|A real job has an interview, a company name and an address you can verify.') },
    { id: 'link', w: 2, re: /(bit\.ly|tinyurl|t\.me\/|wa\.link|cutt\.ly|rb\.gy|shorturl|is\.gd|goo\.su)|(اضغط|افتح)\s*(على)?\s*(الرابط|الرابط التالي)/i,
      t: P('يرسل رابطًا مختصرًا أو مجهولًا|Sends a shortened or unknown link'),
      d: P('الروابط المختصرة قد تفتح صفحة مزيفة تسرق بياناتك. ادخل لموقع الشركة بنفسك من البحث.|Short links can open fake pages that steal your data. Find the company website yourself.') },
    { id: 'personalAcc', w: 2, re: /(حساب شخصي|حسابي الشخصي|باسم شخص|حوالة|ويسترن يونيون|ويسترن|stc pay|اس تي سي باي|محفظة)|western union|money ?gram|personal account|crypto|usdt|bitcoin/i,
      t: P('يطلب تحويلًا لحساب شخصي أو محفظة|Asks for a transfer to a personal account or wallet'),
      d: P('الشركات لا تستلم مالًا على حسابات أشخاص أو محافظ أو عملات رقمية.|Companies never collect money through personal accounts, wallets or crypto.') },
    { id: 'famous', w: 1, re: /(أرامكو|ارامكو|سابك|نيوم|الخطوط السعودية|stc|موبايلي|المراعي|قطار|الحرمين)\s*(.{0,30})(واتساب|واتس|تيليجرام|رسوم|تحويل)|aramco|sabic|neom/i,
      t: P('يستخدم اسم شركة كبيرة عبر الواتساب|Uses a big company name over WhatsApp'),
      d: P('الشركات الكبرى توظّف عبر مواقعها الرسمية ومنصات معروفة، لا عبر رسائل واتساب أو رسوم.|Large companies hire through their official websites and known platforms, never via WhatsApp messages or fees.') },
    { id: 'passportHold', w: 2, re: /(تسليم|نحتفظ|يحتفظ|سلّم|سلم)\s*(.{0,10})(الجواز|جوازك)|keep your passport|hand over (your )?passport/i,
      t: P('يطلب الاحتفاظ بجوازك|Wants to keep your passport'),
      d: P('احتفاظ صاحب العمل بجواز العامل مخالف للنظام في السعودية. جوازك يبقى معك.|In Saudi Arabia it is against the law for an employer to keep a worker\'s passport. Your passport stays with you.') },
  ];

  const goodSigns = [
    { re: /(سجل تجاري|السجل التجاري|عقد عمل|عقد موثق|قوى|منصة قوى|مقابلة شخصية|مقر الشركة|تأمينات|التأمينات الاجتماعية|موقع الشركة الرسمي)|commercial registration|employment contract|qiwa|in-person interview|official website/i,
      t: P('يذكر عقدًا أو سجلًا تجاريًا أو مقابلة|Mentions a contract, CR or interview') },
  ];

  function check(text) {
    const s = String(text || '');
    if (s.trim().length < 12) return null;
    const hits = rules.filter(r => r.re.test(s));
    const score = hits.reduce((a, r) => a + r.w, 0);
    const good = goodSigns.filter(g => g.re.test(s));
    const level = score >= 3 ? 'danger' : score >= 2 ? 'warn' : hits.length ? 'check' : 'ok';
    return { hits, good, score, level };
  }

  const golden = [
    ['💸', 'لا تدفع لتشتغل|Never pay to work', 'أي طلب مال مقابل وظيفة أو تأشيرة أو «حجز» علامة احتيال، حتى لو كان المبلغ صغيرًا.|Any request for money for a job, visa or "booking" is a scam sign, even if the amount is small.'],
    ['🔐', 'رمز التحقق لك وحدك|Your code is yours alone', 'لا ترسل رمز أبشر أو نفاذ أو البنك لأي أحد، ولا حتى لمن يقول إنه من الشركة.|Never send an Absher, Nafath or bank code to anyone, even if they say they are the company.'],
    ['🏢', 'تحقّق من الشركة|Verify the company', 'اطلب الاسم الرسمي والسجل التجاري، وابحث عنها بنفسك.|Ask for the official name and commercial registration, and look it up yourself.'],
    ['📝', 'لا عمل بدون عقد|No contract, no job', 'في السعودية يُوثَّق العقد في منصة «قوى». اقرأه قبل التوقيع واحتفظ بنسخة.|In Saudi Arabia contracts are documented on the Qiwa platform. Read before signing and keep a copy.'],
    ['🛂', 'جوازك يبقى معك|Your passport stays with you', 'لا تسلّم جوازك لأحد، فالاحتفاظ به مخالف للنظام.|Don\'t hand over your passport. Keeping it is against the law.'],
    ['🪪', 'وثائقك بعلامة|Mark your documents', 'إذا أرسلت صورة هويتك اكتب عليها الغرض واسم الجهة والتاريخ.|If you send an ID photo, write the purpose, the company name and the date on it.'],
    ['📍', 'المقابلة في مكان واضح|Interview in a clear place', 'قابل في مقر الشركة أو مكان عام، وأخبر أحد أهلك أو أصدقائك أين أنت.|Meet at the company office or a public place, and tell family or a friend where you are.'],
    ['⏳', 'لا تستعجل|Don\'t rush', 'العرض الحقيقي لا يختفي خلال ساعة. خذ وقتك واسأل من تثق به.|A real offer doesn\'t vanish in an hour. Take your time and ask someone you trust.'],
    ['🔗', 'احذر الروابط|Beware of links', 'لا تفتح الروابط المختصرة ولا تحمّل تطبيقات يرسلونها لك.|Don\'t open short links or install apps they send you.'],
    ['📣', 'بلّغ واحمِ غيرك|Report and protect others', 'إذا تعرّضت لمحاولة احتيال فبلّغ الجهات المختصة، وحذّر أصدقاءك.|If someone tries to scam you, report it and warn your friends.'],
  ].map(([icon, t, d]) => ({ icon, t: P(t), d: P(d) }));

  const scams = [
    ['visa', '✈️', 'تأشيرة مقابل رسوم|Visa for a fee',
      'شخص أو «مكتب» يعدك بتأشيرة عمل مقابل مبلغ، ثم يختفي أو يعطيك تأشيرة زيارة.|Someone or an "office" promises a work visa for a fee, then disappears or gives you a visit visa.',
      'يطلب دفعًا مقدمًا، لا يوجد عقد، اسم الشركة غير واضح.|Upfront payment, no contract, unclear company name.',
      'لا تدفع. صاحب العمل هو من يتحمل تكاليف التأشيرة والاستقدام.|Don\'t pay. The employer covers visa and recruitment costs.'],
    ['tasks', '👍', 'وظيفة اللايكات والمهام|Likes & tasks job',
      'رسالة على واتساب أو تيليجرام: «اربح من جوالك بتقييم منتجات». يدفعون لك قليلًا ثم يطلبون إيداعًا لسحب أرباحك.|A WhatsApp or Telegram message: "earn from your phone by rating products". They pay a little, then ask for a deposit to withdraw.',
      'رقم دولي، أرباح يومية، مجموعة تيليجرام، «إيداع لفتح المستوى».|Foreign number, daily profits, a Telegram group, "deposit to unlock the level".',
      'احظر الرقم فورًا ولا تودع شيئًا.|Block the number immediately and deposit nothing.'],
    ['otp', '📲', 'سرقة رمز أبشر ونفاذ|Absher / Nafath code theft',
      'بعد «قبولك» يقولون: سيصلك رمز لتسجيلك في النظام، أرسله لنا. بالرمز يدخلون حساباتك.|After "accepting" you they say: you\'ll get a code to register you, send it to us. With it they access your accounts.',
      'طلب أي رمز يصلك برسالة SMS.|Any request for a code you receive by SMS.',
      'لا ترسل الرمز أبدًا. إن أرسلته فاتصل ببنكك فورًا وغيّر كلمات المرور.|Never send it. If you did, call your bank immediately and change your passwords.'],
    ['fakeco', '🏭', 'اسم شركة كبيرة مزيّف|Fake big-company name',
      'إعلان باسم شركة مشهورة وشعارها، لكن التواصل عبر واتساب وبرسوم «تدريب» أو «فحص طبي».|An ad using a famous company\'s name and logo, but contact is via WhatsApp with "training" or "medical test" fees.',
      'إيميل مجاني (gmail) بدل إيميل الشركة، رسوم، استعجال.|A free email (gmail) instead of the company domain, fees, urgency.',
      'قدّم فقط من الموقع الرسمي للشركة.|Apply only through the company\'s official website.'],
    ['contract', '📄', 'عقد مختلف عن الاتفاق|A contract different from the deal',
      'يتفقون معك على راتب وسكن، ثم يأتي العقد براتب أقل أو بلا سكن.|They agree on a salary and housing, then the contract has less pay or no housing.',
      'رفض كتابة الاتفاق، ضغط للتوقيع بسرعة.|Refusing to write down the deal, pressure to sign fast.',
      'لا توقّع حتى تقرأ، وتأكد أن العقد موثّق في «قوى».|Don\'t sign until you read it, and make sure it is documented on Qiwa.'],
    ['fakeint', '🎭', 'مقابلة وهمية|Fake interview',
      'مقابلة في مكان معزول أو عبر الفيديو فقط، ثم طلب «رسوم ملف» أو بيانات بنكية.|An interview in an isolated place or video only, then a "file fee" or bank details request.',
      'مكان غير معروف، أسئلة عن أموالك أكثر من خبرتك.|Unknown location, more questions about your money than your experience.',
      'قابل في مقر الشركة أو مكان عام، ولا تعطِ بيانات بنكية قبل العقد.|Meet at the company office or a public place, and give no bank details before the contract.'],
  ].map(([id, icon, t, what, signs, todo]) => ({ id, icon, t: P(t), what: P(what), signs: P(signs), todo: P(todo) }));

  const help = [
    { t: P('وزارة الموارد البشرية (السعودية)|Ministry of Human Resources (Saudi Arabia)'), v: '19911', d: P('شكاوى العمل والاستفسارات|Labour complaints and enquiries') },
    { t: P('منصة قوى|Qiwa platform'), v: 'qiwa.sa', d: P('التحقق من عقد العمل وتوثيقه|Verify and document your employment contract') },
    { t: P('بنكك|Your bank'), v: P('الرقم على ظهر بطاقتك|The number on the back of your card'), d: P('إذا أرسلت رمزًا أو بيانات بنكية|If you shared a code or bank details') },
  ];

  return { rules, check, golden, scams, help };
})();
