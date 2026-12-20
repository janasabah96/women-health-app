// One button that does the right thing on each phone:
//  Android → installs the app straight from Chrome (one tap, no APK, no security warnings);
//  iPhone and computers → open the app right away.
//  Inside Facebook / Instagram the page first jumps to the real browser (Chrome / Safari).
(function () {
  var ua = navigator.userAgent || '';
  var ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in document);
  var android = /Android/i.test(ua);
  var inApp = /FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\//i.test(ua);
  var go = document.getElementById('go'), sub = document.getElementById('sub'), done = document.getElementById('done'), alt = document.getElementById('alt');
  var host = location.host, ask = null;

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(function () {});
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ask = e; });
  window.addEventListener('appinstalled', function () {
    go.hidden = true; sub.hidden = true; done.hidden = false;
    try { fetch('/api/ev', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ e: 'install', p: android ? 'home-android' : 'home-pc' }) }); } catch (x) {}
  });

  if (android && inApp) {
    go.textContent = '⬇️ ثبّتي التطبيق';
    sub.textContent = 'إذا ما انفتح كروم: دوسي ⋮ فوگ ← «فتح في Chrome»';
    alt.hidden = false;
  } else if (android) {
    go.textContent = '⬇️ ثبّتي التطبيق';
    sub.textContent = 'ضغطة وحدة وينزل على شاشتكِ';
    alt.hidden = false;
  } else if (ios && inApp) {
    // Instagram / Facebook on iPhone can't add apps to the home screen: Safari can
    go.textContent = '🧭 افتحي بسفاري';
    sub.textContent = 'إذا ما انفتح: دوسي ••• فوگ ← «فتح في متصفح خارجي»';
  } else if (ios) {
    sub.textContent = 'حتى تصير أيقونة: زر المشاركة ⬆️ ← «إضافة إلى الشاشة الرئيسية»';
  }

  // Inside Facebook / Instagram: jump to the real browser straight away, no tap needed
  // (the button below does the same if the app blocks the automatic jump)
  var toChrome = 'intent://' + host + '/get#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent('https://' + host + '/dl/web') + ';end';
  if (android && inApp) setTimeout(function () { location.href = toChrome; }, 250);
  if (ios && inApp) setTimeout(function () { location.href = 'x-safari-https://' + host + '/get'; }, 250);

  go.addEventListener('click', function (e) {
    if (android && inApp) {
      // leave Facebook's browser for Chrome, where installing works
      e.preventDefault();
      location.href = toChrome;
      return;
    }
    if (ios && inApp) {
      e.preventDefault();
      location.href = 'x-safari-https://' + host + '/dl/web';
      setTimeout(function () { location.href = '/dl/web'; }, 1200);
      return;
    }
    if (ask) {
      e.preventDefault();
      ask.prompt();
      ask.userChoice.then(function (r) { if (r.outcome !== 'accepted') location.href = '/dl/web'; });
      ask = null;
    }
    // otherwise the link opens the app in the browser
  });
})();
