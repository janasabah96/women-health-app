/**
 * Spoken audio for words, questions and praise.
 *
 * Uses the device's own speech synthesiser (Web Speech `speechSynthesis`), which works offline
 * on iOS, Android, macOS and Windows. When recorded voice-over files are added later, register
 * them with `registerRecording(text, url)`: a recording always wins over synthesis.
 */

export type VoiceKind = 'teacher' | 'bright' | 'calm' | 'deep' | 'robot';

export const VOICE_PRESETS: Record<VoiceKind, { ar: string; emoji: string; pitch: number; rate: number }> = {
  teacher: { ar: 'المعلّمة', emoji: '👩‍🏫', pitch: 1.1, rate: 0.85 },
  bright: { ar: 'مرِح', emoji: '😄', pitch: 1.6, rate: 0.95 },
  calm: { ar: 'هادئ', emoji: '🙂', pitch: 1.15, rate: 0.85 },
  deep: { ar: 'عميق', emoji: '🦁', pitch: 0.7, rate: 0.85 },
  robot: { ar: 'روبوت', emoji: '🤖', pitch: 0.4, rate: 1.0 },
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
function loadVoices() {
  const s = synth();
  if (!s) return;
  voices = s.getVoices();
}
if (synth()) {
  loadVoices();
  synth()!.addEventListener?.('voiceschanged', loadVoices);
}

const PREFERRED_EN = ['Samantha', 'Google US English', 'Microsoft Aria', 'Microsoft Jenny', 'Karen', 'Moira', 'Tessa'];

function pickVoice(lang: 'en' | 'ar'): SpeechSynthesisVoice | undefined {
  if (!voices.length) loadVoices();
  const list = voices.filter((v) => v.lang.toLowerCase().startsWith(lang));
  if (lang === 'en') {
    for (const name of PREFERRED_EN) {
      const v = list.find((x) => x.name.includes(name));
      if (v) return v;
    }
    return list.find((v) => v.lang === 'en-US') ?? list[0];
  }
  return list[0];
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
  await speakRaw(text, 'ar', 1.05, 0.95, !!opts.queue);
}
