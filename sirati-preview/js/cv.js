/*
 * Sirati — CV model, templates and A4 pagination.
 * A CV is stored once with every text in both languages ({ar, en}); a template renders it
 * in either language. Pages are real A4 (794 x 1123 CSS px) so preview = PDF.
 */
const CV = (() => {
  'use strict';
  const W = 794, H = 1123;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tx = (o, lang) => !o ? '' : typeof o === 'string' ? o : (o[lang] || '').trim();
  const has = (o, lang) => !!tx(o, lang);

  const T = {
    summary: ['نبذة عني', 'Profile'], exp: ['الخبرات العملية', 'Work experience'], edu: ['التعليم', 'Education'],
    skills: ['المهارات', 'Skills'], abilities: ['القدرة والتحمّل', 'Abilities'], readiness: ['جاهزية العمل', 'Work readiness'], soft: ['صفاتي', 'Strengths'],
    langs: ['اللغات', 'Languages'], licences: ['الرخص', 'Licences'], certs: ['الدورات والشهادات', 'Courses & certificates'],
    details: ['معلومات شخصية', 'Personal details'], contact: ['التواصل', 'Contact'], works: ['صور من أعمالي', 'Photos of my work'],
    canDo: ['ما أجيده', 'What I do'], present: ['حتى الآن', 'Present'], nationality: ['الجنسية', 'Nationality'],
    born: ['سنة الميلاد', 'Year of birth'], residency: ['الإقامة', 'Residency'], transfer: ['نقل الكفالة', 'Sponsorship transfer'],
    transferYes: ['متاح', 'Available'], city: ['المدينة', 'City'], whatsapp: ['واتساب', 'WhatsApp'], scan: ['امسح للتواصل بالواتساب', 'Scan to chat on WhatsApp'],
    routes: ['المدن التي أعرف طرقها', 'Cities I know'], refs: ['المعرّفون: متاحون عند الطلب', 'References available on request'],
    made: ['صُنعت بتطبيق سيرتي', 'Made with Sirati'],
  };
  const t = (k, lang) => T[k][lang === 'en' ? 1 : 0];

  function blank() {
    return {
      id: 'cv' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), updated: Date.now(),
      lang: 'ar', template: 'craft', accent: '#1F3A8A', prof: null, years: 0, variant: 0,
      p: { name: { ar: '', en: '' }, title: { ar: '', en: '' }, cc: '966', phone: '', wa: true, email: '', city: { ar: '', en: '' },
        nationality: { ar: '', en: '' }, born: '', photo: '', residency: '', transfer: false, availability: 'now' },
      summary: { ar: '', en: '' }, summaryAuto: true,
      exp: [], edu: { level: '', school: { ar: '', en: '' }, major: { ar: '', en: '' }, year: '' },
      skills: [], abilities: [], soft: [], langs: [{ name: { ar: 'العربية', en: 'Arabic' }, level: 'native' }],
      licences: [], routes: [], certs: [], works: [], refs: true,
    };
  }

  // ── phone helpers
  function digits(cv, num) {
    let d = String(num !== undefined ? num : cv.p.phone || '').replace(/\D/g, '');
    if (!d) return '';
    if (d.startsWith('00')) d = d.slice(2);
    const cc = String(cv.p.cc || '').replace(/\D/g, '');
    if (cc && !d.startsWith(cc)) d = cc + d.replace(/^0+/, '');
    return d;
  }
  const phoneShow = cv => { const d = digits(cv); return d ? '+' + d : ''; };
  // WhatsApp: the mobile number itself, or a second number written for WhatsApp only
  const waDigits = cv => cv.p.wa ? digits(cv) : (cv.p.waNum ? digits(cv, cv.p.waNum) : '');
  const waLink = cv => { const d = waDigits(cv) || digits(cv); return d ? 'https://wa.me/' + d : ''; };
  const waShow = cv => { const d = !cv.p.wa && cv.p.waNum ? digits(cv, cv.p.waNum) : ''; return d ? '+' + d : ''; };
  function qrSvg(text, color = '#111') {
    if (!text || typeof qrcode !== 'function') return '';
    const q = qrcode(0, 'M'); q.addData(text); q.make();
    const n = q.getModuleCount(); let path = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) path += `M${c} ${r}h1v1h-1z`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${path}" fill="${color}"/></svg>`;
  }

  // ── small building blocks
  const ico = {
    phone: '<svg viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>',
    wa: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2s-1 .2-3.3-.7a11 11 0 0 1-4.6-4.1c-.4-.6-.9-1.6-.9-2.6s.5-1.6.8-1.9.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6a7.8 7.8 0 0 0 1.5 1.8 7 7 0 0 0 2 1.3c.3.1.4.1.6-.1l.8-1c.2-.3.4-.2.6-.1l1.8.9c.3.1.5.2.5.3a2.3 2.3 0 0 1-.2 1.3z"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 7.2L4.4 7H4v.6l8 5.4 8-5.4V7h-.4z"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 1 7 7c0 5.2-7 13-7 13S5 14.2 5 9a7 7 0 0 1 7-7zm0 4.5A2.5 2.5 0 1 0 12 11.5 2.5 2.5 0 0 0 12 6.5z"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M9.5 16.2 5.3 12l-1.4 1.4 5.6 5.6L21 7.5 19.6 6z"/></svg>',
  };
  function contacts(cv, lang, cls = 'ct') {
    const out = [], ph = phoneShow(cv);
    if (ph) out.push(`<a class="${cls}" href="${cv.p.wa ? waLink(cv) : 'tel:' + ph}"><i>${cv.p.wa ? ico.wa : ico.phone}</i><span dir="ltr">${esc(ph)}</span></a>`);
    const w2 = waShow(cv); if (w2) out.push(`<a class="${cls}" href="${waLink(cv)}"><i>${ico.wa}</i><span dir="ltr">${esc(w2)}</span></a>`);
    if (cv.p.email) out.push(`<a class="${cls}" href="mailto:${esc(cv.p.email)}"><i>${ico.mail}</i><span dir="ltr">${esc(cv.p.email)}</span></a>`);
    if (has(cv.p.city, lang)) out.push(`<span class="${cls}"><i>${ico.pin}</i><span>${esc(tx(cv.p.city, lang))}</span></span>`);
    return out.join('');
  }
  const avail = (cv, lang) => { const a = LIB.availability.find(x => x.id === cv.p.availability); return a ? tx(a.t, lang) : ''; };
  const photo = (cv, cls = 'ph') => cv.p.photo ? `<img class="${cls}" src="${cv.p.photo}" alt="">` : '';
  const title = (cv, lang) => tx(cv.p.title, lang) || (LIB.byId(cv.prof) ? tx(LIB.byId(cv.prof).title, lang) : '');
  const summaryText = (cv, lang) => cv.summaryAuto
    ? tx(LIB.summary(LIB.byId(cv.prof), has(cv.p.title, 'ar') || has(cv.p.title, 'en') ? cv.p.title : null, cv.years, cv.variant), lang)
    : tx(cv.summary, lang);

  function detailRows(cv, lang) {
    const rows = [];
    if (has(cv.p.nationality, lang)) rows.push([t('nationality', lang), tx(cv.p.nationality, lang)]);
    if (cv.p.born) rows.push([t('born', lang), cv.p.born]);
    const r = LIB.residency.find(x => x.id === cv.p.residency);
    if (r && r.id) rows.push([t('residency', lang), tx(r.t, lang)]);
    if (cv.p.transfer) rows.push([t('transfer', lang), t('transferYes', lang)]);
    return rows;
  }
  const dates = (e, lang) => {
    const to = e.current ? t('present', lang) : (e.to || '');
    return e.from || to ? `<span class="dt" dir="${lang === 'en' ? 'ltr' : 'rtl'}">${esc(e.from || '')}${e.from && to ? ' – ' : ''}${esc(to)}</span>` : '';
  };
  const chipList = (arr, lang, cls = 'chips') => { const a = arr.filter(x => has(x, lang)); return a.length ? `<div class="${cls}">${a.map(x => `<span>${esc(tx(x, lang))}</span>`).join('')}</div>` : ''; };
  const bulletList = (arr, lang, cls = 'bl') => { const a = arr.filter(x => has(x, lang)); return a.length ? `<ul class="${cls}">${a.map(x => `<li>${esc(tx(x, lang))}</li>`).join('')}</ul>` : ''; };
  const checkList = (arr, lang) => { const a = arr.filter(x => has(x, lang)); return a.length ? `<ul class="ck">${a.map(x => `<li><i>${ico.check}</i><span>${esc(tx(x, lang))}</span></li>`).join('')}</ul>` : ''; };
  const sec = (k, lang, inner) => inner ? `<section class="s s-${k}"><h2>${t(k, lang)}</h2>${inner}</section>` : '';

  const langList = (cv, lang) => { const ls = cv.langs.filter(l => has(l.name, lang)); return ls.length ? `<ul class="lv">${ls.map(l => { const v = LIB.levels.find(x => x.id === l.level); return `<li><b>${esc(tx(l.name, lang))}</b><span>${v ? esc(tx(v.t, lang)) : ''}</span></li>`; }).join('')}</ul>` : ''; };
  const detailsDl = (cv, lang) => { const rows = detailRows(cv, lang); return rows.length ? `<dl class="dl">${rows.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : ''; };
  // two letters for a monogram: the first letters of the first two words of the name
  const initials = (cv, lang) => { const w = tx(cv.p.name, lang).split(/\s+/).filter(Boolean); return w.slice(0, 2).map(x => x[0]).join(lang === 'en' ? '' : ' ').toUpperCase(); };
  const nameH = (cv, lang) => `<h1>${esc(tx(cv.p.name, lang))}</h1>`;
  const sideCommon = (cv, lang, skills = 'chips') => `<section class="s"><h2>${t('contact', lang)}</h2>${contacts(cv, lang)}</section>${sec('skills', lang, skills === 'list' ? bulletList(cv.skills, lang) : chipList(cv.skills, lang))}${sec('langs', lang, langList(cv, lang))}${sec('details', lang, detailsDl(cv, lang))}`;

  // ── the content blocks that flow over pages (each block stays whole)
  function blocks(cv, lang, opt = {}) {
    const B = [];
    const sum = summaryText(cv, lang);
    const order = opt.order || ['summary', 'exp', 'canDo', 'edu', 'skills', 'abilities', 'soft', 'langs', 'licences', 'certs', 'details', 'refs', 'works'];
    const skip = new Set(opt.skip || []);
    const push = (k, html) => { if (html && !skip.has(k)) B.push(html); };
    for (const k of order) {
      if (skip.has(k)) continue;
      if (k === 'summary' && sum) push(k, sec('summary', lang, `<p class="sum">${esc(sum)}</p>`));
      if (k === 'exp') {
        const ex = cv.exp.filter(e => has(e.role, lang) || has(e.company, lang));
        ex.forEach((e, i) => {
          const sub = [tx(e.company, lang), tx(e.city, lang)].filter(Boolean).join(' · ');
          const item = `<div class="it"><div class="ih"><b>${esc(tx(e.role, lang))}</b>${dates(e, lang)}</div>${sub ? `<div class="is">${esc(sub)}</div>` : ''}${bulletList(e.tasks, lang)}</div>`;
          push(k, i === 0 ? `<section class="s s-exp"><h2>${t('exp', lang)}</h2>${item}</section>` : `<section class="s s-exp cont">${item}</section>`);
        });
      }
      if (k === 'canDo' && opt.canDo) push(k, sec('canDo', lang, checkList(opt.canDo, lang)));
      if (k === 'edu') {
        const lv = LIB.eduLevels.find(x => x.id === cv.edu.level);
        if (lv || has(cv.edu.school, lang)) {
          const deg = [lv ? tx(lv.t, lang) : '', tx(cv.edu.major, lang)].filter(Boolean).join(' — ');
          push(k, sec('edu', lang, `<div class="it"><div class="ih"><b>${esc(deg)}</b>${cv.edu.year ? `<span class="dt" dir="ltr">${esc(cv.edu.year)}</span>` : ''}</div>${has(cv.edu.school, lang) ? `<div class="is">${esc(tx(cv.edu.school, lang))}</div>` : ''}</div>`));
        }
      }
      if (k === 'skills') push(k, sec('skills', lang, opt.skillsAs === 'list' ? bulletList(cv.skills, lang) : chipList(cv.skills, lang)));
      if (k === 'abilities') push(k, sec(LIB.isOffice(LIB.byId(cv.prof)) ? 'readiness' : 'abilities', lang, opt.abilitiesAs === 'check' ? checkList(cv.abilities, lang) : bulletList(cv.abilities, lang)));
      if (k === 'soft') push(k, sec('soft', lang, opt.softAs === 'cards' ? chipList(cv.soft, lang, 'cards') : chipList(cv.soft, lang)));
      if (k === 'langs') {
        const ls = cv.langs.filter(l => has(l.name, lang));
        if (ls.length) push(k, sec('langs', lang, `<ul class="lv">${ls.map(l => { const v = LIB.levels.find(x => x.id === l.level); return `<li><b>${esc(tx(l.name, lang))}</b><span>${v ? esc(tx(v.t, lang)) : ''}</span></li>`; }).join('')}</ul>`));
      }
      if (k === 'licences') {
        const lic = cv.licences.map(id => LIB.licences.find(x => x.id === id)).filter(Boolean).map(x => x.t);
        const routes = cv.routes.filter(r => has(r, lang));
        if (lic.length || routes.length) push(k, sec('licences', lang, bulletList(lic, lang) + (routes.length ? `<p class="note"><b>${t('routes', lang)}:</b> ${routes.map(r => esc(tx(r, lang))).join('، '.replace('، ', lang === 'en' ? ', ' : '، '))}</p>` : '')));
      }
      if (k === 'certs') push(k, sec('certs', lang, bulletList(cv.certs, lang)));
      if (k === 'details') {
        const rows = detailRows(cv, lang);
        if (rows.length) push(k, sec('details', lang, `<dl class="dl">${rows.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`));
      }
      if (k === 'refs' && cv.refs) push(k, `<p class="refs">${t('refs', lang)}</p>`);
      if (k === 'works' && cv.works.length) push(k, `<section class="s s-works brk"><h2>${t('works', lang)}</h2><div class="works">${cv.works.map(w => `<img src="${w}" alt="">`).join('')}</div></section>`);
    }
    return B;
  }

  // ── templates
  const BASE = `
.pg{width:${W}px;height:${H}px;position:relative;overflow:hidden;background:#fff;color:#1b1f2a;font-family:'SPlex','IBM Plex Sans Arabic',system-ui,sans-serif;font-size:13.5px;line-height:1.55;box-sizing:border-box}
.pg *{box-sizing:border-box}.pg[dir=ltr]{font-size:13px;letter-spacing:.1px}
.pg h1,.pg h2,.pg h3,.pg p,.pg ul,.pg dl,.pg dd{margin:0;padding:0}.pg ul{list-style:none}
.pg a{color:inherit;text-decoration:none}.pg i svg{width:100%;height:100%;fill:currentColor;display:block}
.pg .flow{position:absolute;overflow:hidden}
.pg .s{margin-bottom:16px}.pg .s.cont{margin-top:-6px}
.pg h2{font-size:14px;font-weight:700;letter-spacing:.3px;margin-bottom:8px;color:var(--a)}
.pg .sum{text-align:justify}
.pg .it{margin-bottom:10px}.pg .ih{display:flex;justify-content:space-between;gap:10px;align-items:baseline}
.pg .ih b{font-size:14px}.pg .dt{color:#667;font-size:12px;white-space:nowrap}.pg .is{color:#556;font-size:12.5px;margin-bottom:3px}
.pg .bl li{position:relative;padding-inline-start:14px;margin:2px 0}.pg .bl li::before{content:'';position:absolute;inset-inline-start:2px;top:.62em;width:5px;height:5px;border-radius:50%;background:var(--a)}
.pg .chips{display:flex;flex-wrap:wrap;gap:6px}.pg .chips span{padding:3px 10px;border-radius:999px;background:var(--a1);color:var(--a2);font-size:12.5px;font-weight:500}
.pg .cards{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.pg .cards span{padding:9px 10px;border-radius:10px;background:var(--a1);color:var(--a2);font-weight:600;font-size:12.5px;text-align:center}
.pg .ck li{display:flex;gap:7px;align-items:flex-start;margin:3px 0}.pg .ck i{flex:0 0 16px;height:16px;margin-top:2px;color:var(--a);background:var(--a1);border-radius:50%;padding:2px}
.pg .lv li{display:flex;justify-content:space-between;gap:8px;margin:3px 0;max-width:380px}.pg .lv span{color:#667;font-size:12.5px}
.pg .dl div{display:flex;justify-content:space-between;gap:8px;margin:3px 0;max-width:380px}
.pg.fit1{font-size:12.8px;line-height:1.5}.pg.fit1 .s{margin-bottom:12px}.pg.fit1 .it{margin-bottom:7px}.pg.fit1 h2{margin-bottom:6px}
.pg.fit2{font-size:12.2px;line-height:1.42}.pg.fit2 .s{margin-bottom:9px}.pg.fit2 .it{margin-bottom:5px}.pg.fit2 h2{margin-bottom:4px;font-size:13.5px}.pg.fit2 .bl li,.pg.fit2 .ck li{margin:1px 0}.pg .dl dt{color:#667}.pg .dl dd{font-weight:600}
.pg .note{margin-top:6px;font-size:12.5px;color:#445}
.pg .refs{color:#778;font-size:12px;font-style:italic;margin-top:4px}
.pg .works{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}.pg .works img{width:100%;height:290px;object-fit:cover;border-radius:10px}
.pg .ct{display:flex;align-items:center;gap:7px}.pg .ct i{width:15px;height:15px;flex:0 0 15px}
.pg.ps-sq .ph{border-radius:12px!important}
.pg .made{position:absolute;bottom:14px;inset-inline:0;text-align:center;font-size:10.5px;color:#9aa}
`;

  const templates = {
    // 1 · ATS-friendly, one column
    clean: {
      name: LIB.P('كلاسيكي (ATS)|Classic (ATS)'), pro: false, cat: 'classic',
      css: `.tpl-clean{--a:#1b1f2a}.tpl-clean .hd{position:absolute;top:46px;inset-inline:56px;border-bottom:2px solid var(--a0);padding-bottom:14px}
.tpl-clean h1{font-size:30px;font-weight:700;line-height:1.2}.tpl-clean .ti{font-size:16px;color:var(--a0);font-weight:600;margin:2px 0 8px}
.tpl-clean .cts{display:flex;flex-wrap:wrap;gap:6px 18px;color:#334;font-size:12.5px}.tpl-clean .flow{top:200px;bottom:44px;inset-inline:56px}
.tpl-clean .flow.c2{top:56px}.tpl-clean h2{color:var(--a0);text-transform:uppercase;border-bottom:1px solid #dde;padding-bottom:3px}.tpl-clean .chips span{background:#f1f3f7;color:#223}`,
      frame: (cv, lang, first) => first
        ? `<div class="hd"><h1>${esc(tx(cv.p.name, lang))}</h1><div class="ti">${esc(title(cv, lang))}</div><div class="cts">${contacts(cv, lang)}</div></div><div class="flow"></div>`
        : `<div class="flow c2"></div>`,
      autoTop: true,
      blocks: (cv, lang) => blocks(cv, lang, {}),
    },
    // 2 · sidebar with photo
    modern: {
      name: LIB.P('عصري|Modern'), pro: false, cat: 'modern',
      css: `.tpl-modern .sb{position:absolute;top:0;bottom:0;inset-inline-start:0;width:262px;background:var(--a0);color:#fff;padding:40px 26px}
.tpl-modern .sb .ph{width:148px;height:148px;border-radius:50%;object-fit:cover;display:block;margin:0 auto 18px;border:4px solid rgba(255,255,255,.25)}
.tpl-modern .sb h2{color:#fff;opacity:.95;border-bottom:1px solid rgba(255,255,255,.25);padding-bottom:4px;margin-top:6px}
.tpl-modern .sb .ct{margin-bottom:7px;font-size:12.5px;word-break:break-all}.tpl-modern .sb .s{margin-bottom:18px}
.tpl-modern .sb .chips span{background:rgba(255,255,255,.14);color:#fff}.tpl-modern .sb .lv span,.tpl-modern .sb .dl dt{color:rgba(255,255,255,.75)}
.tpl-modern .sb .bl li::before{background:#fff}
.tpl-modern .hd{position:absolute;top:44px;inset-inline-start:300px;inset-inline-end:44px}.tpl-modern h1{font-size:32px;line-height:1.15;color:var(--a0);font-weight:700}
.tpl-modern .ti{font-size:16px;font-weight:600;color:#556;margin-top:4px}.tpl-modern .av{display:inline-block;margin-top:10px;padding:3px 12px;border-radius:999px;background:var(--a1);color:var(--a2);font-size:12px;font-weight:600}
.tpl-modern .flow{top:170px;bottom:40px;inset-inline-start:300px;inset-inline-end:44px}.tpl-modern .flow.c2{top:44px}
.tpl-modern h2{color:var(--a0)}.tpl-modern .sb.c2{width:22px;padding:0}`,
      frame: (cv, lang, first) => first
        ? `<aside class="sb">${photo(cv)}<section class="s"><h2>${t('contact', lang)}</h2>${contacts(cv, lang)}</section>${sec('skills', lang, chipList(cv.skills, lang))}${sec('langs', lang, (() => { const ls = cv.langs.filter(l => has(l.name, lang)); return ls.length ? `<ul class="lv">${ls.map(l => { const v = LIB.levels.find(x => x.id === l.level); return `<li><b>${esc(tx(l.name, lang))}</b><span>${v ? esc(tx(v.t, lang)) : ''}</span></li>`; }).join('')}</ul>` : ''; })())}${(() => { const rows = detailRows(cv, lang); return rows.length ? sec('details', lang, `<dl class="dl">${rows.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`) : ''; })()}</aside>
<div class="hd"><h1>${esc(tx(cv.p.name, lang))}</h1><div class="ti">${esc(title(cv, lang))}</div>${avail(cv, lang) ? `<span class="av">${esc(avail(cv, lang))}</span>` : ''}</div><div class="flow"></div>`
        : `<aside class="sb c2"></aside><div class="flow c2"></div>`,
      blocks: (cv, lang) => blocks(cv, lang, { skip: ['skills', 'langs', 'details'] }),
    },
    // 3 · trades: big profession, WhatsApp QR, check-lists
    craft: {
      name: LIB.P('مهني (للحرف والمهن)|Trade (for skilled workers)'), pro: false, cat: 'modern',
      css: `.tpl-craft .band{position:absolute;top:0;inset-inline:0;height:214px;background:linear-gradient(120deg,var(--a0),var(--a3));color:#fff;padding:38px 48px}
.tpl-craft .band .ph{position:absolute;top:38px;inset-inline-start:48px;width:138px;height:138px;border-radius:22px;object-fit:cover;border:4px solid rgba(255,255,255,.35)}
.tpl-craft .who{position:absolute;top:44px;inset-inline-start:210px;inset-inline-end:200px}.tpl-craft .who.np{inset-inline-start:48px}
.tpl-craft h1{font-size:30px;line-height:1.2;font-weight:700}.tpl-craft .ti{font-size:21px;font-weight:700;margin-top:4px;opacity:.95}
.tpl-craft .av{display:inline-block;margin-top:12px;padding:4px 14px;border-radius:999px;background:#fff;color:var(--a0);font-weight:700;font-size:12.5px}
.tpl-craft .qr{position:absolute;top:30px;inset-inline-end:44px;width:132px;text-align:center;font-size:10.5px;line-height:1.3}
.tpl-craft .qr .q{background:#fff;border-radius:12px;padding:6px;margin-bottom:5px}.tpl-craft .qr svg{display:block;width:100%;height:auto}
.tpl-craft .bar{position:absolute;top:214px;inset-inline:0;height:46px;background:var(--a1);display:flex;align-items:center;gap:26px;padding:0 48px;color:var(--a2);font-weight:600;font-size:13px}
.tpl-craft .bar .big{font-size:16px;font-weight:700}.tpl-craft .flow{top:286px;bottom:40px;inset-inline:48px}.tpl-craft .flow.c2{top:48px}
.tpl-craft h2{display:flex;align-items:center;gap:8px}.tpl-craft h2::before{content:'';width:6px;height:18px;border-radius:3px;background:var(--a)}
.tpl-craft .s-canDo .ck{display:grid;grid-template-columns:1fr 1fr;gap:2px 18px}.tpl-craft .s-abilities .ck{display:grid;grid-template-columns:1fr 1fr;gap:2px 18px}`,
      frame: (cv, lang, first) => {
        if (!first) return `<div class="flow c2"></div>`;
        const wa = waLink(cv), qr = waDigits(cv) && wa ? qrSvg(wa, '#111') : '';
        return `<div class="band">${photo(cv)}<div class="who${cv.p.photo ? '' : ' np'}"><h1>${esc(tx(cv.p.name, lang))}</h1><div class="ti">${esc(title(cv, lang))}</div>${avail(cv, lang) ? `<span class="av">${esc(avail(cv, lang))}</span>` : ''}</div>${qr ? `<div class="qr"><div class="q">${qr}</div>${t('scan', lang)}</div>` : ''}</div>
<div class="bar">${(() => { const ph = phoneShow(cv); return ph ? `<a class="ct big" href="${cv.p.wa ? wa : 'tel:' + ph}"><i>${cv.p.wa ? ico.wa : ico.phone}</i><span dir="ltr">${esc(ph)}</span></a>` : ''; })()}${has(cv.p.city, lang) ? `<span class="ct"><i>${ico.pin}</i>${esc(tx(cv.p.city, lang))}</span>` : ''}${cv.p.email ? `<a class="ct" href="mailto:${esc(cv.p.email)}"><i>${ico.mail}</i><span dir="ltr">${esc(cv.p.email)}</span></a>` : ''}</div><div class="flow"></div>`;
      },
      blocks: (cv, lang) => {
        const prof = LIB.byId(cv.prof);
        const tasksAll = cv.exp.flatMap(e => e.tasks);
        // "what I do": tasks the person picked (or the profession's tasks when there is no job listed)
        const canDo = tasksAll.length ? [] : (prof ? prof.tasks.slice(0, 6) : []);
        return blocks(cv, lang, { order: ['summary', 'canDo', 'exp', 'skills', 'abilities', 'licences', 'edu', 'langs', 'soft', 'certs', 'details', 'refs', 'works'], canDo, abilitiesAs: 'check' });
      },
    },
    // 4 · first job / no experience: strengths first
    fresh: {
      name: LIB.P('بداية (بلا خبرة)|Fresh start (no experience)'), pro: false, cat: 'simple',
      css: `.tpl-fresh .hd{position:absolute;top:0;inset-inline:0;height:196px;background:var(--a1);padding:42px 52px;display:flex;gap:24px;align-items:center}
.tpl-fresh .hd .ph{width:118px;height:118px;border-radius:50%;object-fit:cover;border:4px solid #fff}
.tpl-fresh h1{font-size:30px;line-height:1.2;color:var(--a0);font-weight:700}.tpl-fresh .ti{font-size:16px;font-weight:600;color:var(--a2);margin:2px 0 10px}
.tpl-fresh .cts{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:12.5px;color:#334}.tpl-fresh .flow{top:226px;bottom:40px;inset-inline:52px}.tpl-fresh .flow.c2{top:52px}
.tpl-fresh h2{color:var(--a0);font-size:15px}`,
      frame: (cv, lang, first) => first
        ? `<div class="hd">${photo(cv)}<div><h1>${esc(tx(cv.p.name, lang))}</h1><div class="ti">${esc(title(cv, lang))}</div><div class="cts">${contacts(cv, lang)}</div></div></div><div class="flow"></div>`
        : `<div class="flow c2"></div>`,
      blocks: (cv, lang) => blocks(cv, lang, { order: ['summary', 'soft', 'edu', 'skills', 'abilities', 'exp', 'langs', 'licences', 'certs', 'details', 'refs', 'works'], softAs: 'cards' }),
    },
    // 5 · elegant serif (Pro)
    elegant: {
      name: LIB.P('أنيق|Elegant'), pro: true, cat: 'luxury',
      css: `.tpl-elegant{--g:#B08D3C}.tpl-elegant .hd{position:absolute;top:50px;inset-inline:60px;text-align:center}
.tpl-elegant .hd .ph{width:104px;height:104px;border-radius:50%;object-fit:cover;margin-bottom:10px;border:2px solid var(--g)}
.tpl-elegant h1{font-family:'SAmiri','Amiri',serif;font-size:38px;font-weight:700;line-height:1.15;color:#1b1f2a}
.tpl-elegant .ti{font-family:'SAmiri','Amiri',serif;font-size:19px;color:var(--g);margin:2px 0 10px}
.tpl-elegant .rule{height:5px;border-top:1px solid var(--g);border-bottom:1px solid var(--g);margin:10px auto 10px;width:70%}
.tpl-elegant .cts{display:flex;justify-content:center;flex-wrap:wrap;gap:4px 18px;font-size:12.5px;color:#334}
.tpl-elegant .flow{top:var(--top,270px);bottom:44px;inset-inline:60px}.tpl-elegant .flow.c2{top:56px}
.tpl-elegant h2{font-family:'SAmiri','Amiri',serif;font-size:19px;color:#1b1f2a;text-align:center;margin-bottom:8px}
.tpl-elegant h2::after{content:'';display:block;width:46px;height:2px;background:var(--g);margin:3px auto 0}
.tpl-elegant .bl li::before{background:var(--g)}.tpl-elegant .chips{justify-content:center}.tpl-elegant .chips span{background:#f7f2e6;color:#5c4a1e}`,
      frame: (cv, lang, first) => first
        ? `<div class="hd">${photo(cv)}<h1>${esc(tx(cv.p.name, lang))}</h1><div class="ti">${esc(title(cv, lang))}</div><div class="rule"></div><div class="cts">${contacts(cv, lang)}</div></div><div class="flow" style="--top:${cv.p.photo ? 330 : 222}px"></div>`
        : `<div class="flow c2"></div>`,
      autoTop: true,
      blocks: (cv, lang) => blocks(cv, lang, {}),
    },
    // 6 · bold dark header (Pro)
    bold: {
      name: LIB.P('جريء|Bold'), pro: true, cat: 'creative',
      css: `.tpl-bold .hd{position:absolute;top:0;inset-inline:0;height:230px;background:#141824;color:#fff;padding:44px 52px;display:flex;gap:26px;align-items:center}
.tpl-bold .hd .ph{width:142px;height:142px;border-radius:16px;object-fit:cover;border:3px solid var(--a3)}
.tpl-bold h1{font-size:34px;line-height:1.15;font-weight:700}.tpl-bold .ti{font-size:17px;font-weight:600;color:var(--a3);margin:4px 0 12px}
.tpl-bold .cts{display:flex;flex-wrap:wrap;gap:5px 18px;font-size:12.5px;color:#cfd5e2}.tpl-bold .flow{top:262px;bottom:40px;inset-inline:52px}.tpl-bold .flow.c2{top:52px}
.tpl-bold .s{border-inline-start:3px solid var(--a);padding-inline-start:14px}.tpl-bold .s.cont{border-color:transparent}.tpl-bold h2{color:#141824;font-size:15px}`,
      frame: (cv, lang, first) => first
        ? `<div class="hd">${photo(cv)}<div><h1>${esc(tx(cv.p.name, lang))}</h1><div class="ti">${esc(title(cv, lang))}</div><div class="cts">${contacts(cv, lang)}</div></div></div><div class="flow"></div>`
        : `<div class="flow c2"></div>`,
      blocks: (cv, lang) => blocks(cv, lang, {}),
    },
    // ───── templates v2 (1.x): twelve more layouts in five families
    // 7 · coloured side column with the name and photo in it
    split: {
      name: LIB.P('عمود ملوّن|Colour column'), pro: false, cat: 'modern',
      css: `.tpl-split .sb{position:absolute;top:0;bottom:0;inset-inline-start:0;width:252px;background:var(--a0);color:#fff;padding:40px 26px}
.tpl-split .sb .ph{width:150px;height:150px;border-radius:50%;object-fit:cover;display:block;margin:0 auto 16px;border:5px solid rgba(255,255,255,.22)}
.tpl-split .sb h1{font-size:25px;line-height:1.2;font-weight:700;text-align:center}.tpl-split .sb .ti{text-align:center;font-size:13.5px;opacity:.85;margin:4px 0 20px;letter-spacing:.3px}
.tpl-split .sb h2{color:#fff;font-size:13px;letter-spacing:1px;border-bottom:1px solid rgba(255,255,255,.28);padding-bottom:4px}
.tpl-split .sb .ct{margin-bottom:7px;font-size:12.3px;word-break:break-all}.tpl-split .sb .s{margin-bottom:16px}
.tpl-split .sb .bl li::before{background:#fff}.tpl-split .sb .lv span,.tpl-split .sb .dl dt{color:rgba(255,255,255,.72)}
.tpl-split .flow{top:46px;bottom:40px;inset-inline-start:290px;inset-inline-end:44px}
.tpl-split h2{color:var(--a0);font-size:15px;letter-spacing:.5px}.tpl-split h2::after{content:'';display:block;width:34px;height:3px;border-radius:2px;background:var(--a);margin-top:4px}`,
      frame: (cv, lang, first) => first
        ? `<aside class="sb">${photo(cv)}${nameH(cv, lang)}<div class="ti">${esc(title(cv, lang))}</div>${sideCommon(cv, lang, 'list')}</aside><div class="flow"></div>`
        : `<aside class="sb"></aside><div class="flow"></div>`,
      blocks: (cv, lang) => blocks(cv, lang, { skip: ['skills', 'langs', 'details'] }),
    },
    // 8 · experience on a timeline
    timeline: {
      name: LIB.P('خط زمني|Timeline'), pro: false, cat: 'modern',
      css: `.tpl-timeline .hd{position:absolute;top:44px;inset-inline:52px;display:flex;gap:22px;align-items:center;padding-inline-start:18px;border-inline-start:5px solid var(--a)}
.tpl-timeline .hd .ph{width:104px;height:104px;border-radius:50%;object-fit:cover}
.tpl-timeline h1{font-size:32px;line-height:1.15;font-weight:700;color:#1b1f2a}.tpl-timeline .ti{font-size:16px;color:var(--a0);font-weight:600;margin:3px 0 8px}
.tpl-timeline .cts{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:12.3px;color:#445}
.tpl-timeline .flow{bottom:42px;inset-inline:52px}.tpl-timeline .flow.c2{top:52px}
.tpl-timeline h2{display:flex;align-items:center;gap:8px;font-size:15px;color:var(--a0)}.tpl-timeline h2::before{content:'';width:10px;height:10px;border-radius:3px;background:var(--a);transform:rotate(45deg)}
.tpl-timeline .s-exp .it{position:relative;padding-inline-start:22px;margin-bottom:0;padding-bottom:12px;border-inline-start:2px solid var(--a1);margin-inline-start:4px}
.tpl-timeline .s-exp .it::before{content:'';position:absolute;inset-inline-start:-7px;top:4px;width:12px;height:12px;border-radius:50%;background:#fff;border:3px solid var(--a)}
.tpl-timeline .chips span{background:#fff;border:1.5px solid var(--a3);color:var(--a2)}`,
      frame: (cv, lang, first) => first
        ? `<div class="hd">${photo(cv)}<div>${nameH(cv, lang)}<div class="ti">${esc(title(cv, lang))}</div><div class="cts">${contacts(cv, lang)}</div></div></div><div class="flow"></div>`
        : `<div class="flow c2"></div>`,
      autoTop: true,
      blocks: (cv, lang) => blocks(cv, lang, {}),
    },
    // 9 · monogram in a gold frame (Pro)
    monogram: {
      name: LIB.P('الأحرف الأولى|Monogram'), pro: true, cat: 'luxury',
      css: `.tpl-monogram{--g:#B08D3C}.tpl-monogram .fr{position:absolute;inset:22px;border:1px solid var(--g)}.tpl-monogram .fr::after{content:'';position:absolute;inset:5px;border:1px solid rgba(176,141,60,.45)}
.tpl-monogram .hd{position:absolute;top:58px;inset-inline:70px;text-align:center}
.tpl-monogram .mg{width:78px;height:78px;margin:0 auto 14px;border-radius:50%;border:1.5px solid var(--g);display:flex;align-items:center;justify-content:center;font-family:'SAmiri','Amiri',serif;font-size:30px;color:var(--g);font-weight:700;letter-spacing:1px}
.tpl-monogram h1{font-family:'SAmiri','Amiri',serif;font-size:36px;font-weight:700;line-height:1.15;color:#1b1f2a;letter-spacing:2px}.tpl-monogram[dir=ltr] h1{text-transform:uppercase;letter-spacing:5px;font-size:32px}
.tpl-monogram .ti{font-size:13px;letter-spacing:2px;color:var(--g);margin:6px 0 12px;font-weight:600}.tpl-monogram[dir=ltr] .ti{text-transform:uppercase;letter-spacing:3px}
.tpl-monogram .orn{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 auto 12px;color:var(--g)}.tpl-monogram .orn::before,.tpl-monogram .orn::after{content:'';width:90px;height:1px;background:var(--g)}
.tpl-monogram .cts{display:flex;justify-content:center;flex-wrap:wrap;gap:4px 18px;font-size:12.3px;color:#445}
.tpl-monogram .flow{bottom:56px;inset-inline:72px}.tpl-monogram .flow.c2{top:66px}
.tpl-monogram h2{display:flex;align-items:center;gap:10px;font-size:13px;letter-spacing:2px;color:var(--g);font-weight:700}.tpl-monogram[dir=ltr] h2{text-transform:uppercase}
.tpl-monogram h2::after{content:'';flex:1;height:1px;background:rgba(176,141,60,.45)}
.tpl-monogram .bl li::before{background:var(--g)}.tpl-monogram .chips span{background:#f7f2e6;color:#5c4a1e}.tpl-monogram .ck i{color:var(--g);background:#f7f2e6}`,
      frame: (cv, lang, first) => first
        ? `<div class="fr"></div><div class="hd"><div class="mg">${esc(initials(cv, lang))}</div>${nameH(cv, lang)}<div class="ti">${esc(title(cv, lang))}</div><div class="orn">◆</div><div class="cts">${contacts(cv, lang)}</div></div><div class="flow"></div>`
        : `<div class="fr"></div><div class="flow c2"></div>`,
      autoTop: true,
      blocks: (cv, lang) => blocks(cv, lang, {}),
    },
    // 10 · dark page (Pro)
    dark: {
      name: LIB.P('ليلي داكن|Night'), pro: true, cat: 'creative',
      css: `.tpl-dark.pg{background:#16181e;color:#e6e8ee}.tpl-dark .sb{position:absolute;top:0;bottom:0;inset-inline-start:0;width:238px;background:#1e2129;padding:44px 24px;border-inline-end:1px solid #2a2e38}
.tpl-dark .sb .ph{width:132px;height:132px;border-radius:50%;object-fit:cover;display:block;margin:0 auto 22px;border:3px solid var(--a3)}
.tpl-dark .sb .ct{margin-bottom:7px;font-size:12.2px;word-break:break-all;color:#c9cdd8}.tpl-dark .sb .s{margin-bottom:16px}
.tpl-dark .hd{position:absolute;top:50px;inset-inline-start:272px;inset-inline-end:44px}.tpl-dark h1{font-size:34px;line-height:1.15;font-weight:700;color:#fff}
.tpl-dark .ti{font-size:15px;color:var(--a3);font-weight:600;margin-top:6px;letter-spacing:.6px}.tpl-dark .ln{width:60px;height:3px;background:var(--a3);margin-top:16px;border-radius:2px}
.tpl-dark .flow{top:190px;bottom:44px;inset-inline-start:272px;inset-inline-end:44px}.tpl-dark .flow.c2{top:50px}
.tpl-dark h2{color:var(--a3);font-size:13px;letter-spacing:1.5px}.tpl-dark .dt,.tpl-dark .is,.tpl-dark .lv span,.tpl-dark .dl dt,.tpl-dark .refs,.tpl-dark .note{color:#9aa0ad}
.tpl-dark .chips span{background:rgba(255,255,255,.08);color:#e6e8ee}.tpl-dark .bl li::before{background:var(--a3)}.tpl-dark .ck i{background:rgba(255,255,255,.08);color:var(--a3)}.tpl-dark .cards span{background:rgba(255,255,255,.07);color:#fff}
.tpl-dark .made{color:#5b6070}`,
      frame: (cv, lang, first) => first
        ? `<aside class="sb">${photo(cv)}${sideCommon(cv, lang)}</aside><div class="hd">${nameH(cv, lang)}<div class="ti">${esc(title(cv, lang))}</div><div class="ln"></div></div><div class="flow"></div>`
        : `<aside class="sb"></aside><div class="flow c2"></div>`,
      blocks: (cv, lang) => blocks(cv, lang, { skip: ['skills', 'langs', 'details'] }),
    },
    // 11 · soft colour waves in two corners
    wave: {
      name: LIB.P('موجات|Waves'), pro: false, cat: 'creative',
      css: `.tpl-wave .wv{position:absolute;width:400px;height:196px;pointer-events:none}.tpl-wave .wv svg{width:100%;height:100%;display:block}
.tpl-wave .w1{top:0;inset-inline-end:0}.tpl-wave .w2{bottom:0;inset-inline-start:0;width:300px;height:170px}
.tpl-wave[dir=rtl] .w1 svg,.tpl-wave[dir=ltr] .w2 svg{transform:scaleX(-1)}
.tpl-wave .hd{position:absolute;top:54px;inset-inline-start:54px;inset-inline-end:250px}
.tpl-wave .ph{position:absolute;top:44px;inset-inline-end:58px;width:132px;height:132px;border-radius:50%;object-fit:cover;border:5px solid #fff;box-shadow:0 6px 18px rgba(0,0,0,.15)}
.tpl-wave h1{font-size:34px;line-height:1.15;font-weight:700;color:var(--a2)}.tpl-wave .ti{font-size:16px;font-weight:600;color:var(--a);margin:4px 0 12px}
.tpl-wave .cts{display:flex;flex-direction:column;gap:3px;font-size:12.3px;color:#445}
.tpl-wave .flow{bottom:120px;inset-inline:54px}.tpl-wave .flow.c2{top:60px}
.tpl-wave h2{font-size:15px;color:var(--a2)}.tpl-wave h2::after{content:'';display:block;width:40px;height:3px;border-radius:2px;background:linear-gradient(90deg,var(--a),var(--a3));margin-top:4px}
.tpl-wave .chips span{background:#fff;border:1.5px solid var(--a3);color:var(--a2)}`,
      frame: (cv, lang, first) => {
        const w = (id, op) => `<svg viewBox="0 0 420 260" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--a3)"/><stop offset="1" style="stop-color:var(--a0)"/></linearGradient></defs><path d="M420 0H120c30 40 20 90 80 120s110 10 150 60 30 70 70 80z" fill="url(#${id})" opacity="${op}"/><path d="M420 0H230c10 50 60 70 110 80s60 50 80 90z" style="fill:var(--a0)" opacity=".55"/></svg>`;
        const w2 = `<svg viewBox="0 0 300 170" preserveAspectRatio="none"><path d="M0 170V40c40 10 70 50 120 60s110 20 180 70z" style="fill:var(--a3)" opacity=".55"/><path d="M0 170V95c40 5 80 30 130 45s70 15 110 30z" style="fill:var(--a0)" opacity=".8"/></svg>`;
        return first
          ? `<div class="wv w1">${w('wg1', .9)}</div><div class="wv w2">${w2}</div>${photo(cv)}<div class="hd">${nameH(cv, lang)}<div class="ti">${esc(title(cv, lang))}</div><div class="cts">${contacts(cv, lang)}</div></div><div class="flow"></div>`
          : `<div class="wv w2">${w2}</div><div class="flow c2"></div>`;
      },
      autoTop: true, minTop: 214,
      blocks: (cv, lang) => blocks(cv, lang, {}),
    },
    // 12 · minimal: titles in a narrow column, lots of white space
    minimal: {
      name: LIB.P('بسيط|Minimal'), pro: false, cat: 'simple',
      css: `.tpl-minimal .hd{position:absolute;top:60px;inset-inline:64px}
.tpl-minimal h1{font-size:38px;line-height:1.1;font-weight:700;color:#14161c;letter-spacing:-.3px}.tpl-minimal .ti{font-size:16px;color:#6b7280;margin:6px 0 14px}
.tpl-minimal .cts{display:flex;flex-wrap:wrap;gap:4px 20px;font-size:12.3px;color:#374151}.tpl-minimal .cts i{color:var(--a)}
.tpl-minimal .flow{bottom:48px;inset-inline:64px}.tpl-minimal .flow.c2{top:64px}
.tpl-minimal .s{display:grid;grid-template-columns:132px 1fr;gap:20px;border-top:1px solid #e5e7eb;padding-top:12px;margin-bottom:12px}
.tpl-minimal .s.cont{display:block;border-top:0;padding-top:0;padding-inline-start:152px}.tpl-minimal .refs{padding-inline-start:152px}
.tpl-minimal h2{font-size:11.5px;letter-spacing:1.6px;color:var(--a0);font-weight:700;margin:2px 0 0}.tpl-minimal[dir=ltr] h2{text-transform:uppercase}
.tpl-minimal .chips span{background:#f3f4f6;color:#1f2937}.tpl-minimal .bl li::before{background:#9ca3af}.tpl-minimal .works{grid-column:1/-1}`,
      frame: (cv, lang, first) => first
        ? `<div class="hd">${nameH(cv, lang)}<div class="ti">${esc(title(cv, lang))}</div><div class="cts">${contacts(cv, lang)}</div></div><div class="flow"></div>`
        : `<div class="flow c2"></div>`,
      autoTop: true,
      blocks: (cv, lang) => blocks(cv, lang, {}),
    },
    // 13 · colour banner with the photo on its edge
    banner: {
      name: LIB.P('شريط وصورة|Banner'), pro: false, cat: 'modern',
      css: `.tpl-banner .bd{position:absolute;top:0;inset-inline:0;height:150px;background:linear-gradient(120deg,var(--a0),var(--a3))}
.tpl-banner .bd::after{content:'';position:absolute;inset:0;background:radial-gradient(circle at 85% 20%,rgba(255,255,255,.18),transparent 45%)}
.tpl-banner .hd{position:absolute;top:var(--ht,182px);inset-inline:56px;text-align:center}
.tpl-banner .hd .ph{width:140px;height:140px;border-radius:50%;object-fit:cover;border:6px solid #fff;box-shadow:0 6px 18px rgba(0,0,0,.18);display:block;margin:0 auto 10px}
.tpl-banner h1{font-size:32px;line-height:1.15;font-weight:700;color:#1b1f2a}.tpl-banner .ti{font-size:16px;font-weight:600;color:var(--a0);margin:3px 0 10px}
.tpl-banner .cts{display:flex;justify-content:center;flex-wrap:wrap;gap:4px 18px;font-size:12.3px;color:#445}
.tpl-banner .flow{bottom:42px;inset-inline:56px}.tpl-banner .flow.c2{top:56px}
.tpl-banner h2{font-size:15px;color:var(--a0);display:flex;align-items:center;gap:10px}.tpl-banner h2::after{content:'';flex:1;height:1px;background:var(--a1)}
.tpl-banner .c2b{position:absolute;top:0;inset-inline:0;height:14px;background:linear-gradient(120deg,var(--a0),var(--a3))}`,
      frame: (cv, lang, first) => first
        ? `<div class="bd"></div><div class="hd" style="--ht:${cv.p.photo ? 78 : 182}px">${photo(cv)}${nameH(cv, lang)}<div class="ti">${esc(title(cv, lang))}</div><div class="cts">${contacts(cv, lang)}</div></div><div class="flow"></div>`
        : `<div class="c2b"></div><div class="flow c2"></div>`,
      autoTop: true,
      blocks: (cv, lang) => blocks(cv, lang, {}),
    },
    // 14 · a colour corner with the photo
    corner: {
      name: LIB.P('الزاوية|Corner'), pro: false, cat: 'creative',
      css: `.tpl-corner .cn{position:absolute;top:0;inset-inline-start:0;width:250px;height:200px;background:linear-gradient(135deg,var(--a0),var(--a3));clip-path:polygon(0 0,100% 0,0 100%)}
.tpl-corner[dir=rtl] .cn{clip-path:polygon(0 0,100% 0,100% 100%)}
.tpl-corner .ph{position:absolute;top:40px;inset-inline-start:40px;width:132px;height:132px;border-radius:50%;object-fit:cover;border:5px solid #fff;box-shadow:0 6px 18px rgba(0,0,0,.18)}
.tpl-corner .hd{position:absolute;top:56px;inset-inline-start:var(--hs,216px);inset-inline-end:48px}
.tpl-corner h1{font-size:33px;line-height:1.15;font-weight:700;color:#1b1f2a}.tpl-corner .ti{font-size:16px;font-weight:600;color:var(--a0);margin:4px 0 12px}
.tpl-corner .cts{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:12.3px;color:#445}
.tpl-corner .flow{bottom:42px;inset-inline:52px}.tpl-corner .flow.c2{top:60px}
.tpl-corner h2{font-size:15px;color:#1b1f2a;padding-inline-start:12px;border-inline-start:4px solid var(--a)}
.tpl-corner .cn2{position:absolute;top:0;inset-inline-start:0;width:120px;height:90px;background:linear-gradient(135deg,var(--a0),var(--a3));clip-path:polygon(0 0,100% 0,0 100%)}.tpl-corner[dir=rtl] .cn2{clip-path:polygon(0 0,100% 0,100% 100%)}`,
      frame: (cv, lang, first) => first
        ? `<div class="cn"></div>${photo(cv)}<div class="hd" style="--hs:${cv.p.photo ? 216 : 52}px">${nameH(cv, lang)}<div class="ti">${esc(title(cv, lang))}</div><div class="cts">${contacts(cv, lang)}</div></div><div class="flow"></div>`
        : `<div class="cn2"></div><div class="flow c2"></div>`,
      autoTop: true, minTop: 216,
      blocks: (cv, lang) => blocks(cv, lang, {}),
    },
    // 15 · compact classic: short lists side by side, fits a lot on one page
    compact: {
      name: LIB.P('مختصر|Compact'), pro: false, cat: 'classic',
      css: `.tpl-compact .tb{position:absolute;top:0;inset-inline:0;height:8px;background:var(--a0)}
.tpl-compact .hd{position:absolute;top:40px;inset-inline:52px;display:flex;justify-content:space-between;gap:20px;align-items:flex-end;border-bottom:1.5px solid #1b1f2a;padding-bottom:12px}
.tpl-compact h1{font-size:28px;line-height:1.15;font-weight:700}.tpl-compact .ti{font-size:15px;color:var(--a0);font-weight:600;margin-top:2px}
.tpl-compact .cts{display:flex;flex-direction:column;gap:2px;font-size:12px;color:#334;align-items:flex-end}.tpl-compact[dir=rtl] .cts{align-items:flex-start}
.tpl-compact .flow{bottom:40px;inset-inline:52px}.tpl-compact .flow.c2{top:48px}
.tpl-compact h2{font-size:13px;color:var(--a0);letter-spacing:.8px;border-bottom:1px solid #e3e6ee;padding-bottom:3px}.tpl-compact[dir=ltr] h2{text-transform:uppercase}
.tpl-compact .s-skills,.tpl-compact .s-langs,.tpl-compact .s-licences,.tpl-compact .s-certs,.tpl-compact .s-details,.tpl-compact .s-soft,.tpl-compact .s-abilities{display:inline-block;vertical-align:top;width:calc(50% - 12px);margin-inline-end:12px}
.tpl-compact .chips span{background:#f1f3f7;color:#223;border-radius:4px}`,
      frame: (cv, lang, first) => first
        ? `<div class="tb"></div><div class="hd"><div>${nameH(cv, lang)}<div class="ti">${esc(title(cv, lang))}</div></div><div class="cts">${contacts(cv, lang)}</div></div><div class="flow"></div>`
        : `<div class="tb"></div><div class="flow c2"></div>`,
      autoTop: true,
      blocks: (cv, lang) => blocks(cv, lang, {}),
    },
    // 16 · executive: deep header, serif name, gold line (Pro)
    exec: {
      name: LIB.P('تنفيذي|Executive'), pro: true, cat: 'luxury',
      css: `.tpl-exec{--g:#C9A24E}.tpl-exec .hd{position:absolute;top:0;inset-inline:0;height:212px;background:linear-gradient(135deg,var(--a2),#0d1120);color:#fff;padding:48px 56px;display:flex;gap:26px;align-items:center;border-bottom:4px solid var(--g)}
.tpl-exec .hd .ph{width:128px;height:128px;border-radius:12px;object-fit:cover;border:3px solid var(--g)}
.tpl-exec h1{font-family:'SAmiri','Amiri',serif;font-size:38px;line-height:1.1;font-weight:700}.tpl-exec .ti{font-size:15px;color:var(--g);margin:6px 0 12px;letter-spacing:1px;font-weight:600}
.tpl-exec .cts{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:12.2px;color:#d6dae6}
.tpl-exec .flow{top:246px;bottom:44px;inset-inline:56px}.tpl-exec .flow.c2{top:56px}
.tpl-exec h2{font-family:'SAmiri','Amiri',serif;font-size:19px;color:var(--a2);font-weight:700}.tpl-exec h2::after{content:'';display:block;width:44px;height:2px;background:var(--g);margin-top:2px}
.tpl-exec .bl li::before{background:var(--g)}.tpl-exec .chips span{background:#f6f1e4;color:#4d3d17}.tpl-exec .c2b{position:absolute;top:0;inset-inline:0;height:10px;background:var(--a2);border-bottom:3px solid var(--g)}`,
      frame: (cv, lang, first) => first
        ? `<div class="hd">${photo(cv)}<div>${nameH(cv, lang)}<div class="ti">${esc(title(cv, lang))}</div><div class="cts">${contacts(cv, lang)}</div></div></div><div class="flow"></div>`
        : `<div class="c2b"></div><div class="flow c2"></div>`,
      blocks: (cv, lang) => blocks(cv, lang, {}),
    },
    // 17 · sections as soft cards
    cards: {
      name: LIB.P('بطاقات|Cards'), pro: false, cat: 'modern',
      css: `.tpl-cards.pg{background:#f2f4f8}.tpl-cards .hd{position:absolute;top:34px;inset-inline:34px;background:#fff;border-radius:16px;padding:24px 26px;display:flex;gap:20px;align-items:center;border-inline-start:6px solid var(--a)}
.tpl-cards .hd .ph{width:100px;height:100px;border-radius:14px;object-fit:cover}
.tpl-cards h1{font-size:30px;line-height:1.15;font-weight:700}.tpl-cards .ti{font-size:15px;font-weight:600;color:var(--a0);margin:2px 0 8px}
.tpl-cards .cts{display:flex;flex-wrap:wrap;gap:3px 16px;font-size:12.2px;color:#445}
.tpl-cards .flow{bottom:34px;inset-inline:34px}.tpl-cards .flow.c2{top:34px}
.tpl-cards .s{background:#fff;border-radius:14px;padding:14px 18px;margin-bottom:12px}.tpl-cards .s.cont{margin-top:-14px;border-radius:0 0 14px 14px;padding-top:0}
.tpl-cards h2{font-size:14.5px;color:var(--a0)}.tpl-cards .refs{padding:0 6px}`,
      frame: (cv, lang, first) => first
        ? `<div class="hd">${photo(cv)}<div>${nameH(cv, lang)}<div class="ti">${esc(title(cv, lang))}</div><div class="cts">${contacts(cv, lang)}</div></div></div><div class="flow"></div>`
        : `<div class="flow c2"></div>`,
      autoTop: true, gap: 16,
      blocks: (cv, lang) => blocks(cv, lang, {}),
    },
    // 18 · section titles on solid colour bars
    ribbon: {
      name: LIB.P('عناوين بارزة|Ribbons'), pro: false, cat: 'classic',
      css: `.tpl-ribbon .tb{position:absolute;top:0;inset-inline:0;height:6px;background:var(--a0)}
.tpl-ribbon .hd{position:absolute;top:42px;inset-inline:50px;display:flex;gap:22px;align-items:center}
.tpl-ribbon .hd .ph{width:112px;height:112px;border-radius:10px;object-fit:cover}
.tpl-ribbon h1{font-size:31px;line-height:1.15;font-weight:700}.tpl-ribbon .ti{font-size:16px;font-weight:600;color:var(--a0);margin:2px 0 8px}
.tpl-ribbon .cts{display:flex;flex-wrap:wrap;gap:3px 16px;font-size:12.2px;color:#445}
.tpl-ribbon .flow{bottom:40px;inset-inline:50px}.tpl-ribbon .flow.c2{top:48px}
.tpl-ribbon h2{background:var(--a0);color:#fff;font-size:13px;letter-spacing:.8px;padding:4px 12px;border-radius:4px;margin-bottom:10px}.tpl-ribbon[dir=ltr] h2{text-transform:uppercase}
.tpl-ribbon .chips span{border-radius:4px}`,
      frame: (cv, lang, first) => first
        ? `<div class="tb"></div><div class="hd">${photo(cv)}<div>${nameH(cv, lang)}<div class="ti">${esc(title(cv, lang))}</div><div class="cts">${contacts(cv, lang)}</div></div></div><div class="flow"></div>`
        : `<div class="tb"></div><div class="flow c2"></div>`,
      autoTop: true,
      blocks: (cv, lang) => blocks(cv, lang, {}),
    },
    // 19 · graduates: education and courses first
    grad: {
      name: LIB.P('خريج جديد|Graduate'), pro: false, cat: 'simple',
      css: `.tpl-grad .hd{position:absolute;top:50px;inset-inline:56px;text-align:center}
.tpl-grad .hd .ph{width:108px;height:108px;border-radius:50%;object-fit:cover;margin-bottom:10px;border:4px solid var(--a1)}
.tpl-grad h1{font-size:31px;line-height:1.15;font-weight:700;color:var(--a2)}.tpl-grad .ti{font-size:15.5px;font-weight:600;color:var(--a);margin:3px 0 10px}
.tpl-grad .cts{display:flex;justify-content:center;flex-wrap:wrap;gap:4px 18px;font-size:12.3px;color:#445;padding:8px 0;border-top:1px solid var(--a1);border-bottom:1px solid var(--a1)}
.tpl-grad .flow{bottom:42px;inset-inline:56px}.tpl-grad .flow.c2{top:56px}
.tpl-grad h2{font-size:14.5px;color:var(--a0);display:flex;align-items:center;gap:8px}.tpl-grad h2::before{content:'';width:8px;height:8px;border-radius:50%;background:var(--a)}
.tpl-grad .s-edu .it{background:var(--a1);border-radius:10px;padding:10px 14px}`,
      frame: (cv, lang, first) => first
        ? `<div class="hd">${photo(cv)}${nameH(cv, lang)}<div class="ti">${esc(title(cv, lang))}</div><div class="cts">${contacts(cv, lang)}</div></div><div class="flow"></div>`
        : `<div class="flow c2"></div>`,
      autoTop: true,
      blocks: (cv, lang) => blocks(cv, lang, { order: ['summary', 'edu', 'certs', 'skills', 'soft', 'exp', 'abilities', 'langs', 'licences', 'details', 'refs', 'works'] }),
    },
    // 20 · pastel: a soft rounded header and pill titles
    pastel: {
      name: LIB.P('هادئ|Pastel'), pro: false, cat: 'creative',
      css: `.tpl-pastel .hd{position:absolute;top:32px;inset-inline:32px;background:var(--a1);border-radius:26px;padding:30px 34px;display:flex;gap:24px;align-items:center}
.tpl-pastel .hd .ph{width:118px;height:118px;border-radius:50%;object-fit:cover;border:5px solid #fff}
.tpl-pastel h1{font-size:32px;line-height:1.15;font-weight:700;color:var(--a2)}.tpl-pastel .ti{font-size:16px;font-weight:600;color:var(--a0);margin:3px 0 10px}
.tpl-pastel .cts{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:12.3px;color:var(--a2)}
.tpl-pastel .flow{bottom:42px;inset-inline:52px}.tpl-pastel .flow.c2{top:52px}
.tpl-pastel h2{display:inline-block;background:var(--a1);color:var(--a2);padding:3px 14px;border-radius:999px;font-size:13.5px}
.tpl-pastel .chips span{background:#fff;border:1.5px solid var(--a1);color:var(--a2)}`,
      frame: (cv, lang, first) => first
        ? `<div class="hd">${photo(cv)}<div>${nameH(cv, lang)}<div class="ti">${esc(title(cv, lang))}</div><div class="cts">${contacts(cv, lang)}</div></div></div><div class="flow"></div>`
        : `<div class="flow c2"></div>`,
      autoTop: true,
      blocks: (cv, lang) => blocks(cv, lang, {}),
    },
    // 21 · formal: black and white, serif titles, double rule (for official applications)
    formal: {
      name: LIB.P('رسمي|Formal'), pro: false, cat: 'classic',
      css: `.tpl-formal .hd{position:absolute;top:52px;inset-inline:64px;text-align:center}
.tpl-formal h1{font-family:'SAmiri','Amiri',serif;font-size:36px;font-weight:700;line-height:1.15;color:#111}.tpl-formal .ti{font-size:15px;color:#333;margin:4px 0 10px}
.tpl-formal .rule{height:5px;border-top:2px solid #111;border-bottom:1px solid #111;margin:6px 0 10px}
.tpl-formal .cts{display:flex;justify-content:center;flex-wrap:wrap;gap:4px 18px;font-size:12.3px;color:#222}
.tpl-formal .flow{bottom:46px;inset-inline:64px}.tpl-formal .flow.c2{top:60px}
.tpl-formal h2{font-family:'SAmiri','Amiri',serif;font-size:18px;color:#111;border-bottom:1px solid #999;padding-bottom:2px}
.tpl-formal .bl li::before{background:#111}.tpl-formal .chips span{background:#f2f2f2;color:#111;border-radius:3px}.tpl-formal .ck i{color:#111;background:#eee}`,
      frame: (cv, lang, first) => first
        ? `<div class="hd">${nameH(cv, lang)}<div class="ti">${esc(title(cv, lang))}</div><div class="rule"></div><div class="cts">${contacts(cv, lang)}</div></div><div class="flow"></div>`
        : `<div class="flow c2"></div>`,
      autoTop: true,
      blocks: (cv, lang) => blocks(cv, lang, {}),
    },
    // ───── premium set (bought once): three designs with gold work
    // 22 · royal: cream paper, double gold frame, centred crest, two columns
    royal: {
      name: LIB.P('ملكي|Royal'), pro: true, cat: 'luxury',
      css: `.tpl-royal.pg{background:#FBF8F1}.tpl-royal{--g:#B8913F;--gd:#8C6A22}
.tpl-royal .fr{position:absolute;inset:20px;border:2px solid var(--g)}.tpl-royal .fr::after{content:'';position:absolute;inset:6px;border:.8px solid rgba(184,145,63,.55)}
.tpl-royal .cn{position:absolute;width:26px;height:26px;border:2px solid var(--g);transform:rotate(45deg);background:#FBF8F1}.tpl-royal .cn.a{top:9px;left:9px}.tpl-royal .cn.b{top:9px;right:9px}.tpl-royal .cn.c{bottom:9px;left:9px}.tpl-royal .cn.d{bottom:9px;right:9px}
.tpl-royal .hd{position:absolute;top:56px;inset-inline:70px;text-align:center}
.tpl-royal .hd .ph{width:112px;height:112px;border-radius:50%;object-fit:cover;border:3px solid var(--g);box-shadow:0 0 0 5px #FBF8F1,0 0 0 6px rgba(184,145,63,.5);margin-bottom:14px}
.tpl-royal h1{font-family:'SAmiri','Amiri',serif;font-size:40px;font-weight:700;line-height:1.1;color:#14213D}.tpl-royal[dir=ltr] h1{letter-spacing:2px}
.tpl-royal .ti{font-size:13px;letter-spacing:3px;color:var(--gd);font-weight:700;margin:8px 0 10px}.tpl-royal[dir=ltr] .ti{text-transform:uppercase}
.tpl-royal .orn{display:flex;align-items:center;justify-content:center;gap:10px;color:var(--g);font-size:11px;margin-bottom:12px}.tpl-royal .orn::before,.tpl-royal .orn::after{content:'';width:120px;height:1px;background:linear-gradient(90deg,transparent,var(--g),transparent)}
.tpl-royal .cts{display:flex;justify-content:center;flex-wrap:wrap;gap:4px 20px;font-size:12.3px;color:#3a3f4c}.tpl-royal .ct i{color:var(--g)}
.tpl-royal .flow{bottom:58px;inset-inline:70px}.tpl-royal .flow.c2{top:66px}
.tpl-royal h2{font-family:'SAmiri','Amiri',serif;font-size:19px;color:#14213D;display:flex;align-items:center;gap:10px;margin-bottom:9px}
.tpl-royal h2::before{content:'';width:8px;height:8px;transform:rotate(45deg);background:var(--g);flex:none}.tpl-royal h2::after{content:'';flex:1;height:1px;background:rgba(184,145,63,.5)}
.tpl-royal .bl li::before{background:var(--g);border-radius:0;transform:rotate(45deg);width:5px;height:5px}.tpl-royal .chips span{background:transparent;border:1px solid rgba(184,145,63,.6);color:#5c4718}
.tpl-royal .ck i{color:var(--gd);background:#F3EBD8}.tpl-royal .ih b{color:#14213D}.tpl-royal .dt{color:var(--gd)}.tpl-royal .cards span{background:#F3EBD8;color:#5c4718}`,
      frame: (cv, lang, first) => first
        ? `<div class="fr"></div><i class="cn a"></i><i class="cn b"></i><i class="cn c"></i><i class="cn d"></i><div class="hd">${photo(cv)}${nameH(cv, lang)}<div class="ti">${esc(title(cv, lang))}</div><div class="orn">◆</div><div class="cts">${contacts(cv, lang)}</div></div><div class="flow"></div>`
        : `<div class="fr"></div><i class="cn a"></i><i class="cn b"></i><i class="cn c"></i><i class="cn d"></i><div class="flow c2"></div>`,
      autoTop: true, gap: 30,
      blocks: (cv, lang) => blocks(cv, lang, {}),
    },
    // 23 · prestige: deep navy column with a gold edge, serif name, gold timeline
    prestige: {
      name: LIB.P('بريستيج|Prestige'), pro: true, cat: 'luxury',
      css: `.tpl-prestige{--g:#C9A24E}.tpl-prestige .sb{position:absolute;top:0;bottom:0;inset-inline-start:0;width:262px;background:linear-gradient(180deg,#14213D,#0B1226);color:#E9ECF3;padding:46px 26px;border-inline-end:5px solid var(--g)}
.tpl-prestige .sb .ph{width:150px;height:150px;border-radius:14px;object-fit:cover;display:block;margin:0 auto 18px;border:3px solid var(--g)}
.tpl-prestige .sb h1{font-family:'SAmiri','Amiri',serif;font-size:27px;line-height:1.2;font-weight:700;text-align:center;color:#fff}
.tpl-prestige .sb .ti{text-align:center;font-size:12.5px;color:var(--g);letter-spacing:1.5px;font-weight:700;margin:6px 0 22px}.tpl-prestige[dir=ltr] .sb .ti{text-transform:uppercase}
.tpl-prestige .sb h2{color:var(--g);font-size:12.5px;letter-spacing:2px;border-bottom:1px solid rgba(201,162,78,.4);padding-bottom:4px}.tpl-prestige[dir=ltr] .sb h2{text-transform:uppercase}
.tpl-prestige .sb .ct{margin-bottom:7px;font-size:12.1px;word-break:break-all}.tpl-prestige .sb .ct i{color:var(--g)}.tpl-prestige .sb .s{margin-bottom:17px}
.tpl-prestige .sb .chips span{background:rgba(201,162,78,.14);color:#F3E6C4}.tpl-prestige .sb .lv span,.tpl-prestige .sb .dl dt{color:rgba(233,236,243,.7)}
.tpl-prestige .flow{top:52px;bottom:46px;inset-inline-start:300px;inset-inline-end:46px}
.tpl-prestige h2{font-family:'SAmiri','Amiri',serif;font-size:20px;color:#14213D;font-weight:700;margin-bottom:10px}.tpl-prestige h2::after{content:'';display:block;width:52px;height:2px;background:var(--g);margin-top:3px}
.tpl-prestige .s-exp .it{position:relative;padding-inline-start:20px;border-inline-start:1.5px solid rgba(201,162,78,.55)}
.tpl-prestige .s-exp .it::before{content:'';position:absolute;inset-inline-start:-6px;top:5px;width:9px;height:9px;border-radius:50%;background:#fff;border:2px solid var(--g)}
.tpl-prestige .bl li::before{background:var(--g)}.tpl-prestige .dt{color:#8C6A22;font-weight:600}.tpl-prestige .chips span{background:#F6F0E1;color:#4d3d17}.tpl-prestige .ck i{color:#8C6A22;background:#F6F0E1}.tpl-prestige .cards span{background:#F6F0E1;color:#4d3d17}`,
      frame: (cv, lang, first) => first
        ? `<aside class="sb">${photo(cv)}${nameH(cv, lang)}<div class="ti">${esc(title(cv, lang))}</div>${sideCommon(cv, lang)}</aside><div class="flow"></div>`
        : `<aside class="sb"></aside><div class="flow"></div>`,
      blocks: (cv, lang) => blocks(cv, lang, { skip: ['skills', 'langs', 'details'] }),
    },
    // 24 · signature: magazine header, big serif name over a gold initial, black rules
    signature: {
      name: LIB.P('توقيع|Signature'), pro: true, cat: 'luxury',
      css: `.tpl-signature{--g:#B8913F}.tpl-signature .top{position:absolute;top:0;inset-inline:0;height:9px;background:linear-gradient(90deg,#8C6A22,#E2C27A,#8C6A22)}
.tpl-signature .hd{position:absolute;top:58px;inset-inline:58px;display:flex;gap:26px;align-items:center;border-bottom:2px solid #111;padding-bottom:20px}
.tpl-signature .hd .ph{width:120px;height:150px;object-fit:cover;border-radius:4px;filter:grayscale(.15);outline:1px solid var(--g);outline-offset:5px}
.tpl-signature .big{position:absolute;top:24px;inset-inline-end:46px;font-family:'SAmiri','Amiri',serif;font-size:190px;line-height:1;color:rgba(184,145,63,.13);font-weight:700;pointer-events:none}
.tpl-signature h1{font-family:'SAmiri','Amiri',serif;font-size:46px;line-height:1.05;font-weight:700;color:#111}.tpl-signature[dir=ltr] h1{letter-spacing:.5px}
.tpl-signature .ti{font-size:14px;letter-spacing:3px;color:var(--g);font-weight:700;margin:10px 0 12px}.tpl-signature[dir=ltr] .ti{text-transform:uppercase}
.tpl-signature .cts{display:flex;flex-wrap:wrap;gap:4px 0;font-size:12.2px;color:#333}.tpl-signature .cts .ct:not(:last-child)::after{content:'';width:4px;height:4px;background:var(--g);transform:rotate(45deg);margin-inline:12px}
.tpl-signature .flow{bottom:50px;inset-inline:58px}.tpl-signature .flow.c2{top:60px}
.tpl-signature h2{font-size:12.5px;letter-spacing:3px;color:#111;font-weight:700;display:flex;align-items:center;gap:12px;margin-bottom:10px}.tpl-signature[dir=ltr] h2{text-transform:uppercase}
.tpl-signature h2::before{content:'';width:22px;height:2px;background:var(--g)}.tpl-signature h2::after{content:'';flex:1;height:.8px;background:#d6d6d6}
.tpl-signature .ih b{font-size:14.5px}.tpl-signature .dt{color:var(--g);font-weight:600}.tpl-signature .bl li::before{background:#111;width:4px;height:4px}
.tpl-signature .chips span{background:#111;color:#fff;border-radius:3px}.tpl-signature .ck i{color:var(--g);background:#f4efe3}.tpl-signature .cards span{background:#f4efe3;color:#111}`,
      frame: (cv, lang, first) => first
        ? `<div class="top"></div><div class="big">${esc((tx(cv.p.name, lang) || '').trim().charAt(0))}</div><div class="hd">${photo(cv)}<div>${nameH(cv, lang)}<div class="ti">${esc(title(cv, lang))}</div><div class="cts">${contacts(cv, lang)}</div></div></div><div class="flow"></div>`
        : `<div class="top"></div><div class="flow c2"></div>`,
      autoTop: true, gap: 28,
      blocks: (cv, lang) => blocks(cv, lang, {}),
    },
  };
  // the everyday templates first, the premium ones together at the end of every list
  for (const id of Object.keys(templates).filter(k => templates[k].pro)) { const tp = templates[id]; delete templates[id]; templates[id] = tp; }

  // accent → shades
  function shade(hex, f) { // f<0 darker, f>0 lighter (mix with white)
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    if (f >= 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; } else { r *= 1 + f; g *= 1 + f; b *= 1 + f; }
    return '#' + [r, g, b].map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  }
  const accents = ['#1F3A8A', '#0E6E64', '#9A3412', '#6D28D9', '#B45309', '#111827', '#BE123C', '#0369A1', '#0F766E', '#7F1D1D', '#334155', '#A16207'];
  const CATS = [['all', LIB.P('الكل|All')], ['classic', LIB.P('كلاسيكي|Classic')], ['modern', LIB.P('عصري|Modern')], ['creative', LIB.P('إبداعي|Creative')], ['simple', LIB.P('بسيط|Simple')], ['luxury', LIB.P('فاخر|Luxury')]];
  const vars = a => `--a:${a};--a0:${shade(a, -0.15)};--a1:${shade(a, 0.88)};--a2:${shade(a, -0.35)};--a3:${shade(a, 0.25)}`;


  // ── cover letter: written from the CV data, in either language
  function joinL(arr, lang) {
    const a = arr.filter(Boolean);
    if (a.length < 2) return a.join('');
    return lang === 'en' ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a.slice(0, -1).join('، ') + ' و' + a[a.length - 1];
  }
  const lc = (s, lang) => lang === 'en' ? s.charAt(0).toLowerCase() + s.slice(1) : s;
  function letterText(cv, lang, opt = {}) {
    const en = lang === 'en', prof = LIB.byId(cv.prof);
    const name = tx(cv.p.name, lang), role = opt.role || title(cv, lang), co = opt.company || '';
    const city = tx(cv.p.city, lang), dom = prof ? tx(prof.domain, lang) : (en ? 'this field' : 'هذا المجال');
    const jobs = cv.exp.filter(e => has(e.company, lang));
    const tasks = cv.exp.flatMap(e => e.tasks).filter(x => has(x, lang)).slice(0, 3).map(x => tx(x, lang));
    const skills = cv.skills.filter(x => has(x, lang)).slice(0, 3).map(x => tx(x, lang));
    const soft = cv.soft.filter(x => has(x, lang)).slice(0, 3).map(x => tx(x, lang));
    const abil = cv.abilities.filter(x => has(x, lang)).slice(0, 2).map(x => tx(x, lang));
    const av = LIB.availability.find(x => x.id === cv.p.availability);
    const P = [];
    if (en) {
      P.push(`I am writing to apply for the ${role} position${co ? ' at ' + co : ''}${city ? ', in ' + city : ''}. ` +
        (cv.years ? `I have ${LIB.yearsText(cv.years, 'en')} of experience in ${dom}.` : `I am a motivated candidate, eager to start my career in ${dom}.`));
      if (jobs.length) P.push(`Most recently I worked at ${tx(jobs[0].company, 'en')}${tasks.length ? ', where my main duties included ' + joinL(tasks.map(x => lc(x, 'en')), 'en') : ''}.`);
      else if (tasks.length) P.push(`My work has included ${joinL(tasks.map(x => lc(x, 'en')), 'en')}.`);
      const s2 = [];
      if (skills.length) s2.push(`My skills include ${joinL(skills.map(x => lc(x, 'en')), 'en')}.`);
      if (soft.length) s2.push(`People who work with me describe me as ${joinL(soft.map(x => lc(x, 'en')).map(x => /(player|learner|solver)$/.test(x) ? 'a ' + x : x), 'en')}.`);
      if (abil.length) s2.push(`I ${joinL(abil.map(x => lc(x, 'en').replace(/^can /, 'can ').replace(/^comfortable/, 'am comfortable').replace(/^available/, 'am available').replace(/^willing/, 'am willing')), 'en')}.`);
      if (s2.length) P.push(s2.join(' '));
      const s3 = [];
      if (av) s3.push(cv.p.availability === 'employed' ? 'I am currently employed and can give notice as required.' : `I am ${lc(tx(av.t, 'en'), 'en')}.`);
      if (cv.p.transfer) s3.push('My sponsorship is transferable.');
      if (s3.length) P.push(s3.join(' '));
      P.push(`Please find my CV attached. I would welcome the chance to meet you at your convenience${phoneShow(cv) ? ' and can be reached on ' + phoneShow(cv) : ''}${cv.p.email ? ' or at ' + cv.p.email : ''}.`);
      return { to: co ? `Dear ${co} Hiring Team,` : 'Dear Hiring Manager,', subject: `Application for the ${role} position`, paras: P, close: 'Yours sincerely,', name };
    }
    P.push(`أتقدم إليكم بطلب العمل لديكم في وظيفة ${role}${co ? ' لدى ' + co : ''}${city ? ' في ' + city : ''}. ` +
      (cv.years ? `لدي خبرة ${LIB.yearsText(cv.years, 'ar')} في ${dom}.` : `أنا شخص جادّ ومتحمّس لبدء مسيرتي في ${dom}.`));
    if (jobs.length) P.push(`عملت مؤخرًا لدى ${tx(jobs[0].company, 'ar')}${tasks.length ? '، ومن أبرز مهامي: ' + joinL(tasks, 'ar') : ''}.`);
    else if (tasks.length) P.push(`من الأعمال التي أجيدها: ${joinL(tasks, 'ar')}.`);
    const s2 = [];
    if (skills.length) s2.push(`ومن مهاراتي: ${joinL(skills, 'ar')}.`);
    if (soft.length) s2.push(`وأتميّز بـ${joinL(soft, 'ar')}.`);
    if (abil.length) s2.push(`كما أنني ${joinL(abil.map(x => x.replace(/^أتحمل/, 'أتحمّل')), 'ar')}.`);
    if (s2.length) P.push(s2.join(' '));
    const s3 = [];
    if (av) s3.push(cv.p.availability === 'employed' ? 'أعمل حاليًا ويمكنني الالتحاق بعد إشعار صاحب العمل.' : `وأنا ${tx(av.t, 'ar')}.`);
    if (cv.p.transfer) s3.push('ونقل الكفالة متاح.');
    if (s3.length) P.push(s3.join(' '));
    const iso = x => '\u2066' + x + '\u2069'; // keep numbers and e-mail left-to-right inside Arabic text
    P.push(`أرفقت لكم سيرتي الذاتية، ويسعدني إجراء مقابلة في الوقت الذي يناسبكم${phoneShow(cv) ? '، ويمكنكم التواصل معي على الرقم ' + iso(phoneShow(cv)) : ''}${cv.p.email ? ' أو عبر البريد ' + iso(cv.p.email) : ''}.`);
    return { to: co ? `السادة / ${co} المحترمون` : 'إلى مسؤول التوظيف المحترم', greet: 'السلام عليكم ورحمة الله وبركاته،', subject: `الموضوع: طلب وظيفة ${role}`, paras: P, close: 'وتفضلوا بقبول فائق الاحترام والتقدير،', name };
  }
  function letterPlain(cv, lang, opt) {
    const L = letterText(cv, lang, opt);
    return [L.to, L.greet, '', L.subject, '', ...L.paras.flatMap(p => [p, '']), L.close, L.name].filter(x => x != null).join('\n').replace(/\n{3,}/g, '\n\n');
  }
  const LETTER_CSS = `.tpl-letter .lh{position:absolute;top:0;inset-inline:0;height:150px;background:linear-gradient(120deg,var(--a0),var(--a3));color:#fff;padding:40px 60px}
.tpl-letter .lh h1{font-size:28px;font-weight:700;line-height:1.2}.tpl-letter .lh .ti{font-size:16px;opacity:.92;margin-top:2px}
.tpl-letter .lh .cts{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:12px;margin-top:8px;opacity:.92}
.tpl-letter .lb{position:absolute;top:196px;inset-inline:64px;bottom:60px;font-size:14px;line-height:1.85}
.tpl-letter .lb .dte{color:#667;font-size:12.5px;margin-bottom:18px}.tpl-letter .lb .to{font-weight:700}.tpl-letter .lb .sj{font-weight:700;color:var(--a0);margin:14px 0}
.tpl-letter .lb p{margin:0 0 12px;text-align:justify}.tpl-letter .lb .cl{margin-top:22px}.tpl-letter .lb .nm{font-weight:700;font-size:16px;margin-top:4px}
/* the letter takes the look of the chosen CV template */
.lv-side .sd{position:absolute;top:0;bottom:0;inset-inline-start:0;width:214px;background:var(--a0);color:#fff;padding:44px 22px;text-align:center}
.lv-side .sd .ph{width:120px;height:120px;border-radius:50%;object-fit:cover;border:4px solid rgba(255,255,255,.25);margin:0 auto 14px;display:block}
.lv-side .sd h1{font-size:22px;line-height:1.25;font-weight:700}.lv-side .sd .ti{font-size:13px;opacity:.85;margin:4px 0 22px}
.lv-side .sd .cts{display:flex;flex-direction:column;gap:8px;font-size:11.8px;text-align:start;word-break:break-all}
.lv-side .lb{top:64px;inset-inline-start:252px;inset-inline-end:52px}
.lv-line .lh2{position:absolute;top:52px;inset-inline:64px;border-bottom:2px solid var(--a0);padding-bottom:14px}
.lv-line .lh2 h1{font-size:30px;font-weight:700;line-height:1.2}.lv-line .lh2 .ti{font-size:16px;color:var(--a0);font-weight:600;margin:2px 0 8px}
.lv-line .lh2 .cts{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:12.3px;color:#334}.lv-line .lb{top:200px}
.lv-center{--g:#B08D3C}.lv-center .fr{position:absolute;inset:22px;border:1px solid var(--g)}.lv-center .fr::after{content:'';position:absolute;inset:5px;border:1px solid rgba(176,141,60,.45)}
.lv-center .lh2{position:absolute;top:60px;inset-inline:70px;text-align:center}
.lv-center .mg{width:64px;height:64px;margin:0 auto 10px;border-radius:50%;border:1.5px solid var(--g);display:flex;align-items:center;justify-content:center;font-family:'SAmiri','Amiri',serif;font-size:24px;color:var(--g);font-weight:700}
.lv-center h1{font-family:'SAmiri','Amiri',serif;font-size:32px;font-weight:700;line-height:1.15}.lv-center[dir=ltr] h1{text-transform:uppercase;letter-spacing:4px;font-size:28px}
.lv-center .ti{font-size:13px;letter-spacing:2px;color:var(--g);margin:6px 0 10px;font-weight:600}.lv-center .orn{color:var(--g);margin-bottom:8px}
.lv-center .cts{display:flex;justify-content:center;flex-wrap:wrap;gap:4px 18px;font-size:12px;color:#445}.lv-center .lb{top:262px;inset-inline:78px}.lv-center .lb .sj{color:var(--g)}
.lv-exec{--g:#C9A24E}.lv-exec .lh{background:linear-gradient(135deg,var(--a2),#0d1120);border-bottom:4px solid var(--g);height:164px}
.lv-exec .lh h1{font-family:'SAmiri','Amiri',serif;font-size:34px}.lv-exec .lh .ti{color:var(--g);opacity:1;font-weight:600;letter-spacing:.8px}.lv-exec .lb{top:210px}.lv-exec .lb .sj{color:var(--a2)}
.lv-dark.pg{background:#16181e;color:#e6e8ee}.lv-dark .lh{background:none;border-bottom:1px solid #2a2e38}.lv-dark .lh .ti{color:var(--a3);opacity:1}
.lv-dark .lb .dte{color:#9aa0ad}.lv-dark .lb .sj{color:var(--a3)}`;
  const LETTER_LOOK = { modern: 'side', split: 'side', clean: 'line', compact: 'line', minimal: 'line', ribbon: 'line', timeline: 'line', elegant: 'center', monogram: 'center', exec: 'exec', bold: 'exec', dark: 'dark' };
  function letterPage(cv, lang, opt = {}) {
    const L = letterText(cv, lang, opt), en = lang === 'en';
    const d = new Date().toLocaleDateString(en ? 'en-GB' : 'ar-SA-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
    const pg = document.createElement('div');
    const look = LETTER_LOOK[cv.template] || 'band';
    pg.className = 'pg tpl-letter lv-' + look; pg.dir = en ? 'ltr' : 'rtl'; pg.lang = lang;
    pg.setAttribute('style', vars(cv.accent || accents[0]));
    const head = look === 'side' ? `<aside class="sd">${photo(cv)}<h1>${esc(L.name)}</h1><div class="ti">${esc(title(cv, lang))}</div><div class="cts">${contacts(cv, lang)}</div></aside>`
      : look === 'line' ? `<div class="lh2"><h1>${esc(L.name)}</h1><div class="ti">${esc(title(cv, lang))}</div><div class="cts">${contacts(cv, lang)}</div></div>`
      : look === 'center' ? `<div class="fr"></div><div class="lh2"><div class="mg">${esc(initials(cv, lang))}</div><h1>${esc(L.name)}</h1><div class="ti">${esc(title(cv, lang))}</div><div class="orn">◆</div><div class="cts">${contacts(cv, lang)}</div></div>`
      : `<div class="lh"><h1>${esc(L.name)}</h1><div class="ti">${esc(title(cv, lang))}</div><div class="cts">${contacts(cv, lang)}</div></div>`;
    pg.innerHTML = `${head}
<div class="lb"><div class="dte">${esc(d)}</div><div class="to">${esc(L.to)}</div>${L.greet ? `<div>${esc(L.greet)}</div>` : ''}<div class="sj">${esc(L.subject)}</div>
${L.paras.map(p => `<p>${esc(p)}</p>`).join('')}<div class="cl">${esc(L.close)}</div><div class="nm">${esc(L.name)}</div></div>`;
    return pg;
  }

  function allCss() { return BASE + Object.entries(templates).map(([, v]) => v.css).join('\n') + LETTER_CSS; }

  /** Lay the CV out on A4 pages inside `host` (a live DOM element). Returns the page elements. */
  function paginate(host, cv, lang, opts = {}) {
    // try normal spacing first; if the last page is mostly empty, tighten (up to 2 steps) to save a page
    if (opts.once) return layout(host, cv, lang, opts, 0); // thumbnails: one quick pass
    let best = null;
    for (let fit = 0; fit <= 2; fit++) {
      const pages = layout(host, cv, lang, opts, fit);
      if (!best || pages.length < best.n) best = { n: pages.length, fit };
      if (pages.length === 1) return pages;
      const flow = pages[pages.length - 1].querySelector('.flow');
      const used = flow.lastElementChild ? flow.lastElementChild.offsetTop + flow.lastElementChild.offsetHeight : 0;
      if (used / flow.clientHeight > 0.45 || cv.works.length) break;
    }
    return layout(host, cv, lang, opts, best.fit);
  }
  function layout(host, cv, lang, opts, fit) {
    if (cv.photoShape === 'none' && cv.p.photo) cv = Object.assign({}, cv, { p: Object.assign({}, cv.p, { photo: '' }) });
    const tpl = templates[cv.template] || templates.craft;
    host.innerHTML = '';
    const dir = lang === 'en' ? 'ltr' : 'rtl';
    const mk = first => {
      const pg = document.createElement('div');
      pg.className = `pg tpl-${cv.template}${fit ? ' fit' + fit : ''}${cv.photoShape === 'square' ? ' ps-sq' : ''}`; pg.dir = dir; pg.lang = lang;
      pg.setAttribute('style', vars(cv.accent || accents[0]));
      pg.innerHTML = tpl.frame(cv, lang, first);
      host.appendChild(pg);
      const hd = pg.querySelector('.hd'), fl = pg.querySelector('.flow');
      if (first && hd && fl && tpl.autoTop) fl.style.top = Math.max(tpl.minTop || 0, Math.ceil(hd.offsetTop + hd.offsetHeight + (tpl.gap || 24))) + 'px';
      if (first && fl && !tpl.autoTop && !fl.style.top && tpl.minTop) fl.style.top = tpl.minTop + 'px';
      return pg;
    };
    const pages = [];
    let pg = mk(true); pages.push(pg);
    let flow = pg.querySelector('.flow');
    const list = tpl.blocks(cv, lang);
    for (const html of list) {
      const holder = document.createElement('div');
      holder.innerHTML = html;
      const el = holder.firstElementChild;
      if (!el) continue;
      const forceBreak = el.classList.contains('brk') && flow.children.length;
      if (!forceBreak) flow.appendChild(el);
      if (forceBreak || (flow.scrollHeight > flow.clientHeight + 1 && flow.children.length > 1)) {
        if (!forceBreak) el.remove();
        pg = mk(false); pages.push(pg); flow = pg.querySelector('.flow');
        if (el.classList.contains('cont')) { el.classList.remove('cont'); el.insertAdjacentHTML('afterbegin', `<h2>${t('exp', lang)}</h2>`); }
        flow.appendChild(el);
      }
    }
    if (opts.watermark) pages.forEach(p => p.insertAdjacentHTML('beforeend', `<div class="made">${t('made', lang)}</div>`));
    return pages;
  }

  /** Which fields still lack an English (or Arabic) version — shown to the user before export. */
  function missing(cv, lang) {
    const m = [];
    const chk = (o, label) => { if (o && (o.ar || o.en) && !tx(o, lang)) m.push(label); };
    chk(cv.p.name, lang === 'en' ? 'Name' : 'الاسم'); chk(cv.p.title, lang === 'en' ? 'Job title' : 'المسمى');
    chk(cv.p.city, lang === 'en' ? 'City' : 'المدينة'); chk(cv.p.nationality, lang === 'en' ? 'Nationality' : 'الجنسية');
    if (!cv.summaryAuto) chk(cv.summary, lang === 'en' ? 'Profile' : 'النبذة');
    cv.exp.forEach((e, i) => { chk(e.role, (lang === 'en' ? 'Job ' : 'وظيفة ') + (i + 1)); chk(e.company, (lang === 'en' ? 'Company ' : 'جهة ') + (i + 1)); e.tasks.forEach(x => chk(x, lang === 'en' ? 'A task' : 'مهمة')); });
    [...cv.skills, ...cv.soft, ...cv.abilities, ...cv.certs].forEach(x => chk(x, lang === 'en' ? 'A skill or course' : 'مهارة أو دورة'));
    chk(cv.edu.school, lang === 'en' ? 'School' : 'جهة الدراسة'); chk(cv.edu.major, lang === 'en' ? 'Major' : 'التخصص');
    return [...new Set(m)];
  }

  return { W, H, CATS, letterText, letterPlain, letterPage, blank, templates, accents, vars, allCss, paginate, missing, tx, has, esc, phoneShow, waLink, qrSvg, title, summaryText, avail, t, digits };
})();
