# مدربي اليومي (My daily coach)

A weight coach inside Girly Care. Routes live in `src/app/coach/`; logic in `src/coach/`.

## Flow
`/coach` intro → `/coach/name` → `/coach/info` (4 steps: body & goal, activity, health & surgeries, measurements)
→ `/coach/result` (BMI, waist ratios, diet advice, calories, macros) → tabs:
`plan` (30-day meals) · `workouts` (30-day training) · `buddy` (steps, buddy, games) · `trainer` (coach chat) · `me` (profile).
Entry points: the status screen card, the cycle tab bar («مدربي»), the pregnancy menu tile.

## Logic (pure, tested with `npm test`)
- `engine.ts`: BMI (WHO), Mifflin–St Jeor, activity factors, deficit/surplus limits, diet advice
  (keto / low carb / calorie) with the conditions and surgeries that block keto, macros that add up exactly.
- `meals.ts`: foods per 100 g (USDA, rounded), meals, `buildPlan()` — 30 days, each day's portions fitted to the macros.
- `exercises.ts`: 22 moves with two drawn poses each, tags (knee, jump, core, back, shoulder, floor) and
  `buildWorkouts()` — weekly rhythm by goal, harder each week, unsafe moves removed; recent surgery → gentle only.
- `talk.ts`: praise, firm nudges, daily reminder lines, meal feedback from food words or photo tags.
- `games/cards.ts` (original colour-and-number card game), `games/ladder.ts` (snakes and ladders).

## Device features
- Steps: `expo-sensors` Pedometer (iOS: whole day; Android: while the app is open) plus manual entry
  for Samsung Health / Apple Health numbers. Reading those apps directly needs native libraries
  (HealthKit, Health Connect) and a development build.
- Reminders: `expo-notifications`, four local daily notifications (not on web).
- Food photos: `expo-image-picker`. The coach does not see the picture: she taps what is on the plate.
  Real photo analysis needs a server that calls a vision model (never ship an API key in the app).

## Not real yet: the buddy
There is no backend. The buddy's name, steps and chat replies are simulated on the phone and labelled «تجريبي».
Games are played against the computer. A real version needs a server with: user codes, buddy pairs,
today's steps per user, chat messages (and photos), and game moves; `src/coach/social.ts` is the seam.
