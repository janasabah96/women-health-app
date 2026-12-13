/**
 * Spoken audio for words, questions and praise.
 *
 * Uses the device's own speech synthesiser (Web Speech `speechSynthesis`), which works offline
 * on iOS, Android, macOS and Windows. When recorded voice-over files are added later, register
 * them with `registerRecording(text, url)`: a recording always wins over synthesis.
 */

export type VoiceKind = 'teacher' | 'bright' | 'calm' | 'deep' | 'robot';

export const VOICE_PRESETS: Record<VoiceKind, { ar: string; emoji: string; pitch: number; rate: number }> = {
  // The narrator: a soft, gentle female voice, a little slower than normal for young learners.
  teacher: { ar: 'جنى (رقيقة)', emoji: '🌸', pitch: 1.18, rate: 0.84 },
  bright: { ar: 'مرِحة', emoji: '😄', pitch: 1.4, rate: 0.92 },
  calm: { ar: 'هادئة', emoji: '🙂', pitch: 1.08, rate: 0.82 },
  deep: { ar: 'عميق', emoji: '🦁', pitch: 0.8, rate: 0.85 },
  robot: { ar: 'روبوت', emoji: '🤖', pitch: 0.5, rate: 1.0 },
};

let volume = 1;
let arabicEnabled = true;
let globalRate = 1;

export function configureSpeech(o: { volume?: number; arabic?: boolean; rate?: number }) {
  if (o.volume !== undefined) volume = o.volume;
  if (o.arabic !== undefined) arabicEnabled = o.arabic;
  if (o.rate !== undefined) globalRate = o.rate;
}

const recordings = new Map<string, string>();
export function registerRecording(text: string, url: string) {
  recordings.set(text.trim().toLowerCase(), url);
}

function synth(): SpeechSynthesis | null {
  return typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
}

export function ttsSupported(): boolean {
  return synth() !== null;
}

let voices: SpeechSynthesisVoice[] = [];
/** Chosen voice per language; cleared when the device's voice list changes. */
const picked: Partial<Record<'en' | 'ar', SpeechSynthesisVoice>> = {};
function loadVoices() {
  const s = synth();
  if (!s) return;
  voices = s.getVoices();
  delete picked.en;
  delete picked.ar;
}
if (synth()) {
  loadVoices();
  synth()!.addEventListener?.('voiceschanged', loadVoices);
}

/*
 * The narrator is a soft, gentle female voice on every device.
 * Device voices differ, so each one is scored: natural (neural) female voices first, then known
 * female voices, never a voice known to be male. Android only exposes codes like "en-us-x-sfg",
 * whose default is female, so an unknown voice is still acceptable.
 */
const FEMALE_EN = [
  'ana',
  'jenny',
  'aria',
  'ava',
  'emma',
  'michelle',
  'sonia',
  'libby',
  'maisie',
  'natasha',
  'clara',
  'samantha',
  'allison',
  'susan',
  'zoe',
  'nicky',
  'karen',
  'moira',
  'tessa',
  'fiona',
  'victoria',
  'serena',
  'kate',
  'zira',
  'hazel',
  'catherine',
  'google us english',
  'uk english female',
  'female',
];
const FEMALE_AR = [
  'zariyah',
  'salma',
  'hoda',
  'amany',
  'fatima',
  'laila',
  'layla',
  'mouna',
  'sana',
  'rana',
  'noura',
  'amina',
  'reem',
  'aysha',
  'iman',
  'yasmina',
  'female',
];
const MALE = [
  'male',
  'daniel',
  'alex',
  'fred',
  'tom',
  'aaron',
  'arthur',
  'guy',
  'david',
  'mark',
  'ryan',
  'christopher',
  'eric',
  'roger',
  'steffan',
  'rishi',
  'oliver',
  'george',
  'james',
  'brian',
  'andrew',
  'william',
  'thomas',
  'majed',
  'maged',
  'hamed',
  'tarik',
  'naayf',
  'shakir',
  'fahed',
  'omar',
  'bassel',
  'hamdan',
  'ali',
  'rami',
];

function scoreVoice(v: SpeechSynthesisVoice, lang: 'en' | 'ar'): number {
  const n = v.name.toLowerCase();
  const words = n.split(/[^a-z]+/);
  // "female" contains "male": check whole words for the male list.
  if (MALE.some((m) => words.includes(m)) && !words.includes('female')) return -100;
  let score = 0;
  if ((lang === 'en' ? FEMALE_EN : FEMALE_AR).some((f) => n.includes(f))) score += 10;
  if (n.includes('natural') || n.includes('neural') || n.includes('enhanced') || n.includes('premium')) score += 4;
  // A child-like, gentle English voice where Edge offers it.
  if (lang === 'en' && n.includes('ana')) score += 2;
  if (lang === 'en' && v.lang === 'en-US') score += 1;
  if (v.localService) score += 0.5; // works offline
  return score;
}

function pickVoice(lang: 'en' | 'ar'): SpeechSynthesisVoice | undefined {
  if (!voices.length) loadVoices();
  if (picked[lang] && voices.includes(picked[lang]!)) return picked[lang];
  const list = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(lang));
  let best: SpeechSynthesisVoice | undefined;
  let bestScore = -Infinity;
  for (const v of list) {
    const sc = scoreVoice(v, lang);
    if (sc > bestScore) {
      best = v;
      bestScore = sc;
    }
  }
  // Only male voices on this device: use one, with the soft pitch below.
  picked[lang] = best;
  return best;
}

/** Name of the voice in use, for the parent area. */
export function voiceName(lang: 'en' | 'ar'): string | null {
  return pickVoice(lang)?.name ?? null;
}

export function hasArabicVoice(): boolean {
  return !!pickVoice('ar');
}

let currentAudio: HTMLAudioElement | null = null;

export function stopSpeaking() {
  synth()?.cancel();
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
}

function speakRaw(text: string, lang: 'en' | 'ar', pitch: number, rate: number, queue: boolean): Promise<void> {
  const s = synth();
  if (!s || volume <= 0) return Promise.resolve();
  if (!queue) stopSpeaking();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice(lang);
    if (v) u.voice = v;
    u.lang = v?.lang ?? (lang === 'en' ? 'en-US' : 'ar-SA');
    u.pitch = pitch;
    u.rate = Math.max(0.5, Math.min(1.5, rate * globalRate));
    u.volume = volume;
    let settled = false;
    const done = () => {
      if (!settled) {
        settled = true;
        resolve();
      }
    };
    u.onend = done;
    u.onerror = done;
    // Some engines never fire onend: never block the game on speech.
    setTimeout(done, 1500 + text.length * 120);
    s.speak(u);
  });
}

export async function speakEn(text: string, opts: { voice?: VoiceKind; queue?: boolean; slow?: boolean } = {}) {
  const rec = recordings.get(text.trim().toLowerCase());
  if (rec) {
    stopSpeaking();
    currentAudio = new Audio(rec);
    currentAudio.volume = volume;
    await currentAudio.play().catch(() => undefined);
    return;
  }
  const p = VOICE_PRESETS[opts.voice ?? 'teacher'];
  await speakRaw(text, 'en', p.pitch, opts.slow ? p.rate * 0.75 : p.rate, !!opts.queue);
}

/** Arabic instructions are spoken only if the device has an Arabic voice; the text is always shown. */
export async function speakAr(text: string, opts: { queue?: boolean } = {}) {
  if (!arabicEnabled || !hasArabicVoice()) return;
  await speakRaw(text, 'ar', 1.15, 0.88, !!opts.queue);
}
