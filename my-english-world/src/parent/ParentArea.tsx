/**
 * Parent area, behind a simple adult check (a sum written in words that young children
 * cannot easily read). Progress, controls, privacy and the subscription plan description.
 */
import { useEffect, useMemo, useState } from 'react';
import { Sheet, Toggle } from '../ui/Panels';
import { useGame, levelOf, currentTier, type SaveFile } from '../game/store';
import { WORDS } from '../learning/vocabulary';
import { isLearned, needsPractice, TIER_INFO, type Tier } from '../learning/srs';
import { PLANS, FREE_FEATURES_AR, PREMIUM_FEATURES_AR } from '../game/config';
import { useRecognitionSupported, onDeviceAvailable } from '../voice/recognition';
import { hasArabicVoice, ttsSupported, voiceName } from '../voice/tts';
import { getAssessor } from '../voice/pronunciation';

const AR_NUM = ['صفر', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];

function Gate({ onPass, onClose }: { onPass: () => void; onClose: () => void }) {
  const q = useMemo(() => {
    const a = 3 + Math.floor(Math.random() * 7);
    const b = 3 + Math.floor(Math.random() * 7);
    return { a, b, ans: a * b };
  }, []);
  const [v, setV] = useState('');
  const [bad, setBad] = useState(false);
  return (
    <Sheet title="👨‍👩‍👧 للوالدين فقط" onClose={onClose}>
      <div className="section">
        <p>للدخول، اكتب ناتج:</p>
        <p style={{ fontSize: '1.5rem', fontWeight: 700 }}>
          {AR_NUM[q.a]} × {AR_NUM[q.b]}
        </p>
        <input
          className="name-input"
          inputMode="numeric"
          value={v}
          onChange={(e) => {
            setV(e.target.value.replace(/[^0-9٠-٩]/g, ''));
            setBad(false);
          }}
          aria-label="Answer"
        />
        {bad && <p style={{ color: 'var(--coral-d)' }}>الإجابة غير صحيحة.</p>}
        <div className="lesson-actions">
          <button
            className="btn grape"
            onClick={() => {
              const n = Number(v.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))));
              if (n === q.ans) onPass();
              else setBad(true);
            }}
          >
            دخول
          </button>
        </div>
      </div>
    </Sheet>
  );
}

function fmtTime(sec: number) {
  const m = Math.round(sec / 60);
  if (m < 60) return `${m} دقيقة`;
  return `${Math.floor(m / 60)} س ${m % 60} د`;
}

function Progress({ s }: { s: SaveFile }) {
  const learned = WORDS.filter((w) => isLearned(s.words[w.id]));
  const practice = WORDS.filter(
    (w) =>
      needsPractice(s.words[w.id]) || (s.words[w.id] && s.words[w.id].spokenTries > 0 && s.words[w.id].spokenOk === 0),
  );
  const met = Object.keys(s.words).length;
  const st = s.stats;
  const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : '—');
  const tier = currentTier(s);
  return (
    <>
      <div className="section">
        <h3>نظرة عامة</h3>
        <div className="stat-grid">
          <div className="stat">
            <b className="en">{levelOf(s).level}</b>المستوى
          </div>
          <div className="stat">
            <b className="en">{met}</b>كلمات اكتشفها
          </div>
          <div className="stat">
            <b className="en">{learned.length}</b>كلمات تعلّمها
          </div>
          <div className="stat">
            <b className="en">{st.speakTries}</b>محاولات تحدّث
          </div>
          <div className="stat">
            <b className="en">{pct(st.speakOk, st.speakTries)}</b>نجاح التحدّث
          </div>
          <div className="stat">
            <b className="en">{pct(st.choiceOk, st.choiceTries)}</b>الاستماع والاختيار
          </div>
          <div className="stat">
            <b>{fmtTime(st.secondsPlayed)}</b>وقت التعلّم
          </div>
          <div className="stat">
            <b className="en">
              {Object.values(st.activities).reduce((a, b) => a + b, 0) +
                Object.values(st.counts).reduce((a, b) => a + (b ?? 0), 0)}
            </b>
            أنشطة مكتملة
          </div>
        </div>
        <p className="muted">
          مستوى التعلّم الحالي: {TIER_INFO[tier].ar} (أعمار {TIER_INFO[tier].ages})
          {s.tierOverride !== null ? ' — مُحدَّد يدويًا' : ' — يتكيّف تلقائيًا مع النتائج'}.
        </p>
      </div>
      <div className="section">
        <h3>✅ كلمات تعلّمها</h3>
        {learned.length ? (
          <div className="word-chips">
            {learned.map((w) => (
              <span key={w.id}>
                {w.emoji} <span className="en">{w.en}</span>
              </span>
            ))}
          </div>
        ) : (
          <p className="muted">ستظهر هنا الكلمات بعد أن يقولها طفلك بصوته عدة مرات في أيام مختلفة.</p>
        )}
      </div>
      <div className="section">
        <h3>🔁 تحتاج تدريبًا أكثر</h3>
        {practice.length ? (
          <div className="word-chips">
            {practice.map((w) => (
              <span key={w.id}>
                {w.emoji} <span className="en">{w.en}</span>
              </span>
            ))}
          </div>
        ) : (
          <p className="muted">لا شيء الآن.</p>
        )}
      </div>
      <div className="section">
        <h3>🏅 الأنشطة</h3>
        <div className="word-chips">
          <span>🍎 فواكه قطفها: {st.counts.fruit ?? 0}</span>
          <span>🥚 بيض جمعه: {st.counts.egg ?? 0}</span>
          <span>🐟 مرات إطعام السمك: {st.counts.feedFish ?? 0}</span>
          <span>🌾 مرات إطعام الدجاج: {st.counts.feedChicken ?? 0}</span>
          <span>🎨 لوحات تلوين: {st.counts.coloring ?? 0}</span>
          <span>🔢 جولات أرقام: {st.counts.numbers ?? 0}</span>
        </div>
      </div>
    </>
  );
}

