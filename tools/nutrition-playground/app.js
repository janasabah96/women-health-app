const COND = [['gdm', 'سكري الحمل'], ['t1dm', 'سكري نوع 1'], ['t2dm', 'سكري نوع 2'], ['dm', 'سكري (غير محدد)'], ['pcos', 'تكيّس المبايض'], ['hypothyroid', 'قصور الغدة'], ['hyperthyroid', 'فرط الغدة'], ['htn', 'ضغط الدم'], ['ckd', 'أمراض الكلى'], ['cvd', 'أمراض القلب'], ['anemia', 'فقر الدم'], ['obesity', 'سمنة'], ['underweight', 'نقص الوزن'], ['eating', 'اضطراب الأكل'], ['other', 'حالة ثانية']];
const ALL = [['gluten', 'الغلوتين'], ['lactose', 'اللاكتوز']];
const MEAL = { breakfast: 'الفطور', snack1: 'سناك الضحى', lunch: 'الغداء', snack2: 'سناك العصر', dinner: 'العشاء', bedtime: 'قبل النوم' };
const FLAG = {
  ckd: 'أمراض الكلى: ما نطلع خطة عامة، أخصائية تغذية الكلى تحدد الكميات.', diabetes: 'سكري: نشويات 40% موزّعة على 6 وجبات، وراجعي القراءات ويا الطبيبة.',
  htn: 'ضغط: قللي المالح والمصنّع.', cvd: 'قلب: دهون صحية بدل المشبعة.', eating: 'اضطراب أكل: الأرقام مخفية، والمتابعة ويا المعالجة.', hyperthyroid: 'فرط الغدة: الرقم تقديري، الطبيبة تحدد الاحتياج.',
  other: 'حالة ثانية: راجعي الخطة ويا طبيبتكِ.', hypothyroid: 'قصور الغدة: وقت الحبة مهم (شوفي الأدوية).', anemia: 'فقر دم: حديد + فيتامين C، والشاي بعيد عن الأكل.', pcos: 'تكيّس: نشويات كاملة وقللي الحلو.',
  no_weight_loss: 'ما ننقّص سعرات بالحمل حتى ويا الوزن الزايد.', underweight: 'نقص وزن: لا تنقصين أي وجبة.', multiples: 'توأم: الأرقام تقديرية.', adolescent: 'عمر أقل من 19: الأرقام تقديرية.',
  mixed_feeding: 'رضاعة مختلطة: الرقم تقديري.', gain_below: 'الزيادة بالوزن أقل من المتوقع.', gain_above: 'الزيادة بالوزن أكثر من المتوقع.', conflict: 'اخترتي حالتين ما يجتمعن، تأكدي من «حالتي الصحية».',
};
const REASON = { gluten: 'غلوتين', lactose: 'لاكتوز', egg: 'بيض', peanut: 'فول سوداني', treeNut: 'مكسرات', fish: 'سمك', shellfish: 'قشريات', soy: 'صويا', sesame: 'سمسم', sweet: 'سكريات', juice: 'عصير', seaweed: 'أعشاب بحرية', fried: 'مقلي', highSodium: 'مالح', processedMeat: 'لحم مصنّع', refined: 'نشويات بيضاء', caffeine: 'كافيين' };
const TAG_AR = { sweet: 'الحلويات والتمر والعسل', juice: 'العصائر', refined: 'الخبز والرز الأبيض', fried: 'المقالي', processedMeat: 'اللحوم المصنّعة', highSodium: 'المخللات والمعلبات', caffeine: 'الكافيين', seaweed: 'الأعشاب البحرية' };
const DEFAULT_OPTS = `breakfast: موز + حليب + شوفان | بيض مسلوق + خبز أسمر + خيار + لبنة
snack1: عصير برتقال | تفاحة + لوز | لبن + خيار
lunch: رز أسمر + دجاج مشوي + سلطة | معكرونة + لحم + سلطة
snack2: تمر + حليب | برتقالة + جوز | حمص + جزر
dinner: عدس + خبز أسمر + سلطة | فاصوليا + رز
bedtime: موز + عسل | حليب + لوز | جبن + خيار`;

const $ = id => document.getElementById(id);
const state = { conds: new Set(['gdm', 'anemia']), alls: new Set(['gluten']), eaten: {} };

