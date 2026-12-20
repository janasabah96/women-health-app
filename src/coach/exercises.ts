// Exercise library and the 30-day workout plan.
// Each exercise carries two drawn poses (start and end) that ExerciseFigure animates between,
// and tags that let the plan leave out what her surgeries or conditions make unsafe.
import type { Activity, Condition, Goal, Surgery } from './engine.ts';
import type { Txt } from './meals.ts';

type Pt = [number, number];
/** joints in a 100 × 100 box (y grows downward); `mid` bends the back when given */
export interface Pose {
  head: Pt; neck: Pt; hip: Pt; mid?: Pt;
  eL: Pt; hL: Pt; eR: Pt; hR: Pt;
  kL: Pt; fL: Pt; kR: Pt; fR: Pt;
}

export type Tag = 'knee' | 'jump' | 'core' | 'back' | 'shoulder' | 'floor';
export type Kind = 'warm' | 'cardio' | 'strength' | 'core' | 'stretch';

export interface Exercise {
  id: string;
  name: Txt;
  how: Txt[];
  muscles: Txt;
  kind: Kind;
  level: 1 | 2 | 3;
  unit: 'reps' | 'sec';
  base: number; // reps or seconds in week 1
  tags: Tag[];
  prop?: 'chair' | 'wall';
  poses: [Pose, Pose];
}

const t = (ar: string, en: string): Txt => ({ ar, en });

// standing, seen from the front
const STAND: Pose = {
  head: [50, 13], neck: [50, 23], hip: [50, 54],
  eL: [41, 37], hL: [38, 52], eR: [59, 37], hR: [62, 52],
  kL: [46, 74], fL: [45, 94], kR: [54, 74], fR: [55, 94],
};
// standing, seen from the side (facing right)
const SIDE: Pose = {
  head: [48, 13], neck: [48, 23], hip: [48, 54],
  eL: [52, 38], hL: [54, 52], eR: [52, 38], hR: [54, 52],
  kL: [47, 74], fL: [46, 94], kR: [50, 74], fR: [50, 94],
};
// on hands and knees, side view
const FOURS: Pose = {
  head: [80, 64], neck: [72, 68], hip: [40, 68],
  eL: [72, 81], hL: [72, 94], eR: [72, 81], hR: [72, 94],
  kL: [40, 93], fL: [22, 94], kR: [40, 93], fR: [22, 94],
};
const shift = (p: Pose, dx: number, dy: number, keep: (keyof Pose)[] = []): Pose =>
  Object.fromEntries(Object.entries(p).map(([k, v]) => [k, keep.includes(k as keyof Pose) ? v : [v[0] + dx, v[1] + dy]])) as unknown as Pose;
const merge = (p: Pose, over: Partial<Pose>): Pose => ({ ...p, ...over });

