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

## Steps: walked only

- `src/coach/steps.ts` counts today's steps from the phone's health store and the motion sensor and takes the higher of the two (they count the same walking). There is no typing steps in on the phone.
  - Android: Health Connect (`src/coach/health.android.ts`, `react-native-health-connect` 5.2; 6.x needs React Native 0.89). Samsung Health, Google Fit and watches write there, so steps count with the app closed. Records whose `recordingMethod` is manual entry are subtracted from the de-duplicated total.
  - iPhone: Apple Health (`src/coach/health.ios.ts`, `@kingstinct/react-native-healthkit`), samples carrying `HKWasUserEntered` left out; and the motion chip through `expo-sensors`.
  - Web trial: no sensor, so "demo" steps can be added to try the games. They are never sent to a competition.
- The server (`/steps`) takes only `source: 'health' | 'sensor'`, and caps what it accepts at 220 steps a minute since the last report (+3,000 for late watch syncs, 30,000 on a first report, 60,000 a day). Competition starts use the last accepted count, not what the client sends.
- Health Connect and HealthKit are native: they need a development build (`eas build --profile development`), not Expo Go. HealthKit needs a paid Apple developer account; Health Connect needs the Play Console health permissions declaration.

## Diets
Keto, low carb, calorie counting, carb cycling (odd days low-carb, even days higher-carb, same calories and protein;
`Targets.cycle` holds both days) and carnivore (meat, fish, eggs, dairy; blocked with the same medical conditions as keto
plus high blood pressure). Bread is brown toast, counted in slices («توست أسمر عدد 2»).

## IDs and accounts
- An ID is 3–15 letters, digits, `_`, `.` or `-` (the first ones were `GC-XXXXX`). She can change it from «ملفي» or «رفيقتي»;
  the server refuses an ID someone else has (`POST /code/rename`).
- Each phone makes a secret key (`coachMyKey`). The first phone to use an ID claims it; every change for that ID must carry the key.
- «حسابي بالإيميل»: email + password (PBKDF2-SHA256, 100 000 rounds, on the server). The account keeps a copy of everything the app
  saved on the phone; signing in on another phone puts it back, with her ID and key. Five wrong passwords lock the account for 15 minutes.
  There is no email verification or password reset yet: those need an email-sending service.
- `GET /profile?code=` returns competitions played, won (the most steps when it ended, ties count for each) and running.
