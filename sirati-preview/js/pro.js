/*
 * Sirati — monetisation hooks.
 * Rewarded ads (AdMob in the Android app) and Pro (Google Play Billing) plug in here later;
 * on the web these are honest demo stand-ins so the flows can be designed and tested.
 */
const PRO = (() => {
  'use strict';
  const KEY = 'sirati.pro';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const write = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* private mode */ } };

  const native = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  // 0.6.0: everything free, for everyone: all templates, no watermark, no ads, no shop (Husam's decision)
  const FREE_ALL = true;
  const isPro = () => FREE_ALL || !!read().active;
  // Store release: until AdMob / Play Billing are wired in the Android app, everything is free
  // there and the Pro screens are hidden. The web version keeps the demo flows.
  const adsReady = () => !native() || !!(window.SiratiAds && window.SiratiAds.showRewarded);
  const shop = () => !FREE_ALL && (!native() || !!(window.SiratiBilling && window.SiratiBilling.buy));
  // one-off unlocks earned by watching an ad, e.g. { 'tpl:elegant': true }
  const unlocked = key => isPro() || !adsReady() || !!(read().unlocks || {})[key];
  function grant(key) { const s = read(); s.unlocks = Object.assign({}, s.unlocks, { [key]: true }); write(s); }

  const features = [
    ['🚫', 'بدون إعلانات نهائيًا|No ads at all'],
    ['🎨', 'كل القوالب المميزة (أنيق، جريء، والقادمة)|All premium templates (Elegant, Bold and new ones)'],
    ['🏷️', 'إزالة عبارة «صُنعت بتطبيق سيرتي»|Remove the "Made with Sirati" line'],
    ['✉️', 'خطاب التقديم (Cover Letter) بضغطة|One-tap cover letter'],
    ['🖼️', 'صفحة صور الأعمال بلا حد|Unlimited work-photo pages'],
    ['📂', 'سير ذاتية غير محدودة|Unlimited CVs'],
    ['⭐', 'إبراز ملفك في قسم العمّال (عند إطلاقه)|Featured profile in the workers section (at launch)'],
  ].map(([i, s]) => ({ icon: i, t: LIB.P(s) }));

  const plans = [
    { id: 'month', t: LIB.P('شهري|Monthly'), price: LIB.P('9.99 ر.س|SAR 9.99') },
    { id: 'year', t: LIB.P('سنوي|Yearly'), price: LIB.P('49.99 ر.س|SAR 49.99'), best: true },
    { id: 'life', t: LIB.P('مدى الحياة|Lifetime'), price: LIB.P('99 ر.س|SAR 99') },
  ];

  /**
   * Show a rewarded ad. Resolves true when the reward is earned.
   * Android: AdMob rewarded ad (js/ads.js). Resolves 'nofill' when no ad is available.
   * Web: a clearly-labelled demo countdown supplied by the UI (ui.demoAd).
   */
  async function rewarded(reason, ui) {
    if (isPro() || !adsReady()) return true;
    if (native() && window.SiratiAds && window.SiratiAds.showRewarded) {
      try { const r = await window.SiratiAds.showRewarded(reason); return r === 'nofill' ? 'nofill' : !!r; } catch (e) { return false; }
    }
    return ui && ui.demoAd ? ui.demoAd(reason) : true;
  }

  async function buy(planId, ui) {
    if (native() && window.SiratiBilling && window.SiratiBilling.buy) {
      try { if (await window.SiratiBilling.buy(planId)) { const s = read(); s.active = planId; write(s); return true; } } catch (e) { /* cancelled */ }
      return false;
    }
    if (ui && ui.toast) ui.toast('soonBilling');
    return false;
  }
  // the luxury templates: one purchase opens all of them (Play product id: luxe_templates)
  const luxe = { id: 'luxe_templates', price: LIB.P('9.99 ر.س|SAR 9.99') };
  async function buyLuxe(ui) {
    if (native() && window.SiratiBilling && window.SiratiBilling.buy) {
      try { if (await window.SiratiBilling.buy(luxe.id)) { grant('luxe'); return true; } } catch (e) { /* cancelled */ }
      return false;
    }
    if (ui && ui.toast) ui.toast('soonBilling');
    return false;
  }
  // for testing on the web only
  function demoToggle() { const s = read(); s.active = s.active ? null : 'demo'; write(s); return !!s.active; }

  return { adsReady, shop, isPro, unlocked, grant, features, plans, rewarded, buy, buyLuxe, luxe, demoToggle, native };
})();
