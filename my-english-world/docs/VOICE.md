# Voice: recognition, speech output, privacy

## What the game does

1. The child presses the big mic button. Only then does `listenOnce()` (`src/voice/recognition.ts`) start a `SpeechRecognition` session (`en-US`, up to 5 alternatives, time limit from the difficulty level).
2. The browser asks for microphone permission the first time. The game never asks earlier.
3. The text alternatives go to `matchAnswer()` (`src/voice/matcher.ts`):
   - normalization and per-word variants (e.g. "tree" is accepted for "three" for young children)
   - edit-distance leniency by difficulty level
   - a guard against similar-sounding distractors
   - rejection of "said every option" answers
4. A correct answer gives coins (once per question every 45 s) and updates spaced repetition. A wrong answer gives encouragement and a slow spoken hint. After 3 tries the answer is shown, with no penalty.

Tapping a practice choice is allowed and gives feedback, but it **never** awards coins. It can only move a word through the first two learning boxes.

## This is word recognition, not pronunciation scoring

Speech-to-text tells us which words the recogniser heard. It does not measure how well each sound was made. A child with a strong accent may be understood, and a clear speaker may be misheard. The UI only says "I heard …". The parent area states this limitation.

### Adding real pronunciation assessment

`src/voice/pronunciation.ts` defines `PronunciationAssessor` and `backendAssessor(endpoint)`. To enable it:

1. Run a backend that holds the vendor key, for example Azure AI Speech Pronunciation Assessment, Speechace or ELSA. Never put the key in the web app.
2. Record a short clip with `MediaRecorder` only while the mic is active. Send it to your backend, and drop the clip from memory when the response arrives.
3. Get **verifiable parental consent** before any audio leaves the device (COPPA / GDPR-K). Sign a DPA with the vendor that forbids retention and training on the audio.
4. Call `setAssessor(backendAssessor('/api/pronunciation'))` once the parent has opted in.

## Browser support (as of writing)

| Browser | Recognition | Notes |
| --- | --- | --- |
| Chrome / Edge (desktop and Android) | ✅ | Audio is processed by the vendor's cloud unless on-device is available (`processLocally`, used when the parent setting prefers it and the browser reports it available) |
| Safari (iOS 14.5+ / macOS) | ✅ `webkitSpeechRecognition` | Uses Apple's speech service; needs Siri/dictation enabled on some devices |
| Firefox | ❌ | The game shows a notice and offers practice choices (no coins) |
| In-app webviews / iframes without mic permission | ❌ usually | Open in the real browser |

If recognition is unavailable, the game says so in Arabic and the child can still play, learn and practise. They cannot earn speaking coins.

## Speech output

`src/voice/tts.ts` uses `speechSynthesis`. The narrator is always a **soft female voice**:

- Every installed voice is scored. Natural (neural) female voices come first, for example Edge's "Ana" / "Jenny" / "Aria" or Apple's "Samantha". Then come other known female voices. Voices known to be male are never chosen.
- The voice speaks with a slightly raised pitch (1.18) and a slower rate (0.84).
- Arabic uses the same rules (e.g. "Zariyah", "Salma", "Hoda", "Laila").
- The parent area shows which voice the device is using.

The quality depends on the device. For the same gentle voice on every phone, record the words once, with a voice actor or a TTS service, and register the files. The character-creator voice presets only change the child's own character voice. Arabic is spoken only if the device has an Arabic voice; otherwise the Arabic text is shown. To use recorded audio from a voice actor, call `registerRecording(text, url)`: a recording overrides synthesis for that phrase.

## Privacy rules implemented

- No audio is stored, uploaded or logged by the game. Only the recognised text is used, briefly, to check the answer. It is not saved.
- The mic permission is requested only when the child presses the mic. A one-time note explains this in Arabic.
- Parents can turn the mic off completely, and can prefer on-device recognition.
- Progress is saved only in this browser's `localStorage`. Parents can export it as JSON or delete it.
- No chat, social features, public leaderboards or user-generated content are shared.
