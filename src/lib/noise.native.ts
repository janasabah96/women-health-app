// Calm sounds for the baby on phones: the same five sounds as the web version (rain, waves, fan, heartbeat, soft shhh),
// made once into short loops so they play with the screen off and in silent mode.
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

const FILES = [
  require('../../assets/audio/noise/rain.m4a'),
  require('../../assets/audio/noise/waves.m4a'),
  require('../../assets/audio/noise/fan.m4a'),
  require('../../assets/audio/noise/heartbeat.m4a'),
  require('../../assets/audio/noise/shh.m4a'),
];

let player: AudioPlayer | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let fade: ReturnType<typeof setInterval> | null = null;

function clear() {
  if (timer) clearTimeout(timer);
  if (fade) clearInterval(fade);
  timer = null;
  fade = null;
}

export function stopNoise() {
  clear();
  const p = player;
  player = null;
  if (!p) return;
  try {
    p.pause();
    p.remove();
  } catch {
    // already gone
  }
}

export function startNoise(kind: number, onAutoStop?: () => void) {
  stopNoise();
  const file = FILES[kind] ?? FILES[0];
  setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'mixWithOthers' }).catch(() => {});
  const p = createAudioPlayer(file);
  player = p;
  p.loop = true;
  p.volume = 0;
  p.play();
  // fades in, kept soft
  let v = 0;
  fade = setInterval(() => {
    v = Math.min(0.6, v + 0.06);
    try { p.volume = v; } catch { /* stopped */ }
    if (v >= 0.6 && fade) { clearInterval(fade); fade = null; }
  }, 150);
  // stops by itself after 30 minutes
  timer = setTimeout(() => { stopNoise(); onAutoStop?.(); }, 30 * 60000);
}
