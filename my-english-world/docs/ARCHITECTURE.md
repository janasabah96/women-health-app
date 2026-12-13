# Architecture

```
src/
  App.tsx              screens: welcome → create → game; panels; settings → audio
  main.tsx             entry, service-worker registration (production)
  game/
    store.ts           persistent zustand store: multiple children, coins, xp, words, missions, pond, badges
    world.ts           transient world state: target, lesson, panel, camera focus, LAYOUT of the map
    config.ts          REWARDS, POND_SHOP prices, PLANS (subscription prices), feature lists
    events.ts          tiny event bus for toasts / coin bursts / badges
  learning/
    vocabulary.ts      words (en, ar, emoji, category, level, accepted variants), colors, numbers
    questions.ts       question builder: repeat / what / color / count / size / who / where
    srs.ts             Leitner spaced repetition, difficulty level from age + recent accuracy, XP levels
  voice/               recognition.ts, matcher.ts, tts.ts, pronunciation.ts (see VOICE.md)
  audio/sfx.ts         synthesized sound effects + generative music (Web Audio, no files)
  character/           Avatar.tsx (procedural chibi + animations), look.ts (options, family)
  world/               World.tsx (Canvas), Player, Environment, House, Garden, Pond, Coop, Family, Outdoors, nav.ts (doorway routing), shared.tsx (colliders, Tappable, teach())
  ui/                  HUD, LessonCard, SideMenu, Panels (settings, shop, word book, missions), Creator, Welcome, Overlays
  minigames/           Coloring, Numbers, SpeakingChallenge
  parent/ParentArea.tsx
```

## Flow of a lesson

A world object is a `Tappable`. When tapped, the player walks to it, its animation plays, and then it calls `teach({wordId, kind?, count?})`. That sets `world.lesson`, `LessonPanel` opens `LessonCard`, and `buildQuestion()` picks a question kind for the child's level. Spoken answers go through `recordAnswer('spoken')`; coins are paid only if `canReward(key)`.

## Save format

localStorage key `my-english-world-v1` (zustand `persist`):

```ts
{ activeId, settings, saves: { [childId]: {
    id, profile: { name, age, look, voice, createdAt },   // gender lives in look
    coins, xp, words: { [wordId]: { box, due, seen, spokenOk, spokenTries, choiceOk, choiceTries, lastSeen } },
    recent: boolean[],           // last answers for the adaptive level
    stats, pond: { fish, decor }, badges, daily: { date, missions, chestOpened } | null,
    rewardLog: { [questionKey]: timestamp }, tierOverride } } }
```

Parents can export this as JSON from the parent area. Add a `version` field and migrate in `persist({ migrate })` before changing the shape.

## Adding a backend later (Phase 2+)

- **Sync**: add an authenticated parent account. Push and pull the `saves` object (last-write-wins per child plus merged word stats). Keep children anonymous: a display name only, no email.
- **Payments**: `PLANS` in `config.ts` are shown to parents only, behind the math gate, and nothing is charged. Real purchases need store billing (App Store / Google Play) or Stripe, called from a backend that verifies receipts. Unlock `PREMIUM` features from a server entitlement, never from local state.
- **Pronunciation**: see VOICE.md.

## Replacing art and audio

All 3D objects are primitive meshes built in code, so the game loads fast and needs no asset files. To use real models, load a glTF with drei's `useGLTF` inside the same component (e.g. `FruitPlant`, `Avatar`), keeping its props and the `Tappable` wrapper. Word recordings can be added with `registerRecording()`.

## Map

`LAYOUT` in `game/world.ts` holds the positions of the house, garden, pond, coop, farm and playground. Colliders are registered once in `World.tsx`, and walk routes inside the house come from `world/nav.ts`.
