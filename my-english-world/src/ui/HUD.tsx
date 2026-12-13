import { useEffect, useRef, useState } from 'react';
import { useWorld, PLACES_MENU, type Zone } from '../game/world';
import { useSave, levelOf } from '../game/store';
import { speakEn, speakAr } from '../voice/tts';
import { sfx, unlockAudio } from '../audio/sfx';

function Joystick() {
  const base = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const pid = useRef<number | null>(null);

  const move = (e: React.PointerEvent) => {
    const el = base.current;
    if (!el || pid.current !== e.pointerId) return;
    const r = el.getBoundingClientRect();
    const R = r.width / 2;
    let dx = e.clientX - (r.left + R);
    let dy = e.clientY - (r.top + R);
    const d = Math.hypot(dx, dy);
    const max = R - 20;
    if (d > max) {
      dx = (dx / d) * max;
      dy = (dy / d) * max;
    }
    setKnob({ x: dx, y: dy });
    useWorld.getState().setStick(dx / max, dy / max);
  };
  const end = () => {
    pid.current = null;
    setKnob({ x: 0, y: 0 });
    useWorld.getState().setStick(0, 0);
  };
  return (
    <div
      ref={base}
      className="joystick"
      onPointerDown={(e) => {
        unlockAudio();
        pid.current = e.pointerId;
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      aria-label="Move"
    >
      <div className="knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
    </div>
  );
}

const ZONE_NAMES: Record<Exclude<Zone, null>, { ar: string; en: string }> = {
  house: { ar: 'البيت', en: 'House' },
  garden: { ar: 'الحديقة', en: 'Garden' },
  pond: { ar: 'البركة', en: 'Pond' },
  coop: { ar: 'قنّ الدجاج', en: 'Chicken coop' },
  farm: { ar: 'رفوف الزراعة', en: 'Planting shelves' },
  playground: { ar: 'الملعب', en: 'Playground' },
};

export function HUD() {
  const save = useSave();
  const zone = useWorld((s) => s.zone);
  const zoom = useWorld((s) => s.zoom);
  const setPanel = useWorld((s) => s.setPanel);
  const [touch] = useState(() => typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0));
  const [bannerKey, setBannerKey] = useState(0);

  useEffect(() => {
    if (zone) setBannerKey((k) => k + 1);
  }, [zone]);

  if (!save) return null;
  const lv = levelOf(save);
  const mission = save.daily?.missions.find((m) => !m.done);
  const allDone = save.daily && save.daily.missions.every((m) => m.done);

  return (
    <>
      <div className="hud-top">
        <div className="hud-group">
          <button
            className="me-chip"
            onClick={() => {
              sfx.tap();
              setPanel('words');
            }}
            aria-label="My words"
          >
            <span className="lvl" style={{ ['--p' as string]: `${Math.round((lv.into / lv.need) * 100)}%` }}>
              <b className="en">{lv.level}</b>
            </span>
            <span className="nm">{save.profile.name}</span>
          </button>
          <div className="coins" aria-label={`${save.coins} coins`}>
            <span className="coin-ico">★</span>
            <span className="en">{save.coins}</span>
          </div>
        </div>
        <div className="hud-group">
          <button
            className="icon-btn"
            onClick={() => {
              sfx.tap();
              setPanel('settings');
            }}
            aria-label="Settings"
          >
            ⚙️
          </button>
          <button
            className="icon-btn"
            onClick={() => {
              unlockAudio();
              sfx.tap();
              setPanel('menu');
            }}
            aria-label="Menu"
          >
            ☰
          </button>
        </div>
      </div>

      <button
        className="mission-chip"
        onClick={() => {
          sfx.tap();
          if (mission) {
            void speakAr(mission.ar);
            void speakEn(mission.en, { queue: true });
          }
          setPanel('missions');
        }}
      >
        {mission ? (
          <>
            <span style={{ fontSize: '1.6rem' }}>{mission.emoji}</span>
            <span style={{ minWidth: 0, flex: 1 }}>
              <div>{mission.ar}</div>
              <div className="bar">
                <i style={{ width: `${(mission.progress / mission.target) * 100}%` }} />
              </div>
            </span>
          </>
        ) : allDone ? (
          <>
            <span style={{ fontSize: '1.6rem' }}>{save.daily?.chestOpened ? '🏅' : '🎁'}</span>
            <span>{save.daily?.chestOpened ? 'أنهيت مهام اليوم!' : 'افتح صندوق الكنز!'}</span>
          </>
        ) : null}
      </button>

      {zone && (
        <div key={bannerKey} className="zone-banner">
          {ZONE_NAMES[zone].ar} · <span className="en">{ZONE_NAMES[zone].en}</span>
        </div>
      )}

      {touch && <Joystick />}

      <ZoneActions zone={zone} />

      <div className="hud-bottom">
        <div className="zoom">
          <button className="icon-btn" aria-label="Zoom in" onClick={() => useWorld.getState().setZoom(zoom - 0.2)}>
            ➕
          </button>
          <button className="icon-btn" aria-label="Zoom out" onClick={() => useWorld.getState().setZoom(zoom + 0.2)}>
            ➖
          </button>
        </div>
        <button
          className="mic-fab"
          aria-label="Speaking challenge"
          onClick={() => {
            unlockAudio();
            sfx.tap();
            setPanel('speaking');
          }}
        >
          🎤
        </button>
      </div>
    </>
  );
}

function ZoneActions({ zone }: { zone: Zone }) {
  const w = useWorld.getState();
  const go = (id: Exclude<Zone, null>) => {
    const p = PLACES_MENU.find((x) => x.id === id)!;
    w.walkTo(p.x, p.z);
  };
  if (zone === 'pond')
    return (
      <div className="zone-actions">
        <button className="btn sky" onClick={() => w.feedFish()}>
          🍤 أطعم السمك
        </button>
        <button className="btn grape" onClick={() => w.setPanel('shop')}>
          🛒 متجر البركة
        </button>
      </div>
    );
  if (zone === 'coop')
    return (
      <div className="zone-actions">
        <button className="btn" onClick={() => w.feedChickens()}>
          🌾 أطعم الدجاج
        </button>
      </div>
    );
  if (!zone)
    return (
      <div className="zone-actions">
        <button className="btn white small" onClick={() => go('garden')}>
          🍎 الحديقة
        </button>
        <button className="btn white small" onClick={() => go('pond')}>
          🐟 البركة
        </button>
        <button className="btn white small" onClick={() => go('coop')}>
          🐔 الدجاج
        </button>
      </div>
    );
  return null;
}
