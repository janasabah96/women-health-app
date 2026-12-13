/**
 * Sound effects and background music, synthesised with the Web Audio API
 * (no audio files, no licences needed). Swap any function for a recorded sample later.
 */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let sfxOn = true;
let musicOn = true;
let musicTimer: ReturnType<typeof setInterval> | null = null;

function ac(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    ctx = new C();
    master = ctx.createGain();
    master.gain.value = 0.6;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Call from the first user gesture so iOS lets us play sound. */
export function unlockAudio() {
  ac();
}

export function setSfx(on: boolean) {
  sfxOn = on;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.3, slideTo?: number) {
  const c = ac();
  if (!c || !master || !sfxOn) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  const t = c.currentTime + start;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise(start: number, dur: number, vol = 0.2, filterFreq = 1200) {
  const c = ac();
  if (!c || !master || !sfxOn) return;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = filterFreq;
  const g = c.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(master);
  src.start(c.currentTime + start);
}

export const sfx = {
  tap: () => tone(660, 0, 0.08, 'triangle', 0.2),
  pop: () => tone(400, 0, 0.12, 'sine', 0.35, 900),
  coin: () => {
    tone(988, 0, 0.09, 'square', 0.12);
    tone(1319, 0.08, 0.25, 'square', 0.12);
  },
  success: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.25, 'triangle', 0.25)),
  tryAgain: () => {
    tone(440, 0, 0.18, 'sine', 0.18);
    tone(392, 0.16, 0.25, 'sine', 0.18);
  },
  whoosh: () => noise(0, 0.35, 0.25, 800),
  splash: () => {
    noise(0, 0.4, 0.35, 600);
    tone(300, 0, 0.2, 'sine', 0.1, 120);
  },
  cluck: () => {
    tone(700, 0, 0.06, 'sawtooth', 0.12, 500);
    tone(820, 0.09, 0.07, 'sawtooth', 0.1, 560);
  },
  thud: () => tone(140, 0, 0.18, 'sine', 0.4, 60),
  door: () => tone(220, 0, 0.35, 'sawtooth', 0.06, 160),
  click: () => tone(1200, 0, 0.03, 'square', 0.08),
  micOn: () => tone(880, 0, 0.12, 'sine', 0.2, 1320),
  micOff: () => tone(1320, 0, 0.12, 'sine', 0.2, 880),
  chest: () => [392, 494, 587, 784, 988].forEach((f, i) => tone(f, i * 0.07, 0.3, 'triangle', 0.22)),
  munch: () => [0, 0.15, 0.3].forEach((t) => noise(t, 0.08, 0.3, 2500)),
  snore: () => tone(110, 0, 0.8, 'sine', 0.15, 90),
};

// --- background music: a soft generative pentatonic tune ---------------------------------
const SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
const BASS = [130.81, 174.61, 196.0, 130.81];

export function setMusic(on: boolean) {
  musicOn = on;
  if (!on && musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
  // only start once a user gesture has created the audio context
  if (on && ctx) startMusic();
}

export function startMusic() {
  if (!musicOn || musicTimer || !ac()) return;
  let step = 0;
  musicTimer = setInterval(() => {
    const c = ac();
    if (!c || !master || document.hidden) return;
    const play = (f: number, dur: number, vol: number, type: OscillatorType) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type;
      o.frequency.value = f;
      const t = c.currentTime;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(master!);
      o.start(t);
      o.stop(t + dur + 0.05);
    };
    if (step % 4 === 0) play(BASS[(step / 4) % BASS.length], 1.6, 0.05, 'sine');
    if (Math.random() < 0.7) play(SCALE[Math.floor(Math.random() * SCALE.length)], 0.5, 0.035, 'triangle');
    step++;
  }, 420);
}
