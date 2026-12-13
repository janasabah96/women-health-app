import type { ReactNode } from 'react';
import { useWorld } from '../game/world';
import { useGame, useSave, BADGES } from '../game/store';
import { POND_SHOP, MAX_FISH } from '../game/config';
import { WORDS, getWord } from '../learning/vocabulary';
import { isLearned } from '../learning/srs';
import { speakEn } from '../voice/tts';
import { sfx } from '../audio/sfx';
import { toast } from '../game/events';

export function Sheet({ title, children, wide, onClose }: { title: ReactNode; children: ReactNode; wide?: boolean; onClose?: () => void }) {
  const close = onClose ?? (() => useWorld.getState().setPanel(null));
  return (
    <div className="backdrop" onClick={close}>
      <div className={`sheet${wide ? ' wide' : ''}`} role="dialog" aria-modal onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button className="close-x" onClick={close} aria-label="Close">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button className={`toggle${on ? ' on' : ''}`} role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} />
  );
}

/** Child-facing settings: sound only. Everything else is in the parent area. */
export function SettingsPanel() {
  const settings = useGame((s) => s.settings);
  const set = useGame((s) => s.setSettings);
  return (
    <Sheet title="⚙️ الإعدادات">
      <div className="section">
        <div className="setting-row">
          <span>🔔 المؤثرات الصوتية</span>
          <Toggle label="Sound effects" on={settings.sfx} onChange={(v) => set({ sfx: v })} />
        </div>
        <div className="setting-row">
          <span>🎵 الموسيقى</span>
          <Toggle label="Music" on={settings.music} onChange={(v) => set({ music: v })} />
        </div>
        <div className="setting-row">
          <span>🗣️ صوت الكلمات</span>
          <div className="row">
            {[0.4, 0.7, 1].map((v) => (
              <button key={v} className={`pill${settings.voiceVolume === v ? ' sel' : ''}`} onClick={() => set({ voiceVolume: v })}>
                {v === 0.4 ? 'منخفض' : v === 0.7 ? 'متوسط' : 'عالٍ'}
              </button>
            ))}
          </div>
        </div>
        <div className="setting-row">
          <span>🐢 سرعة النطق</span>
          <div className="row">
            {[0.8, 1, 1.15].map((v) => (
              <button
                key={v}
                className={`pill${settings.speechRate === v ? ' sel' : ''}`}
                onClick={() => {
                  set({ speechRate: v });
                  setTimeout(() => speakEn('Hello! Apple!'), 50);
                }}
              >
                {v === 0.8 ? 'بطيء' : v === 1 ? 'عادي' : 'سريع'}
              </button>
            ))}
          </div>
        </div>
      </div>
      <p className="muted">إعدادات العمر والميكروفون والخصوصية موجودة في ركن الوالدين.</p>
      <button className="btn grape" onClick={() => useWorld.getState().setPanel('parent')}>
        👨‍👩‍👧 ركن الوالدين
      </button>
    </Sheet>
  );
}

