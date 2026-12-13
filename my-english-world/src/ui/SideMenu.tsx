import { useWorld, PLACES_MENU } from '../game/world';
import { useSave } from '../game/store';
import { sfx } from '../audio/sfx';
import { speakEn } from '../voice/tts';

export function SideMenu({ onExit }: { onExit: () => void }) {
  const save = useSave();
  const setPanel = useWorld((s) => s.setPanel);
  const close = () => setPanel(null);
  const go = (x: number, z: number, en: string) => {
    sfx.whoosh();
    useWorld.getState().goTo(x, z);
    void speakEn(en);
    close();
  };
  const chestReady = save?.daily && !save.daily.chestOpened && save.daily.missions.every((m) => m.done);

  return (
    <div className="menu-backdrop" onClick={close}>
      <nav className="side-menu" onClick={(e) => e.stopPropagation()} aria-label="Menu">
        <div className="sheet-head">
          <h2>القائمة</h2>
          <button className="close-x" onClick={close} aria-label="Close">
            ✕
          </button>
        </div>

        <h3>🎮 ألعاب تعليمية</h3>
        <div className="menu-grid">
          <Tile em="🎤" ar="تحدّي التحدّث" en="Speaking" onClick={() => setPanel('speaking')} />
          <Tile em="🎨" ar="التلوين" en="Coloring" onClick={() => setPanel('coloring')} />
          <Tile em="🔢" ar="الأرقام" en="Numbers" onClick={() => setPanel('numbers')} />
          <Tile em="👩‍🍳" ar="ساعد ماما" en="Help Mom" onClick={() => setPanel('helpMom')} />
          <Tile em="🪴" ar="رفوف الزراعة" en="Planting" onClick={() => setPanel('planting')} />
          <Tile em="📖" ar="كلماتي" en="My words" onClick={() => setPanel('words')} />
        </div>

        <h3>🗺️ اذهب إلى</h3>
        <div className="menu-grid">
          {PLACES_MENU.map((p) => (
            <Tile key={p.id} em={p.emoji} ar={p.ar} en={p.en} onClick={() => go(p.x, p.z, p.en)} />
          ))}
        </div>

        <h3>⭐ أكثر</h3>
        <div className="menu-grid">
          <Tile em="🎁" ar="مهام اليوم" en="Missions" onClick={() => setPanel('missions')} badge={chestReady ? 'جاهز!' : undefined} />
          <Tile em="🛒" ar="متجر البركة" en="Pond shop" onClick={() => setPanel('shop')} />
          <Tile em="⚙️" ar="الإعدادات" en="Settings" onClick={() => setPanel('settings')} />
          <Tile em="👨‍👩‍👧" ar="ركن الوالدين" en="Parents" onClick={() => setPanel('parent')} />
          <Tile
            em="🏠"
            ar="الشاشة الرئيسية"
            en="Home screen"
            onClick={() => {
              close();
              onExit();
            }}
          />
        </div>
      </nav>
    </div>
  );
}

function Tile({ em, ar, en, onClick, badge }: { em: string; ar: string; en: string; onClick: () => void; badge?: string }) {
  return (
    <button
      className="menu-tile"
      onClick={() => {
        sfx.tap();
        onClick();
      }}
    >
      {badge && <span className="badge-new">{badge}</span>}
      <span className="em">{em}</span>
      <span>{ar}</span>
      <small className="en">{en}</small>
    </button>
  );
}
