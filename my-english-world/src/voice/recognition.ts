/**
 * Real speech recognition through the Web Speech API.
 *
 * Browser support (checked Dec 2026, see docs/VOICE.md):
 *  - Chrome / Edge (desktop + Android), Samsung Internet: `webkitSpeechRecognition` / `SpeechRecognition`.
 *    Audio is sent to the browser vendor's speech service unless on-device recognition is
 *    available (`processLocally`), which we prefer when the browser offers it.
 *  - Safari 14.1+ on macOS and iOS: `webkitSpeechRecognition` (uses Apple's dictation;
 *    Siri/Dictation must be enabled on the device).
 *  - Firefox and most in-app web views: not supported -> the game shows a practice-only mode.
 *
 *  - Inside a Claude artifact page the browser microphone is blocked, so the game uses the
 *    platform's `dictation` capability instead: the platform holds the microphone and hands the
 *    page only text (Chromium browsers and the Claude desktop app; not the Claude mobile apps).
 *
 * Privacy: we never record or store audio ourselves. Only the text transcript is compared
 * in memory and then discarded; only right/wrong counts are saved to the progress file.
 */

import { useSyncExternalStore } from 'react';

export type RecognitionError =
  | 'unsupported'
  | 'not-allowed'
  | 'no-speech'
  | 'audio-capture'
  | 'network'
  | 'aborted'
  | 'language-not-supported'
  | 'unknown';

export interface RecognitionOutcome {
  ok: boolean;
  alternatives: string[];
  error?: RecognitionError;
}

interface SpeechAlt {
  transcript: string;
  confidence: number;
}
interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  processLocally?: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<SpeechAlt> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onaudiostart: (() => void) | null;
}
interface SpeechRecognitionCtor {
  new (): SpeechRecognitionLike;
  available?: (opts: { langs: string[]; processLocally: boolean }) => Promise<string>;
}

function ctor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as Record<string, unknown>;
  return (w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null) as SpeechRecognitionCtor | null;
}

/* ---------- Claude artifact host: the platform's dictation capability ---------- */

type Unsub = () => void;
interface HostDictation {
  start(o?: { language?: string }): Promise<void>;
  stop(): Promise<void>;
  onPartial(h: (e: { text: string }) => void): Unsub;
  onFinal(h: (e: { text: string }) => void): Unsub;
  onState(h: (e: { state: string; reason?: string }) => void): Unsub;
}
type HostClaude = { use(name: string): Promise<unknown> };

function host(): HostClaude | null {
  if (typeof window === 'undefined') return null;
  const c = (window as unknown as { claude?: HostClaude }).claude;
  return c && typeof c.use === 'function' ? c : null;
}

let hostDictation: HostDictation | null = null;
let hostAsked = false;
let hostLanguage: string | undefined = 'en-US';
const supportListeners = new Set<() => void>();

function askHost() {
  if (hostAsked) return;
  const h = host();
  if (!h) return;
  hostAsked = true;
  ERROR_TEXT_AR.unsupported =
    'الميكروفون غير متاح في هذه النسخة على هذا الجهاز. افتح الصفحة في متصفح Chrome على الكمبيوتر أو أندرويد، أو تدرّب بالاختيار.';
  h.use('dictation')
    .then((d) => {
      hostDictation = (d as HostDictation | null) ?? null;
      supportListeners.forEach((f) => f());
    })
    .catch(() => undefined);
}

/** Re-render when speech support becomes known (the artifact host answers asynchronously). */
export function subscribeRecognitionSupport(f: () => void): () => void {
  askHost();
  supportListeners.add(f);
  return () => {
    supportListeners.delete(f);
  };
}

export function isRecognitionSupported(): boolean {
  askHost();
  if (host()) return hostDictation !== null;
  return ctor() !== null;
}

function hostError(code: string | undefined): RecognitionError {
  switch (code) {
    case 'not_granted':
      return 'not-allowed';
    case 'dismissed':
    case 'stopped':
    case 'hidden':
      return 'aborted';
    case 'unavailable':
      return 'language-not-supported';
    case 'rate_limited':
    case 'upstream_error':
      return 'network';
    default:
      return 'unknown';
  }
}

/** Must be called synchronously from the click: `start()` is the first thing it does. */
function listenHost(d: HostDictation, opts: ListenOptions): Promise<RecognitionOutcome> {
  return new Promise<RecognitionOutcome>((resolve) => {
    let text = '';
    let partial = '';
    let done = false;
    const subs: Unsub[] = [];
    const finish = (o: RecognitionOutcome) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      subs.forEach((u) => u());
      resolve(o);
    };
    const result = (reason?: string) => {
      const heard = (text.trim() || partial.trim()).replace(/[.!?]+$/, '');
      if (heard) finish({ ok: true, alternatives: [heard] });
      else if (!reason || reason === 'stopped' || reason === 'viewer_stopped')
        finish({ ok: false, alternatives: [], error: 'no-speech' });
      else finish({ ok: false, alternatives: [], error: hostError(reason) });
    };
    const startP = d.start(hostLanguage ? { language: hostLanguage } : undefined);
    subs.push(
      d.onPartial(({ text: t }) => {
        partial = t;
      }),
      d.onFinal(({ text: t }) => {
        text += t;
        // a short answer: one settled phrase is enough
        void d.stop();
      }),
      d.onState(({ state, reason }) => {
        if (state === 'listening') opts.onStart?.();
        if (state === 'idle' && reason) result(reason);
      }),
    );
    const timer = setTimeout(() => void d.stop(), opts.maxMs + 1500);
    startP.catch((e: { code?: string }) => {
      if (e?.code === 'unavailable' && hostLanguage) hostLanguage = undefined; // try the default next time
      if (e?.code === 'stopped') result('stopped');
      else finish({ ok: false, alternatives: [], error: hostError(e?.code) });
    });
  });
}