export function ShopPanel() {
  const save = useSave();
  if (!save) return null;
  const buy = (id: string, kind: 'fish' | 'decor', price: number) => {
    const r = useGame.getState().buyPondItem(id, kind, price);
    const w = getWord(POND_SHOP.find((x) => x.id === id)!.wordId);
    if (r === 'ok') {
      sfx.chest();
      void speakEn(`A new ${w.en}!`);
      toast(`${w.ar} جديدة في البركة!`, w.emoji);
      useGame.getState().recordAnswer(w.id, 'seen', true);
    } else if (r === 'coins') {
      sfx.tryAgain();
      toast('تحتاج عملات أكثر. قُل إجابات صحيحة لتربح!', '🎤');
    } else if (r === 'full') toast('البركة ممتلئة!', '🐟');
  };
  return (
    <Sheet title="🛒 متجر البركة" wide>
      <p className="muted">
        اشترِ أسماكًا وزينة بعملاتك. سمك في البركة: {save.pond.fish.length}/{MAX_FISH}
      </p>
      <div className="grid">
        {POND_SHOP.map((item) => {
          const w = getWord(item.wordId);
          const owned = item.kind === 'decor' && save.pond.decor.includes(item.id);
          const n = item.kind === 'fish' ? save.pond.fish.filter((f) => f.type === item.id).length : 0;
          return (
            <div key={item.id} className="tile">
              <button className="em" onClick={() => speakEn(w.en)} aria-label={`Hear ${w.en}`}>
                {w.emoji}
              </button>
              <div className="en">{w.en}</div>
              <small>
                {w.ar}
                {n > 0 ? ` · لديك ${n}` : ''}
              </small>
              {owned ? (
                <span className="muted">✅ لديك</span>
              ) : (
                <button className="btn small" disabled={save.coins < item.price} onClick={() => buy(item.id, item.kind, item.price)}>
                  <span className="coin-ico" style={{ width: 26, height: 26, fontSize: '0.8rem' }}>
                    ★
                  </span>
                  <span className="en">{item.price}</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </Sheet>
  );
}

export function WordBook() {
  const save = useSave();
  if (!save) return null;
  const found = WORDS.filter((w) => save.words[w.id]);
  const hidden = WORDS.length - found.length;
  return (
    <Sheet title="📖 كلماتي" wide>
      <p className="muted">
        اكتشفت {found.length} كلمة من {WORDS.length}. النجوم تكبر كلما قلتَ الكلمة بصوتك.
      </p>
      <div className="grid">
        {found.map((w) => {
          const p = save.words[w.id];
          return (
            <button key={w.id} className="tile" onClick={() => speakEn(w.en, { slow: true })}>
              <span className="em">{w.emoji}</span>
              <span className="en">{w.en}</span>
              <small>{w.ar}</small>
              <span className="stars" aria-label={`${p.box} of 5`}>
                {'★'.repeat(p.box)}
                {'☆'.repeat(5 - p.box)}
              </span>
              {isLearned(p) && <small>✅ تعلّمتها</small>}
            </button>
          );
        })}
        {Array.from({ length: Math.min(hidden, 6) }).map((_, i) => (
          <div key={i} className="tile" style={{ opacity: 0.5 }}>
            <span className="em">❔</span>
            <small>اكتشفها في العالم</small>
          </div>
        ))}
      </div>
      {save.badges.length > 0 && (
        <>
          <h3>أوسمتي</h3>
          <div className="row">
            {save.badges.map((b) => (
              <span key={b} className="pill">
                {BADGES[b]?.emoji} {BADGES[b]?.ar}
              </span>
            ))}
          </div>
        </>
      )}
    </Sheet>
  );
}

export function MissionsPanel() {
  const save = useSave();
  if (!save?.daily) return null;
  const d = save.daily;
  const allDone = d.missions.every((m) => m.done);
  return (
    <Sheet title="🎁 مهام اليوم">
      {d.missions.map((m) => (
        <div key={m.id} className="section" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: '2.2rem' }}>{m.done ? '✅' : m.emoji}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700 }}>{m.ar}</div>
            <div className="en muted">{m.en}</div>
            <div className="mission-chip" style={{ position: 'static', boxShadow: 'none', padding: 0, minHeight: 0, background: 'none' }}>
              <div className="bar" style={{ flex: 1 }}>
                <i style={{ width: `${(m.progress / m.target) * 100}%` }} />
              </div>
              <span className="en">
                {m.progress}/{m.target}
              </span>
            </div>
          </div>
          <button className="btn round sky" aria-label="Hear" onClick={() => speakEn(m.en)}>
            🔊
          </button>
        </div>
      ))}
      <div className="section" style={{ textAlign: 'center' }}>
        <div className={`chest${allDone && !d.chestOpened ? '' : ' locked'}`}>{d.chestOpened ? '🏅' : '🎁'}</div>
        <div style={{ fontWeight: 700 }}>
          {d.chestOpened ? 'فتحتَ صندوق اليوم! عد غدًا لمهام جديدة.' : allDone ? 'صندوق الكنز جاهز!' : 'أنهِ المهام الثلاث لتفتح صندوق الكنز.'}
        </div>
        <p className="muted">الصندوق فيه دائمًا ٣٠ عملة ووسام — بلا حظ ولا مفاجآت مدفوعة.</p>
        <button
          className="btn coral big"
          disabled={!allDone || d.chestOpened}
          onClick={() => {
            if (useGame.getState().openChest()) {
              void speakEn('Hooray! Great job today!');
            }
          }}
        >
          افتح الصندوق
        </button>
      </div>
    </Sheet>
  );
}
