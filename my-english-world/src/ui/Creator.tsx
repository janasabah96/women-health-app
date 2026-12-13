/**
 * Character creation: boy/girl, name, look (skin, hair, clothes, accessory), voice, age,
 * then meet the family. Every choice updates the 3D preview immediately.
 */
import { useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group } from 'three';
import { Avatar } from '../character/Avatar';
import {
  ACCESSORIES,
  CLOTH_COLORS,
  FAMILY,
  HAIR_COLORS,
  HAIR_STYLES,
  PANTS_COLORS,
  SKIN_TONES,
  defaultLook,
  type Gender,
  type Look,
} from '../character/look';
import { VOICE_PRESETS, speakEn, speakAr, type VoiceKind } from '../voice/tts';
import { useGame } from '../game/store';
import { tierForAge, TIER_INFO } from '../learning/srs';
import { sfx, unlockAudio } from '../audio/sfx';
import type { PlayerAction } from '../game/world';
import { TOON } from '../world/toon';

const STEPS = ['gender', 'name', 'look', 'voice', 'age', 'family'] as const;
type Step = (typeof STEPS)[number];

const NAME_IDEAS: Record<Gender, string[]> = {
  boy: ['Adam', 'Omar', 'Yusuf', 'Ali', 'Sami'],
  girl: ['Lina', 'Sara', 'Maryam', 'Jana', 'Noor'],
};

function Spin({ children, speed = 0.5 }: { children: React.ReactNode; speed?: number }) {
  const g = useRef<Group>(null);
  useFrame((_, dt) => {
    if (g.current) g.current.rotation.y += dt * speed;
  });
  return <group ref={g}>{children}</group>;
}

export function AvatarStage({
  look,
  pose = 'idle',
  family = false,
}: {
  look: Look;
  pose?: PlayerAction;
  family?: boolean;
}) {
  return (
    <Canvas camera={{ position: family ? [0, 1.4, 7.6] : [0, 0.9, 4.6], fov: 40 }} dpr={[1, 2]} shadows="percentage">
      <hemisphereLight args={['#ffffff', '#ffe6cc', 1.5]} />
      <directionalLight position={[3, 5, 4]} intensity={1.5} castShadow />
      {family ? (
        <group position={[0, -1.1, 0]}>
          {FAMILY.map((m, i) => (
            <group
              key={m.id}
              position={[[-2.1, -0.8, 0.8, 2.1][i], 0, i % 2 ? 0.4 : 0]}
              rotation={[0, [0.35, 0.15, -0.15, -0.35][i], 0]}
            >
              <Avatar look={m.look} scale={m.scale * 0.85} pose="wave" />
            </group>
          ))}
          <group position={[0, 0, 1.2]}>
            <Avatar look={look} pose="cheer" scale={0.85} />
          </group>
        </group>
      ) : (
        <group position={[0, -0.95, 0]}>
          <Spin speed={pose === 'wave' ? 0 : 0.6}>
            <Avatar look={look} pose={pose} scale={1.1} />
          </Spin>
        </group>
      )}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, family ? -1.1 : -0.95, 0]} receiveShadow>
        <circleGeometry args={[family ? 4 : 1.4, 32]} />
        <meshToonMaterial gradientMap={TOON} color="#9be08a" />
      </mesh>
    </Canvas>
  );
}