export const EXERCISES: Exercise[] = [
  {
    id: 'march', name: t('مشي بالمكان', 'Marching in place'), kind: 'warm', level: 1, unit: 'sec', base: 60, tags: [],
    muscles: t('تحمية وقلب', 'Warm-up, heart'),
    how: [t('اوقفي عدل وارفعي ركبة وراها الثانية', 'Stand tall and lift one knee, then the other'), t('حركي ايديج ويا خطواتج', 'Swing your arms with your steps'), t('تنفسي بهدوء', 'Breathe calmly')],
    poses: [merge(STAND, { kL: [44, 62], fL: [43, 78], eR: [60, 32], hR: [58, 22] }), merge(STAND, { kR: [56, 62], fR: [57, 78], eL: [40, 32], hL: [42, 22] })],
  },
  {
    id: 'arms', name: t('دوائر الذراعين', 'Arm circles'), kind: 'warm', level: 1, unit: 'sec', base: 30, tags: [],
    muscles: t('الكتوف', 'Shoulders'),
    how: [t('افتحي ايديج على الجانبين', 'Open your arms out to the sides'), t('سوي دوائر صغيرة وكبريها شوية شوية', 'Make small circles and grow them slowly'), t('بدّلي الاتجاه بالنص', 'Change direction halfway')],
    poses: [merge(STAND, { eL: [36, 24], hL: [22, 24], eR: [64, 24], hR: [78, 24] }), merge(STAND, { eL: [37, 16], hL: [27, 8], eR: [63, 16], hR: [73, 8] })],
  },
  {
    id: 'walk', name: t('مشي سريع', 'Brisk walk'), kind: 'cardio', level: 1, unit: 'sec', base: 900, tags: [],
    muscles: t('القلب والرجلين', 'Heart and legs'),
    how: [t('امشي بسرعة تكدرين بيها تحجين بس ما تغنين', 'Walk fast enough that you can talk but not sing'), t('ظهرج عدل وكتوفج مرتاحة', 'Back straight, shoulders relaxed'), t('بالبيت، بالحديقة أو بالمول', 'At home, in the park or at the mall')],
    poses: [merge(SIDE, { kL: [56, 73], fL: [62, 93], kR: [44, 75], fR: [36, 92], eL: [44, 38], hL: [40, 50], eR: [56, 38], hR: [62, 48] }), merge(SIDE, { kR: [56, 73], fR: [62, 93], kL: [44, 75], fL: [36, 92], eR: [44, 38], hR: [40, 50], eL: [56, 38], hL: [62, 48] })],
  },
  {
    id: 'jacks', name: t('قفز فتح وغلق', 'Jumping jacks'), kind: 'cardio', level: 2, unit: 'sec', base: 30, tags: ['jump', 'knee'],
    muscles: t('الجسم كله والقلب', 'Whole body, heart'),
    how: [t('اقفزي وافتحي رجليج وارفعي ايديج فوك', 'Jump, open your legs and raise your arms'), t('اقفزي ورجعي للوضع الأول', 'Jump back to the start'), t('انزلي على أطراف أصابعج بهدوء', 'Land softly on the balls of your feet')],
    poses: [STAND, merge(shift(STAND, 0, -3), { eL: [38, 14], hL: [32, 2], eR: [62, 14], hR: [68, 2], kL: [40, 71], fL: [33, 91], kR: [60, 71], fR: [67, 91] })],
  },
  {
    id: 'knees', name: t('رفع الركب السريع', 'High knees'), kind: 'cardio', level: 3, unit: 'sec', base: 25, tags: ['jump', 'knee'],
    muscles: t('القلب والبطن والرجلين', 'Heart, core, legs'),
    how: [t('اركضي بمكانج وارفعي ركبتج لمستوى الخصر', 'Run in place, knees up to your waist'), t('ايديج تتحرك عكس رجليج', 'Arms move opposite to your legs'), t('خليج على أطراف أصابعج', 'Stay on the balls of your feet')],
    poses: [merge(STAND, { kL: [42, 56], fL: [42, 72], eR: [62, 30], hR: [56, 20], eL: [40, 44], hL: [36, 54] }), merge(STAND, { kR: [58, 56], fR: [58, 72], eL: [38, 30], hL: [44, 20], eR: [60, 44], hR: [64, 54] })],
  },
  {
    id: 'squat', name: t('سكوات', 'Squat'), kind: 'strength', level: 2, unit: 'reps', base: 10, tags: ['knee'],
    muscles: t('الأرداف والفخذ', 'Glutes and thighs'),
    how: [t('افتحي رجليج بعرض كتوفج', 'Feet shoulder-width apart'), t('انزلي كأنج تكعدين على كرسي، وزنج على الكعب', 'Sit back as if onto a chair, weight in your heels'), t('ركبتج ما تطلع لكدام أصابعج، وصعدي بهدوء', 'Knees stay behind your toes; rise slowly')],
    poses: [merge(SIDE, { eL: [58, 34], hL: [70, 36], eR: [58, 34], hR: [70, 36] }), { head: [50, 38], neck: [48, 47], hip: [32, 68], eL: [60, 50], hL: [74, 50], eR: [60, 50], hR: [74, 50], kL: [56, 72], fL: [50, 94], kR: [58, 72], fR: [52, 94] }],
  },
  {
    id: 'chair', name: t('جلوس وقيام من الكرسي', 'Sit-to-stand from a chair'), kind: 'strength', level: 1, unit: 'reps', base: 10, tags: [], prop: 'chair',
    muscles: t('الأرداف والفخذ (لطيف على الركبة)', 'Glutes and thighs (easy on the knees)'),
    how: [t('اكعدي على طرف كرسي ثابت', 'Sit on the edge of a steady chair'), t('اكلبي جسمج لكدام شوية وكومي بدون ما تستندين بإيديج', 'Lean forward a little and stand without using your hands'), t('ارجعي اكعدي ببطء', 'Sit back down slowly')],
    poses: [{ head: [44, 34], neck: [42, 43], hip: [30, 64], eL: [52, 48], hL: [62, 54], eR: [52, 48], hR: [62, 54], kL: [52, 64], fL: [52, 94], kR: [54, 64], fR: [54, 94] }, merge(SIDE, { eL: [56, 36], hL: [66, 42], eR: [56, 36], hR: [66, 42] })],
  },
  {
    id: 'lunge', name: t('طعنة أمامية (لانج)', 'Forward lunge'), kind: 'strength', level: 3, unit: 'reps', base: 8, tags: ['knee'],
    muscles: t('الأرداف والفخذ والتوازن', 'Glutes, thighs, balance'),
    how: [t('اخطي خطوة كبيرة لكدام', 'Take a big step forward'), t('انزلي لحد ما الركبتين يصيرن زاوية قائمة', 'Lower until both knees make right angles'), t('ادفعي بالرجل الكدامية وارجعي، وبدّلي', 'Push back with the front foot, then switch')],
    poses: [SIDE, { head: [50, 26], neck: [50, 35], hip: [50, 62], eL: [50, 48], hL: [52, 62], eR: [50, 48], hR: [52, 62], kR: [66, 70], fR: [68, 94], kL: [40, 88], fL: [26, 93] }],
  },
  {
    id: 'bridge', name: t('جسر الأرداف', 'Glute bridge'), kind: 'strength', level: 1, unit: 'reps', base: 12, tags: ['floor'],
    muscles: t('الأرداف وأسفل الظهر', 'Glutes and lower back'),
    how: [t('انسدحي على ظهرج وثني ركبتج، رجليج على الأرض', 'Lie on your back, knees bent, feet flat'), t('ارفعي حوضج لفوك وشدّي الأرداف', 'Lift your hips and squeeze your glutes'), t('نزلي ببطء بدون ما تكوّسين ظهرج', 'Lower slowly without arching your back')],
    poses: [{ head: [12, 84], neck: [20, 85], hip: [46, 88], eL: [30, 90], hL: [42, 93], eR: [30, 90], hR: [42, 93], kL: [62, 70], fL: [70, 94], kR: [62, 70], fR: [70, 94] }, { head: [12, 84], neck: [20, 85], hip: [46, 70], eL: [30, 90], hL: [42, 93], eR: [30, 90], hR: [42, 93], kL: [64, 64], fL: [70, 94], kR: [64, 64], fR: [70, 94] }],
  },
  {
    id: 'wallpush', name: t('ضغط على الحايط', 'Wall push-up'), kind: 'strength', level: 1, unit: 'reps', base: 10, tags: [], prop: 'wall',
    muscles: t('الصدر والزنود', 'Chest and arms'),
    how: [t('اوقفي بعيد عن الحايط بطول ذراعج', 'Stand an arm’s length from a wall'), t('حطي كفوفج على الحايط ونزلي صدرج له', 'Hands on the wall, bring your chest toward it'), t('ادفعي ورجعي، جسمج خط مستقيم', 'Push back; keep your body in a straight line')],
    poses: [{ head: [60, 20], neck: [57, 29], hip: [48, 56], eL: [70, 30], hL: [81, 30], eR: [70, 30], hR: [81, 30], kL: [44, 75], fL: [40, 94], kR: [44, 75], fR: [40, 94] }, { head: [71, 22], neck: [67, 31], hip: [53, 58], eL: [72, 42], hL: [81, 30], eR: [72, 42], hR: [81, 30], kL: [46, 76], fL: [40, 94], kR: [46, 76], fR: [40, 94] }],
  },
  {
    id: 'kneepush', name: t('ضغط على الركب', 'Knee push-up'), kind: 'strength', level: 2, unit: 'reps', base: 8, tags: ['shoulder', 'floor'],
    muscles: t('الصدر والزنود والبطن', 'Chest, arms, core'),
    how: [t('كفوفج تحت كتوفج وركبتج على الأرض', 'Hands under shoulders, knees down'), t('نزلي صدرج لقرب الأرض', 'Lower your chest close to the floor'), t('ادفعي لفوك وخلي بطنج مشدود', 'Push up with your tummy tight')],
    poses: [{ head: [76, 60], neck: [68, 65], hip: [40, 80], eL: [68, 80], hL: [68, 94], eR: [68, 80], hR: [68, 94], kL: [28, 93], fL: [14, 86], kR: [28, 93], fR: [14, 86] }, { head: [78, 80], neck: [70, 83], hip: [40, 87], eL: [60, 82], hL: [68, 94], eR: [60, 82], hR: [68, 94], kL: [28, 93], fL: [14, 86], kR: [28, 93], fR: [14, 86] }],
  },
  {
    id: 'plank', name: t('بلانك', 'Plank'), kind: 'core', level: 2, unit: 'sec', base: 20, tags: ['core', 'floor', 'shoulder'],
    muscles: t('البطن والظهر', 'Core and back'),
    how: [t('اتكي على زنودج وأطراف أصابع رجليج', 'Rest on your forearms and toes'), t('جسمج خط واحد من الراس للكعب', 'One straight line from head to heels'), t('لا ترفعين ولا تنزلين حوضج، وتنفسي', 'Hips neither up nor down; keep breathing')],
    poses: [{ head: [82, 70], neck: [74, 74], hip: [46, 80], eL: [74, 92], hL: [88, 92], eR: [74, 92], hR: [88, 92], kL: [30, 86], fL: [12, 92], kR: [30, 86], fR: [12, 92] }, { head: [82, 69], neck: [74, 73], hip: [46, 78], eL: [74, 92], hL: [88, 92], eR: [74, 92], hR: [88, 92], kL: [30, 85], fL: [12, 92], kR: [30, 85], fR: [12, 92] }],
  },
  {
    id: 'deadbug', name: t('تمرين الحشرة', 'Dead bug'), kind: 'core', level: 1, unit: 'reps', base: 10, tags: ['floor'],
    muscles: t('عضلات البطن العميقة', 'Deep core muscles'),
    how: [t('انسدحي على ظهرج وارفعي ايديج ورجليج بزاوية', 'Lie on your back, arms up, knees bent in the air'), t('مدّي ايد ورجل عكسية ببطء', 'Slowly stretch out the opposite arm and leg'), t('ظهرج لازك بالأرض، ورجعي وبدّلي', 'Keep your back on the floor; return and switch')],
    poses: [{ head: [84, 84], neck: [76, 85], hip: [46, 87], eL: [72, 72], hL: [72, 58], eR: [72, 72], hR: [72, 58], kL: [42, 68], fL: [30, 68], kR: [42, 68], fR: [30, 68] }, { head: [84, 84], neck: [76, 85], hip: [46, 87], eL: [72, 72], hL: [72, 58], eR: [86, 76], hR: [95, 72], kL: [42, 68], fL: [30, 68], kR: [30, 82], fR: [14, 84] }],
  },
  {
    id: 'crunch', name: t('بطن (كرنش)', 'Crunch'), kind: 'core', level: 2, unit: 'reps', base: 12, tags: ['core', 'floor'],
    muscles: t('عضلات البطن', 'Abdominals'),
    how: [t('انسدحي وثني ركبتج، ايديج ورا راسج بخفة', 'Lie down, knees bent, hands lightly behind your head'), t('ارفعي كتوفج من الأرض بعضلات البطن', 'Lift your shoulders using your tummy muscles'), t('لا تسحبين راسج بإيدج', 'Don’t pull on your head')],
    poses: [{ head: [84, 84], neck: [76, 85], hip: [46, 88], eL: [84, 76], hL: [86, 84], eR: [84, 76], hR: [86, 84], kL: [34, 70], fL: [24, 93], kR: [34, 70], fR: [24, 93] }, { head: [74, 70], neck: [68, 76], hip: [46, 88], eL: [76, 62], hL: [78, 70], eR: [76, 62], hR: [78, 70], kL: [34, 70], fL: [24, 93], kR: [34, 70], fR: [24, 93] }],
  },
  {
    id: 'climber', name: t('متسلق الجبل', 'Mountain climber'), kind: 'cardio', level: 3, unit: 'sec', base: 25, tags: ['jump', 'core', 'shoulder', 'knee'],
    muscles: t('القلب والبطن', 'Heart and core'),
    how: [t('وضعية الضغط وايديج مستقيمة', 'Push-up position, arms straight'), t('جيبي ركبة لصدرج وبدّلي بسرعة', 'Bring one knee to your chest and switch fast'), t('حوضج نازل وبطنج مشدود', 'Hips down, tummy tight')],
    poses: [{ head: [80, 64], neck: [72, 68], hip: [44, 74], eL: [72, 81], hL: [72, 94], eR: [72, 81], hR: [72, 94], kR: [58, 84], fR: [50, 92], kL: [28, 84], fL: [12, 92] }, { head: [80, 64], neck: [72, 68], hip: [44, 74], eL: [72, 81], hL: [72, 94], eR: [72, 81], hR: [72, 94], kL: [58, 84], fL: [50, 92], kR: [28, 84], fR: [12, 92] }],
  },
  {
    id: 'superman', name: t('سوبرمان', 'Superman'), kind: 'core', level: 2, unit: 'reps', base: 10, tags: ['back', 'floor'],
    muscles: t('الظهر والأرداف', 'Back and glutes'),
    how: [t('انبطحي على بطنج وايديج لكدام', 'Lie on your tummy, arms forward'), t('ارفعي ايديج ورجليج شوية عن الأرض', 'Lift arms and legs a little off the floor'), t('اثبتي ثانيتين ونزلي', 'Hold for two seconds, then lower')],
    poses: [{ head: [84, 88], neck: [76, 89], hip: [46, 90], eL: [88, 89], hL: [96, 89], eR: [88, 89], hR: [96, 89], kL: [28, 91], fL: [12, 91], kR: [28, 91], fR: [12, 91] }, { head: [82, 80], neck: [74, 84], hip: [46, 90], eL: [86, 79], hL: [95, 75], eR: [86, 79], hR: [95, 75], kL: [28, 87], fL: [12, 82], kR: [28, 87], fR: [12, 82] }],
  },
  {
    id: 'birddog', name: t('الطير والكلب', 'Bird dog'), kind: 'core', level: 1, unit: 'reps', base: 10, tags: ['floor'],
    muscles: t('الظهر والبطن والتوازن', 'Back, core, balance'),
    how: [t('اكعدي على ايديج وركبتج', 'Get on your hands and knees'), t('مدّي ايد ورجل عكسية لحد ما يصيرن مستقيمات', 'Stretch out the opposite arm and leg until straight'), t('ارجعي ببطء وبدّلي', 'Return slowly and switch')],
    poses: [FOURS, merge(FOURS, { eR: [84, 64], hR: [96, 60], kR: [24, 70], fR: [8, 70] })],
  },
  {
    id: 'donkey', name: t('ركلة الأرداف', 'Donkey kick'), kind: 'strength', level: 1, unit: 'reps', base: 12, tags: ['floor'],
    muscles: t('الأرداف', 'Glutes'),
    how: [t('على ايديج وركبتج', 'On your hands and knees'), t('ارفعي رجل وحدة لفوك وهي مثنية', 'Lift one bent leg up behind you'), t('شدي الأرداف ونزليها، وبدّلي', 'Squeeze your glutes, lower, then switch')],
    poses: [FOURS, merge(FOURS, { kR: [26, 66], fR: [22, 48] })],
  },
  {
    id: 'sideleg', name: t('رفع الرجل جانباً', 'Standing side leg raise'), kind: 'strength', level: 1, unit: 'reps', base: 12, tags: [],
    muscles: t('جانب الورك والأرداف', 'Outer hips and glutes'),
    how: [t('اوقفي واستندي على كرسي إذا تحتاجين', 'Stand tall; hold a chair if you need'), t('ارفعي رجلج على الجانب وهي مستقيمة', 'Lift one straight leg out to the side'), t('نزليها ببطء، وبدّلي', 'Lower it slowly, then switch')],
    poses: [merge(STAND, { eL: [40, 42], hL: [46, 54], eR: [60, 42], hR: [54, 54] }), merge(STAND, { eL: [40, 42], hL: [46, 54], eR: [60, 42], hR: [54, 54], kR: [62, 72], fR: [73, 88] })],
  },
  {
    id: 'calf', name: t('رفع الكعبين', 'Calf raises'), kind: 'strength', level: 1, unit: 'reps', base: 15, tags: [],
    muscles: t('السمانة والكاحل', 'Calves and ankles'),
    how: [t('اوقفي عدل واستندي على الحايط إذا تحتاجين', 'Stand tall; hold a wall if you need'), t('ارتفعي على أطراف أصابعج', 'Rise onto your toes'), t('نزلي ببطء', 'Lower slowly')],
    poses: [SIDE, merge(shift(SIDE, 0, -5), { fL: [48, 93], fR: [51, 93] })],
  },
  {
    id: 'catcow', name: t('تمرين القطة', 'Cat–cow stretch'), kind: 'stretch', level: 1, unit: 'sec', base: 40, tags: ['floor'],
    muscles: t('مرونة الظهر', 'Back mobility'),
    how: [t('على ايديج وركبتج', 'On your hands and knees'), t('كوّسي ظهرج لفوك ونزلي راسج (شهيق)', 'Round your back up and drop your head (breathe in)'), t('نزلي بطنج وارفعي راسج (زفير)', 'Let your tummy sink and lift your head (breathe out)')],
    poses: [merge(FOURS, { mid: [56, 54], head: [78, 76] }), merge(FOURS, { mid: [56, 78], head: [80, 58] })],
  },
  {
    id: 'child', name: t('وضعية الراحة', 'Child’s pose'), kind: 'stretch', level: 1, unit: 'sec', base: 40, tags: ['floor'],
    muscles: t('الظهر والأكتاف', 'Back and shoulders'),
    how: [t('اكعدي على كعوبج وانحني لكدام', 'Sit back on your heels and fold forward'), t('مدّي ايديج لكدام على الأرض', 'Stretch your arms forward on the floor'), t('خذي أنفاس عميقة وارتاحي', 'Take deep breaths and relax')],
    poses: [{ head: [72, 88], neck: [64, 86], hip: [34, 80], eL: [78, 90], hL: [92, 92], eR: [78, 90], hR: [92, 92], kL: [50, 93], fL: [28, 94], kR: [50, 93], fR: [28, 94] }, { head: [73, 89], neck: [65, 87], hip: [33, 81], eL: [79, 91], hL: [93, 92], eR: [79, 91], hR: [93, 92], kL: [50, 93], fL: [28, 94], kR: [50, 93], fR: [28, 94] }],
  },
];