let onDeviceChecked: Promise<boolean> | null = null;
/** True when the browser can recognise English on the device, so audio never leaves it. */
export function onDeviceAvailable(): Promise<boolean> {
  if (!onDeviceChecked) {
    onDeviceChecked = (async () => {
      const C = ctor();
      if (!C?.available) return false;
      try {
        const r = await C.available({ langs: ['en-US'], processLocally: true });
        return r === 'available';
      } catch {
        return false;
      }
    })();
  }
  return onDeviceChecked;
}

let active: SpeechRecognitionLike | null = null;

export function stopListening(): void {
  if (host()) {
    void hostDictation?.stop().catch(() => undefined);
    return;
  }
  try {
    active?.stop();
  } catch {
    /* already stopped */
  }
}

export interface ListenOptions {
  /** hard cap so a quiet child does not leave the mic open; younger children get longer */
  maxMs: number;
  preferOnDevice: boolean;
  onStart?: () => void;
}

/** Listens once for a short English answer. Starts the mic only now (permission is asked here). */
export async function listenOnce(opts: ListenOptions): Promise<RecognitionOutcome> {
  if (host()) {
    return hostDictation ? listenHost(hostDictation, opts) : { ok: false, alternatives: [], error: 'unsupported' };
  }
  const C = ctor();
  if (!C) return { ok: false, alternatives: [], error: 'unsupported' };
  stopListening();
  const rec = new C();
  rec.lang = 'en-US';
  rec.continuous = false;
  rec.interimResults = false;
  rec.maxAlternatives = 5;
  if (opts.preferOnDevice && 'processLocally' in rec && (await onDeviceAvailable())) {
    rec.processLocally = true;
  }
  active = rec;

  return new Promise<RecognitionOutcome>((resolve) => {
    let done = false;
    const alternatives: string[] = [];
    const finish = (o: RecognitionOutcome) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (active === rec) active = null;
      resolve(o);
    };
    const timer = setTimeout(() => {
      try {
        rec.stop();
      } catch {
        /* ignore */
      }
    }, opts.maxMs);

    rec.onaudiostart = () => opts.onStart?.();
    rec.onresult = (e) => {
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        for (let j = 0; j < r.length; j++) {
          const t = r[j]?.transcript;
          if (t && !alternatives.includes(t)) alternatives.push(t);
        }
      }
    };
    rec.onerror = (e) => {
      const known: RecognitionError[] = [
        'not-allowed',
        'no-speech',
        'audio-capture',
        'network',
        'aborted',
        'language-not-supported',
      ];
      const err = (known as string[]).includes(e.error)
        ? (e.error as RecognitionError)
        : e.error === 'service-not-allowed'
          ? 'not-allowed'
          : 'unknown';
      finish({ ok: false, alternatives, error: err });
    };
    rec.onend = () => {
      if (alternatives.length) finish({ ok: true, alternatives });
      else finish({ ok: false, alternatives, error: 'no-speech' });
    };
    try {
      rec.start();
    } catch {
      finish({ ok: false, alternatives: [], error: 'unknown' });
    }
  });
}

export const ERROR_TEXT_AR: Record<RecognitionError, string> = {
  unsupported: 'هذا المتصفح لا يدعم التعرّف على الكلام. جرّب Chrome أو Safari، أو تدرّب بالاختيار.',
  'not-allowed': 'لم يُسمح بالميكروفون. اطلب من أحد والديك السماح بالميكروفون من إعدادات المتصفح.',
  'no-speech': 'لم أسمع شيئًا. اقترب من الجهاز وتكلّم بصوت واضح.',
  'audio-capture': 'لم أجد ميكروفونًا يعمل على هذا الجهاز.',
  network: 'التعرّف على الكلام يحتاج إلى الإنترنت في هذا المتصفح.',
  aborted: 'توقّف الاستماع. حاول مرة أخرى.',
  'language-not-supported': 'اللغة الإنجليزية غير متاحة للتعرّف على الكلام هنا.',
  unknown: 'حدث خطأ في الميكروفون. حاول مرة أخرى.',
};

/** React hook: true once speech can be heard here (re-renders when the artifact host answers). */
export function useRecognitionSupported(): boolean {
  return useSyncExternalStore(subscribeRecognitionSupport, isRecognitionSupported, () => false);
}
