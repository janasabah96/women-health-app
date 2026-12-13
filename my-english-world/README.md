# Jana World — عالم جنى

Jana World (formerly "My English World") is a 3D English-learning life simulation for children aged 3–10. The interface is in Arabic (right to left); the words and audio are in English.
The child walks around a small world (house, garden, pond, chicken coop, playground) with a virtual family. They tap objects and answer by speaking English into the microphone.

This folder is a standalone web app (React + TypeScript + Vite + React Three Fiber). It is separate from the Expo app at the repository root and shares no code with it.

## Run

```bash
cd my-english-world
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build into dist/
npm run preview    # serve dist/ (service worker active)
npm test           # unit tests (answer matching, learning engine, navigation)
```

The microphone needs a secure context: `localhost` or HTTPS. To try it on a phone, deploy `dist/` to any HTTPS static host. A LAN IP over plain http will not get mic access.

## Phase 1 contents

| Area | What works |
| --- | --- |
| Welcome | Full-screen painted poster (`public/art/welcome.*`). The painted "ابدأ اللعب" plank is a real button; it opens "who's playing?" when saved children exist. Parents button |
| Character creator | Boy/girl, name, skin, hair style and color, clothes, accessories, voice (5 presets), age 3–10 (sets difficulty), family preview |
| Family | Mom, Dad, brother and sister wander in their own areas, wave when you come close, and greet you and start a "who" lesson when tapped |
| World | Walk with the joystick, WASD/arrows, or tap the ground. Paths route through doorways. The camera follows you; zoom buttons |
| Garden | 8 fruit plants: shake, fruit falls, count/color/size lessons, pick up, regrows |
| Pond | Fish swim up close when tapped; feed pellets (fed fish grow); a pond shop for fish and decor, paid with coins |
| Coop | Feed chickens → eggs appear in nests → count/"where" lessons → collect |
| House | Auto door, lamp, TV, ball, fridge and drawer, fruit bowl (eat), bed (sleep → night → "Good morning"), bath, sink |
| Voice | Real browser speech recognition, English speech, Arabic prompts |
| Coins | Only for correct **spoken** answers. Tapped practice choices never pay coins |
| Learning | Spaced repetition, difficulty from the child's age plus their recent accuracy, word book with stars |
| Mini-games | Coloring (5 pictures; color names spoken), Numbers 1–10 (counting, then + and − at higher levels), 5-word speaking challenge |
| Help Mom | Mom asks for things in English. The child finds them on the kitchen shelves or the washing line. Job types: fetch one thing, count several things, or pick a color of clothing. Then the child says the word: coins only for the spoken answer. Opens from the menu or by tapping Mom in the world |
| Planting shelves | Six pots on two shelves. The child plants a seed, waters it, and it grows in 4 stages in real time; the pots are saved and also shown on the 3D shelves at the farm. Then the child picks the vegetables and answers a spoken question about them. Narration teaches plant / water / grow / pick |
| Missions | 3 daily missions (always one speaking mission), a fixed 30-coin chest. No random rewards |
| Parents | Math gate; progress, controls (age, level, sound, mic, on-device recognition), plans (display only), data export and delete |
| PWA | Manifest, icons, offline cache via service worker |

Not built yet: cloud sync, real purchases and pronunciation scoring. See `docs/ARCHITECTURE.md`.

## Look and voice

- **Look:** hand-painted storybook style, inspired by classic Japanese animation films (no characters or art from any film). It uses:
  - soft cel shading (`src/world/toon.ts`)
  - a painted sky dome and a watercolor meadow texture
  - puffy trees and big cumulus clouds
  - anime-style eyes
  - a wood-and-paper interface with a light paper grain
- **Voice:** a soft, gentle female narrator, chosen from the device's voices (see `docs/VOICE.md`).

## Docs

- `docs/VOICE.md`: speech recognition, browser support, privacy, and how to add pronunciation scoring
- `docs/ARCHITECTURE.md`: code map, save format, and how to add a backend, payments and art
