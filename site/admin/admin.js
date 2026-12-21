// Girly Care beta dashboard: reads /api/stats with the admin password (kept only for this browser tab).
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var DEV = { android: 'تطبيق أندرويد', ios: 'تطبيق آيفون', 'web-iphone': 'آيفون (متصفح)', 'web-android': 'أندرويد (متصفح)', 'web-pc': 'حاسبة (متصفح)',
    'home-iphone': 'آيفون (على الشاشة الرئيسية)', 'appstore-iphone': 'آيفون (من الآب ستور)', 'home-android': 'أندرويد (على الشاشة الرئيسية)', 'home-pc': 'حاسبة (مثبّت)', iphone: 'آيفون', pc: 'حاسبة', other: 'غيره' };
  var fmt = function (n) { return Number(n || 0).toLocaleString('en-US'); };
  var tot = function (s, t) { return (s.totals[t] && s.totals[t].all) || 0; };
  var td = function (s, t) { return (s.days[s.today] && s.days[s.today][t]) || 0; };
  var esc = function (x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  function kpi(ic, n, l, t) { return '<div class="kpi"><div class="ic">' + ic + '</div><div class="n">' + n + '</div><div class="l">' + l + '</div><div class="t">' + (t || '') + '</div></div>'; }

  function draw(s) {
    var p = s.pay || { paid: 0, amount: 0, links: 0, list: [] };
    $('kpis').innerHTML =
      kpi('👀', fmt(tot(s, 'view')), 'شافوا صفحة التنزيل', 'اليوم: ' + fmt(td(s, 'view'))) +
      kpi('⬇️', fmt(tot(s, 'dl')), 'نزّلوه / فتحوه من الصفحة', 'اليوم: ' + fmt(td(s, 'dl'))) +
      kpi('📱', fmt(tot(s, 'new')), 'مستخدمات (فتحوا التطبيق)', 'جدد اليوم: ' + fmt(td(s, 'new'))) +
      kpi('✨', fmt(td(s, 'open')), 'فتحوا التطبيق اليوم', 'كل المرات: ' + fmt(tot(s, 'open'))) +
      kpi('👩', fmt(s.accounts), 'حسابات مسجّلة بالإيميل', '') +
      kpi('💳', fmt(p.paid), 'دفعوا', 'بدؤوا الدفع: ' + fmt(p.links)) +
      kpi('💰', fmt(p.amount), 'المبلغ (دينار)', p.error ? 'WAYL خطأ ' + esc(p.error) : 'سعر الاشتراك: ' + fmt(s.price));

    var devs = {};
    ['view', 'dl', 'new', 'open'].forEach(function (t) { var b = (s.totals[t] && s.totals[t].by) || {}; Object.keys(b).forEach(function (d) { devs[d] = devs[d] || {}; devs[d][t] = b[d]; }); });
    var rows = Object.keys(devs).sort().map(function (d) { var r = devs[d]; return '<tr><td>' + esc(DEV[d] || d) + '</td><td>' + fmt(r.view) + '</td><td>' + fmt(r.dl) + '</td><td>' + fmt(r['new']) + '</td><td>' + fmt(r.open) + '</td></tr>'; }).join('');
    $('dev').innerHTML = rows ? '<table><tr><th>الجهاز</th><th>شافوا</th><th>نزّلوا</th><th>مستخدمات</th><th>مرات الفتح</th></tr>' + rows + '</table>' : '<p class="sub">بعد ماكو أرقام.</p>';

    var ds = Object.keys(s.days).sort().reverse().slice(0, 30);
    var max = 1; ds.forEach(function (d) { max = Math.max(max, s.days[d].open || 0); });
    $('days').innerHTML = ds.length ? '<table><tr><th>اليوم</th><th>شافوا</th><th>نزّلوا</th><th>جدد</th><th>فتحوا</th></tr>' + ds.map(function (d) { var x = s.days[d];
      return '<tr><td>' + d + '</td><td>' + fmt(x.view) + '</td><td>' + fmt(x.dl) + '</td><td>' + fmt(x['new']) + '</td><td>' + fmt(x.open) + '<span class="bar" style="width:' + Math.round(80 * (x.open || 0) / max) + 'px"></span></td></tr>'; }).join('') + '</table>' : '<p class="sub">بعد ماكو أرقام.</p>';

    var list = (p.list || []).slice().sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); }).slice(0, 50);
    $('pays').innerHTML = list.length ? '<table><tr><th>الوقت</th><th>المبلغ</th><th>طريقة الدفع</th></tr>' + list.map(function (x) {
      return '<tr><td>' + esc(new Date(x.at).toLocaleString('en-GB', { timeZone: 'Asia/Baghdad' })) + '</td><td>' + fmt(x.total) + '</td><td>' + esc(x.method || '-') + '</td></tr>'; }).join('') + '</table>' : '<p class="sub">بعد ماكو دفعات.</p>';
    $('upd').textContent = 'آخر تحديث: ' + new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Baghdad' });
  }

  function load(pw) {
    $('err').textContent = '...';
    fetch('/api/stats', { headers: { Authorization: 'Bearer ' + pw }, cache: 'no-store' }).then(function (r) {
      if (r.status === 401) throw new Error('الرمز غلط');
      if (!r.ok) throw new Error('صار خطأ ' + r.status);
      return r.json();
    }).then(function (s) {
      sessionStorage.setItem('gcAdmin', pw);
      $('login').hidden = true; $('dash').hidden = false; $('err').textContent = '';
      draw(s);
    }).catch(function (e) { sessionStorage.removeItem('gcAdmin'); $('login').hidden = false; $('dash').hidden = true; $('err').textContent = e.message; });
  }

  $('f').addEventListener('submit', function (e) { e.preventDefault(); load($('pw').value.trim()); });
  $('reload').addEventListener('click', function () { load(sessionStorage.getItem('gcAdmin') || ''); });
  $('out').addEventListener('click', function () { sessionStorage.removeItem('gcAdmin'); location.reload(); });
  var saved = sessionStorage.getItem('gcAdmin');
  if (saved) load(saved);
})();
