import { useEffect, useState } from 'react';
import { useGame, useSave } from './game/store';
import { useWorld } from './game/world';
import { configureSpeech } from './voice/tts';
import { setMusic, setSfx, startMusic, unlockAudio } from './audio/sfx';
import { Welcome } from './ui/Welcome';
import { Creator } from './ui/Creator';
import { World } from './world/World';
import { HUD } from './ui/HUD';
import { Overlays } from './ui/Overlays';
import { LessonPanel } from './ui/LessonCard';
import { SideMenu } from './ui/SideMenu';
import { SettingsPanel, ShopPanel, WordBook, MissionsPanel } from './ui/Panels';
import { Coloring } from './minigames/Coloring';
import { NumbersGame } from './minigames/Numbers';
import { HelpMom } from './minigames/HelpMom';
import { Planting } from './minigames/Planting';
import { SpeakingChallenge } from './minigames/SpeakingChallenge';
import { ParentArea } from './parent/ParentArea';

type Screen = 'welcome' | 'create' | 'game';

function useSettingsSync() {
  const settings = useGame((s) => s.settings);
  useEffect(() => {
    configureSpeech({ volume: settings.voiceVolume, arabic: settings.speakArabic, rate: settings.speechRate });
    setSfx(settings.sfx);
    setMusic(settings.music);
  }, [settings]);
}

function Game({ onExit }: { onExit: () => void }) {
  const save = useSave();
  const panel = useWorld((s) => s.panel);
  const setPanel = useWorld((s) => s.setPanel);
  const ensureDaily = useGame((s) => s.ensureDaily);

  useEffect(() => {
    ensureDaily();
    const t = setInterval(() => {
      if (!document.hidden) {
        useGame.getState().tickPlayed(15);
        ensureDaily();
      }
    }, 15000);
    return () => clearInterval(t);
  }, [ensureDaily]);

  useEffect(() => {
    // fresh world state each time a child enters
    useWorld.setState({ lesson: null, panel: null, focus: null, target: null, pending: null, night: false });
  }, []);

  if (!save) return null;
  return (
    <div
      className="game"
      onPointerDown={() => {
        unlockAudio();
        startMusic();
      }}
    >
      <World />
      <HUD />
      <LessonPanel />
      {panel === 'menu' && <SideMenu onExit={onExit} />}
      {panel === 'settings' && <SettingsPanel />}
      {panel === 'shop' && <ShopPanel />}
      {panel === 'words' && <WordBook />}
      {panel === 'missions' && <MissionsPanel />}
      {panel === 'coloring' && <Coloring />}
      {panel === 'numbers' && <NumbersGame />}
      {panel === 'helpMom' && <HelpMom />}
      {panel === 'planting' && <Planting />}
      {panel === 'speaking' && <SpeakingChallenge />}
      {panel === 'parent' && <ParentArea onClose={() => setPanel(null)} />}
    </div>
  );
}

export default function App() {
  useSettingsSync();
  const [screen, setScreen] = useState<Screen>('welcome');
  const save = useSave();

  // if the active child was deleted, go home
  useEffect(() => {
    if (screen === 'game' && !save) setScreen('welcome');
  }, [screen, save]);

  return (
    <>
      {screen === 'welcome' && <Welcome onPlay={() => setScreen('game')} onNew={() => setScreen('create')} />}
      {screen === 'create' && <Creator onDone={() => setScreen('game')} onBack={() => setScreen('welcome')} />}
      {screen === 'game' && <Game onExit={() => setScreen('welcome')} />}
      <Overlays />
    </>
  );
}
