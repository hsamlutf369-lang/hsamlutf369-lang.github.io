/*
 * Sirati — export: A4 pages → images → PDF (with clickable WhatsApp / e-mail links),
 * and the WhatsApp/status card as a PNG. Everything is drawn on the phone.
 */
const EXPORT = (() => {
  'use strict';
  const enc = new TextEncoder();
  const f = n => (Math.round(n * 100) / 100).toString();
  const pdfText = str => { let h = 'FEFF'; for (let i = 0; i < str.length; i++) h += str.charCodeAt(i).toString(16).padStart(4, '0').toUpperCase(); return '<' + h + '>'; };
  const pdfStr = s => '(' + String(s).replace(/[\\()]/g, m => '\\' + m) + ')';

  // pages: [{ w, h, jpeg, pw, ph, links:[{x,y,w,h,url}] }] in PDF points
  function buildPdf(pages, meta = {}) {
    const chunks = []; let offset = 0; const offsets = [];
    const put = d => { const b = typeof d === 'string' ? enc.encode(d) : d; chunks.push(b); offset += b.length; };
    const obj = (n, body) => { offsets[n] = offset; put(`${n} 0 obj\n`); body(); put('\nendobj\n'); };
    put('%PDF-1.4\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
    let next = 4;
    const L = pages.map(p => ({ page: next++, content: next++, img: next++, annots: p.links.map(() => next++) }));
    obj(1, () => put('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2, () => put(`<< /Type /Pages /Kids [${L.map(l => l.page + ' 0 R').join(' ')}] /Count ${pages.length} >>`));
    obj(3, () => put(`<< /Title ${pdfText(meta.title || 'CV')} /Author ${pdfText(meta.author || '')} /Producer ${pdfText('Sirati')} >>`));
    pages.forEach((p, i) => {
      const l = L[i];
      const annots = l.annots.length ? ` /Annots [${l.annots.map(n => n + ' 0 R').join(' ')}]` : '';
      obj(l.page, () => put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(p.w)} ${f(p.h)}] /Resources << /XObject << /Im0 ${l.img} 0 R >> /ProcSet [/PDF /ImageC] >> /Contents ${l.content} 0 R${annots} >>`));
      const s = enc.encode(`q ${f(p.w)} 0 0 ${f(p.h)} 0 0 cm /Im0 Do Q`);
      obj(l.content, () => { put(`<< /Length ${s.length} >>\nstream\n`); put(s); put('\nendstream'); });
      obj(l.img, () => { put(`<< /Type /XObject /Subtype /Image /Width ${p.pw} /Height ${p.ph} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>\nstream\n`); put(p.jpeg); put('\nendstream'); });
      p.links.forEach((k, j) => obj(l.annots[j], () => put(`<< /Type /Annot /Subtype /Link /Rect [${f(k.x)} ${f(k.y)} ${f(k.x + k.w)} ${f(k.y + k.h)}] /Border [0 0 0] /A << /S /URI /URI ${pdfStr(k.url)} >> >>`)));
    });
    const xref = offset;
    let x = `xref\n0 ${next}\n0000000000 65535 f \n`;
    for (let i = 1; i < next; i++) x += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    put(x); put(`trailer\n<< /Size ${next} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(chunks, { type: 'application/pdf' });
  }

  // fonts are inlined as data URLs so the page can be drawn to a canvas (SVG foreignObject)
  let fontCss = null;
  const blobToDataURL = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
  async function fonts() {
    if (fontCss) return fontCss;
    const list = [['SPlex', 'plex-Regular', 400], ['SPlex', 'plex-Medium', 500], ['SPlex', 'plex-Bold', 700], ['SAmiri', 'amiri-Regular', 400], ['SAmiri', 'amiri-Bold', 700], ['SigRuqaa', 'sig', 700]];
    const parts = await Promise.all(list.map(async ([fam, file, w]) => {
      try { const b = await (await fetch(`fonts/${file}.woff`)).blob(); return `@font-face{font-family:'${fam}';src:url(${await blobToDataURL(b)}) format('woff');font-weight:${w};font-style:normal}`; }
      catch (e) { return ''; }
    }));
    return (fontCss = parts.join('\n'));
  }

  async function raster(el, w, h, scale, css, type = 'image/jpeg', q = 0.92) {
    const clone = el.cloneNode(true);
    clone.style.transform = 'none'; clone.style.margin = '0';
    const xml = new XMLSerializer().serializeToString(clone);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject x="0" y="0" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" style="width:${w}px;height:${h}px"><style>${css}</style>${xml}</div></foreignObject></svg>`;
    const img = new Image();
    img.decoding = 'sync';
    // a data: URL (not blob:) keeps the canvas exportable in Chromium
    const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    try {
      await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error('render')); img.src = url; });
      await new Promise(r => setTimeout(r, 60)); // let embedded fonts settle
      const c = document.createElement('canvas');
      c.width = Math.round(w * scale); c.height = Math.round(h * scale);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      await new Promise(r => setTimeout(r, 30));
      ctx.drawImage(img, 0, 0, c.width, c.height); // second pass: fonts are certainly in
      const blob = await new Promise(r => c.toBlob(r, type, q));
      return { blob, pw: c.width, ph: c.height };
    } finally { img.src = ''; }
  }

  function offscreenHost() {
    const host = document.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:fixed;left:-20000px;top:0;width:794px;pointer-events:none;';
    document.body.appendChild(host);
    return host;
  }

  /** Build the CV PDF. Returns { blob, pages }. */
  async function pdf(cv, lang, { watermark = false, scale = 3 } = {}) {
    const host = offscreenHost();
    try {
      const pages = CV.paginate(host, cv, lang, { watermark });
      await document.fonts.ready;
      const css = (await fonts()) + CV.allCss();
      const PW = 595.28, PH = 841.89, k = PW / CV.W, out = [];
      for (const pg of pages) {
        const base = pg.getBoundingClientRect();
        const links = [...pg.querySelectorAll('a[href]')].map(a => {
          const r = a.getBoundingClientRect();
          return { x: (r.left - base.left) * k, y: PH - (r.bottom - base.top) * k, w: r.width * k, h: r.height * k, url: a.getAttribute('href') };
        }).filter(l => /^(https?:|mailto:|tel:)/.test(l.url));
        const { blob, pw, ph } = await raster(pg, CV.W, CV.H, scale, css, 'image/jpeg', 0.95);
        out.push({ w: PW, h: PH, pw, ph, jpeg: new Uint8Array(await blob.arrayBuffer()), links });
      }
      const name = CV.tx(cv.p.name, lang) || 'CV';
      return { blob: buildPdf(out, { title: name + ' — CV', author: name }), pages: pages.length };
    } finally { host.remove(); }
  }

  /** A first-page image (for thumbnails / sharing as a picture). */
  async function pageImage(cv, lang, scale = 1) {
    const host = offscreenHost();
    try {
      const [pg] = CV.paginate(host, cv, lang);
      const css = (await fonts()) + CV.allCss();
      return (await raster(pg, CV.W, CV.H, scale, css, 'image/jpeg', 0.85)).blob;
    } finally { host.remove(); }
  }

  // ── the WhatsApp / status card (1080 x 1350)
  const CARD_CSS = `
.wcd{width:1080px;height:1350px;position:relative;overflow:hidden;color:#fff;font-family:'SPlex',system-ui,sans-serif;background:linear-gradient(150deg,var(--a0) 0%,var(--a2) 100%);box-sizing:border-box;padding:84px 80px}
.wcd *{box-sizing:border-box;margin:0;padding:0}.wcd ul{list-style:none}
.wcd .wglow{position:absolute;width:760px;height:760px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.18),transparent 70%);top:-260px;inset-inline-end:-220px}
.wcd .wtag{display:inline-block;padding:10px 26px;border-radius:999px;background:#fff;color:var(--a0);font-size:30px;font-weight:700}
.wcd .wtop{display:flex;gap:40px;align-items:center;margin-top:46px}
.wcd .wph{width:230px;height:230px;border-radius:40px;object-fit:cover;border:6px solid rgba(255,255,255,.35)}
.wcd h1{font-size:76px;line-height:1.1;font-weight:700}.wcd .wti{font-size:52px;font-weight:700;opacity:.95;margin-top:10px}
.wcd .wcity{font-size:34px;opacity:.85;margin-top:12px}
.wcd ul{margin-top:58px;display:grid;gap:18px}.wcd li{font-size:36px;display:flex;gap:18px;align-items:center}
.wcd li b{flex:0 0 46px;height:46px;border-radius:50%;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center;font-size:28px}
.wcd .wfoot{position:absolute;bottom:84px;inset-inline:80px;display:flex;justify-content:space-between;align-items:flex-end;gap:30px}
.wcd .wwa{font-size:30px;opacity:.9}.wcd .wnum{font-size:62px;font-weight:700;direction:ltr;unicode-bidi:isolate;margin-top:6px}
.wcd .wqr{width:250px;background:#fff;border-radius:28px;padding:14px}.wcd .wqr svg{display:block;width:100%;height:auto}
.wcd .wbrand{position:absolute;bottom:30px;inset-inline:0;text-align:center;font-size:22px;opacity:.6}`;

  function cardHtml(cv, lang) {
    const tx = CV.tx, esc = CV.esc;
    const prof = LIB.byId(cv.prof);
    const pts = [...cv.exp.flatMap(e => e.tasks), ...cv.skills].filter(x => tx(x, lang));
    const list = (pts.length ? pts : prof ? prof.tasks : []).slice(0, 4);
    const ph = CV.phoneShow(cv), wa = CV.waLink(cv);
    return `<div class="wcd" dir="${lang === 'en' ? 'ltr' : 'rtl'}" style="${CV.vars(cv.accent || CV.accents[0])}"><div class="wglow"></div>
<span class="wtag">${esc(CV.avail(cv, lang) || (lang === 'en' ? 'Looking for work' : 'أبحث عن عمل'))}</span>
<div class="wtop">${cv.p.photo ? `<img class="wph" src="${cv.p.photo}" alt="">` : ''}<div><h1>${esc(tx(cv.p.name, lang))}</h1><div class="wti">${esc(CV.title(cv, lang))}</div>${tx(cv.p.city, lang) ? `<div class="wcity">📍 ${esc(tx(cv.p.city, lang))}</div>` : ''}${cv.years ? `<div class="wcity">⭐ ${esc(lang === 'en' ? LIB.yearsText(cv.years, 'en') + ' of experience' : 'خبرة ' + LIB.yearsText(cv.years, 'ar'))}</div>` : ''}</div></div>
<ul>${list.map(x => `<li><b>✓</b><span>${esc(tx(x, lang))}</span></li>`).join('')}</ul>
<div class="wfoot"><div><div class="wwa">${lang === 'en' ? 'Contact me on WhatsApp' : 'تواصل معي واتساب'}</div><div class="wnum">${esc(ph)}</div></div>${wa ? `<div class="wqr">${CV.qrSvg(wa)}</div>` : ''}</div>
<div class="wbrand">${lang === 'en' ? 'Made with Sirati' : 'صُنعت بتطبيق سيرتي'}</div></div>`;
  }

  async function card(cv, lang) {
    const host = offscreenHost();
    host.style.width = '1080px';
    host.innerHTML = cardHtml(cv, lang);
    try {
      const css = (await fonts()) + CARD_CSS;
      return (await raster(host.firstElementChild, 1080, 1350, 1, css, 'image/png')).blob;
    } finally { host.remove(); }
  }


  /** The cover letter as a one-page PDF. */
  async function letterPdf(cv, lang, opt = {}, scale = 3) {
    const host = offscreenHost();
    try {
      const pg = CV.letterPage(cv, lang, opt); host.appendChild(pg);
      await document.fonts.ready;
      const css = (await fonts()) + CV.allCss();
      const PW = 595.28, PH = 841.89, k = PW / CV.W, base = pg.getBoundingClientRect();
      const links = [...pg.querySelectorAll('a[href]')].map(a => { const r = a.getBoundingClientRect(); return { x: (r.left - base.left) * k, y: PH - (r.bottom - base.top) * k, w: r.width * k, h: r.height * k, url: a.getAttribute('href') }; }).filter(l => /^(https?:|mailto:|tel:)/.test(l.url));
      const { blob, pw, ph } = await raster(pg, CV.W, CV.H, scale, css, 'image/jpeg', 0.95);
      const name = CV.tx(cv.p.name, lang) || 'Cover letter';
      return buildPdf([{ w: PW, h: PH, pw, ph, jpeg: new Uint8Array(await blob.arrayBuffer()), links }], { title: name, author: name });
    } finally { host.remove(); }
  }
  /** Every CV page as a PNG image (for sending as pictures). */
  async function pageImages(cv, lang, scale = 2) {
    const host = offscreenHost();
    try {
      const pages = CV.paginate(host, cv, lang, { watermark: !PRO.isPro() });
      const css = (await fonts()) + CV.allCss(), out = [];
      for (const pg of pages) out.push((await raster(pg, CV.W, CV.H, scale, css, 'image/jpeg', 0.93)).blob);
      return out;
    } finally { host.remove(); }
  }

  return { pdf, pageImage, pageImages, letterPdf, card, cardHtml, CARD_CSS, buildPdf };
})();