export const byId = (id: string) => EXERCISES.find(e => e.id === id)!;

export interface Limits {
  /** tags she must avoid */
  avoid: Tag[];
  /** only gentle walking and stretching until her doctor clears her */
  gentleOnly: boolean;
}

export function limitsFor(conditions: Condition[], surgeries: Surgery[], bmi: number): Limits {
  const avoid = new Set<Tag>();
  if (surgeries.includes('knee')) { avoid.add('knee'); avoid.add('jump'); }
  if (surgeries.includes('back')) { avoid.add('back'); avoid.add('jump'); }
  if (surgeries.includes('shoulder')) avoid.add('shoulder');
  if (surgeries.includes('hernia') || surgeries.includes('csection') || surgeries.includes('sleeve') || surgeries.includes('bypass')) { avoid.add('core'); avoid.add('jump'); }
  if (conditions.includes('heart') || conditions.includes('hypertension')) avoid.add('jump');
  if (conditions.includes('pregnant')) { avoid.add('jump'); avoid.add('core'); avoid.add('floor'); }
  if (bmi >= 35) avoid.add('jump');
  return { avoid: [...avoid], gentleOnly: surgeries.includes('recent') || surgeries.includes('csection') };
}

export interface Move { id: string; sets: number; amount: number; unit: 'reps' | 'sec' }
export interface WorkoutDay { day: number; type: 'full' | 'lower' | 'upper' | 'cardio' | 'rest' | 'gentle'; minutes: number; warm: Move[]; main: Move[]; cool: Move[] }