function Controls({ s }: { s: SaveFile }) {
  const settings = useGame((x) => x.settings);
  const recognitionOk = useRecognitionSupported();
  const set = useGame((x) => x.setSettings);
  const updateProfile = useGame((x) => x.updateProfile);
  const setTier = useGame((x) => x.setTierOverride);
  const [onDevice, setOnDevice] = useState<boolean | null>(null);
  useEffect(() => {
    void onDeviceAvailable().then(setOnDevice);
  }, []);
  return (
    <>
      <div className="section">
        <h3>العمر والمستوى</h3>
        <div className="setting-row">
          <span>عمر الطفل</span>
          <div className="row">
            {[3, 4, 5, 6, 7, 8, 9, 10].map((a) => (
              <button
                key={a}
                className={`pill${s.profile.age === a ? ' sel' : ''}`}
                onClick={() => updateProfile({ age: a })}
              >
                <span className="en">{a}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="setting-row">
          <span>مستوى التعلّم</span>
          <div className="row">
            <button className={`pill${s.tierOverride === null ? ' sel' : ''}`} onClick={() => setTier(null)}>
              تلقائي
            </button>
            {([0, 1, 2, 3] as Tier[]).map((t) => (
              <button key={t} className={`pill${s.tierOverride === t ? ' sel' : ''}`} onClick={() => setTier(t)}>
                {TIER_INFO[t].ages}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="section">
        <h3>الصوت واللغة</h3>
        <div className="setting-row">
          <span>المؤثرات الصوتية</span>
          <Toggle label="Sound effects" on={settings.sfx} onChange={(v) => set({ sfx: v })} />
        </div>
        <div className="setting-row">
          <span>الموسيقى</span>
          <Toggle label="Music" on={settings.music} onChange={(v) => set({ music: v })} />
        </div>
        <div className="setting-row">
          <span>
            قراءة التعليمات بالعربية بصوت مسموع
            {!hasArabicVoice() && ' (لا يوجد صوت عربي على هذا الجهاز؛ تظهر التعليمات مكتوبة)'}
          </span>
          <Toggle label="Arabic voice" on={settings.speakArabic} onChange={(v) => set({ speakArabic: v })} />
        </div>
        <p className="muted">لغة الواجهة: العربية، والمفردات بالإنجليزية (الإنجليزية الأمريكية).</p>
      </div>
      <div className="section">
        <h3>الميكروفون والخصوصية</h3>
        <div className="setting-row">
          <span>السماح بالإجابة بالصوت</span>
          <Toggle label="Microphone" on={settings.micEnabled} onChange={(v) => set({ micEnabled: v })} />
        </div>
        <div className="setting-row">
          <span>
            تفضيل التعرّف على الكلام داخل الجهاز
            <br />
            <small className="muted">
              {onDevice === null
                ? '…'
                : onDevice
                  ? 'متاح على هذا المتصفح: الصوت لا يغادر الجهاز.'
                  : 'غير متاح هنا: المتصفح يرسل الصوت إلى خدمة التعرّف الخاصة به (Google أو Apple) ليحوّله إلى نص.'}
            </small>
          </span>
          <Toggle label="On-device" on={settings.preferOnDevice} onChange={(v) => set({ preferOnDevice: v })} />
        </div>
        <ul className="muted" style={{ paddingInlineStart: 18 }}>
          <li>لا نسجّل صوت طفلك ولا نحفظه. نقارن النص المسموع بالإجابة ثم نتجاهله.</li>
          <li>يُطلب إذن الميكروفون فقط عند الضغط على زر 🎤.</li>
          <li>كل التقدّم محفوظ على هذا الجهاز فقط. لا حسابات، لا دردشة، لا لوحات صدارة عامة، لا إعلانات.</li>
          <li>
            حالة الجهاز: التعرّف على الكلام{' '}
            {recognitionOk ? '✅ مدعوم' : '❌ غير مدعوم (استخدم Chrome أو Edge أو Safari)'} · النطق{' '}
            {ttsSupported() ? '✅' : '❌'}
          </li>
          <li>
            صوت الراوية (أنثوي رقيق): <span className="en">{voiceName('en') ?? '—'}</span>
            {voiceName('ar') && (
              <>
                {' '}
                · العربي: <span className="en">{voiceName('ar')}</span>
              </>
            )}
            . الصوت من أصوات الجهاز نفسه، لذلك يختلف قليلًا بين الأجهزة.
          </li>
          <li>
            تقييم دقة النطق (لكل صوت): {getAssessor().available ? 'مفعّل' : 'غير مفعّل'}. التعرّف على الكلام يتحقق من
            الكلمة فقط، ولا يقيس جودة النطق.
          </li>
        </ul>
      </div>
    </>
  );
}

function Plans() {
  return (
    <>
      <div className="section">
        <h3>المجاني</h3>
        <ul>
          {FREE_FEATURES_AR.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </div>
      <div className="section">
        <h3>⭐ المميّز (قريبًا)</h3>
        <ul>
          {PREMIUM_FEATURES_AR.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <div className="stat-grid">
          {PLANS.map((p) => (
            <div key={p.id} className="stat">
              <b className="en">${p.price}</b>
              {p.ar}
            </div>
          ))}
        </div>
        <p className="muted">
          الاشتراكات غير مفعّلة في هذه النسخة: لا يوجد أي دفع داخل اللعبة. عند تفعيلها ستتم فقط من هنا (ركن الوالدين)
          عبر متجر التطبيقات أو خادم دفع آمن، وبعد موافقة أحد الوالدين.
        </p>
      </div>
    </>
  );
}

function DataTab({ s, onClose }: { s: SaveFile; onClose: () => void }) {
  const del = useGame((x) => x.deleteChild);
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="section">
      <h3>بيانات الطفل</h3>
      <p className="muted">يمكنك تنزيل نسخة من تقدّم طفلك أو حذفها نهائيًا من هذا الجهاز.</p>
      <div className="lesson-actions" style={{ justifyContent: 'flex-start' }}>
        <button
          className="btn white"
          onClick={() => {
            const blob = new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = `my-english-world-${s.profile.name}.json`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 1000);
          }}
        >
          ⬇️ تنزيل التقدّم
        </button>
        {!confirm ? (
          <button className="btn coral" onClick={() => setConfirm(true)}>
            🗑️ حذف ملف {s.profile.name}
          </button>
        ) : (
          <button
            className="btn coral"
            onClick={() => {
              del(s.id);
              onClose();
            }}
          >
            تأكيد الحذف النهائي
          </button>
        )}
      </div>
    </div>
  );
}

export function ParentArea({ onClose }: { onClose: () => void }) {
  const [ok, setOk] = useState(false);
  const saves = useGame((x) => x.saves);
  const activeId = useGame((x) => x.activeId);
  const select = useGame((x) => x.selectChild);
  const [tab, setTab] = useState<'progress' | 'controls' | 'plans' | 'data'>('progress');
  if (!ok) return <Gate onPass={() => setOk(true)} onClose={onClose} />;

  const list = Object.values(saves);
  const s = (activeId && saves[activeId]) || list[0];

  return (
    <Sheet title="👨‍👩‍👧 ركن الوالدين" wide onClose={onClose}>
      {list.length > 1 && (
        <div className="tabs">
          {list.map((c) => (
            <button key={c.id} className={`pill${c.id === s?.id ? ' sel' : ''}`} onClick={() => select(c.id)}>
              {c.profile.name}
            </button>
          ))}
        </div>
      )}
      {!s ? (
        <p>لا يوجد ملف طفل بعد. أنشئ شخصية من الشاشة الرئيسية.</p>
      ) : (
        <>
          <div className="tabs">
            {(
              [
                ['progress', '📊 التقدّم'],
                ['controls', '🎛️ الإعدادات'],
                ['plans', '⭐ الاشتراك'],
                ['data', '🗂️ البيانات'],
              ] as const
            ).map(([id, label]) => (
              <button key={id} className={`pill${tab === id ? ' sel' : ''}`} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
          </div>
          {tab === 'progress' && <Progress s={s} />}
          {tab === 'controls' && <Controls s={s} />}
          {tab === 'plans' && <Plans />}
          {tab === 'data' && <DataTab s={s} onClose={onClose} />}
        </>
      )}
    </Sheet>
  );
}
