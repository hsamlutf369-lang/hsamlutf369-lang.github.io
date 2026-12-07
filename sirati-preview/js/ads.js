/*
 * Sirati — AdMob rewarded ad (Android app only). No banners, no interstitials.
 * The only ad in the app: the person chooses to watch one to open a premium template.
 *
 * IDs: until Husam's own AdMob IDs arrive these are Google's official TEST IDs
 * (they show "Test Ad" and earn nothing). To go live, replace appId + rewarded
 * and set testing to false. scripts/patch-native.js reads appId from this file
 * for AndroidManifest.xml, so it lives in one place only.
 */
window.SIRATI_ADMOB = {
  appId: 'ca-app-pub-3940256099942544~3347511713',
  rewarded: 'ca-app-pub-3940256099942544/5224354917',
  testing: true,
};

(() => {
  'use strict';
  const Cap = window.Capacitor;
  if (!(Cap && Cap.isNativePlatform && Cap.isNativePlatform() && Cap.Plugins && Cap.Plugins.AdMob)) return;
  const A = Cap.Plugins.AdMob, C = window.SIRATI_ADMOB;
  let ready = null;
  const start = () => ready || (ready = (async () => {
    await A.initialize({ initializeForTesting: C.testing });
    // Google's consent form (only shown where the law requires it, e.g. Europe)
    try {
      const ci = await A.requestConsentInfo();
      if (ci && ci.isConsentFormAvailable && ci.status === 'REQUIRED') await A.showConsentForm();
    } catch (e) { /* no consent form needed here */ }
  })().catch(e => { ready = null; throw e; }));

  /** Resolves true (reward earned), false (closed early / failed to show) or 'nofill' (no ad available). */
  function showRewarded() {
    return new Promise(res => {
      let earned = false, done = false, timer = 0;
      const hs = [];
      const finish = v => { if (done) return; done = true; clearTimeout(timer); hs.forEach(h => { try { h.remove(); } catch (e) { } }); res(v); };
      (async () => {
        try {
          await start();
          hs.push(await A.addListener('onRewardedVideoAdReward', () => { earned = true; }));
          hs.push(await A.addListener('onRewardedVideoAdDismissed', () => finish(earned)));
          hs.push(await A.addListener('onRewardedVideoAdFailedToShow', () => finish(false)));
          hs.push(await A.addListener('onRewardedVideoAdFailedToLoad', () => finish('nofill')));
          try { await A.prepareRewardVideoAd({ adId: C.rewarded, isTesting: C.testing }); }
          catch (e) { return finish('nofill'); }
          await A.showRewardVideoAd();
          timer = setTimeout(() => finish(earned), 120000); // safety net if no close event arrives
        } catch (e) { finish(earned || 'nofill'); }
      })();
    });
  }
  window.SiratiAds = { showRewarded };
})();
