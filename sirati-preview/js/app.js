/* Sirati — app shell, screens and flows. */
(() => {
  'use strict';
  const VERSION = '0.6.5';
  // Store links: keep STORE_LIVE false until Sirati is public on Google Play.
  const STORE_LIVE = false, STORE_URL = 'https://play.google.com/store/apps/details?id=com.husamshaghdari.sirati';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = CV.esc, tx = CV.tx;

  // ── settings & storage
  const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast(t('storageFull')); return false; } };
  const settings = Object.assign({ ui: (navigator.language || 'ar').toLowerCase().startsWith('ar') ? 'ar' : 'ar', theme: 'system' }, load('sirati.settings', {}));
  let cvs = load('sirati.cvs', []);
  // templates already in use before ads came in stay open (nothing someone had is taken away)
  try { if (!localStorage.getItem('sirati.tplKept')) { cvs.forEach(c => { if (c && c.template && c.template !== 'clean') PRO.grant('tpl:' + c.template); }); localStorage.setItem('sirati.tplKept', '1'); } } catch (e) {}
  const saveCvs = () => store('sirati.cvs', cvs);
  const getCv = id => cvs.find(c => c.id === id);
  let saveTimer = 0;
  function touch(cv) { cv.updated = Date.now(); clearTimeout(saveTimer); saveTimer = setTimeout(saveCvs, 250); }

  // ── i18n
  const L = () => settings.ui;
  function t(k, ...a) { const v = I18N[L()][k] ?? I18N.ar[k] ?? k; return typeof v === 'function' ? v(...a) : v; }
  const lt = o => tx(o, L()) || tx(o, L() === 'ar' ? 'en' : 'ar');
  function applySettings() {
    document.documentElement.lang = L(); document.documentElement.dir = L() === 'ar' ? 'rtl' : 'ltr';
    if (settings.theme === 'system') document.documentElement.removeAttribute('data-theme'); else document.documentElement.dataset.theme = settings.theme;
    $$('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
    document.title = L() === 'ar' ? 'سيرتي — اصنع سيرتك الذاتية' : 'Sirati — CV maker';
  }

  // ── small UI helpers
  let toastTimer = 0;
  function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600); }
  function busy(on, text) { $('#busy').hidden = !on; $('#busyText').textContent = text || ''; }
  const ic = (id, cls = '') => `<svg class="${cls}"><use href="#i-${id}"/></svg>`;
  let sheetClose = null;
  function sheet(html, onMount) {
    const w = $('#sheetWrap'); $('#sheetBody').innerHTML = html; w.hidden = false;
    // 0.6.5: the page behind stays still while a sheet is open (pinned where it was, and put back on close)
    const B = document.body, y = window.scrollY;
    if (!B.classList.contains('sheet-open')) { B.classList.add('sheet-open'); B.style.top = -y + 'px'; B.dataset.y = y; }
    return new Promise(res => {
      sheetClose = v => { w.hidden = true; sheetClose = null;
        if (B.classList.contains('sheet-open')) { const y0 = +B.dataset.y || 0; B.classList.remove('sheet-open'); B.style.top = ''; window.scrollTo(0, y0); }
        res(v); };
      $('.sheet-bg', w).onclick = () => sheetClose && sheetClose(null);
      if (onMount) onMount($('#sheetBody'), v => sheetClose && sheetClose(v));
    });
  }
  const closeSheet = v => sheetClose && sheetClose(v);
  function confirmBox(msg, yes, danger = true) {
    return sheet(`<h3>${esc(msg)}</h3><div class="sbtns"><button class="btn ${danger ? 'danger' : 'primary'} block" data-v="1">${esc(yes)}</button><button class="btn ghost block" data-v="0">${t('cancel')}</button></div>`,
      (b, done) => $$('[data-v]', b).forEach(x => x.onclick = () => done(x.dataset.v === '1')));
  }
  function ago(ts) {
    const h = (Date.now() - ts) / 3600000;
    if (h < 1) return t('justNow');
    if (L() === 'en') return h < 24 ? `${Math.floor(h)}${t('hours')}` : `${Math.floor(h / 24)}${t('days')}`;
    return h < 24 ? `${t('ago')} ${Math.floor(h)} ${t('hours')}` : `${t('ago')} ${Math.floor(h / 24)} ${t('days')}`;
  }
  const dateStr = ts => new Date(ts).toLocaleDateString(L() === 'ar' ? 'ar-SA-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'short' });

  // images: square photo and work photos
  function readImage(file) {
    return new Promise((res, rej) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { URL.revokeObjectURL(u); res(im); }; im.onerror = rej; im.src = u; });
  }
  async function squarePhoto(file, size = 420) {
    const im = await readImage(file), s = Math.min(im.naturalWidth, im.naturalHeight);
    const c = document.createElement('canvas'); c.width = c.height = size;
    const ctx = c.getContext('2d');
    // a little lift for dim phone photos
    ctx.filter = 'brightness(1.05) contrast(1.04)';
    ctx.drawImage(im, (im.naturalWidth - s) / 2, Math.max(0, (im.naturalHeight - s) / 2 - s * 0.06), s, s, 0, 0, size, size);
    return c.toDataURL('image/jpeg', 0.84);
  }
  async function workPhoto(file, max = 1000) {
    const im = await readImage(file), k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.74);
  }
  function pickFile(accept, multiple = false) {
    return new Promise(res => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.multiple = multiple; i.onchange = () => res([...i.files]); i.click(); });
  }

  // files out: system share sheet (Android app) or browser share / download
  const Cap = window.Capacitor;
  const isNative = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
  const plugin = n => Cap && Cap.Plugins && Cap.Plugins[n];
  const blobToB64 = b => new Promise(r => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(',')[1]); fr.readAsDataURL(b); });
  function download(blob, name) {
    const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000);
  }
  async function shareFiles(files, text) {
    if (isNative) {
      try {
        const FS = plugin('Filesystem'), SH = plugin('Share'), uris = [];
        for (const f of files) uris.push((await FS.writeFile({ path: f.name, data: await blobToB64(f.blob), directory: 'CACHE' })).uri);
        await SH.share({ title: t('shareText'), text, files: uris, dialogTitle: t('share') });
      } catch (e) { if (!/cancel/i.test(String(e && e.message))) toast(t('shareFallback')); }
      return;
    }
    const objs = files.map(f => new File([f.blob], f.name, { type: f.blob.type || 'application/pdf' }));
    const fallback = () => { files.forEach((f, i) => setTimeout(() => download(f.blob, f.name), i * 400)); toast(t('shareFallback')); };
    if (!navigator.share) return fallback();
    let ok = true; try { ok = !navigator.canShare || navigator.canShare({ files: objs }); } catch (e) { ok = true; }
    if (!ok) return fallback();
    try { await navigator.share(text ? { files: objs, text } : { files: objs }); }
    catch (e) { if (e && e.name === 'AbortError') return; try { await navigator.share({ files: objs }); } catch (e2) { if (!(e2 && e2.name === 'AbortError')) fallback(); } }
  }
  // Download = a real file on the phone (Files › Documents › Sirati); Share = the share sheet
  async function saveFile(blob, name) {
    if (isNative) {
      const FS = plugin('Filesystem'), data = await blobToB64(blob);
      try { const st = await FS.checkPermissions(); if (st && st.publicStorage && st.publicStorage !== 'granted') await FS.requestPermissions(); } catch (e) { /* newer Android needs none */ }
      // a file left by an earlier install of the app cannot be overwritten on new Android: always a fresh name
      const base = name.replace(/\.(\w+)$/, ''), ext = (name.match(/\.\w+$/) || [''])[0];
      const free = async (dir, folder) => { let n = name; for (let i = 2; i < 60; i++) { try { await FS.stat({ path: folder + n, directory: dir }); n = `${base} (${i})${ext}`; } catch (e) { return n; } } return `${base}_${Date.now()}${ext}`; };
      const tries = [['DOCUMENTS', 'Sirati/', 'savedTo'], ['EXTERNAL_STORAGE', 'Download/Sirati/', 'savedToDl']];
      let lastErr = null;
      for (const [dir, folder, msg] of tries) {
        try {
          const n = await free(dir, folder);
          await FS.writeFile({ path: folder + n, data, directory: dir, recursive: true });
          toast(t(Cap.getPlatform && Cap.getPlatform() === 'ios' ? 'savedToIos' : msg));
          return true;
        } catch (e) { lastErr = e; console.warn('save', dir, e); }
      }
      toast(t('saveFailed') + (lastErr && lastErr.message ? ' (' + String(lastErr.message).slice(0, 60) + ')' : ''));
      await shareFiles([{ blob, name }]);
      return false;
    }
    download(blob, name); toast(t('savedPdf'));
    return true;
  }
  // files are prepared in the background as soon as the screen opens, so buttons respond at once
  const prepared = new Map();
  const prepKey = (cv, lang, kind) => { const { updated, xlang, coverCo, ...rest } = cv; return kind + lang + PRO.isPro() + JSON.stringify(rest); };
  function prepare(cv, lang, kind) {
    const k = prepKey(cv, lang, kind);
    if (!prepared.has(k)) {
      if (prepared.size > 6) prepared.delete(prepared.keys().next().value);
      const job = kind === 'card' ? EXPORT.card(cv, lang) : EXPORT.pdf(cv, lang, { watermark: !PRO.isPro() }).then(r => r.blob);
      job.catch(() => prepared.delete(k));
      prepared.set(k, job);
    }
    return prepared.get(k);
  }
  function prepareSoon(cv, lang, kind) { clearTimeout(prepareSoon.t); prepareSoon.t = setTimeout(() => prepare(cv, lang, kind).catch(() => 0), 500); }
  async function ready(cv, lang, kind) {
    const job = prepare(cv, lang, kind);
    let done = false; job.then(() => { done = true; }, () => { done = true; });
    await new Promise(r => setTimeout(r, 30));
    if (!done) busy(true, t('building'));
    try { return await job; } finally { busy(false); }
  }
  const fileName = (cv, lang, ext) => ((tx(cv.p.name, lang) || tx(cv.p.name, 'en') || 'CV').replace(/[\\/:*?"<>|]+/g, '').trim().replace(/\s+/g, '_') + (lang === 'en' ? '_CV.' : '_سيرة.') + ext);

  // ── rewarded-ad demo (web) — the Android app shows a real AdMob ad instead
  function demoAd() {
    return new Promise(res => {
      const o = $('#adOverlay'); let s = 5;
      o.innerHTML = `<div class="adbox"><span style="font-size:42px">📣</span><b>${t('demoAd')}</b><p>${t('demoAdSub')}</p></div><div class="cnt" id="adCnt">${t('adIn', s)}</div>`;
      o.hidden = false;
      const iv = setInterval(() => { s--; if (s <= 0) { clearInterval(iv); $('#adCnt').textContent = t('adDone'); setTimeout(() => { o.hidden = true; res(true); }, 600); } else $('#adCnt').textContent = t('adIn', s); }, 1000);
    });
  }
  const adUi = { demoAd, toast: k => toast(t(k)) };

  // ── router
  const tabs = ['home', 'jobs', 'safety', 'more'];
  let jobsSeg = 'jobs', jobsCat = '', jobsSeen = false;
  // 0.6.5: every history entry knows how deep it is, so "back" goes up one level instead of
  // walking through every tab that was opened before
  const depth = () => (history.state && history.state.d) || 0;
  function go(hash, replace = false) { const d = depth(); if (replace) history.replaceState({ d }, '', hash); else history.pushState({ d: d + 1 }, '', hash); render(); }
  if (!history.state) history.replaceState({ d: 0 }, '', location.href);
  function render() {
    const h = location.hash.slice(1) || 'home';
    const [r, a, b] = h.split('/');
    const full = ['b', 'x', 'v', 'card', 'pro', 'check', 'cover', 'interview', 'samples'].includes(r);
    document.body.classList.toggle('full', full);
    $$('#tabbar button').forEach(btn => btn.classList.toggle('on', btn.dataset.tab === r || (!tabs.includes(r) && btn.dataset.tab === 'home' && !full)));
    const v = $('#view');
    if (r === 'b' && getCv(a)) viewBuilder(getCv(a), +b || 0);
    else if (r === 'x' && getCv(a)) viewExport(getCv(a));
    else if (r === 'v' && getCv(a)) viewOpen(getCv(a));
    else if (r === 'card') viewCard(getCv(a) || latest());
    else if (r === 'pro') { if (PRO.shop()) viewPro(); else go('#more', true); }
    else if (r === 'cover') viewCover(getCv(a) || latest());
    else if (r === 'interview') viewInterview();
    else if (r === 'samples') viewSamples();
    else if (r === 'check') viewSafety(true);
    else if (r === 'jobs') viewJobs();
    else if (r === 'safety') viewSafety(false);
    else if (r === 'more') viewMore();
    else viewHome();
    if (!full || r !== 'b') window.scrollTo(0, 0);
    v.focus({ preventScroll: true });
  }
  window.addEventListener('popstate', () => { if (sheetClose) { closeSheet(null); } render(); });
  /* Tabs sit side by side, not on top of each other: moving between tabs replaces the entry, so
     the history is at most home → a tab → the pages opened from it. Back then goes up one level. */
  $$('#tabbar button').forEach(b => b.onclick = () => {
    const tab = b.dataset.tab, cur = (location.hash.slice(1) || 'home').split('/')[0];
    if (tab === cur && !location.hash.includes('/')) return;
    if (tab === 'home') { if (tabs.includes(cur) && cur !== 'home' && depth() > 0) history.back(); else go('#home', true); return; }
    go('#' + tab, tabs.includes(cur) && cur !== 'home');
  });
  // 0.6.4: the phone's back button goes back inside the app (like the on-screen back arrow);
  // on the home screen a second press within 2 seconds closes the app
  (function backButton() {
    const A = plugin('App');
    if (!isNative || !A || !A.addListener) return;
    let lastBack = 0;
    A.addListener('backButton', () => {
      if ($('#busy') && !$('#busy').hidden) return;
      if (sheetClose) { closeSheet(null); return; }
      const r = (location.hash.slice(1) || 'home').split('/')[0];
      const arrow = $('#view .top .ibtn.flip');
      if (arrow) { arrow.click(); return; }
      if (r !== 'home') { if (depth() > 0) history.back(); else go('#home', true); return; }
      if (Date.now() - lastBack < 2000) { A.exitApp(); return; }
      lastBack = Date.now(); toast(t('backAgain'));
    });
  })();
  const latest = () => [...cvs].sort((a, b) => b.updated - a.updated)[0];

  // ════════════════ HOME
  function viewHome() {
    const list = [...cvs].sort((a, b) => b.updated - a.updated);
    const trades = ['🧱', '🎨', '⚡', '🚚', '🧾', '👨‍🍳', '🛡️', '🎓'];
    // 0.6.5: the templates take the tools' place on the home screen, as a strip that moves by itself
    const feat = featuredTpl(), cw = Math.round(Math.min(240, Math.max(170, Math.min($('#view').clientWidth || 380, 600) * 0.6)));
    $('#view').innerHTML = `
<div class="top"><div class="brand"><div class="logo"><img src="icons/icon-192.png" alt=""></div><div><h1>${t('appName')}</h1><p>${t('tagline')}</p></div></div>
<button class="ibtn" id="langBtn" aria-label="Language">${ic('globe')}</button></div>
<section class="hero"><span class="k">${ic('spark')} ${L() === 'ar' ? 'عربي + English من إدخال واحد' : 'Arabic + English from one entry'}</span>
<h2>${t('heroTitle')}</h2><p>${t('heroSub')}</p><div class="trades">${trades.map(x => `<span>${x}</span>`).join('')}</div>
<button class="btn gold" id="newCv">${ic('plus')} ${t('startNow')}</button></section>
<section class="sect"><h3>${t('myCvs')} ${list.length ? `<small>(${list.length})</small>` : ''}</h3>
${list.length ? `<div class="cvlist">${list.map(cvRow).join('')}</div>` : `<div class="card empty"><span class="em">📄</span>${t('noCvs')}</div>`}</section>
<section class="sect"><h3>${t('toolSamples')}<button class="seeall" data-go="#samples">${t('seeAll')}</button></h3>
<div class="tcar" id="tcar" dir="ltr">${[0, 1, 2].map(() => (L() === 'ar' ? [...feat].reverse() : feat).map(id => `<button class="tc" data-pick="${id}" style="width:${cw}px"><div class="tcthumb" data-thumb="${id}" data-w="${cw}" style="height:${Math.round(cw * CV.H / CV.W)}px"></div>${lockBadge(id)}<b dir="auto">${esc(lt(CV.templates[id].name))}</b></button>`).join('')).join('')}</div>
<div class="tdots" id="tdots">${feat.map(() => '<i></i>').join('')}</div>
<div class="qtools">
<button data-go="#card"><span style="background:#E3F4E8">${ic('wa')}</span>${t('toolCard')}</button>
<button data-go="#cover"><span style="background:#F7EED8">✉️</span>${t('cover')}</button>
<button data-go="#interview"><span style="background:#EDE7FB">💬</span>${t('interview')}</button>
${PRO.shop() ? `<button data-go="#pro"><span style="background:linear-gradient(180deg,#E7C873,#C59A3E);color:#2B1E05">${ic('crown')}</span>${t('toolPro')}</button>` : ''}
</div></section>
<p class="maker"><span>${t('madeBy')}</span></p>`;
    $('#newCv').onclick = newCv;
    $('#langBtn').onclick = () => { settings.ui = L() === 'ar' ? 'en' : 'ar'; store('sirati.settings', settings); applySettings(); render(); };
    $$('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
    $$('[data-pick]').forEach(b => b.onclick = () => sampleOpen(b.dataset.pick, true));
    tplCarousel($('#tcar'), feat.length);
    $$('.cvitem').forEach(row => {
      const cv = getCv(row.dataset.id);
      $('[data-a=edit]', row).onclick = () => go(`#b/${cv.id}/1`);
      $('[data-a=x]', row).onclick = () => go(`#x/${cv.id}`);
      $('[data-a=more]', row).onclick = () => cvMenu(cv);
      // 0.6.4: tapping the CV itself opens it to look at, before downloading or editing
      $$('.thumb, .meta', row).forEach(x => x.onclick = () => go(`#v/${cv.id}`));
    });
  }
  // the strip: everyday templates first, then a few luxury ones
  function featuredTpl() {
    const ids = Object.keys(CV.templates);
    return [...ids.filter(id => !CV.templates[id].pro).slice(0, 7), ...ids.filter(id => CV.templates[id].pro).slice(0, 3)];
  }
  /* Three copies of the list side by side; the middle one is shown. When a move ends in the first or last copy
     the strip jumps back to the same card in the middle copy, so it goes round with no end, either way.
     It moves one card every few seconds; a touch stops it, and it starts again a few seconds later. */
  function tplCarousel(track, n) {
    if (!track || !n) return;
    const cards = [...track.children], rtl = L() === 'ar';
    const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
    const center = i => cards[i].offsetLeft - (track.clientWidth - cards[i].offsetWidth) / 2;
    const at = () => Math.round((track.scrollLeft - center(0)) / step());
    const dots = $$('#tdots i');
    let cur = n, hold = 0, settle;
    // in Arabic the cards are laid out in reverse, so the first template sits on the right and the next comes from the left
    const mark = () => { cur = at(); let k = ((cur % n) + n) % n; if (rtl) k = n - 1 - k; dots.forEach((d, i) => d.classList.toggle('on', i === k)); };
    const jump = i => { track.style.scrollBehavior = 'auto'; track.scrollLeft = center(i); track.style.scrollBehavior = ''; cur = i; };
    requestAnimationFrame(() => { jump(rtl ? 2 * n - 1 : n); mark(); });
    track.addEventListener('scroll', () => {
      mark(); clearTimeout(settle);
      settle = setTimeout(() => { if (cur < n) jump(cur + n); else if (cur >= 2 * n) jump(cur - n); }, 140);
    }, { passive: true });
    ['pointerdown', 'touchstart', 'wheel'].forEach(ev => track.addEventListener(ev, () => { hold = Date.now() + 5000; }, { passive: true }));
    // thumbnails of the middle copy first; the copies come from the cache at once
    const marks = [...cards.slice(n, 2 * n), ...cards.slice(0, n), ...cards.slice(2 * n)].map(c => $('[data-thumb]', c));
    const fill = () => { const m = marks.shift(); if (!m || !m.isConnected) return;
      if (!m.firstChild) { try { m.appendChild(thumbFor(sampleCv(), L(), m.dataset.thumb, +m.dataset.w)); } catch (e) { console.warn(e); } }
      setTimeout(fill, 0); };
    setTimeout(fill, 30);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => {
      if (!track.isConnected) { clearInterval(timer); return; }
      if (Date.now() < hold || document.hidden || sheetClose) return;
      track.scrollTo({ left: center(cur + (rtl ? -1 : 1)), behavior: 'smooth' });
    }, 3200);
  }
  function cvRow(cv) {
    const prof = LIB.byId(cv.prof);
    const name = lt(cv.p.name) || t('untitled');
    const ttl = (tx(cv.p.title, L()) || (prof ? lt(prof.title) : ''));
    return `<div class="card cvitem" data-id="${cv.id}"><div class="thumb"><i style="background:${cv.accent}"></i><em>${prof ? prof.icon : '📄'}</em><b></b><b></b></div>
<div class="meta"><h4>${esc(name)}</h4><p>${esc(ttl)}</p><p>${t('updated')}: ${dateStr(cv.updated)}</p></div>
<div class="acts"><button class="ibtn" data-a="edit" aria-label="${t('edit')}">${ic('edit')}</button><button class="ibtn" data-a="x" aria-label="${t('export')}">${ic('down')}</button><button class="ibtn" data-a="more" aria-label="…">${ic('dots')}</button></div></div>`;
  }
  async function cvMenu(cv) {
    const v = await sheet(`<h3>${esc(lt(cv.p.name) || t('untitled'))}</h3><div class="list" style="margin-top:12px">
<button class="li" data-v="edit"><span class="lic">${ic('edit')}</span><div>${t('edit')}</div></button>
<button class="li" data-v="x"><span class="lic">${ic('down')}</span><div>${t('export')}</div></button>
<button class="li" data-v="card"><span class="lic">${ic('wa')}</span><div>${t('card')}</div></button>
<button class="li" data-v="dup"><span class="lic">${ic('copy')}</span><div>${t('duplicate')}</div></button>
<button class="li" data-v="del" style="color:var(--danger)"><span class="lic" style="color:var(--danger)">${ic('trash')}</span><div>${t('del')}</div></button></div>`,
    (b, done) => $$('[data-v]', b).forEach(x => x.onclick = () => done(x.dataset.v)));
    if (v === 'edit') go(`#b/${cv.id}/1`);
    if (v === 'x') go(`#x/${cv.id}`);
    if (v === 'card') go(`#card/${cv.id}`);
    if (v === 'dup') { const c = JSON.parse(JSON.stringify(cv)); c.id = CV.blank().id; c.updated = Date.now(); cvs.push(c); saveCvs(); render(); }
    if (v === 'del' && await confirmBox(t('confirmDel'), t('yes'))) { cvs = cvs.filter(c => c.id !== cv.id); saveCvs(); render(); }
  }
  function newCv() { const cv = CV.blank(); cv.lang = L(); cvs.push(cv); saveCvs(); go(`#b/${cv.id}/0`); }

  // ════════════════ BUILDER
  const STEPS = ['stProf', 'stMe', 'stExp', 'stSkills', 'stEdu', 'stLangs', 'stSum'];
  let profCat = '', profQuery = '';
  const getPath = (o, p) => p.split('.').reduce((a, k) => a == null ? a : a[k], o);
  const setPath = (o, p, v) => { const ks = p.split('.'), last = ks.pop(); const tgt = ks.reduce((a, k) => a[k], o); tgt[last] = v; };
  const same = (a, b) => a && b && ((a.ar && a.ar === b.ar) || (a.en && a.en === b.en));
  const inList = (arr, x) => arr.some(y => same(y, x));
  function toggleIn(arr, x) { const i = arr.findIndex(y => same(y, x)); if (i >= 0) arr.splice(i, 1); else arr.push({ ar: x.ar, en: x.en }); }
  const textObj = (cv, s) => cv.lang === 'en' ? { ar: '', en: s } : { ar: s, en: '' };

  function viewBuilder(cv, step) {
    step = Math.max(0, Math.min(STEPS.length - 1, step));
    const el = $('#view');
    const writeIn = `<div class="writein"><p>${t('writeHint')}</p><div class="seg" id="wlang"><button data-l="ar" class="${cv.lang === 'ar' ? 'on' : ''}">عربي</button><button data-l="en" class="${cv.lang === 'en' ? 'on' : ''}">English</button></div></div>`;
    const body = [stepProf, stepMe, stepExp, stepSkills, stepEdu, stepLangs, stepSum][step](cv);
    el.innerHTML = `<div class="top"><button class="ibtn flip" id="bBack" aria-label="${t('back')}">${ic('back')}</button><h1>${t(STEPS[step])} <small class="muted small">· ${t('step')} ${step + 1} ${t('of')} ${STEPS.length}</small></h1>
<button class="ibtn" id="bPrev" aria-label="${t('preview')}">${ic('eye')}</button></div>
<div class="steps">${STEPS.map((_, i) => `<i class="${i === step ? 'on' : i < step ? 'done' : ''}"></i>`).join('')}</div>
${step > 0 && step !== 2 ? body.replace(/<\/h2>(\s*<p class="qs">[\s\S]*?<\/p>)?/, m => m + writeIn) : body}
<div class="footer">${step > 0 ? `<button class="btn ghost" id="fPrev">${ic('back', 'flip')}</button>` : ''}<button class="btn primary" id="fNext">${step === STEPS.length - 1 ? t('finish') : t('next')}</button></div>`;
    $('#bBack').onclick = () => step > 0 ? go(`#b/${cv.id}/${step - 1}`, true) : go('#home');
    $('#bPrev').onclick = () => previewSheet(cv);
    if ($('#fPrev')) $('#fPrev').onclick = () => go(`#b/${cv.id}/${step - 1}`, true);
    $('#fNext').onclick = () => {
      if (step === 0 && !cv.prof && !tx(cv.p.title, 'ar') && !tx(cv.p.title, 'en')) { toast(L() === 'ar' ? 'اختر مهنتك أو اكتب المسمى' : 'Pick a trade or type a title'); return; }
      saveCvs(); step < STEPS.length - 1 ? go(`#b/${cv.id}/${step + 1}`, true) : go(`#x/${cv.id}`, true);
    };
    $$('#wlang button').forEach(b => b.onclick = () => { cv.lang = b.dataset.l; touch(cv); viewBuilder(cv, step); });
    bindInputs(el, cv);
    [bindProf, bindMe, bindExp, bindSkills, bindEdu, bindLangs, bindSum][step](el, cv, step);
  }

  // generic bindings: data-bind="path" (fixed), data-bindl="path" (in the writing language)
  function bindInputs(el, cv) {
    $$('[data-bind]', el).forEach(i => i.addEventListener('input', () => { setPath(cv, i.dataset.bind, i.type === 'checkbox' ? i.checked : i.value); touch(cv); }));
    const waSame = $('#waSame', el); if (waSame) waSame.addEventListener('change', () => { setPath(cv, 'p.wa', waSame.checked); touch(cv); $('#waBox', el).hidden = waSame.checked; if (!waSame.checked) $('#waBox input', el).focus(); });
    const ccSel = $('[data-bind="p.cc"]', el); if (ccSel && $('#waBox .ccv', el)) ccSel.addEventListener('change', () => { $('#waBox .ccv', el).textContent = '+' + ccSel.value; });
    $$('[data-bindl]', el).forEach(i => i.addEventListener('input', () => { const o = getPath(cv, i.dataset.bindl); o[cv.lang] = i.value; touch(cv); }));
  }
  const valL = (cv, o) => esc(o ? o[cv.lang] || '' : '');
  const pickBtn = (x, on, attrs = '') => `<button class="pick ${on ? 'on' : ''}" ${attrs}>${ic('check')}<span>${esc(lt(x))}</span></button>`;

  // step 0 — trade
  function stepProf(cv) {
    const prof = LIB.byId(cv.prof);
    const q = profQuery.trim().toLowerCase();
    const list = LIB.profs.filter(p => (!profCat || p.cat === profCat) && (!q || (p.title.ar + ' ' + p.title.en).toLowerCase().includes(q)));
    return `<h2 class="q">${t('qProf')}</h2><p class="qs">${t('qProfSub')}</p>
${prof ? `<div class="chosen"><span class="pi">${prof.icon}</span><div><small>${t('chosen')}</small><b>${esc(lt(prof.title))}</b></div></div>` : ''}
<div class="search">${ic('search')}<input id="pq" type="search" placeholder="${t('searchProf')}" value="${esc(profQuery)}" autocomplete="off"></div>
<div class="cats"><button data-c="" class="${!profCat ? 'on' : ''}">${t('allCats')}</button>${LIB.cats.map(c => `<button data-c="${c.id}" class="${profCat === c.id ? 'on' : ''}"><span>${c.icon}</span>${esc(lt(c.name))}</button>`).join('')}</div>
<div class="profs" id="profs">${list.map(p => `<button class="prof ${cv.prof === p.id ? 'on' : ''}" data-p="${p.id}"><span class="pi">${p.icon}</span><b>${esc(lt(p.title))}</b></button>`).join('')}</div>
<label class="field" style="margin-top:18px"><span>${t('otherTitle')}</span><input data-bindl="p.title" value="${valL(cv, cv.p.title)}" placeholder="${t('otherPh')}"></label>`;
  }
  function bindProf(el, cv) {
    $('#pq').addEventListener('input', e => { profQuery = e.target.value; const pos = e.target.selectionStart; viewBuilder(cv, 0); const i = $('#pq'); i.focus(); try { i.setSelectionRange(pos, pos); } catch (er) { /* */ } });
    $$('.cats button', el).forEach(b => b.onclick = () => { profCat = b.dataset.c; viewBuilder(cv, 0); });
    $$('.prof', el).forEach(b => b.onclick = () => {
      const p = LIB.byId(b.dataset.p), prev = LIB.byId(cv.prof);
      cv.prof = p.id; cv.p.title = { ar: '', en: '' };
      // start the skills with the trade's own, replacing the previous trade's picks
      if (prev) cv.skills = cv.skills.filter(s => !inList(prev.skills, s));
      if (!cv.skills.length) cv.skills = p.skills.slice(0, 4).map(x => ({ ...x }));
      if (['driver', 'truck', 'busdriver', 'courier', 'salesrep'].includes(p.id) && !cv.licences.length) cv.licences = [p.id === 'truck' ? 'heavy' : p.id === 'busdriver' ? 'public' : 'private'];
      if (p.id === 'operator' && !cv.licences.length) cv.licences = ['equip'];
      if (['craft', 'fresh'].includes(cv.template)) cv.template = ['highschool', 'graduate'].includes(p.id) ? 'fresh' : ['engineer', 'accountant', 'hr', 'it', 'teacher', 'nurse', 'secretary', 'graduate'].includes(p.id) ? cv.template : 'craft';
      if (['engineer', 'accountant', 'hr', 'it', 'teacher', 'nurse', 'secretary', 'customerservice', 'dataentry', 'reception'].includes(p.id) && cv.template === 'craft') cv.template = 'modern';
      touch(cv); saveCvs(); go(`#b/${cv.id}/1`, true);
    });
  }

  // step 1 — about you
  const CCS = [['966', '🇸🇦 +966'], ['967', '🇾🇪 +967'], ['971', '🇦🇪 +971'], ['965', '🇰🇼 +965'], ['974', '🇶🇦 +974'], ['968', '🇴🇲 +968'], ['973', '🇧🇭 +973'], ['20', '🇪🇬 +20'], ['249', '🇸🇩 +249'], ['962', '🇯🇴 +962'], ['92', '🇵🇰 +92'], ['91', '🇮🇳 +91'], ['880', '🇧🇩 +880'], ['63', '🇵🇭 +63']];
  function stepMe(cv) {
    const p = cv.p;
    return `<h2 class="q">${t('stMe')}</h2>
<div class="photo"><div class="ph" id="phBox">${p.photo ? `<img src="${p.photo}" alt="">` : ic('camera')}</div><div class="acts"><button class="btn soft sm" id="phAdd">${ic('image')} ${t('addPhoto')}</button>${p.photo ? `<button class="btn ghost sm" id="phDel">${t('removePhoto')}</button>` : ''}<p>${t('photoTip')}</p></div></div>
<label class="field"><span>${t('fName')}</span><input data-bind="p.name.ar" value="${esc(p.name.ar)}" autocomplete="name" placeholder="${L() === 'ar' ? 'مثال: أحمد أحمد أحمد' : 'e.g. أحمد أحمد أحمد'}"></label>
<label class="field"><span>${t('fNameEn')}</span><input data-bind="p.name.en" value="${esc(p.name.en)}" dir="ltr" placeholder="${t('fNameEnPh')}"></label>
<label class="field"><span>${t('fPhone')}</span><div class="phone"><select data-bind="p.cc">${CCS.map(([v, l]) => `<option value="${v}" ${p.cc === v ? 'selected' : ''}>${l}</option>`).join('')}</select><input data-bind="p.phone" value="${esc(p.phone)}" inputmode="tel" placeholder="05x xxx xxxx"></div></label>
<label class="toggle"><span>${ic('wa')} ${t('fWa')}</span><input type="checkbox" data-bind="p.wa" id="waSame" ${p.wa ? 'checked' : ''}></label>
<label class="field" id="waBox" ${p.wa ? 'hidden' : ''}><span>${ic('wa')} ${t('fWaNum')}</span><div class="phone"><span class="ccv" dir="ltr">+${esc(p.cc || '966')}</span><input data-bind="p.waNum" value="${esc(p.waNum || '')}" inputmode="tel" placeholder="05x xxx xxxx"></div></label>
<label class="field"><span>${t('fEmail')}</span><input data-bind="p.email" value="${esc(p.email)}" type="email" inputmode="email" dir="ltr" placeholder="name@gmail.com"></label>
<div class="field"><span>${t('fCity')}</span><div class="picks" id="cityPicks">${LIB.cities.slice(0, 20).map((c, i) => pickBtn(c, same(c, p.city), `data-city="${i}"`)).join('')}</div><input class="inp" data-bindl="p.city" value="${valL(cv, p.city)}" placeholder="${L() === 'ar' ? 'أو اكتب مدينتك' : 'or type your city'}"></div>
<div class="field"><span>${t('fAvail')}</span><div class="picks">${LIB.availability.map(a => `<button class="pick ${p.availability === a.id ? 'on' : ''}" data-av="${a.id}">${ic('check')}<span>${esc(lt(a.t))}</span></button>`).join('')}</div></div>
<h4 class="sub">${t('gulf')} <em class="muted small">(${t('optional')})</em></h4>
<div class="field"><span>${t('fNat')}</span><div class="picks">${LIB.nationalities.map((c, i) => pickBtn(c, same(c, p.nationality), `data-nat="${i}"`)).join('')}</div><input class="inp" data-bindl="p.nationality" value="${valL(cv, p.nationality)}" placeholder="${L() === 'ar' ? 'أو اكتب جنسيتك' : 'or type your nationality'}"></div>
<div class="row2"><label class="field"><span>${t('fBorn')}</span><input data-bind="p.born" value="${esc(p.born)}" inputmode="numeric" maxlength="4" placeholder="1995"></label>
<label class="field"><span>${t('fRes')}</span><select data-bind="p.residency">${LIB.residency.map(r => `<option value="${r.id}" ${p.residency === r.id ? 'selected' : ''}>${esc(lt(r.t))}</option>`).join('')}</select></label></div>
<label class="toggle"><span>${t('fTransfer')}</span><input type="checkbox" data-bind="p.transfer" ${p.transfer ? 'checked' : ''}></label>`;
  }
  function bindMe(el, cv, step) {
    $('#phAdd').onclick = async () => { const [f] = await pickFile('image/*'); if (!f) return; try { cv.p.photo = await squarePhoto(f); touch(cv); saveCvs(); viewBuilder(cv, step); } catch (e) { toast('⚠️'); } };
    if ($('#phDel')) $('#phDel').onclick = () => { cv.p.photo = ''; touch(cv); viewBuilder(cv, step); };
    $$('[data-city]', el).forEach(b => b.onclick = () => { const c = LIB.cities[+b.dataset.city]; cv.p.city = same(c, cv.p.city) ? { ar: '', en: '' } : { ...c }; touch(cv); keepScroll(() => viewBuilder(cv, step)); });
    $$('[data-nat]', el).forEach(b => b.onclick = () => { const c = LIB.nationalities[+b.dataset.nat]; cv.p.nationality = same(c, cv.p.nationality) ? { ar: '', en: '' } : { ...c }; touch(cv); keepScroll(() => viewBuilder(cv, step)); });
    $$('[data-av]', el).forEach(b => b.onclick = () => { cv.p.availability = b.dataset.av; touch(cv); keepScroll(() => viewBuilder(cv, step)); });
  }
  function keepScroll(fn) { const y = window.scrollY; fn(); window.scrollTo(0, y); }

  // step 2 — experience
  function stepExp(cv) {
    const ys = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    return `<h2 class="q">${t('qYears')}</h2>
<div class="years">${ys.map(y => `<button class="pick ${cv.years === y ? 'on' : ''}" data-y="${y}">${y === 0 ? t('noExp') : y === 10 ? t('y10') : y}</button>`).join('')}</div>
${cv.years === 0 ? `<div class="info"><span class="e">💪</span><span>${t('noExpMsg')}</span></div>` : ''}
<h4 class="sub">${t('jobs')}</h4>
<div id="jobList">${cv.exp.map((e, i) => `<div class="card job"><div class="jh"><div><h4>${esc(lt(e.role) || '—')}</h4><p>${esc([lt(e.company), lt(e.city)].filter(Boolean).join(' · '))}</p><p>${esc(e.from || '')}${e.from || e.to || e.current ? ' – ' : ''}${e.current ? t('jobNow') : esc(e.to || '')} · ${e.tasks.length} ✓</p></div><button class="ibtn" data-j="${i}">${ic('edit')}</button></div></div>`).join('')}</div>
<button class="btn soft block" id="addJob">${ic('plus')} ${t('addJob')}</button>
<h4 class="sub" style="margin-top:28px">${t('worksTitle')}</h4><p class="subs">${t('worksSub')}</p>
<div class="works">${cv.works.map((w, i) => `<div><img src="${w}" alt=""><button data-w="${i}" aria-label="${t('del')}">${ic('x')}</button></div>`).join('')}</div>
${cv.works.length < 6 ? `<button class="btn ghost block" id="addWorks">${ic('image')} ${t('addWorks')}</button>` : ''}`;
  }
  function bindExp(el, cv, step) {
    $$('[data-y]', el).forEach(b => b.onclick = () => { cv.years = +b.dataset.y; if (cv.years === 0 && cv.template === 'craft' && !cv.exp.length && ['highschool', 'graduate'].includes(cv.prof)) cv.template = 'fresh'; touch(cv); keepScroll(() => viewBuilder(cv, step)); });
    $('#addJob').onclick = () => editJob(cv, -1, step);
    $$('[data-j]', el).forEach(b => b.onclick = () => editJob(cv, +b.dataset.j, step));
    $$('[data-w]', el).forEach(b => b.onclick = () => { cv.works.splice(+b.dataset.w, 1); touch(cv); saveCvs(); keepScroll(() => viewBuilder(cv, step)); });
    if ($('#addWorks')) $('#addWorks').onclick = async () => {
      const fs = await pickFile('image/*', true); if (!fs.length) return;
      busy(true); try { for (const f of fs.slice(0, 6 - cv.works.length)) cv.works.push(await workPhoto(f)); } finally { busy(false); }
      touch(cv); saveCvs(); keepScroll(() => viewBuilder(cv, step));
    };
  }
  async function editJob(cv, idx, step) {
    const prof = LIB.byId(cv.prof);
    const e = idx >= 0 ? JSON.parse(JSON.stringify(cv.exp[idx])) : { role: prof ? { ...prof.title } : { ...cv.p.title }, company: { ar: '', en: '' }, city: { ...cv.p.city }, from: '', to: '', current: idx < 0 && cv.exp.length === 0, tasks: [] };
    const yrs = []; for (let y = new Date().getFullYear(); y >= 1980; y--) yrs.push(y);
    const opts = (v) => `<option value=""></option>` + yrs.map(y => `<option ${String(v) === String(y) ? 'selected' : ''}>${y}</option>`).join('');
    const pool = prof ? prof.tasks : [];
    const extra = e.tasks.filter(x => !inList(pool, x));
    const html = () => `<h3>${idx >= 0 ? t('edit') : t('addJob')}</h3><p class="muted small">${L() === 'ar' ? 'لغة الكتابة' : 'Writing in'}: <b>${cv.lang === 'ar' ? 'عربي' : 'English'}</b></p>
<label class="field"><span>${t('jobRole')}</span><input id="jRole" value="${esc(e.role[cv.lang] || '')}"></label>
<label class="field"><span>${t('jobCompany')}</span><input id="jCo" value="${esc(e.company[cv.lang] || '')}" placeholder="${t('jobCompanyPh')}"></label>
<label class="field"><span>${t('jobCity')}</span><input id="jCity" value="${esc(e.city[cv.lang] || '')}"></label>
<div class="row2"><label class="field"><span>${t('jobFrom')}</span><select id="jFrom">${opts(e.from)}</select></label><label class="field"><span>${t('jobTo')}</span><select id="jTo" ${e.current ? 'disabled' : ''}>${opts(e.to)}</select></label></div>
<label class="toggle"><span>${t('jobNow')}</span><input type="checkbox" id="jNow" ${e.current ? 'checked' : ''}></label>
<h4 class="sub">${t('jobTasks')}</h4><div class="picks list" id="jTasks">${pool.map((x, i) => pickBtn(x, inList(e.tasks, x), `data-tk="${i}"`)).join('')}${extra.map((x, i) => pickBtn(x, true, `data-tx="${i}"`)).join('')}</div>
<div class="addrow"><input class="inp" id="jNew" placeholder="${t('addTask')}"><button class="btn soft sm" id="jAdd">${t('addOwn')}</button></div>
<div class="sbtns"><button class="btn primary block" id="jSave">${t('saveJob')}</button>${idx >= 0 ? `<button class="btn danger block" id="jDel">${t('delJob')}</button>` : ''}</div>`;
    const res = await sheet(html(), (b, done) => {
      const sync = () => { e.role[cv.lang] = $('#jRole', b).value; e.company[cv.lang] = $('#jCo', b).value; e.city[cv.lang] = $('#jCity', b).value; e.from = $('#jFrom', b).value; e.to = $('#jTo', b).value; e.current = $('#jNow', b).checked; };
      const rerender = () => { sync(); const sc = b.parentElement.scrollTop; b.innerHTML = html(); b.parentElement.scrollTop = sc; wire(); };
      const wire = () => {
        $('#jNow', b).onchange = () => { $('#jTo', b).disabled = $('#jNow', b).checked; };
        $$('[data-tk]', b).forEach(x => x.onclick = () => { toggleIn(e.tasks, pool[+x.dataset.tk]); x.classList.toggle('on'); });
        $$('[data-tx]', b).forEach(x => x.onclick = () => { const it = extra[+x.dataset.tx]; toggleIn(e.tasks, it); x.classList.toggle('on'); });
        $('#jAdd', b).onclick = () => { const v = $('#jNew', b).value.trim(); if (!v) return; const o = textObj(cv, v); e.tasks.push(o); extra.push(o); rerender(); };
        $('#jSave', b).onclick = () => { sync(); done('save'); };
        if ($('#jDel', b)) $('#jDel', b).onclick = () => done('del');
      };
      wire();
    });
    if (res === 'save') { if (idx >= 0) cv.exp[idx] = e; else cv.exp.push(e); if (!cv.years && cv.exp.length) { /* keep user choice */ } }
    if (res === 'del') cv.exp.splice(idx, 1);
    if (res) { touch(cv); saveCvs(); keepScroll(() => viewBuilder(cv, step)); }
  }

  // step 3 — skills
  function stepSkills(cv) {
    const prof = LIB.byId(cv.prof);
    const pool = prof ? prof.skills : [];
    const own = cv.skills.filter(x => !inList(pool, x));
    return `<h2 class="q">${t('qSkills')}</h2><p class="qs">${t('qSkillsSub')}</p>
${pool.length ? `<h4 class="sub">${t('skillsProf')}</h4>` : ''}<div class="picks">${pool.map((x, i) => pickBtn(x, inList(cv.skills, x), `data-sk="${i}"`)).join('')}${own.map((x, i) => pickBtn(x, true, `data-so="${i}"`)).join('')}</div>
<div class="addrow"><input class="inp" id="skNew" placeholder="${t('addSkill')}"><button class="btn soft sm" id="skAdd">${t('addOwn')}</button></div>
<h4 class="sub">${LIB.isOffice(prof) ? t('readiness') : t('abilities')}</h4><p class="subs">${t('abilitiesSub')}</p><div class="picks list">${(LIB.isOffice(prof) ? LIB.officeAbilities : LIB.abilities).map((x, i) => pickBtn(x, inList(cv.abilities, x), `data-ab="${i}"`)).join('')}</div>
<h4 class="sub">${t('soft')}</h4><div class="picks">${LIB.soft.map((x, i) => pickBtn(x, inList(cv.soft, x), `data-sf="${i}"`)).join('')}</div>`;
  }
  function bindSkills(el, cv, step) {
    const prof = LIB.byId(cv.prof), pool = prof ? prof.skills : [];
    const own = cv.skills.filter(x => !inList(pool, x));
    $$('[data-sk]', el).forEach(b => b.onclick = () => { toggleIn(cv.skills, pool[+b.dataset.sk]); b.classList.toggle('on'); touch(cv); });
    $$('[data-so]', el).forEach(b => b.onclick = () => { toggleIn(cv.skills, own[+b.dataset.so]); b.classList.toggle('on'); touch(cv); });
    const abPool = LIB.isOffice(prof) ? LIB.officeAbilities : LIB.abilities;
    $$('[data-ab]', el).forEach(b => b.onclick = () => { toggleIn(cv.abilities, abPool[+b.dataset.ab]); b.classList.toggle('on'); touch(cv); });
    $$('[data-sf]', el).forEach(b => b.onclick = () => { toggleIn(cv.soft, LIB.soft[+b.dataset.sf]); b.classList.toggle('on'); touch(cv); });
    const add = () => { const v = $('#skNew').value.trim(); if (!v) return; cv.skills.push(textObj(cv, v)); touch(cv); keepScroll(() => viewBuilder(cv, step)); };
    $('#skAdd').onclick = add; $('#skNew').onkeydown = e => { if (e.key === 'Enter') add(); };
  }

  // step 4 — education & licences
  function stepEdu(cv) {
    const showRoutes = cv.licences.some(l => ['private', 'public', 'heavy', 'moto'].includes(l));
    return `<h2 class="q">${t('qEdu')}</h2>
<div class="picks">${LIB.eduLevels.map(l => `<button class="pick ${cv.edu.level === l.id ? 'on' : ''}" data-lv="${l.id}">${ic('check')}<span>${esc(lt(l.t))}</span></button>`).join('')}</div>
${cv.edu.level && cv.edu.level !== 'none' ? `<div style="margin-top:12px"><label class="field"><span>${t('school')}</span><input data-bindl="edu.school" value="${valL(cv, cv.edu.school)}"></label>
<div class="row2"><label class="field"><span>${t('major')}</span><input data-bindl="edu.major" value="${valL(cv, cv.edu.major)}"></label><label class="field"><span>${t('gradYear')}</span><input data-bind="edu.year" value="${esc(cv.edu.year)}" inputmode="numeric" maxlength="4"></label></div></div>` : ''}
<h4 class="sub">${t('licences')}</h4><div class="picks">${LIB.licences.map(l => `<button class="pick ${cv.licences.includes(l.id) ? 'on' : ''}" data-li="${l.id}">${ic('check')}<span>${esc(lt(l.t))}</span></button>`).join('')}</div>
${showRoutes ? `<h4 class="sub">${t('routes')}</h4><div class="picks">${LIB.cities.map((c, i) => pickBtn(c, inList(cv.routes, c), `data-rt="${i}"`)).join('')}</div>` : ''}
<h4 class="sub">${t('certs')}</h4><div class="picks">${cv.certs.map((c, i) => `<button class="pick on" data-ce="${i}">${ic('x')}<span>${esc(lt(c))}</span></button>`).join('')}</div>
<div class="addrow"><input class="inp" id="ceNew" placeholder="${t('certPh')}"><button class="btn soft sm" id="ceAdd">${t('addOwn')}</button></div>`;
  }
  function bindEdu(el, cv, step) {
    const re = () => keepScroll(() => viewBuilder(cv, step));
    $$('[data-lv]', el).forEach(b => b.onclick = () => { cv.edu.level = cv.edu.level === b.dataset.lv ? '' : b.dataset.lv; touch(cv); re(); });
    $$('[data-li]', el).forEach(b => b.onclick = () => { const i = cv.licences.indexOf(b.dataset.li); if (i >= 0) cv.licences.splice(i, 1); else cv.licences.push(b.dataset.li); touch(cv); re(); });
    $$('[data-rt]', el).forEach(b => b.onclick = () => { toggleIn(cv.routes, LIB.cities[+b.dataset.rt]); b.classList.toggle('on'); touch(cv); });
    $$('[data-ce]', el).forEach(b => b.onclick = () => { cv.certs.splice(+b.dataset.ce, 1); touch(cv); re(); });
    const add = () => { const v = $('#ceNew').value.trim(); if (!v) return; cv.certs.push(textObj(cv, v)); touch(cv); re(); };
    $('#ceAdd').onclick = add; $('#ceNew').onkeydown = e => { if (e.key === 'Enter') add(); };
  }

  // step 5 — languages
  function stepLangs(cv) {
    const rest = LIB.languages.filter(l => !cv.langs.some(x => same(x.name, l)));
    return `<h2 class="q">${t('qLangs')}</h2>
${cv.langs.map((l, i) => `<div class="card" style="margin-bottom:10px;display:flex;gap:10px;align-items:center"><b style="flex:1">${esc(lt(l.name))}</b>
<select class="inp" style="width:auto;height:42px" data-lvl="${i}">${LIB.levels.map(v => `<option value="${v.id}" ${l.level === v.id ? 'selected' : ''}>${esc(lt(v.t))}</option>`).join('')}</select>
<button class="ibtn" data-ld="${i}" aria-label="${t('del')}">${ic('trash')}</button></div>`).join('')}
<h4 class="sub">${t('addLang')}</h4><div class="picks">${rest.map(l => `<button class="pick" data-la="${LIB.languages.indexOf(l)}">${ic('plus')}<span>${esc(lt(l))}</span></button>`).join('')}</div>`;
  }
  function bindLangs(el, cv, step) {
    $$('[data-lvl]', el).forEach(s => s.onchange = () => { cv.langs[+s.dataset.lvl].level = s.value; touch(cv); });
    $$('[data-ld]', el).forEach(b => b.onclick = () => { cv.langs.splice(+b.dataset.ld, 1); touch(cv); keepScroll(() => viewBuilder(cv, step)); });
    $$('[data-la]', el).forEach(b => b.onclick = () => { const l = LIB.languages[+b.dataset.la]; cv.langs.push({ name: { ...l }, level: l.en === 'English' ? 'good' : 'basic' }); touch(cv); keepScroll(() => viewBuilder(cv, step)); });
  }

  // step 6 — profile summary
  function stepSum(cv) {
    const auto = LIB.summary(LIB.byId(cv.prof), (cv.p.title.ar || cv.p.title.en) ? cv.p.title : null, cv.years, cv.variant);
    return `<h2 class="q">${t('qSum')}</h2><p class="qs">${t('qSumSub')}</p>
${cv.summaryAuto ? `<div class="sumbox"><span class="lg">عربي</span><p dir="rtl">${esc(auto.ar)}</p></div><div class="sumbox"><span class="lg">ENGLISH</span><p dir="ltr">${esc(auto.en)}</p></div>
<div class="row2"><button class="btn soft" id="sAnother">${ic('spark')} ${t('another')}</button><button class="btn ghost" id="sMine">${ic('edit')} ${t('editMine')}</button></div>`
      : `<label class="field"><span>${cv.lang === 'ar' ? 'النبذة (عربي)' : 'Profile (English)'}</span><textarea data-bindl="summary" dir="${cv.lang === 'ar' ? 'rtl' : 'ltr'}">${valL(cv, cv.summary)}</textarea></label>
<button class="btn ghost block" id="sAuto">${t('backAuto')}</button>`}
<label class="toggle" style="margin-top:16px"><span>${t('refs')}</span><input type="checkbox" data-bind="refs" ${cv.refs ? 'checked' : ''}></label>`;
  }
  function bindSum(el, cv, step) {
    if ($('#sAnother')) $('#sAnother').onclick = () => { cv.variant = (cv.variant + 1) % 3; touch(cv); keepScroll(() => viewBuilder(cv, step)); };
    if ($('#sMine')) $('#sMine').onclick = () => { cv.summary = LIB.summary(LIB.byId(cv.prof), (cv.p.title.ar || cv.p.title.en) ? cv.p.title : null, cv.years, cv.variant); cv.summaryAuto = false; touch(cv); viewBuilder(cv, step); };
    if ($('#sAuto')) $('#sAuto').onclick = () => { cv.summaryAuto = true; touch(cv); viewBuilder(cv, step); };
  }

  // live preview (sheet)
  function renderPages(container, cv, lang, width) {
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-20000px;top:0;width:794px';
    document.body.appendChild(host);
    const pages = CV.paginate(host, cv, lang, { watermark: !PRO.isPro() });
    const k = width / CV.W;
    container.innerHTML = '';
    pages.forEach(pg => {
      const box = document.createElement('div'); box.className = 'pagebox';
      box.style.width = width + 'px'; box.style.height = Math.round(CV.H * k) + 'px';
      pg.style.transform = `scale(${k})`; box.appendChild(pg); container.appendChild(box);
    });
    host.remove();
    return pages.length;
  }
  function previewSheet(cv) {
    sheet(`<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px"><h3>${t('preview')}</h3><div class="seg" id="pvl"><button data-l="ar" class="${cv.lang === 'ar' ? 'on' : ''}">عربي</button><button data-l="en" class="${cv.lang === 'en' ? 'on' : ''}">English</button></div></div><div class="pages" id="pvPages"></div>`, b => {
      let lang = cv.lang;
      const draw = () => renderPages($('#pvPages', b), cv, lang, Math.min(b.clientWidth, 560));
      draw();
      $$('#pvl button', b).forEach(x => x.onclick = () => { lang = x.dataset.l; $$('#pvl button', b).forEach(y => y.classList.toggle('on', y === x)); draw(); });
    });
  }

  // ════════════════ EXPORT
  const rewardUntil = {}; // cv id → time until which exports are unlocked after an ad
  function viewExport(cv) {
    let lang = cv.xlang || cv.lang;
    const el = $('#view');
    const draw = () => {
      const missEn = CV.missing(cv, 'en').length, missAr = CV.missing(cv, 'ar').length;
      const miss = lang === 'en' ? missEn : missAr;
      el.innerHTML = `<div class="top"><button class="ibtn flip" id="xBack">${ic('back')}</button><h1>${t('xTitle')}</h1><button class="ibtn" id="xEdit" aria-label="${t('edit')}">${ic('edit')}</button></div>
<div class="xbar">
<div><div class="lbl">${t('cvLang')}</div><div class="xlang" id="xl"><button data-l="ar" class="${lang === 'ar' ? 'on' : ''}"><b>🇸🇦 ${t('xlAr')}</b><small>${t('xlArSub')}</small>${missAr ? `<span class="badge">${missAr}</span>` : ''}</button><button data-l="en" class="${lang === 'en' ? 'on' : ''}"><b>🇬🇧 ${t('xlEn')}</b><small>✨ ${t('xlEnSub')}</small>${missEn ? `<span class="badge">${missEn}</span>` : ''}</button></div></div>
${miss ? `<div class="info warn" style="margin:0;align-items:center"><span class="e">✍️</span><span style="flex:1">${lang === 'en' ? t('missingN', miss) : t('missingAr', miss)}</span><button class="btn sm primary" id="fill">${t('fillNow')}</button></div>` : ''}
<div><div class="lbl"><span>${t('template')} <small class="muted">(${Object.keys(CV.templates).length})</small></span><button class="linkb" id="allTpl">${t('allTemplates')} ${L() === 'en' ? '→' : '←'}</button></div>${tplStrip(cv)}</div>
<div><div class="lbl">${t('color')}</div><div class="swatches">${CV.accents.map(a => `<button style="background:${a}" class="${cv.accent === a ? 'on' : ''}" data-ac="${a}" aria-label="${a}"></button>`).join('')}</div></div>
${cv.p.photo ? `<div><div class="lbl">${t('photoShape')}</div><div class="seg full" id="xps">${[['circle', t('psCircle')], ['square', t('psSquare')], ['none', t('psNone')]].map(([v, n]) => `<button data-ps="${v}" class="${(cv.photoShape || 'circle') === v ? 'on' : ''}">${n}</button>`).join('')}</div></div>` : ''}
<div class="xacts"><button class="btn primary wide" id="xPdf">${ic('down')} ${t('download')}</button><button class="btn soft" id="xShare">${ic('share')} ${t('share')}</button><button class="btn soft" id="xCard">${ic('wa')} ${t('card')}</button><button class="btn soft" id="xCover">✉️ ${t('cover')}</button><button class="btn soft" id="xImg">${ic('image')} ${t('asImage')}</button><button class="btn ghost wide" id="xGroups">📣 ${t('postGroups')}</button><button class="btn gold wide" id="xJobs">🧑‍💼 ${t('postMyCv')}</button></div>
</div><div class="lbl"><span>${t('preview')}</span><span id="pgCount"></span></div><div class="pages" id="xPages"></div>`;
      const n = renderPages($('#xPages'), cv, lang, Math.min(el.clientWidth - 32, 560));
      if (!lockOf(cv.template)) prepareSoon(cv, lang, 'pdf');
      $('#pgCount').textContent = t('pages', n);
      $('#xBack').onclick = () => go('#home');
      $('#xEdit').onclick = () => go(`#b/${cv.id}/1`);
      $$('#xl button').forEach(b => b.onclick = () => { lang = cv.xlang = b.dataset.l; touch(cv); draw(); });
      const pick = async id => {
        const tp = CV.templates[id];
        if (lockOf(id)) { if (!(await unlockTemplate(id))) return; }
        cv.template = id; touch(cv); keepScroll(draw);
      };
      $$('[data-tpl]').forEach(b => b.onclick = () => pick(b.dataset.tpl));
      $$('[data-tc]').forEach(b => b.onclick = () => { tplCat = b.dataset.tc; keepScroll(draw); });
      $('#allTpl').onclick = async () => { const id = await tplGallery(cv, lang); if (id) pick(id); };
      fillThumbs($('#view'), cv, lang);
      const on = $('.tpl.on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
      $$('[data-ac]').forEach(b => b.onclick = () => { cv.accent = b.dataset.ac; touch(cv); keepScroll(draw); });
      $$('[data-ps]').forEach(b => b.onclick = () => { cv.photoShape = b.dataset.ps; touch(cv); keepScroll(draw); });
      if ($('#fill')) $('#fill').onclick = () => fillOther(cv, lang).then(draw);
      $('#xPdf').onclick = () => exportPdf(cv, lang, 'save');
      $('#xShare').onclick = () => exportPdf(cv, lang, 'share');
      $('#xGroups').onclick = () => exportPdf(cv, lang, 'groups');
      $('#xJobs').onclick = () => postToJobs(cv);
      $('#xCard').onclick = () => go(`#card/${cv.id}`);
      $('#xCover').onclick = () => go(`#cover/${cv.id}`);
      $('#xImg').onclick = () => exportImages(cv, lang);
    };
    draw();
  }
  // 0.6.4: "open" (tap a CV on the home screen) — the CV full-screen with zoom; download or edit from here
  let openZoom = 1;
  function viewOpen(cv) {
    const lang = cv.xlang || cv.lang, el = $('#view');
    const draw = () => {
      el.innerHTML = `<div class="top"><button class="ibtn flip" id="vBack">${ic('back')}</button><h1>${t('openCv')}</h1><span class="vz"><button class="ibtn" id="vOut" aria-label="-">−</button><button class="ibtn" id="vIn" aria-label="+">+</button></span></div>
<div class="vwrap"><div class="pages" id="vPages"></div></div>
<div class="vbar"><button class="btn primary" id="vPdf">${ic('down')} ${t('download')}</button><button class="btn soft" id="vEdit">${ic('edit')} ${t('edit')}</button></div>`;
      const fit = Math.min(el.clientWidth - 24, 640);
      renderPages($('#vPages'), cv, lang, Math.round(fit * openZoom));
      $('#vOut').disabled = openZoom <= 1; $('#vIn').disabled = openZoom >= 2.2;
      $('#vBack').onclick = () => history.length > 1 ? history.back() : go('#home');
      $('#vIn').onclick = () => { openZoom = Math.min(2.2, +(openZoom + 0.6).toFixed(1)); draw(); };
      $('#vOut').onclick = () => { openZoom = Math.max(1, +(openZoom - 0.6).toFixed(1)); draw(); };
      $('#vPdf').onclick = () => exportPdf(cv, lang, 'save');
      $('#vEdit').onclick = () => go(`#b/${cv.id}/1`);
      if (!lockOf(cv.template)) prepareSoon(cv, lang, 'pdf');
    };
    openZoom = 1; draw();
  }
  /* ── template picker v2: categories + real thumbnails drawn from the person's own CV */
  let tplCat = 'all';
  const thumbCache = new Map();
  function tplStrip(cv) {
    const ids = Object.keys(CV.templates).filter(id => tplCat === 'all' || CV.templates[id].cat === tplCat);
    return `<div class="tcats">${CV.CATS.map(([id, n]) => `<button data-tc="${id}" class="${tplCat === id ? 'on' : ''}">${esc(lt(n))}</button>`).join('')}</div>
<div class="tpls">${ids.map(id => tplTile(id, CV.templates[id], cv)).join('')}</div>`;
  }
  function thumbFor(cv, lang, id, w) {
    const key = [id, lang, cv.accent, cv.photoShape, cv.updated, w].join('|');
    let box = thumbCache.get(key);
    if (!box) {
      const host = document.createElement('div');
      host.style.cssText = 'position:fixed;left:-20000px;top:0;width:794px';
      document.body.appendChild(host);
      const pg = CV.paginate(host, Object.assign({}, cv, { template: id }), lang, { once: true })[0];
      const k = w / CV.W;
      box = document.createElement('div'); box.className = 'tthumb';
      box.style.width = w + 'px'; box.style.height = Math.round(CV.H * k) + 'px';
      pg.style.transform = `scale(${k})`; box.appendChild(pg); host.remove();
      if (thumbCache.size > 80) thumbCache.clear();
      thumbCache.set(key, box);
    }
    return box.cloneNode(true);
  }
  // one thumbnail at a time, so the screen stays responsive
  function fillThumbs(root, cv, lang) {
    const todo = $$('[data-thumb]', root).filter(m => !m.firstChild);
    const next = () => {
      const m = todo.shift(); if (!m || !m.isConnected) return;
      try { m.appendChild(thumbFor(cv, lang, m.dataset.thumb, +m.dataset.w || 90)); } catch (e) { console.warn(e); }
      setTimeout(next, 0);
    };
    setTimeout(next, 30);
  }
  function tplGallery(cv, lang) {
    let cat = tplCat;
    return sheet(`<h3>${t('allTemplates')}</h3><div class="tcats" id="gcats"></div><div class="tgal" id="tgal"></div>`, (b, done) => {
      const w = Math.floor((Math.min(b.clientWidth, 560) - 14) / 2);
      const draw = () => {
        $('#gcats', b).innerHTML = CV.CATS.map(([id, n]) => `<button data-c="${id}" class="${cat === id ? 'on' : ''}">${esc(lt(n))}</button>`).join('');
        const ids = Object.keys(CV.templates).filter(id => cat === 'all' || CV.templates[id].cat === cat);
        $('#tgal', b).innerHTML = ids.map(id => { const tp = CV.templates[id];
          return `<button class="gt ${cv.template === id ? 'on' : ''}" data-g="${id}"><div class="gthumb" data-thumb="${id}" data-w="${w}" style="height:${Math.round(w * CV.H / CV.W)}px"></div>${lockBadge(id)}<b>${esc(lt(tp.name))}</b></button>`; }).join('');
        $$('[data-c]', b).forEach(x => x.onclick = () => { cat = x.dataset.c; draw(); });
        $$('[data-g]', b).forEach(x => x.onclick = () => done(x.dataset.g));
        fillThumbs(b, cv, lang);
      };
      draw();
    });
  }
  function tplTile(id, tp, cv) {
    const a = cv.accent;
    const minis = {
      clean: `<i style="top:12px;inset-inline:10px;height:7px;background:#222;border-radius:2px;width:60%"></i><i style="top:24px;inset-inline:10px;height:4px;background:${a};width:40%;border-radius:2px"></i><i style="top:36px;inset-inline:10px;height:1px;background:#ccc"></i>${[46, 56, 66, 80, 90, 100].map(y => `<i style="top:${y}px;inset-inline:10px;height:3px;background:#e3e3e3;border-radius:2px"></i>`).join('')}`,
      modern: `<i style="top:0;bottom:0;inset-inline-start:0;width:32%;background:${a}"></i><i style="top:10px;inset-inline-start:7px;width:18px;height:18px;border-radius:50%;background:rgba(255,255,255,.6)"></i><i style="top:12px;inset-inline-start:40%;inset-inline-end:8px;height:6px;background:#222;border-radius:2px"></i>${[30, 40, 54, 64, 78, 88].map(y => `<i style="top:${y}px;inset-inline-start:40%;inset-inline-end:8px;height:3px;background:#e3e3e3;border-radius:2px"></i>`).join('')}`,
      craft: `<i style="top:0;inset-inline:0;height:34px;background:linear-gradient(120deg,${a},#999)"></i><i style="top:8px;inset-inline-end:6px;width:18px;height:18px;background:#fff;border-radius:3px"></i><i style="top:34px;inset-inline:0;height:9px;background:#eef"></i>${[52, 62, 72].map(y => `<i style="top:${y}px;inset-inline-start:8px;width:38%;height:3px;background:#e3e3e3;border-radius:2px"></i><i style="top:${y}px;inset-inline-end:8px;width:38%;height:3px;background:#e3e3e3;border-radius:2px"></i>`).join('')}${[86, 96].map(y => `<i style="top:${y}px;inset-inline:8px;height:3px;background:#e3e3e3;border-radius:2px"></i>`).join('')}`,
      fresh: `<i style="top:0;inset-inline:0;height:32px;background:#eef1fb"></i><i style="top:8px;inset-inline-start:8px;width:16px;height:16px;border-radius:50%;background:${a}"></i>${[44, 44, 44].map((y, i) => `<i style="top:44px;inset-inline-start:${8 + i * 28}px;width:24px;height:12px;background:#eef1fb;border-radius:3px"></i>`).join('')}${[66, 76, 90, 100].map(y => `<i style="top:${y}px;inset-inline:8px;height:3px;background:#e3e3e3;border-radius:2px"></i>`).join('')}`,
      elegant: `<i style="top:12px;left:30%;right:30%;height:7px;background:#222;border-radius:2px"></i><i style="top:24px;left:38%;right:38%;height:3px;background:#B08D3C"></i><i style="top:32px;left:20%;right:20%;height:3px;border-top:1px solid #B08D3C;border-bottom:1px solid #B08D3C"></i>${[48, 58, 72, 82, 96].map(y => `<i style="top:${y}px;inset-inline:12px;height:3px;background:#e3e3e3;border-radius:2px"></i>`).join('')}`,
      bold: `<i style="top:0;inset-inline:0;height:36px;background:#141824"></i><i style="top:8px;inset-inline-start:8px;width:20px;height:20px;border-radius:4px;background:${a}"></i>${[48, 58, 72, 82, 96].map(y => `<i style="top:${y}px;inset-inline-start:8px;width:3px;height:8px;background:${a}"></i><i style="top:${y + 2}px;inset-inline-start:15px;inset-inline-end:8px;height:3px;background:#e3e3e3;border-radius:2px"></i>`).join('')}`,
    };
    return `<button class="tpl ${cv.template === id ? 'on' : ''}" data-tpl="${id}"><div class="mini" data-thumb="${id}" data-w="90"></div>${lockBadge(id)}${esc(lt(tp.name))}</button>`;
  }
  /* Who may use which template:
     · the classic one (clean) is free, always: the basic CV never needs an ad
     · every other everyday template: one short ad, once, then it stays open
     · the luxury templates (at the end of the list): bought once, all of them together.
       Until Play billing is switched on in the Android app, they open with an ad there too. */
  const FREE_TPL = 'clean';
  function lockOf(id) {
    const tp = CV.templates[id]; if (!tp || id === FREE_TPL || PRO.isPro()) return null;
    if (tp.pro) return PRO.unlocked('luxe') || PRO.unlocked('tpl:' + id) ? null : 'buy';
    return PRO.unlocked('tpl:' + id) ? null : 'ad';
  }
  function lockBadge(id) {
    const tp = CV.templates[id], l = lockOf(id);
    if (tp.pro) return `<span class="lockb">${ic(l ? 'lock' : 'crown')} ${t('luxe')}</span>`;
    return l ? `<span class="lockb ad">▶ ${t('adBadge')}</span>` : '';
  }
  async function watchAdFor(id) {
    const r = await PRO.rewarded('template', adUi);
    if (r === 'nofill') { PRO.grant('tpl:' + id); toast(t('adNoFill')); return true; }
    if (r) { PRO.grant('tpl:' + id); toast(t('unlocked')); return true; }
    toast(t('adNotDone')); return false;
  }
  async function unlockTemplate(id) {
    const tp = CV.templates[id], l = lockOf(id);
    if (!l) return true;
    if (l === 'ad') {
      const v = await sheet(`<h3>${esc(lt(tp.name))}</h3><p class="muted small">${t('adOnce')}</p><div class="sbtns"><button class="btn gold block" data-v="ad">▶ ${t('unlockAdShort')}</button></div>`,
        (b, done) => $$('[data-v]', b).forEach(x => x.onclick = () => done(x.dataset.v)));
      return v === 'ad' ? watchAdFor(id) : false;
    }
    const billing = PRO.native() ? PRO.shop() : true;
    const v = await sheet(`<h3>👑 ${t('luxeTitle')}</h3><p class="muted small">${t('luxeBuyNote')}</p>
<div class="luxeprice"><b>${esc(lt(PRO.luxe.price))}</b><span>${t('luxeOnce')}</span></div>
<div class="sbtns"><button class="btn gold block" data-v="buy">${ic('crown')} ${t('luxeBuy')}</button>${!billing ? `<button class="btn ghost block" data-v="ad">▶ ${t('luxeAdNow')}</button>` : ''}</div>`,
      (b, done) => $$('[data-v]', b).forEach(x => x.onclick = () => done(x.dataset.v)));
    if (v === 'buy') { if (await PRO.buyLuxe({ toast: k => toast(t(k)) })) { toast(t('luxeOwned')); return true; } return false; }
    if (v === 'ad') return watchAdFor(id);
    return false;
  }
  // downloads are always free; the only ad in the app is the optional one that opens a premium template
  async function adGate() { return true; }

  // ════════════════ SAMPLES — every template, filled with a sample CV, so people can see what they get
  let sampleCache = null;
  function sampleCv() {
    if (sampleCv.lang === L() && sampleCache) return sampleCache;
    const P = LIB.P, cv = CV.blank();
    Object.assign(cv, { id: 'sample', updated: 1, lang: L(), template: 'clean', accent: '#1F3A8A', prof: 'accountant', years: 6, photoShape: 'circle' });
    const face = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#DCE3F2"/><circle cx="60" cy="47" r="22" fill="#9AA8C7"/><path d="M18 120c4-26 22-40 42-40s38 14 42 40z" fill="#9AA8C7"/></svg>');
    Object.assign(cv.p, { name: P('أحمد أحمد أحمد|Ahmed Ahmed Ahmed'), title: P('محاسب أول|Senior Accountant'), cc: '966', phone: '0551234567', wa: true,
      email: 'ahmed@example.com', city: P('الرياض|Riyadh'), nationality: P('سعودي|Saudi'), born: '1994', photo: face, residency: 'citizen', availability: 'employed' });
    cv.exp = [
      { role: P('محاسب أول|Senior Accountant'), company: P('شركة الأفق للتجارة|Al-Ufuq Trading Co.'), city: P('الرياض|Riyadh'), from: '2021', to: '', current: true,
        tasks: [P('إعداد القوائم المالية الشهرية والسنوية|Preparing monthly and annual financial statements'), P('متابعة الذمم المدينة والدائنة|Managing receivables and payables'), P('إعداد إقرارات ضريبة القيمة المضافة|Preparing VAT returns')] },
      { role: P('محاسب|Accountant'), company: P('مؤسسة البناء الحديث|Modern Building Est.'), city: P('جدة|Jeddah'), from: '2018', to: '2021', current: false,
        tasks: [P('تسجيل القيود اليومية|Recording daily journal entries'), P('مطابقة الحسابات البنكية|Bank reconciliations')] },
    ];
    cv.edu = { level: 'bachelor', school: P('جامعة الملك سعود|King Saud University'), major: P('المحاسبة|Accounting'), year: '2017' };
    cv.skills = [P('برنامج SAP|SAP'), P('Excel متقدم|Advanced Excel'), P('التقارير المالية|Financial reporting'), P('الزكاة والضريبة|Zakat and tax')];
    cv.soft = [P('الأمانة|Honest'), P('إدارة الوقت|Good time management'), P('العمل ضمن فريق|Team player')];
    cv.langs = [{ name: P('العربية|Arabic'), level: 'native' }, { name: P('الإنجليزية|English'), level: 'fluent' }];
    cv.certs = [P('شهادة SOCPA|SOCPA certificate')];
    sampleCv.lang = L(); sampleCache = cv;
    return cv;
  }
  let sampleCat = 'all';
  function viewSamples() {
    const cv = sampleCv(), lang = L(), el = $('#view');
    const draw = () => {
      const ids = Object.keys(CV.templates).filter(id => sampleCat === 'all' || CV.templates[id].cat === sampleCat);
      const w = Math.floor((Math.min(el.clientWidth, 600) - 32 - 14) / 2);
      el.innerHTML = `<div class="top"><button class="ibtn flip" id="smBack">${ic('back')}</button><h1>${t('samplesTitle')}</h1><span style="width:40px"></span></div>
<p class="muted small sintro">${t('samplesSub', Object.keys(CV.templates).length)}</p>
<div class="tcats">${CV.CATS.map(([id, n]) => `<button data-sc="${id}" class="${sampleCat === id ? 'on' : ''}">${esc(lt(n))}</button>`).join('')}</div>
<div class="tgal sgal">${ids.map(id => { const tp = CV.templates[id];
        return `<button class="gt" data-sg="${id}"><div class="gthumb" data-thumb="${id}" data-w="${w}" style="height:${Math.round(w * CV.H / CV.W)}px"></div>${lockBadge(id)}<b>${esc(lt(tp.name))}</b></button>`; }).join('')}</div>`;
      $('#smBack').onclick = () => history.length > 1 ? history.back() : go('#home');
      $$('[data-sc]', el).forEach(b => b.onclick = () => { sampleCat = b.dataset.sc; draw(); });
      $$('[data-sg]', el).forEach(b => b.onclick = () => sampleOpen(b.dataset.sg));
      fillThumbs(el, cv, lang);
    };
    draw();
  }
  async function sampleOpen(id, quick) {
    const tp = CV.templates[id], cv = sampleCv(), mine = latest();
    const locked = lockOf(id);
    const v = await sheet(`<h3>${esc(lt(tp.name))}${tp.pro ? ` <small class="goldt">${ic('crown')} ${t('luxe')}</small>` : ''}</h3>${quick ? '' : '<div class="sbig" id="sbig"></div>'}
${locked ? `<p class="muted small">${t('luxeNote')}</p>` : ''}
<div class="sbtns">${mine ? `<button class="btn primary block" data-v="mine">${t('useOnMine', esc(tx(mine.p.name, L()) || tx(mine.p.name, 'en') || tx(mine.p.name, 'ar') || t('untitled')))}</button>` : ''}
<button class="btn ${mine ? 'soft' : 'primary'} block" data-v="new">${ic('plus')} ${t('useForNew')}</button></div>`, (b, done) => {
      const w = Math.min(b.clientWidth, 340), box = $('#sbig', b);
      if (box) { box.style.width = w + 'px'; box.style.height = Math.round(w * CV.H / CV.W) + 'px';
      try { box.appendChild(thumbFor(cv, L(), id, w)); } catch (e) { console.warn(e); } }
      $$('[data-v]', b).forEach(x => x.onclick = () => done(x.dataset.v));
    });
    if (!v) return;
    if (lockOf(id)) { if (!(await unlockTemplate(id))) return; }
    if (v === 'mine' && mine) { mine.template = id; touch(mine); go(`#x/${mine.id}`); return; }
    const n = CV.blank(); n.lang = L(); n.template = id; cvs.push(n); saveCvs(); go(`#b/${n.id}/0`);
  }

  // ── gentle growth: one-time rating card after the 2nd successful export; share row in "More"
  function openStore() { const a = document.createElement('a'); a.href = STORE_URL; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); }
  function afterExport() {
    settings.exports = (settings.exports || 0) + 1; store('sirati.settings', settings);
    if (!STORE_LIVE || settings.rateShown || settings.exports < 2) return;
    const host = $('.xacts'); if (!host || $('#rateCard')) return;
    settings.rateShown = true; store('sirati.settings', settings);
    const c = document.createElement('div'); c.id = 'rateCard'; c.className = 'info'; c.style.alignItems = 'center';
    c.innerHTML = `<span class="e">⭐</span><span style="flex:1"><b>${t('rateQ')}</b><br><small>${t('rateSub')}</small></span><button class="btn sm primary" id="rateGo">${t('rateBtn')}</button><button class="ibtn" id="rateX" aria-label="${t('hideL')}">✕</button>`;
    host.after(c);
    $('#rateGo').onclick = () => { openStore(); c.remove(); };
    $('#rateX').onclick = () => c.remove();
  }
  async function shareApp() {
    const text = t('shareAppText') + '\n' + STORE_URL;
    if (isNative) { try { await plugin('Share').share({ title: t('appName'), text }); } catch (e) { } return; }
    if (navigator.share) { try { await navigator.share({ text }); } catch (e) { } return; }
    try { await navigator.clipboard.writeText(text); toast(t('linkCopied')); } catch (e) { }
  }
  async function exportPdf(cv, lang, mode) {
    const tp = CV.templates[cv.template];
    if (lockOf(cv.template)) { if (!(await unlockTemplate(cv.template))) return; }
    if (!(await adGate(cv))) return;
    let res;
    try { res = { blob: await ready(cv, lang, 'pdf') }; } catch (e) { toast('⚠️ ' + (e.message || e)); return; }
    const name = fileName(cv, lang, 'pdf');
    if (mode === 'save') { await saveFile(res.blob, name); return afterExport(); }
    if (mode === 'share') { await shareFiles([{ blob: res.blob, name }]); return afterExport(); }
    const txt = t('groupText', tx(cv.p.name, lang), CV.title(cv, lang), tx(cv.p.city, lang), CV.phoneShow(cv));
    if (L() !== lang) { /* the message follows the CV language */ }
    return shareFiles([{ blob: res.blob, name }], lang === 'en' ? I18N.en.groupText(tx(cv.p.name, 'en'), CV.title(cv, 'en'), tx(cv.p.city, 'en'), CV.phoneShow(cv)) : txt);
  }
  // quick fill: every text that exists in one language but not the other
  function fillOther(cv, lang) {
    const other = lang === 'en' ? 'ar' : 'en';
    const items = [];
    const add = (o, label) => { if (o && o[other] && !o[lang]) items.push({ o, label }); };
    add(cv.p.name, t('fName')); add(cv.p.title, t('fTitle')); add(cv.p.city, t('fCity')); add(cv.p.nationality, t('fNat'));
    if (!cv.summaryAuto) add(cv.summary, t('stSum'));
    cv.exp.forEach(e => { add(e.role, t('jobRole')); add(e.company, t('jobCompany')); add(e.city, t('jobCity')); e.tasks.forEach(x => add(x, '✓')); });
    [...cv.skills, ...cv.soft, ...cv.abilities].forEach(x => add(x, t('stSkills'))); cv.certs.forEach(x => add(x, t('certs')));
    add(cv.edu.school, t('school')); add(cv.edu.major, t('major'));
    return sheet(`<h3>${t('fillTitle')}</h3><p class="muted small">${lang === 'en' ? 'Write each item in English:' : 'اكتب كل عنصر بالعربي:'}</p>
${items.map((it, i) => `<label class="field"><span>${esc(it.label)} <em>— ${esc(it.o[other])}</em></span><input data-fi="${i}" dir="${lang === 'en' ? 'ltr' : 'rtl'}" value=""></label>`).join('')}
<div class="sbtns"><button class="btn primary block" id="fiOk">${t('done')}</button></div>`, (b, done) => {
      $('#fiOk', b).onclick = () => { $$('[data-fi]', b).forEach(i => { const v = i.value.trim(); if (v) items[+i.dataset.fi].o[lang] = v; }); touch(cv); saveCvs(); done(true); };
    });
  }

  async function exportImages(cv, lang) {
    if (!(await adGate(cv))) return;
    busy(true, t('building'));
    let imgs;
    try { imgs = await EXPORT.pageImages(cv, lang); } catch (e) { busy(false); toast('⚠️ ' + (e.message || e)); return; } finally { busy(false); }
    const base = fileName(cv, lang, 'jpg').replace(/\.jpg$/, '');
    const files = imgs.map((b, i) => ({ blob: b, name: base + (imgs.length > 1 ? '_' + (i + 1) : '') + '.jpg' }));
    if (isNative) { for (const f of files) await saveFile(f.blob, f.name); return; }
    if (navigator.share) return shareFiles(files);
    files.forEach((f, i) => setTimeout(() => download(f.blob, f.name), i * 400)); toast(t('savedPdf'));
  }

  // ════════════════ COVER LETTER
  function viewCover(cv) {
    const el = $('#view');
    if (!cv) { el.innerHTML = `<div class="top"><button class="ibtn flip" id="cBack">${ic('back')}</button><h1>${t('cover')}</h1></div><div class="card empty"><span class="em">✉️</span>${t('needCv')}<div style="margin-top:14px"><button class="btn primary" id="cNew">${ic('plus')} ${t('startNow')}</button></div></div>`; $('#cBack').onclick = () => history.length > 1 ? history.back() : go('#home'); $('#cNew').onclick = newCv; return; }
    let lang = cv.xlang || cv.lang;
    const opt = { company: cv.coverCo || '', role: '' };
    const draw = () => {
      el.innerHTML = `<div class="top"><button class="ibtn flip" id="cBack">${ic('back')}</button><h1>${t('cover')}</h1></div><p class="qs">${t('coverIntro')}</p>
<div class="seg full" id="cl" style="margin-bottom:14px"><button data-l="ar" class="${lang === 'ar' ? 'on' : ''}">${t('arabic')}</button><button data-l="en" class="${lang === 'en' ? 'on' : ''}">${t('english')}</button></div>
<label class="field"><span>${t('coverCo')} <em>(${t('optional')})</em></span><input id="cCo" value="${esc(opt.company)}" dir="${lang === 'en' ? 'ltr' : 'rtl'}" placeholder="${lang === 'en' ? 'e.g. Al Bina Contracting' : 'مثال: شركة البناء الحديث'}"></label>
<label class="field"><span>${t('coverRole')}</span><input id="cRole" value="${esc(opt.role || CV.title(cv, lang))}" dir="${lang === 'en' ? 'ltr' : 'rtl'}"></label>
<div class="xacts" style="margin-bottom:18px"><button class="btn primary wide" id="cPdf">${ic('down')} ${t('download')}</button><button class="btn soft" id="cCopy">${ic('copy')} ${t('copyText')}</button><button class="btn soft" id="cShare">${ic('share')} ${t('share')}</button></div>
<div class="lbl"><span>${t('preview')}</span></div><div class="pages" id="cPages"></div>`;
      const box = $('#cPages'), w = Math.min(el.clientWidth - 32, 560), k = w / CV.W;
      const pb = document.createElement('div'); pb.className = 'pagebox'; pb.style.width = w + 'px'; pb.style.height = Math.round(CV.H * k) + 'px';
      const pg = CV.letterPage(cv, lang, opt); pg.style.transform = `scale(${k})`; pb.appendChild(pg); box.appendChild(pb);
      $('#cBack').onclick = () => history.length > 1 ? history.back() : go('#home');
      $$('#cl button').forEach(b => b.onclick = () => { lang = b.dataset.l; opt.role = ''; draw(); });
      const upd = () => { opt.company = $('#cCo').value.trim(); opt.role = $('#cRole').value.trim(); cv.coverCo = opt.company; touch(cv); const np = CV.letterPage(cv, lang, opt); np.style.transform = `scale(${k})`; pb.replaceChild(np, pb.firstChild); };
      $('#cCo').addEventListener('input', upd); $('#cRole').addEventListener('input', upd);
      const name = () => fileName(cv, lang, 'pdf').replace(lang === 'en' ? '_CV.' : '_سيرة.', lang === 'en' ? '_Cover_Letter.' : '_خطاب_تقديم.');
      const make = async () => { if (!(await adGate(cv))) return null; busy(true, t('building')); try { return await EXPORT.letterPdf(cv, lang, opt); } catch (e) { toast('⚠️'); return null; } finally { busy(false); } };
      $('#cPdf').onclick = async () => { const b = await make(); if (b) saveFile(b, name()); };
      $('#cShare').onclick = async () => { const b = await make(); if (b) shareFiles([{ blob: b, name: name() }]); };
      $('#cCopy').onclick = async () => {
        if (!(await adGate(cv))) return;
        const txt = CV.letterPlain(cv, lang, opt);
        try { await navigator.clipboard.writeText(txt); toast(t('copied')); } catch (e) { sheet(`<h3>${t('copyText')}</h3><textarea class="inp" style="height:300px;padding:12px" readonly>${esc(txt)}</textarea>`); }
      };
    };
    draw();
  }

  // ════════════════ INTERVIEW QUESTIONS
  let ivCat = null;
  function viewInterview() {
    const el = $('#view');
    if (ivCat === null) { const c = latest(), p = c && LIB.byId(c.prof); ivCat = p ? p.cat : ''; }
    const qa = (x, i, pre) => `<details class="scam"><summary><span class="si">${pre}${i + 1}</span><span>${esc(lt(x.q))}</span>${ic('chev')}</summary><div class="body"><h5>${t('modelAnswer')}</h5><p>${esc(lt(x.a))}</p>${x.tip ? `<h5>${t('tip')}</h5><p><b>${esc(lt(x.tip))}</b></p>` : ''}</div></details>`;
    const cat = LIB.cats.find(c => c.id === ivCat);
    el.innerHTML = `<div class="top"><button class="ibtn flip" id="iBack">${ic('back')}</button><h1>${t('interview')}</h1></div><p class="qs">${t('interviewIntro')}</p>
<section class="sect" style="margin-top:6px"><h3>✨ ${t('ivTips')}</h3><div class="golden">${INTERVIEW.tips.map(g => `<div class="gold-card"><span class="gi">${g.icon}</span><b>${esc(lt(g.t))}</b><p>${esc(lt(g.d))}</p></div>`).join('')}</div></section>
<section class="sect"><h3>💬 ${t('ivGeneral')}</h3>${INTERVIEW.general.map((x, i) => qa(x, i, '')).join('')}</section>
<section class="sect"><h3>🎯 ${t('ivTrade')}</h3><div class="cats">${LIB.cats.map(c => `<button data-c="${c.id}" class="${ivCat === c.id ? 'on' : ''}"><span>${c.icon}</span>${esc(lt(c.name))}</button>`).join('')}</div>
${cat ? (INTERVIEW.byCat[cat.id] || []).map((x, i) => qa(x, i, '')).join('') : `<p class="muted small">${t('ivPick')}</p>`}</section>`;
    $('#iBack').onclick = () => history.length > 1 ? history.back() : go('#home');
    $$('.cats button', el).forEach(b => b.onclick = () => { ivCat = b.dataset.c; keepScroll(viewInterview); });
  }

  // ════════════════ WHATSAPP CARD
  function viewCard(cv) {
    const el = $('#view');
    if (!cv) { el.innerHTML = `<div class="top"><button class="ibtn flip" id="cBack">${ic('back')}</button><h1>${t('cardTitle')}</h1></div><div class="card empty"><span class="em">🪪</span>${t('needCv')}<div style="margin-top:14px"><button class="btn primary" id="cNew">${ic('plus')} ${t('startNow')}</button></div></div>`; $('#cBack').onclick = () => history.length > 1 ? history.back() : go('#home'); $('#cNew').onclick = newCv; return; }
    let lang = cv.xlang || cv.lang;
    const draw = () => {
      el.innerHTML = `<div class="top"><button class="ibtn flip" id="cBack">${ic('back')}</button><h1>${t('cardTitle')}</h1></div><p class="qs">${t('cardSub')}</p>
<div class="seg full" id="cl" style="margin-bottom:14px"><button data-l="ar" class="${lang === 'ar' ? 'on' : ''}">${t('arabic')}</button><button data-l="en" class="${lang === 'en' ? 'on' : ''}">${t('english')}</button></div>
${CV.phoneShow(cv) ? '' : `<div class="info warn"><span class="e">📱</span><span>${t('needPhone')}</span></div>`}
<div class="cardprev" id="cprev"></div>
<div class="xacts"><button class="btn primary" id="cShare">${ic('share')} ${t('shareImage')}</button><button class="btn soft" id="cSave">${ic('down')} ${t('saveImage')}</button></div>
<div class="swatches" style="margin-top:16px;justify-content:center">${CV.accents.map(a => `<button style="background:${a}" class="${cv.accent === a ? 'on' : ''}" data-ac="${a}"></button>`).join('')}</div>`;
      const w = Math.min(el.clientWidth - 32, 420), k = w / 1080, box = $('#cprev');
      box.style.width = w + 'px'; box.style.height = Math.round(1350 * k) + 'px';
      box.innerHTML = `<style>${EXPORT.CARD_CSS}</style>` + EXPORT.cardHtml(cv, lang);
      $('.wcd', box).style.transform = `scale(${k})`;
      $('#cBack').onclick = () => history.length > 1 ? history.back() : go('#home');
      $$('#cl button').forEach(b => b.onclick = () => { lang = b.dataset.l; draw(); });
      $$('[data-ac]').forEach(b => b.onclick = () => { cv.accent = b.dataset.ac; touch(cv); draw(); });
      prepareSoon(cv, lang, 'card');
      const make = () => ready(cv, lang, 'card');
      $('#cShare').onclick = async () => { const b = await make(); shareFiles([{ blob: b, name: fileName(cv, lang, 'png') }], lang === 'en' ? I18N.en.groupText(tx(cv.p.name, 'en'), CV.title(cv, 'en'), tx(cv.p.city, 'en'), CV.phoneShow(cv)) : I18N.ar.groupText(tx(cv.p.name, 'ar'), CV.title(cv, 'ar'), tx(cv.p.city, 'ar'), CV.phoneShow(cv))); };
      $('#cSave').onclick = async () => { const b = await make(); saveFile(b, fileName(cv, lang, 'png')); };
    };
    draw();
  }

  // ════════════════ JOBS
  // «Show my CV in the jobs section»: the CV's card goes to the top of the workers list
  async function postToJobs(cv) {
    const ok = await sheet(`<h3>🧑‍💼 ${t('postMyCv')}</h3><p class="muted small">${t('postMyCvNote')}</p><div class="sbtns"><button class="btn primary block" data-v="1">${t('postMyCvGo')}</button></div>`, (b, done) => $$('[data-v]', b).forEach(x => x.onclick = () => done(true)));
    if (!ok) return;
    const P2 = o => ({ ar: tx(o, 'ar') || tx(o, 'en'), en: tx(o, 'en') || tx(o, 'ar') });
    JOBS.setMyWorker({ cv: cv.id, prof: cv.prof, name: P2(cv.p.name), title: { ar: CV.title(cv, 'ar') || CV.title(cv, 'en'), en: CV.title(cv, 'en') || CV.title(cv, 'ar') }, city: P2(cv.p.city), years: cv.years || 0, avail: cv.p.availability, phone: CV.phoneShow(cv) });
    jobsSeg = 'workers'; toast(t('meAdded')); go('#jobs');
  }
  async function viewJobs() {
    const el = $('#view');
    const seg = `<div class="seg full" id="jseg" style="margin-bottom:14px"><button data-s="jobs" class="${jobsSeg === 'jobs' ? 'on' : ''}">${t('segJobs')}</button><button data-s="workers" class="${jobsSeg === 'workers' ? 'on' : ''}">${t('segWorkers')}</button><button data-s="post" class="${jobsSeg === 'post' ? 'on' : ''}">${t('segPost')}</button></div>`;
    let body = '';
    if (jobsSeg === 'jobs') {
      const list = (await JOBS.source.list()).filter(j => !jobsCat || j.cat === jobsCat);
      body = `<div class="cats"><button data-c="" class="${!jobsCat ? 'on' : ''}">${t('allCats')}</button>${LIB.cats.map(c => `<button data-c="${c.id}" class="${jobsCat === c.id ? 'on' : ''}"><span>${c.icon}</span>${esc(lt(c.name))}</button>`).join('')}</div>${list.map(jobCard).join('') || `<div class="card empty">—</div>`}`;
    } else if (jobsSeg === 'workers') {
      const me = JOBS.myWorker(), meCv = me && cvs.find(c => c.id === me.cv);
      const meCard = me ? (() => { const p = LIB.byId(me.prof) || { icon: '🧑‍💼', title: me.title }; const av = LIB.availability.find(a => a.id === me.avail); return `<div class="card wcard me"><span class="ji">${p.icon}</span><div><h4>${esc(lt(me.name))} <span class="youb">${t('you')}</span></h4><p>${esc(lt(me.title))}${lt(me.city) ? ' · ' + esc(lt(me.city)) : ''}${me.years ? ' · ' + t('yearsExp', LIB.yearsText(me.years, L())) : ''}</p>${av ? `<span class="av">${esc(lt(av.t))}</span>` : ''}<p class="small muted" style="margin-top:6px">${t('meLocal')}</p></div><div class="mecol">${meCv ? `<button class="btn soft sm" data-mecv="${meCv.id}">${ic('eye')}</button>` : ''}<button class="ibtn" id="meRm" aria-label="${t('remove')}">${ic('trash')}</button></div></div>`; })() : '';
      body = `<p class="qs">${t('workersSub')}</p>${meCard}${me ? '' : `<div class="card" style="margin-bottom:14px;background:var(--primary-soft);box-shadow:none"><b>🪪 ${t('addMyCard')}</b><p class="small muted" style="margin:4px 0 10px">${t('addMyCardSub2')}</p><button class="btn primary sm" id="meAdd">${ic('plus')} ${t('postMyCv')}</button> <button class="btn soft sm" id="myCard">${ic('wa')} ${t('card')}</button></div>`}
${JOBS.workers.map(w => { const p = LIB.byId(w.prof); const av = LIB.availability.find(a => a.id === w.avail); return `<div class="card wcard"><span class="ji">${p.icon}</span><div><h4>${esc(lt(w.name))}</h4><p>${esc(lt(p.title))} · ${esc(lt(w.city))} · ${t('yearsExp', LIB.yearsText(w.years, L()))}</p>${av ? `<span class="av">${esc(lt(av.t))}</span>` : ''}</div><button class="btn soft sm" data-sample="1">${ic('wa')}</button></div>`; }).join('')}`;
    } else {
      const mine = JOBS.mine();
      body = `<h2 class="q">${t('postTitle')}</h2><p class="qs">${t('postSub')}</p>
<label class="field"><span>${t('pTitle')}</span><input id="pT" placeholder="${L() === 'ar' ? 'مثال: مطلوب مبلّط' : 'e.g. Tiler needed'}"></label>
<div class="row2"><label class="field"><span>${t('pCity')}</span><input id="pC"></label><label class="field"><span>${t('pSalary')}</span><input id="pS"></label></div>
<div class="field"><span>${t('pPerks')}</span><div class="picks">${Object.entries(JOBS.perks).map(([k, v]) => `<button class="pick" data-pk="${k}">${ic('check')}<span>${esc(lt(v))}</span></button>`).join('')}</div></div>
<label class="field"><span>${t('pDesc')}</span><textarea id="pD"></textarea></label><div id="pWarn"></div>
<label class="field"><span>${t('pPhone')}</span><input id="pP" inputmode="tel" dir="ltr"></label>
<label class="toggle"><span class="small">${t('pPledge')}</span><input type="checkbox" id="pOk"></label>
<button class="btn primary block" id="pSave">${t('pSave')}</button>
${mine.length ? `<h4 class="sub" style="margin-top:26px">${t('myPosts')}</h4>${mine.map(m => `<div class="card job"><div class="jh"><div><h4>${esc(lt(m.title))}</h4><p>${esc(lt(m.city))} · ${t('localOnly')}</p></div><button class="ibtn" data-rm="${m.id}">${ic('trash')}</button></div></div>`).join('')}` : ''}`;
    }
    el.innerHTML = `<div class="top"><h1>${t('jobsTitle')}</h1></div><div class="notice"><span>🚧</span><span>${t('jobsBeta')}</span></div>${seg}${body}`;
    $$('#jseg button').forEach(b => b.onclick = () => { jobsSeg = b.dataset.s; viewJobs(); });
    $$('.cats button', el).forEach(b => b.onclick = () => { jobsCat = b.dataset.c; viewJobs(); });
    $$('[data-contact]', el).forEach(b => b.onclick = async () => { if (!jobsSeen) { const ok = await safetyGate(); if (!ok) return; jobsSeen = true; } toast(t('sampleOnly')); });
    $$('[data-report]', el).forEach(b => b.onclick = () => toast(t('reported')));
    $$('[data-sample]', el).forEach(b => b.onclick = () => toast(t('sampleOnly')));
    if ($('#myCard')) $('#myCard').onclick = () => go('#card');
    if ($('#meAdd')) $('#meAdd').onclick = () => { const c = latest(); if (!c) return newCv(); postToJobs(c); };
    if ($('#meRm')) $('#meRm').onclick = () => { JOBS.removeMyWorker(); toast(t('meRemoved')); viewJobs(); };
    $$('[data-mecv]', el).forEach(b => b.onclick = () => go(`#x/${b.dataset.mecv}`));
    if (jobsSeg === 'post') {
      const perks = new Set();
      $$('[data-pk]', el).forEach(b => b.onclick = () => { b.classList.toggle('on'); perks.has(b.dataset.pk) ? perks.delete(b.dataset.pk) : perks.add(b.dataset.pk); });
      const warn = () => { const r = SAFETY.check($('#pD').value + ' ' + $('#pT').value); $('#pWarn').innerHTML = r && r.hits.length ? `<div class="info danger"><span class="e">⛔</span><span>${t('pWarn')}<br>${r.hits.map(h => '• ' + esc(lt(h.t))).join('<br>')}</span></div>` : ''; return r; };
      $('#pD').addEventListener('input', warn); $('#pT').addEventListener('input', warn);
      $('#pSave').onclick = () => {
        const title = $('#pT').value.trim(), city = $('#pC').value.trim();
        if (!title || !city || !$('#pOk').checked) return toast(t('pNeed'));
        const r = warn(); if (r && r.level === 'danger') return;
        const o = s => L() === 'en' ? { ar: s, en: s } : { ar: s, en: s };
        JOBS.addPost({ title: o(title), city: o(city), company: o(L() === 'ar' ? 'إعلاني' : 'My listing'), salary: o($('#pS').value.trim() || '—'), desc: o($('#pD').value.trim()), phone: $('#pP').value.trim(), perks: [...perks], cat: '' });
        toast(t('pSaved')); viewJobs();
      };
      $$('[data-rm]', el).forEach(b => b.onclick = () => { JOBS.removePost(b.dataset.rm); viewJobs(); });
    }
  }
  function jobCard(j) {
    const p = LIB.byId(j.prof), r = SAFETY.check(lt(j.desc) + ' ' + lt(j.title) + ' ' + lt(j.salary));
    const flags = r && (r.level === 'danger' || r.level === 'warn') ? r.hits : [];
    return `<div class="card jcard"><div class="jt"><span class="ji">${p ? p.icon : (j.scamDemo ? '❓' : '💼')}</span><div style="flex:1;min-width:0"><h4>${esc(lt(j.title))}</h4><div class="co">${esc(lt(j.company))} · ${esc(lt(j.city))}</div></div></div>
<div class="tags"><span class="tag money">${esc(lt(j.salary))}</span>${(j.perks || []).map(k => `<span class="tag">${esc(lt(JOBS.perks[k]))}</span>`).join('')}</div>
${lt(j.desc) ? `<p class="desc">${esc(lt(j.desc))}</p>` : ''}
${flags.length ? `<div class="flags"><b>${ic('alert')} ${t('scamFlags')}</b><ul>${flags.map(h => `<li>${esc(lt(h.t))}</li>`).join('')}</ul></div>` : ''}
<div class="jf"><span class="ago">${ago(j.time)}</span><button class="btn ghost sm" data-report="${j.id}">${ic('flag')} ${t('report')}</button><button class="btn primary sm" data-contact="${j.id}">${ic('wa')} ${t('contact')}</button></div></div>`;
  }
  function safetyGate() {
    return sheet(`<h3>🛡️ ${t('beforeContact')}</h3><div class="picks list" style="margin-top:12px">${t('beforeContactList').map(s => `<div class="pick on" style="cursor:default">${ic('check')}<span>${esc(s)}</span></div>`).join('')}</div><div class="sbtns"><button class="btn primary block" data-v="1">${t('iUnderstand')}</button></div>`,
      (b, done) => $('[data-v]', b).onclick = () => done(true));
  }

  // ════════════════ SAFETY
  const EXAMPLES = [
    'مرحبا، تم قبولك في وظيفة مندوب براتب 9000 ريال بدون خبرة. ادفع رسوم التسجيل 150 ريال على حساب شخصي وأرسل رمز التحقق الذي سيصلك لإكمال التوظيف. العدد محدود!',
    'شركة مقاولات تطلب مبلّطين خبرة 3 سنوات في الرياض، الراتب 4000 + سكن، عقد موثق في منصة قوى، المقابلة في مقر الشركة بحي السلي.',
  ];
  function viewSafety(focusChecker) {
    const el = $('#view');
    el.innerHTML = `<div class="top">${focusChecker ? `<button class="ibtn flip" id="sBack">${ic('back')}</button>` : ''}<h1>${focusChecker ? t('checkerTitle') : t('tabSafety')}</h1></div>
${focusChecker ? '' : `<section class="shero"><h2>🛡️ ${t('safetyTitle')}</h2><p>${t('safetySub')}</p></section>
<section class="sect"><div class="card list"><button class="li" data-go="#check"><span class="lic">🕵️</span><div>${t('toolCheck')}<small>${t('toolCheckSub')}</small></div>${ic('chev', 'flip')}</button></div></section>`}
${focusChecker ? `<section class="sect"><div class="card checker"><h3 style="font-size:17px;margin-bottom:4px">🕵️ ${t('checkerTitle')}</h3><p class="muted small" style="margin:0 0 10px">${t('checkerSub')}</p>
<textarea id="ckT" placeholder="${t('checkerPh')}"></textarea><div class="row"><button class="btn primary" id="ckGo">${t('analyze')}</button><button class="btn soft" id="ckEx">${t('tryExample')}</button><button class="btn ghost" id="ckClr">${t('clear')}</button></div><div id="ckR"></div></div></section>
<section class="sect"><button class="btn soft block" data-go="#safety">🛡️ ${t('readGuide')}</button></section>` : ''}
${focusChecker ? '' : `<section class="sect"><h3>⭐ ${t('golden')}</h3><div class="golden">${SAFETY.golden.map(g => `<div class="gold-card"><span class="gi">${g.icon}</span><b>${esc(lt(g.t))}</b><p>${esc(lt(g.d))}</p></div>`).join('')}</div></section>
<section class="sect"><h3>🚨 ${t('scams')}</h3>${SAFETY.scams.map(s => `<details class="scam"><summary><span class="si">${s.icon}</span><span>${esc(lt(s.t))}</span>${ic('chev')}</summary><div class="body"><h5>${t('what')}</h5><p>${esc(lt(s.what))}</p><h5>${t('signs')}</h5><p>${esc(lt(s.signs))}</p><h5>${t('todo')}</h5><p><b>${esc(lt(s.todo))}</b></p></div></details>`).join('')}</section>
<section class="sect"><h3>📞 ${t('help')}</h3><div class="card">${SAFETY.help.map(hp => `<div class="helprow"><div><b>${esc(lt(hp.t))}</b><span>${esc(lt(hp.d))}</span></div><span class="v">${esc(typeof hp.v === 'string' ? hp.v : lt(hp.v))}</span></div>`).join('')}</div>
<button class="btn soft block" id="shareTips" style="margin-top:14px">${ic('share')} ${t('shareTips')}</button></section>`}`;
    $$('[data-go]', el).forEach(b => b.onclick = () => go(b.dataset.go));
    if ($('#sBack')) $('#sBack').onclick = () => history.length > 1 ? history.back() : go('#home');
    let ex = 0;
    const run = () => {
      const r = SAFETY.check($('#ckT').value), box = $('#ckR');
      if (!r) { box.innerHTML = `<p class="muted small" style="margin-top:10px">${t('tooShort')}</p>`; return; }
      const meta = { danger: ['lvDanger', '#B91C1C', 100, '⛔'], warn: ['lvWarn', '#B45309', 66, '⚠️'], check: ['lvCheck', '#1E3A8A', 36, '🔎'], ok: ['lvOk', '#15803D', 8, '✅'] }[r.level];
      box.innerHTML = `<div class="result ${r.level}"><h4>${meta[3]} ${t(meta[0])}</h4><div class="meter"><i style="width:${meta[2]}%;background:${meta[1]}"></i></div>
${r.hits.map(h => `<div class="flag"><b>${esc(lt(h.t))}</b><p>${esc(lt(h.d))}</p></div>`).join('')}
${r.good.map(g => `<div class="flag"><b>👍 ${t('goodSign')}: ${esc(lt(g.t))}</b></div>`).join('')}
${r.level === 'ok' ? `<p class="small" style="margin:6px 0 0">${t('okNote')}</p>` : ''}</div>`;
    };
    if (focusChecker) {
      $('#ckGo').onclick = run;
      $('#ckEx').onclick = () => { $('#ckT').value = EXAMPLES[ex % EXAMPLES.length]; ex++; run(); };
      $('#ckClr').onclick = () => { $('#ckT').value = ''; $('#ckR').innerHTML = ''; };
    }
    if ($('#shareTips')) $('#shareTips').onclick = async () => { const text = t('tipsText'); if (navigator.share) { try { await navigator.share({ text }); } catch (e) { /* */ } } else { try { await navigator.clipboard.writeText(text); toast('✓'); } catch (e) { /* */ } } };
    if (focusChecker) setTimeout(() => $('#ckT').focus(), 50);
  }

  // ════════════════ MORE & PRO
  function viewMore() {
    const el = $('#view');
    el.innerHTML = `<div class="top"><h1>${t('moreTitle')}</h1></div>
${PRO.shop() ? `<section class="procard"><div class="crown">${ic('crown')}</div><h2>${PRO.isPro() ? t('proActive') : t('proTitle')}</h2><p>${t('proSub')}</p><button class="btn gold" id="mPro">${ic('spark')} ${t('proTitle')}</button></section>` : ''}
<section class="sect"><h3>${t('tools')}</h3><div class="list">
<button class="li" data-go="#card"><span class="lic">${ic('wa')}</span><div>${t('toolCard')}<small>${t('toolCardSub')}</small></div>${ic('chev', 'flip')}</button>
<button class="li" data-go="#cover"><span class="lic">✉️</span><div>${t('cover')}<small>${t('coverSub')}</small></div>${ic('chev', 'flip')}</button>
<button class="li" data-go="#interview"><span class="lic">💬</span><div>${t('interview')}<small>${t('interviewSub')}</small></div>${ic('chev', 'flip')}</button>
${STORE_LIVE ? `<button class="li" id="mShareApp"><span class="lic">🤝</span><div>${t('shareApp')}<small>${t('shareAppSub')}</small></div>${ic('chev', 'flip')}</button>` : ''}</div></section>
<section class="sect"><h3>${t('settings')}</h3><div class="list">
<div class="li"><span class="lic">${ic('globe')}</span><div>${t('uiLang')}</div><div class="seg" id="sLang"><button data-l="ar" class="${L() === 'ar' ? 'on' : ''}">عربي</button><button data-l="en" class="${L() === 'en' ? 'on' : ''}">English</button></div></div>
<div class="li"><span class="lic">${ic('moon')}</span><div>${t('theme')}</div><select class="inp" id="sTheme" style="width:auto;height:40px"><option value="system">${t('themeSystem')}</option><option value="light">${t('themeLight')}</option><option value="dark">${t('themeDark')}</option></select></div>
<div class="li"><span class="lic">${ic('shield')}</span><div>${t('privacy')}<small>${t('privacyText')}</small></div></div>
<div class="li"><span class="lic">${ic('spark')}</span><div>${t('about')}<small>${t('version')} ${VERSION}</small></div></div>
${PRO.native() ? '' : `<label class="li"><span class="lic">🧪</span><div class="small">${t('demoPro')}</div><span class="toggle" style="margin:0;padding:0;border:0;background:none"><input type="checkbox" id="sDemo" ${PRO.isPro() ? 'checked' : ''}></span></label>`}
</div></section><p class="maker"><span>${t('madeBy')}</span></p>`;
    if ($('#mPro')) $('#mPro').onclick = () => go('#pro');
    if ($('#mShareApp')) $('#mShareApp').onclick = shareApp;
    $$('[data-go]', el).forEach(b => b.onclick = () => go(b.dataset.go));
    $$('[data-soon]', el).forEach(b => b.onclick = () => toast(t('comingSoon')));
    $$('#sLang button').forEach(b => b.onclick = () => { settings.ui = b.dataset.l; store('sirati.settings', settings); applySettings(); viewMore(); });
    $('#sTheme').value = settings.theme;
    $('#sTheme').onchange = e => { settings.theme = e.target.value; store('sirati.settings', settings); applySettings(); };
    if ($('#sDemo')) $('#sDemo').onchange = () => { PRO.demoToggle(); viewMore(); };
  }
  function viewPro() {
    const el = $('#view'); let plan = 'year';
    const draw = () => {
      el.innerHTML = `<div class="top"><button class="ibtn flip" id="pBack">${ic('back')}</button><h1>${t('proTitle')}</h1></div>
<section class="procard"><div class="crown">${ic('crown')}</div><h2>${PRO.isPro() ? t('proActive') : t('proTitle')}</h2><p>${t('proSub')}</p>${PRO.features.map(f => `<div class="feat"><span class="fi">${f.icon}</span><span>${esc(lt(f.t))}</span></div>`).join('')}</section>
<h3 class="sub" style="margin-top:22px">${t('choosePlan')}</h3><div class="plans">${PRO.plans.map(p => `<button class="plan ${plan === p.id ? 'on' : ''}" data-p="${p.id}">${p.best ? `<span class="best">${t('bestValue')}</span>` : ''}<span>${esc(lt(p.t))}</span><span class="pr">${esc(lt(p.price))}</span></button>`).join('')}</div>
<button class="btn gold block" id="pBuy">${ic('crown')} ${t('subscribe')}</button>
<div class="info blue" style="margin-top:14px"><span class="e">💙</span><span class="small">${t('freeStays')}</span></div>`;
      $('#pBack').onclick = () => history.length > 1 ? history.back() : go('#more');
      $$('[data-p]').forEach(b => b.onclick = () => { plan = b.dataset.p; draw(); });
      $('#pBuy').onclick = async () => { if (await PRO.buy(plan, adUi)) { toast(t('proActive')); draw(); } };
    };
    draw();
  }

  // ── start
  $('#cvcss').textContent = CV.allCss();
  applySettings();
  Promise.all(['400 14px STajawal', '700 14px STajawal', '500 14px STajawal', '400 14px SPlex', '700 14px SPlex'].map(f => document.fonts.load(f).catch(() => 0))).finally(render);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => 0);
  window.Sirati = { cvs: () => cvs, go, version: VERSION };
})();
