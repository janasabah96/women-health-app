/**
 * Integration point for real pronunciation assessment.
 *
 * Browser speech-to-text (recognition.ts) only tells us WHICH word was heard. It cannot score
 * how well each sound was pronounced, and the game never claims that it does.
 *
 * To add scoring, implement `PronunciationAssessor` against a dedicated service, e.g.
 *  - Azure AI Speech "Pronunciation Assessment" (accuracy / fluency / completeness, phoneme level),
 *  - Speechace, or ELSA's API,
 * through YOUR OWN backend: the backend holds the API key, mints short-lived tokens, and must
 * follow children's-privacy rules (COPPA / GDPR-K): parental consent before any audio leaves the
 * device, no retention of recordings, a signed data-processing agreement with the vendor.
 *
 * The browser side would capture a short clip with MediaRecorder only while the mic button is
 * held, send it, and drop it from memory after the response. Nothing here records today.
 */

export interface PronunciationScore {
  /** 0–100 */
  accuracy: number;
  fluency?: number;
  completeness?: number;
  /** per phoneme or per word, vendor specific */
  details?: { unit: string; score: number }[];
}

export interface PronunciationAssessor {
  readonly name: string;
  readonly available: boolean;
  assess(audio: Blob, referenceText: string, locale: 'en-US' | 'en-GB'): Promise<PronunciationScore>;
}

/** Default: no assessor. The game uses word recognition only and says so in the parent area. */
export const noAssessor: PronunciationAssessor = {
  name: 'none',
  available: false,
  assess() {
    return Promise.reject(new Error('Pronunciation assessment is not configured.'));
  },
};

/**
 * Example shape for a backend-backed assessor. Point `endpoint` at your server, which forwards
 * to the vendor. Not enabled by default.
 */
export function backendAssessor(endpoint: string): PronunciationAssessor {
  return {
    name: 'backend',
    available: true,
    async assess(audio, referenceText, locale) {
      const body = new FormData();
      body.append('audio', audio);
      body.append('reference', referenceText);
      body.append('locale', locale);
      const res = await fetch(endpoint, { method: 'POST', body });
      if (!res.ok) throw new Error(`Assessment failed: ${res.status}`);
      return (await res.json()) as PronunciationScore;
    },
  };
}

let current: PronunciationAssessor = noAssessor;
export function setAssessor(a: PronunciationAssessor) {
  current = a;
}
export function getAssessor(): PronunciationAssessor {
  return current;
}