export function Creator({ onDone, onBack }: { onDone: () => void; onBack: () => void }) {
  const create = useGame((s) => s.createChild);
  const [step, setStep] = useState<Step>('gender');
  const [look, setLook] = useState<Look>(defaultLook('girl'));
  const [gender, setGender] = useState<Gender | null>(null);
  const [name, setName] = useState('');
  const [voice, setVoice] = useState<VoiceKind>('bright');
  const [age, setAge] = useState<number | null>(null);
  const [pose, setPose] = useState<PlayerAction>('idle');

  const i = STEPS.indexOf(step);
  const canNext =
    (step === 'gender' && !!gender) ||
    (step === 'name' && name.trim().length > 0) ||
    step === 'look' ||
    step === 'voice' ||
    (step === 'age' && age !== null) ||
    step === 'family';

  const next = () => {
    unlockAudio();
    sfx.pop();
    if (step === 'family') {
      create({ name: name.trim(), look, voice, age: age ?? 5, createdAt: Date.now() });
      void speakEn(`Welcome to My English World, ${name.trim()}!`, { voice });
      onDone();
      return;
    }
    const n = STEPS[i + 1];
    setStep(n);
    if (n === 'family') {
      void speakAr('تعرّف على عائلتك!');
      void speakEn('This is my family: Mom, Dad, my brother and my sister!', { queue: true });
    }
    if (n === 'voice') void speakAr('اختر صوت شخصيتك');
    if (n === 'age') void speakAr('كم عمرك؟');
  };
  const back = () => {
    sfx.tap();
    if (i === 0) onBack();
    else setStep(STEPS[i - 1]);
  };

  const upd = (p: Partial<Look>) => {
    sfx.tap();
    setLook((l) => ({ ...l, ...p }));
  };

  return (
    <div
      className="creator"
      style={{
        backgroundImage:
          "linear-gradient(rgba(255, 246, 228, 0.55), rgba(255, 246, 228, 0.88)), url('art/welcome-683.webp')",
      }}
    >
      <div className="creator-head">
        <button className="btn white small" onClick={back}>
          → رجوع
        </button>
        <div className="steps" aria-label={`Step ${i + 1} of ${STEPS.length}`}>
          {STEPS.map((s, k) => (
            <span key={s} className={k <= i ? 'on' : ''} />
          ))}
        </div>
        <span style={{ width: 80 }} />
      </div>

      <div className="creator-body">
        <div className="preview">
          {step === 'family' ? <AvatarStage look={look} family /> : <AvatarStage look={look} pose={pose} />}
        </div>
        <div className="options">
          {step === 'gender' && (
            <>
              <h2>هل أنت ولد أم بنت؟</h2>
              <div className="gender-pick">
                {(['boy', 'girl'] as Gender[]).map((g) => (
                  <button
                    key={g}
                    className={gender === g ? 'sel' : ''}
                    onClick={() => {
                      sfx.pop();
                      setGender(g);
                      setLook(defaultLook(g));
                      void speakEn(g === 'boy' ? 'Boy' : 'Girl');
                    }}
                  >
                    <span className="em">{g === 'boy' ? '👦' : '👧'}</span>
                    {g === 'boy' ? 'ولد' : 'بنت'}
                    <span className="en">{g === 'boy' ? 'Boy' : 'Girl'}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 'name' && (
            <>
              <h2>ما اسمك؟</h2>
              <input
                className="name-input"
                value={name}
                maxLength={14}
                placeholder="اكتب اسمك"
                onChange={(e) => setName(e.target.value)}
                aria-label="Name"
                autoFocus
              />
              <h3>أو اختر اسمًا:</h3>
              <div className="row">
                {NAME_IDEAS[gender ?? 'girl'].map((n) => (
                  <button
                    key={n}
                    className={`pill${name === n ? ' sel' : ''}`}
                    onClick={() => {
                      sfx.tap();
                      setName(n);
                      void speakEn(n);
                    }}
                  >
                    <span className="en">{n}</span>
                  </button>
                ))}
              </div>
              <p className="muted">نحفظ الاسم على هذا الجهاز فقط. لا تكتب الاسم الكامل أو العنوان.</p>
            </>
          )}

          {step === 'look' && (
            <>
              <h2>صمّم شخصيتك</h2>
              <h3>لون البشرة</h3>
              <div className="row">
                {SKIN_TONES.map((c) => (
                  <button
                    key={c}
                    className={`swatch${look.skin === c ? ' sel' : ''}`}
                    style={{ background: c }}
                    onClick={() => upd({ skin: c })}
                    aria-label="Skin tone"
                  />
                ))}
              </div>
              <h3>تسريحة الشعر</h3>
              <div className="row">
                {HAIR_STYLES.map((h) => (
                  <button
                    key={h.id}
                    className={`pill${look.hairStyle === h.id ? ' sel' : ''}`}
                    onClick={() => upd({ hairStyle: h.id })}
                  >
                    {h.ar}
                  </button>
                ))}
              </div>
              <h3>لون الشعر</h3>
              <div className="row">
                {HAIR_COLORS.map((c) => (
                  <button
                    key={c}
                    className={`swatch${look.hairColor === c ? ' sel' : ''}`}
                    style={{ background: c }}
                    onClick={() => upd({ hairColor: c })}
                    aria-label="Hair color"
                  />
                ))}
              </div>
              <h3>لون القميص</h3>
              <div className="row">
                {CLOTH_COLORS.map((c) => (
                  <button
                    key={c}
                    className={`swatch${look.shirt === c ? ' sel' : ''}`}
                    style={{ background: c }}
                    onClick={() => upd({ shirt: c })}
                    aria-label="Shirt color"
                  />
                ))}
              </div>
              <h3>{look.gender === 'girl' ? 'لون التنورة' : 'لون البنطال'}</h3>
              <div className="row">
                {PANTS_COLORS.map((c) => (
                  <button
                    key={c}
                    className={`swatch${look.pants === c ? ' sel' : ''}`}
                    style={{ background: c }}
                    onClick={() => upd({ pants: c })}
                    aria-label="Pants color"
                  />
                ))}
              </div>
              <h3>لون الحذاء</h3>
              <div className="row">
                {['#e53935', '#ffffff', '#1e88e5', '#43a047', '#212121', '#ec407a'].map((c) => (
                  <button
                    key={c}
                    className={`swatch${look.shoes === c ? ' sel' : ''}`}
                    style={{ background: c }}
                    onClick={() => upd({ shoes: c })}
                    aria-label="Shoes color"
                  />
                ))}
              </div>
              <h3>إكسسوار</h3>
              <div className="row">
                {ACCESSORIES.map((a) => (
                  <button
                    key={a.id}
                    className={`pill${look.accessory === a.id ? ' sel' : ''}`}
                    onClick={() => upd({ accessory: a.id })}
                  >
                    {a.emoji} {a.ar}
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 'voice' && (
            <>
              <h2>اختر صوت شخصيتك</h2>
              <p className="muted">اضغط لتسمع الصوت.</p>
              <div className="row">
                {(Object.keys(VOICE_PRESETS) as VoiceKind[])
                  .filter((v) => v !== 'teacher')
                  .map((v) => (
                    <button
                      key={v}
                      className={`pill${voice === v ? ' sel' : ''}`}
                      style={{ minHeight: 64, fontSize: '1.2rem' }}
                      onClick={() => {
                        setVoice(v);
                        setPose('wave');
                        setTimeout(() => setPose('idle'), 2200);
                        void speakEn(`Hello! My name is ${name || 'Sam'}!`, { voice: v });
                      }}
                    >
                      {VOICE_PRESETS[v].emoji} {VOICE_PRESETS[v].ar}
                    </button>
                  ))}
              </div>
              <p className="muted">الأصوات تأتي من جهازك نفسه، وقد تختلف قليلًا بين الأجهزة.</p>
            </>
          )}

          {step === 'age' && (
            <>
              <h2>كم عمرك؟</h2>
              <div className="age-grid">
                {[3, 4, 5, 6, 7, 8, 9, 10].map((a) => (
                  <button
                    key={a}
                    className={age === a ? 'sel' : ''}
                    onClick={() => {
                      sfx.pop();
                      setAge(a);
                      const n = ['three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][a - 3];
                      void speakEn(`I am ${n}!`);
                    }}
                  >
                    <span className="en">{a}</span>
                  </button>
                ))}
              </div>
              {age !== null && (
                <p className="muted">
                  مستوى التعلّم: {TIER_INFO[tierForAge(age)].ar}. سيتغيّر تلقائيًا حسب تقدّم طفلك.
                </p>
              )}
            </>
          )}

          {step === 'family' && (
            <>
              <h2>تعرّف على عائلتك!</h2>
              <div className="grid">
                {FAMILY.map((m) => (
                  <button
                    key={m.id}
                    className="tile"
                    onClick={() => {
                      sfx.pop();
                      void speakEn(m.en);
                    }}
                  >
                    <span className="em">{{ mother: '👩', father: '👨', brother: '👦', sister: '👧' }[m.id]}</span>
                    <span className="en">{m.en}</span>
                    <small>{m.ar}</small>
                  </button>
                ))}
              </div>
              <p className="muted">ستجدهم يمشون في البيت والحديقة. اضغط عليهم لتتعلّم كلمات جديدة!</p>
            </>
          )}
        </div>
      </div>

      <div className="creator-foot">
        <span />
        <button className="btn coral big" disabled={!canNext} onClick={next}>
          {step === 'family' ? '🌍 ادخل العالم!' : 'التالي ←'}
        </button>
      </div>
    </div>
  );
}
