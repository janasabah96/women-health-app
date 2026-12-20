// Puts the card for her own device first and warns when the page is opened inside Facebook / Instagram.
(function () {
  var ua = navigator.userAgent || '';
  var ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in document);
  var id = ios ? 'iphone' : /Android/i.test(ua) ? 'android' : 'pc';
  var el = document.getElementById(id);
  if (el) el.className += ' mine';
  if (/FBAN|FBAV|FB_IAB|Instagram|Messenger/i.test(ua)) document.getElementById('inapp').className += ' show';
})();