const LEVEL: Record<Activity, 1 | 2 | 3> = { sedentary: 1, light: 1, moderate: 2, active: 3, athlete: 3 };

/** 30 days: strength, cardio and rest days in a weekly rhythm, a little harder each week */
export function buildWorkouts(opts: { goal: Goal; activity: Activity; limits: Limits }): WorkoutDay[] {
  const { goal, activity, limits } = opts;
  const startLevel = LEVEL[activity];
  const ok = (e: Exercise, level: number) => e.level <= level && !e.tags.some(tg => limits.avoid.includes(tg));
  const week = (day: number) => Math.min(3, Math.floor((day - 1) / 7));
  // losing weight: more cardio; gaining: more strength
  const rhythm: WorkoutDay['type'][] = goal === 'gain'
    ? ['full', 'cardio', 'lower', 'rest', 'upper', 'full', 'rest']
    : goal === 'lose'
      ? ['full', 'cardio', 'lower', 'cardio', 'full', 'cardio', 'rest']
      : ['full', 'cardio', 'lower', 'rest', 'full', 'cardio', 'rest'];

  const pickKinds = (type: WorkoutDay['type']): string[] => {
    switch (type) {
      case 'full': return ['squat', 'chair', 'wallpush', 'kneepush', 'bridge', 'plank', 'deadbug', 'birddog', 'lunge'];
      case 'lower': return ['squat', 'chair', 'lunge', 'bridge', 'donkey', 'sideleg', 'calf'];
      case 'upper': return ['wallpush', 'kneepush', 'plank', 'superman', 'birddog', 'deadbug', 'crunch'];
      case 'cardio': return ['walk', 'jacks', 'knees', 'climber', 'march'];
      default: return [];
    }
  };

  return Array.from({ length: 30 }, (_, i): WorkoutDay => {
    const day = i + 1;
    const w = week(day);
    const level = Math.min(3, startLevel + (w >= 2 ? 1 : 0));
    const grow = 1 + w * 0.2; // 20 % more each week
    const sets = Math.min(4, (startLevel === 1 ? 2 : 3) + (w >= 2 ? 1 : 0));
    const mv = (id: string, s = sets): Move => {
      const e = byId(id);
      return { id, sets: s, unit: e.unit, amount: Math.round((e.base * grow) / (e.unit === 'sec' ? 5 : 1)) * (e.unit === 'sec' ? 5 : 1) };
    };
    const warm = [mv('march', 1), mv('arms', 1)];
    const cool = limits.avoid.includes('floor') ? [] : [mv('catcow', 1), mv('child', 1)];

    if (limits.gentleOnly) {
      const walkMin = 10 + w * 5;
      return { day, type: 'gentle', minutes: walkMin + 4, warm: [mv('arms', 1)], main: [{ id: 'walk', sets: 1, unit: 'sec', amount: walkMin * 60 }, mv('calf', 2)], cool: [] };
    }
    const type = rhythm[i % 7];
    if (type === 'rest') {
      return { day, type, minutes: 20, warm: [], main: [{ id: 'walk', sets: 1, unit: 'sec', amount: 20 * 60 }], cool };
    }
    if (type === 'cardio') {
      const walkMin = (startLevel === 1 ? 20 : 25) + w * 5;
      const intervals = EXERCISES.filter(e => e.kind === 'cardio' && e.id !== 'walk' && ok(e, level)).map(e => e.id);
      const main: Move[] = [{ id: 'walk', sets: 1, unit: 'sec', amount: walkMin * 60 }];
      for (const id of intervals.slice(0, 2)) main.push(mv(id));
      return { day, type, minutes: walkMin + main.length * 3 + 4, warm, main, cool };
    }
    const ids = pickKinds(type).filter(id => ok(byId(id), level));
    // rotate the order a little from week to week so it doesn't feel the same
    const rotated = ids.slice(w % Math.max(1, ids.length)).concat(ids.slice(0, w % Math.max(1, ids.length)));
    const main = rotated.slice(0, 5).map(id => mv(id));
    return { day, type, minutes: Math.round(8 + main.length * sets * 1.5 + 4), warm, main, cool };
  });
}
