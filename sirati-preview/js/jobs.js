/*
 * Sirati — jobs & workers section (structure).
 * Listings shown now are clearly-marked samples; the shared board (Firebase/Supabase free tier)
 * plugs into `JOBS.source` later. Posts made on this phone are kept on this phone until then.
 */
const JOBS = (() => {
  'use strict';
  const P = LIB.P;
  const day = 86400000, now = Date.now();
  // sample listings — two of them deliberately show what a scam looks like, so the checker can warn
  const samples = [
    { id: 's1', prof: 'tiler', cat: 'build', title: P('مطلوب مبلّط بورسلان|Porcelain tiler needed'), company: P('مؤسسة بناء (مثال)|Building firm (sample)'), city: P('الرياض|Riyadh'),
      salary: P('3,500 – 4,500 ر.س|SAR 3,500 – 4,500'), perks: ['housing', 'transport'], time: now - day * 0.3,
      desc: P('مشروع فلل سكنية، خبرة سنتين في البورسلان كبير الحجم. عقد موثق في منصة قوى، سكن ومواصلات. المقابلة في مقر الشركة.|Villa project, 2 years experience with large-format porcelain. Contract documented on Qiwa, housing and transport. Interview at the company office.') },
    { id: 's2', prof: 'driver', cat: 'drive', title: P('سائق خاص لعائلة|Family driver'), company: P('فرد (مثال)|Private (sample)'), city: P('جدة|Jeddah'),
      salary: P('2,500 ر.س|SAR 2,500'), perks: ['housing'], time: now - day * 1.2,
      desc: P('رخصة سعودية سارية ومعرفة بطرق جدة. نقل كفالة متاح.|Valid Saudi licence and knowledge of Jeddah roads. Sponsorship transfer available.') },
    { id: 's3', prof: 'cashier', cat: 'retail', title: P('كاشير لسوبرماركت|Supermarket cashier'), company: P('أسواق (مثال)|Market (sample)'), city: P('الدمام|Dammam'),
      salary: P('حسب الخبرة|By experience'), perks: ['shifts'], time: now - day * 2,
      desc: P('دوام بنظام الورديات، خبرة على أنظمة نقاط البيع. التقديم بالحضور للفرع مع السيرة الذاتية.|Shift work, POS experience. Apply in person at the branch with your CV.') },
    { id: 's4', prof: 'ac', cat: 'maint', title: P('فني تكييف سبليت ومركزي|Split & central AC technician'), company: P('شركة صيانة (مثال)|Maintenance company (sample)'), city: P('مكة المكرمة|Makkah'),
      salary: P('4,000 ر.س + حوافز|SAR 4,000 + incentives'), perks: ['housing', 'transport'], time: now - day * 3,
      desc: P('خبرة 3 سنوات، عمل ميداني، سيارة الشركة. سجل تجاري ومقر معروف.|3 years experience, field work, company car. Registered company with a known office.') },
    { id: 's5', prof: 'cook', cat: 'food', title: P('طباخ مندي ومشويات|Mandi & grill cook'), company: P('مطعم (مثال)|Restaurant (sample)'), city: P('صنعاء|Sanaa'),
      salary: P('حسب الاتفاق|Negotiable'), perks: ['meals'], time: now - day * 4,
      desc: P('خبرة في المندي والمظبي، شهادة صحية. التواصل للمقابلة في المطعم.|Experience with mandi and madhbi, health certificate. Contact us for an interview at the restaurant.') },
    { id: 's6', prof: null, cat: 'office', title: P('وظيفة من البيت بدون خبرة|Work from home, no experience'), company: P('غير معروف (مثال احتيال)|Unknown (scam example)'), city: P('عن بُعد|Remote'),
      salary: P('500 ريال يوميًا|SAR 500 a day'), perks: [], time: now - day * 0.1, scamDemo: true,
      desc: P('اربح 500 ريال يوميًا من جوالك بتقييم منتجات، تواصل واتساب فقط. ادفع رسوم تسجيل 99 ريال لتفعيل حسابك، عدد محدود!|Earn SAR 500 a day from your phone rating products, WhatsApp only. Pay a SAR 99 registration fee to activate your account, limited places!') },
    { id: 's7', prof: null, cat: 'build', title: P('تأشيرات عمل للسعودية|Work visas for Saudi Arabia'), company: P('مكتب (مثال احتيال)|Office (scam example)'), city: P('تعز|Taiz'),
      salary: P('رواتب مغرية|Attractive salaries'), perks: [], time: now - day * 0.5, scamDemo: true,
      desc: P('تأشيرات عمل متوفرة لجميع المهن، حوّل رسوم التأشيرة على حساب شخصي لحجز مكانك، وأرسل صورة الجواز.|Work visas for all trades, transfer the visa fee to a personal account to book your place, and send your passport photo.') },
  ];
  const workers = [
    { id: 'w1', prof: 'plasterer', name: P('أبو محمد (مثال)|Abu Mohammed (sample)'), city: P('الرياض|Riyadh'), years: 8, avail: 'now' },
    { id: 'w2', prof: 'electrician', name: P('سالم (مثال)|Salem (sample)'), city: P('جدة|Jeddah'), years: 5, avail: 'week' },
    { id: 'w3', prof: 'stocker', name: P('عبدالله (مثال)|Abdullah (sample)'), city: P('الدمام|Dammam'), years: 1, avail: 'now' },
    { id: 'w4', prof: 'barista', name: P('فهد (مثال)|Fahad (sample)'), city: P('الرياض|Riyadh'), years: 3, avail: 'month' },
    { id: 'w5', prof: 'truck', name: P('خالد (مثال)|Khalid (sample)'), city: P('الطائف|Taif'), years: 12, avail: 'now' },
  ];
  const perks = { housing: P('سكن|Housing'), transport: P('مواصلات|Transport'), meals: P('وجبات|Meals'), shifts: P('ورديات|Shifts') };

  const KEY = 'sirati.myposts';
  const mine = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
  const saveMine = list => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* ignore */ } };
  function addPost(p) { const l = mine(); l.unshift(Object.assign({ id: 'm' + Date.now().toString(36), time: Date.now(), local: true }, p)); saveMine(l); }
  function removePost(id) { saveMine(mine().filter(x => x.id !== id)); }

  // my own CV shown in the workers section (kept on this phone until the shared board opens)
  const KEYW = 'sirati.myworker';
  const myWorker = () => { try { return JSON.parse(localStorage.getItem(KEYW) || 'null'); } catch (e) { return null; } };
  function setMyWorker(w) { try { localStorage.setItem(KEYW, JSON.stringify(Object.assign({ id: 'me', time: Date.now(), local: true }, w))); } catch (e) { /* ignore */ } }
  function removeMyWorker() { try { localStorage.removeItem(KEYW); } catch (e) { /* ignore */ } }

  // future: replace with the shared board
  const source = { list: async () => [...mine().map(m => Object.assign({}, m, { title: m.title, company: m.company })), ...samples] };

  return { samples, workers, perks, mine, addPost, removePost, source, myWorker, setMyWorker, removeMyWorker };
})();