function chips(box, list, set) {
  $(box).innerHTML = '';
  for (const [k, t] of list) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = t; b.setAttribute('aria-pressed', set.has(k));
    b.onclick = () => { set.has(k) ? set.delete(k) : set.add(k); b.setAttribute('aria-pressed', set.has(k)); state.eaten = {}; run(); };
    $(box).append(b);
  }
}

function parseOpts(text) {
  const o = {};
  for (const line of text.split('\n')) {
    const m = line.match(/^\s*(\w+)\s*:\s*(.+)$/);
    if (m) o[m[1]] = m[2].split('|').map(s => s.trim()).filter(Boolean);
  }
  return o;
}

const num = id => { const v = parseFloat($(id).value); return isFinite(v) ? v : null; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const li = (ul, items) => { $(ul).innerHTML = items.length ? items.map(t => '<li>' + esc(t) + '</li>').join('') : '<li>لا شي خاص.</li>'; };

function run() {
  const preg = $('phase').value === 'preg';
  document.querySelectorAll('.pregOnly').forEach(e => (e.style.display = preg ? '' : 'none'));
  document.querySelectorAll('.postOnly').forEach(e => (e.style.display = preg ? 'none' : ''));
  const profile = {
    phase: preg ? 'preg' : 'post', age: num('age'), heightCm: num('h'), currentKg: num('now'), activity: +$('act').value,
    prePregnancyKg: preg ? num('pre') : null, gaWeeks: preg ? num('ga') : null, gaDays: 0, fetuses: +$('fet').value,
    feeding: preg ? null : $('feed').value, conditions: [...state.conds],
  };
  const plan = buildPlan({ profile, allergies: [...state.alls], allergyText: $('allText').value, medsText: $('meds').value, dishOptions: parseOpts($('opts').value) });
  const n = plan.nutrition, r = plan.rules;

  const flags = n.flags.filter(f => FLAG[f.code]);
  $('flags').innerHTML = flags.length ? flags.map(f => `<div><span class="flag ${f.level}">${f.level === 'stop' ? 'إحالة' : f.level === 'review' ? 'مراجعة' : 'معلومة'}</span>${esc(FLAG[f.code])}</div>`).join('') : '<p class="note">ماكو تنبيهات.</p>';
  if (n.missing.length) $('flags').innerHTML += '<p class="bad">كمّلي: ' + n.missing.join('، ') + '</p>';

  const hide = r.hideNumbers;
  if (n.energy) {
    $('kpis').innerHTML = hide ? '<p class="note" style="grid-column:1/-1">الأرقام مخفية لأن «اضطراب الأكل» مختار؛ الوجبات تظهر كحصص.</p>' :
      [[n.energy.kcal, 'سعرة'], [n.protein.g + ' غ', 'بروتين ' + n.protein.pct + '%'], [n.carbs.g + ' غ', 'نشويات ' + n.carbs.pct + '%'], [n.fat.g + ' غ', 'دهون ' + n.fat.pct + '%']]
        .map(([b, s]) => `<div class="kpi"><b>${b}</b><span>${s}</span></div>`).join('');
    $('check').innerHTML = hide ? '' : `الحساب: ${n.energy.baseKcal} احتياجكِ + ${n.energy.addKcal} للمرحلة = ${n.energy.kcal}. التحقق: 4×${n.protein.g} + 4×${n.carbs.g} + 9×${n.fat.g} = ${n.macroCheck.kcalFromMacros} <span class="${n.macroCheck.diff === 0 ? 'ok' : 'bad'}">(الفرق ${n.macroCheck.diff})</span>${n.provisional ? ' · <b>تقديري</b>' : ''}`;
  } else {
    $('kpis').innerHTML = `<p class="note" style="grid-column:1/-1">${n.stopPlan ? 'ما نحسب خطة عامة لهالحالة.' : 'كمّلي المعلومات حتى تنحسب الخطة.'}</p>`;
    $('check').textContent = '';
  }

  // meals + rebalance
  const keys = n.meals.map(m => m.key);
  for (const k of Object.keys(state.eaten)) if (!keys.includes(k)) delete state.eaten[k];
  const rb = n.meals.length ? rebalance(n, state.eaten) : null;
  $('meals').innerHTML = !rb ? '' : `<tr><th>الوجبة</th><th>الأكل المقترح</th>${hide ? '' : '<th>سعرة</th><th>بروتين</th><th>نشويات</th><th>دهون</th>'}<th></th></tr>` + rb.meals.map(m => {
    const d = plan.dishes[m.key];
    const dish = d ? esc(d.text) + (d.swapped.length ? '<small>بديل بدون ' + d.swapped.map(a => REASON[a]).join(' و') + '</small>' : '') + (d.limited.length ? '<small>مرة باليوم: ' + d.limited.map(t => REASON[t] || t).join('، ') + '</small>' : '')
      : '<span class="bad">ماكو خيار مناسب</span>' + whyNot(m.key, plan);
    const nums = hide ? '' : m.done
      ? ['protein', 'carbs', 'fat'].reduce((s, k) => s + `<td><input class="mini" data-k="${m.key}" data-f="${k}" value="${m[k]}" inputmode="numeric"></td>`, `<td>${m.kcal}</td>`)
      : `<td>${m.kcal}</td><td>${m.protein}</td><td>${m.carbs}</td><td>${m.fat}</td>`;
    return `<tr class="${m.done ? 'done' : ''}"><td>${MEAL[m.key]}</td><td class="dish">${dish}</td>${nums}<td><button type="button" class="btn ${m.done ? 'ghost' : ''}" data-ate="${m.key}">${m.done ? 'رجّعيها' : 'أكلتها'}</button></td></tr>`;
  }).join('');
  $('left').innerHTML = !rb || hide ? '' : `أكلتي ${rb.eaten.kcal} · باقي ${rb.left.kcal} سعرة (${rb.left.protein} بروتين، ${rb.left.carbs} نشويات، ${rb.left.fat} دهون)` + (rb.over.carbs || rb.over.fat || rb.over.protein ? ` · <span class="bad">زايد: ${rb.over.carbs} نشويات، ${rb.over.fat} دهون</span>` : '');
  document.querySelectorAll('[data-ate]').forEach(b => (b.onclick = () => {
    const k = b.dataset.ate;
    if (state.eaten[k]) delete state.eaten[k];
    else { const t = n.meals.find(m => m.key === k); state.eaten[k] = { protein: t.protein, carbs: t.carbs, fat: t.fat }; }
    run();
  }));
  document.querySelectorAll('input.mini').forEach(i => (i.onchange = () => { state.eaten[i.dataset.k][i.dataset.f] = Math.max(0, +i.value || 0); run(); }));

  li('timing', r.timing);
  li('food', [...r.foodNotes, ...(r.avoid.length ? ['ممنوع بالخطة: ' + r.avoid.map(t => TAG_AR[t] || t).join('، ')] : []), ...(r.limit.length ? ['مرة وحدة باليوم: ' + r.limit.map(t => TAG_AR[t] || t).join('، ')] : []), ...(r.fruitPerDay !== null ? ['فاكهة: ' + r.fruitPerDay + ' باليوم' + (r.fruitNotAt.length ? '، مو ب' + r.fruitNotAt.map(k => MEAL[k]).join(' ولا ') : '')] : [])]);
  li('medNotes', plan.meds.notes);
  $('follow').textContent = plan.meds.followUp;
  $('raw').textContent = JSON.stringify({ rules: r, nutrition: n, allergy: plan.allergy, meds: plan.meds }, null, 2);
}

function whyNot(slot, plan) {
  const opts = parseOpts($('opts').value)[slot] || [];
  const why = [...new Set(opts.flatMap(t => checkDish(t, slot, plan.allergy, plan.rules).removedFor))].map(x => x.startsWith('fruit@') ? 'فاكهة بهالوقت' : REASON[x] || x);
  return why.length ? '<small>انشالت بسبب: ' + esc(why.join('، ')) + '</small>' : '';
}

$('opts').value = DEFAULT_OPTS;
chips('conds', COND, state.conds);
chips('alls', ALL, state.alls);
document.querySelectorAll('input,select,textarea').forEach(e => e.addEventListener('input', () => { if (!e.classList.contains('mini')) run(); }));
run();
