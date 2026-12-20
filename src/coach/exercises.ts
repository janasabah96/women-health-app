// Exercise library and the 30-day workout plan.
// Each exercise carries two drawn poses (start and end) that ExerciseFigure animates between,
// and tags that let the plan leave out what her surgeries or conditions make unsafe.
import type { Activity, Condition, Equipment, Goal, Surgery } from './engine.ts';
import type { Txt } from './meals.ts';

type Pt = [number, number];
/** joints in a 100 × 100 box (y grows downward); `mid` bends the back when given */
export interface Pose {
  head: Pt; neck: Pt; hip: Pt; mid?: Pt;
  eL: Pt; hL: Pt; eR: Pt; hR: Pt;
  kL: Pt; fL: Pt; kR: Pt; fR: Pt;
}

/** `dr`: strains the midline, so it is left out with abdominal muscle separation */
export type Tag = 'knee' | 'jump' | 'core' | 'back' | 'shoulder' | 'floor' | 'dr';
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
  prop?: 'chair' | 'wall' | 'bench' | 'seat';
  /** what the hands hold */
  gear?: 'db' | 'bar';
  /** light: 3 × 12–15 with dumbbells; heavy: 4 × 6–10 in a gym */
  load?: 'light' | 'heavy';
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
// lying on the back, knees bent, head to the left
const LIE: Pose = { head: [12, 84], neck: [20, 85], hip: [46, 88], eL: [30, 90], hL: [42, 93], eR: [30, 90], hR: [42, 93], kL: [62, 70], fL: [70, 94], kR: [62, 70], fR: [70, 94] };
const LIE_HANDS = merge(LIE, { eL: [30, 82], hL: [40, 82], eR: [30, 82], hR: [40, 82] });
// lying, head and shoulders lifted, knees bent, head to the right
const CURL: Pose = { head: [80, 77], neck: [74, 81], hip: [48, 88], eL: [86, 72], hL: [82, 76], eR: [86, 72], hR: [82, 76], kL: [34, 70], fL: [24, 92], kR: [34, 70], fR: [24, 92] };
const LEGS_DOWN: Pose = { head: [84, 86], neck: [76, 87], hip: [46, 88], eL: [60, 90], hL: [50, 92], eR: [60, 90], hR: [50, 92], kL: [28, 87], fL: [10, 86], kR: [28, 87], fR: [10, 86] };
const SIDELIE: Pose = { head: [14, 78], neck: [22, 81], hip: [50, 84], eL: [34, 78], hL: [44, 84], eR: [16, 88], hR: [10, 80], kL: [64, 76], fL: [78, 88], kR: [64, 88], fR: [78, 90] };
const VSIT: Pose = { head: [62, 56], neck: [58, 65], hip: [46, 88], eL: [66, 74], hL: [70, 80], eR: [66, 74], hR: [70, 80], kL: [30, 72], fL: [16, 84], kR: [30, 72], fR: [16, 84] };
const HIGHPLANK: Pose = { head: [82, 58], neck: [74, 63], hip: [46, 72], eL: [74, 78], hL: [74, 93], eR: [74, 78], hR: [74, 93], kL: [30, 82], fL: [12, 92], kR: [30, 82], fR: [12, 92] };
// bent over with a flat back, arms hanging, side view
const BENT: Pose = { head: [72, 36], neck: [64, 40], hip: [38, 54], eL: [64, 54], hL: [64, 68], eR: [64, 54], hR: [64, 68], kL: [44, 74], fL: [42, 94], kR: [46, 74], fR: [44, 94] };
const HINGE: Pose = { head: [74, 42], neck: [66, 45], hip: [38, 56], eL: [66, 60], hL: [64, 76], eR: [66, 60], hR: [64, 76], kL: [46, 74], fL: [44, 94], kR: [48, 74], fR: [46, 94] };
// lying on a bench, feet on the floor
const BENCH: Pose = { head: [16, 64], neck: [24, 66], hip: [52, 68], eL: [34, 76], hL: [32, 60], eR: [34, 76], hR: [32, 60], kL: [70, 70], fL: [72, 94], kR: [70, 70], fR: [72, 94] };
// seated, seen from the front
const SEATED: Pose = { head: [50, 30], neck: [50, 40], hip: [50, 66], eL: [40, 50], hL: [38, 62], eR: [60, 50], hR: [62, 62], kL: [38, 70], fL: [36, 92], kR: [62, 70], fR: [64, 92] };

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
    id: 'jacks', name: t('قفز فتح وغلق', 'Jumping jacks'), kind: 'cardio', level: 2, unit: 'sec', base: 30, tags: ['jump', 'knee', 'dr'],
    muscles: t('الجسم كله والقلب', 'Whole body, heart'),
    how: [t('اقفزي وافتحي رجليج وارفعي ايديج فوك', 'Jump, open your legs and raise your arms'), t('اقفزي ورجعي للوضع الأول', 'Jump back to the start'), t('انزلي على أطراف أصابعج بهدوء', 'Land softly on the balls of your feet')],
    poses: [STAND, merge(shift(STAND, 0, -3), { eL: [38, 14], hL: [32, 2], eR: [62, 14], hR: [68, 2], kL: [40, 71], fL: [33, 91], kR: [60, 71], fR: [67, 91] })],
  },
  {
    id: 'knees', name: t('رفع الركب السريع', 'High knees'), kind: 'cardio', level: 3, unit: 'sec', base: 25, tags: ['jump', 'knee', 'dr'],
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
    id: 'plank', name: t('بلانك', 'Plank'), kind: 'core', level: 2, unit: 'sec', base: 20, tags: ['core', 'floor', 'shoulder', 'dr'],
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
    id: 'crunch', name: t('بطن (كرنش)', 'Crunch'), kind: 'core', level: 2, unit: 'reps', base: 12, tags: ['core', 'floor', 'dr'],
    muscles: t('عضلات البطن', 'Abdominals'),
    how: [t('انسدحي وثني ركبتج، ايديج ورا راسج بخفة', 'Lie down, knees bent, hands lightly behind your head'), t('ارفعي كتوفج من الأرض بعضلات البطن', 'Lift your shoulders using your tummy muscles'), t('لا تسحبين راسج بإيدج', 'Don’t pull on your head')],
    poses: [{ head: [84, 84], neck: [76, 85], hip: [46, 88], eL: [84, 76], hL: [86, 84], eR: [84, 76], hR: [86, 84], kL: [34, 70], fL: [24, 93], kR: [34, 70], fR: [24, 93] }, { head: [74, 70], neck: [68, 76], hip: [46, 88], eL: [76, 62], hL: [78, 70], eR: [76, 62], hR: [78, 70], kL: [34, 70], fL: [24, 93], kR: [34, 70], fR: [24, 93] }],
  },
  {
    id: 'climber', name: t('متسلق الجبل', 'Mountain climber'), kind: 'cardio', level: 3, unit: 'sec', base: 25, tags: ['jump', 'core', 'shoulder', 'knee', 'dr'],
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
  // ── core: safe with muscle separation ──
  {
    id: 'breath', name: t('تنفس البطن العميق', 'Deep core breathing'), kind: 'core', level: 1, unit: 'reps', base: 8, tags: ['floor'],
    muscles: t('العضلة العميقة للبطن وقاع الحوض', 'Deep core and pelvic floor'),
    how: [t('استلقاء على الظهر والركب مثنية', 'Lie on your back, knees bent'), t('شهيق من الأنف والبطن ينتفخ بهدوء', 'Breathe in through the nose and let the belly rise'), t('زفير طويل وسحب السرة لجوة وفوك', 'Long breath out, draw the belly button in and up')],
    poses: [LIE_HANDS, merge(LIE_HANDS, { hip: [46, 89], hL: [40, 84], hR: [40, 84] })],
  },
  {
    id: 'tilt', name: t('إمالة الحوض', 'Pelvic tilt'), kind: 'core', level: 1, unit: 'reps', base: 12, tags: ['floor'],
    muscles: t('أسفل البطن وأسفل الظهر', 'Lower belly and lower back'),
    how: [t('استلقاء والركب مثنية والقدم على الأرض', 'Lie down, knees bent, feet flat'), t('مع الزفير لصق أسفل الظهر بالأرض', 'Breathing out, press your lower back into the floor'), t('ثبات ثانيتين ورجوع بهدوء', 'Hold two seconds, then release')],
    poses: [LIE, merge(LIE, { hip: [46, 86], kL: [63, 69], kR: [63, 69] })],
  },
  {
    id: 'heelslide', name: t('سحب الكعب', 'Heel slides'), kind: 'core', level: 1, unit: 'reps', base: 10, tags: ['floor'],
    muscles: t('البطن العميق', 'Deep core'),
    how: [t('استلقاء والركب مثنية والبطن مسحوب لجوة', 'Lie down, knees bent, belly drawn in'), t('زحلقة كعب رجل وحدة لقدام لحد ما تتمدد', 'Slide one heel away until the leg is straight'), t('رجوعها بهدوء وتبديل الرجل', 'Bring it back slowly and switch legs')],
    poses: [LIE, merge(LIE, { kR: [68, 87], fR: [88, 92] })],
  },
  {
    id: 'clam', name: t('تمرين المحارة', 'Clamshell'), kind: 'strength', level: 1, unit: 'reps', base: 12, tags: ['floor'],
    muscles: t('جوانب الأرداف', 'Side glutes'),
    how: [t('استلقاء على الجنب والركب مثنية', 'Lie on your side, knees bent'), t('فتح الركبة الفوكانية والقدمين ملتصقة', 'Open the top knee, feet stay together'), t('إنزالها بهدوء بدون ما يلف الحوض', 'Lower it slowly without rolling your hips')],
    poses: [SIDELIE, merge(SIDELIE, { kL: [60, 64] })],
  },
  // ── core: stronger ──
  {
    id: 'sideplank', name: t('بلانك جانبي', 'Side plank'), kind: 'core', level: 2, unit: 'sec', base: 20, tags: ['core', 'floor', 'shoulder', 'dr'],
    muscles: t('الخواصر والبطن', 'Obliques and core'),
    how: [t('الاتكاء على الكوع والجسم على الجنب', 'Lean on one elbow, body on its side'), t('رفع الحوض لحد ما الجسم يصير خط مستقيم', 'Lift your hips until your body is a straight line'), t('للأسهل: الركب على الأرض', 'Easier: keep your knees down')],
    poses: [{ head: [80, 62], neck: [72, 67], hip: [46, 82], eL: [64, 72], hL: [52, 78], eR: [72, 84], hR: [84, 92], kL: [28, 88], fL: [10, 93], kR: [28, 88], fR: [10, 93] },
      { head: [80, 58], neck: [72, 64], hip: [46, 74], eL: [74, 50], hL: [76, 38], eR: [72, 84], hR: [84, 92], kL: [28, 84], fL: [10, 93], kR: [28, 84], fR: [10, 93] }],
  },
  {
    id: 'heeltap', name: t('لمس الكعب', 'Heel taps'), kind: 'core', level: 1, unit: 'reps', base: 16, tags: ['core', 'floor', 'dr'],
    muscles: t('الخواصر', 'Obliques'),
    how: [t('استلقاء والركب مثنية والراس مرفوع شوية', 'Lie down, knees bent, head slightly up'), t('لمس الكعب اليمين بالإيد اليمين', 'Reach your right hand to your right heel'), t('بعدين اليسار، والرقبة مرتاحة', 'Then the left; keep your neck relaxed')],
    poses: [merge(CURL, { eL: [62, 88], hL: [50, 90], eR: [62, 88], hR: [50, 90] }), merge(CURL, { eL: [60, 86], hL: [44, 86], eR: [60, 86], hR: [44, 86] })],
  },
  {
    id: 'bicycle', name: t('الدراجة', 'Bicycle crunch'), kind: 'core', level: 2, unit: 'reps', base: 16, tags: ['core', 'floor', 'dr'],
    muscles: t('البطن والخواصر', 'Abs and obliques'),
    how: [t('استلقاء والإيدين ورا الراس بخفة', 'Lie down, hands lightly behind your head'), t('تقريب الكوع من الركبة المعاكسة', 'Bring an elbow towards the opposite knee'), t('تبديل الجهتين مثل البدّال وببطء', 'Switch sides like pedalling, slowly')],
    poses: [merge(CURL, { kL: [56, 72], fL: [44, 66], kR: [30, 84], fR: [12, 82] }), merge(CURL, { kR: [56, 72], fR: [44, 66], kL: [30, 84], fL: [12, 82] })],
  },
  {
    id: 'legraise', name: t('رفع الرجلين', 'Leg raises'), kind: 'core', level: 2, unit: 'reps', base: 10, tags: ['core', 'floor', 'back', 'dr'],
    muscles: t('أسفل البطن', 'Lower abs'),
    how: [t('استلقاء والإيدين جوة الحوض', 'Lie down, hands under your hips'), t('رفع الرجلين مستقيمة لفوك', 'Lift straight legs up'), t('إنزالها ببطء بدون ما يرتفع الظهر', 'Lower slowly without arching your back')],
    poses: [LEGS_DOWN, merge(LEGS_DOWN, { kL: [34, 70], fL: [26, 52], kR: [34, 70], fR: [26, 52] })],
  },
  {
    id: 'twist', name: t('اللفة الروسية', 'Russian twist'), kind: 'core', level: 2, unit: 'reps', base: 16, tags: ['core', 'floor', 'back', 'dr'],
    muscles: t('الخواصر', 'Obliques'),
    how: [t('القعدة والظهر مايل لورا شوية', 'Sit and lean back a little'), t('لف الجذع لليمين ولليسار', 'Turn your chest right and left'), t('للأصعب: رفع القدمين أو مسك دمبل', 'Harder: lift your feet or hold a dumbbell')],
    poses: [merge(VSIT, { eL: [68, 70], hL: [74, 78], eR: [68, 70], hR: [74, 78] }), merge(VSIT, { eL: [56, 76], hL: [46, 82], eR: [56, 76], hR: [46, 82] })],
  },
  {
    id: 'hollow', name: t('الثبات المجوف', 'Hollow hold'), kind: 'core', level: 3, unit: 'sec', base: 20, tags: ['core', 'floor', 'back', 'dr'],
    muscles: t('البطن كله', 'Whole core'),
    how: [t('استلقاء وأسفل الظهر لاصق بالأرض', 'Lie down, lower back glued to the floor'), t('رفع الكتوف والرجلين شوية عن الأرض', 'Lift shoulders and legs a little off the floor'), t('الثبات والتنفس بهدوء', 'Hold and breathe calmly')],
    poses: [{ head: [82, 80], neck: [76, 83], hip: [48, 88], eL: [88, 76], hL: [96, 72], eR: [88, 76], hR: [96, 72], kL: [30, 84], fL: [12, 80], kR: [30, 84], fR: [12, 80] },
      { head: [82, 79], neck: [76, 82], hip: [48, 88], eL: [88, 75], hL: [96, 71], eR: [88, 75], hR: [96, 71], kL: [30, 83], fL: [12, 78], kR: [30, 83], fR: [12, 78] }],
  },
  {
    id: 'shouldertap', name: t('بلانك لمس الكتف', 'Plank shoulder taps'), kind: 'core', level: 2, unit: 'reps', base: 16, tags: ['core', 'floor', 'shoulder', 'dr'],
    muscles: t('البطن والكتوف', 'Core and shoulders'),
    how: [t('وضعية الضغط والإيدين تحت الكتوف', 'Push-up position, hands under shoulders'), t('لمس الكتف بالإيد المعاكسة', 'Tap a shoulder with the opposite hand'), t('الحوض ثابت ما يتمرجح', 'Keep your hips still')],
    poses: [HIGHPLANK, merge(HIGHPLANK, { eR: [80, 72], hR: [74, 66] })],
  },
  // ── light weights (dumbbells) ──
  {
    id: 'goblet', name: t('سكوات بالدمبل', 'Goblet squat'), kind: 'strength', level: 1, unit: 'reps', base: 12, tags: ['knee'], gear: 'db', load: 'light',
    muscles: t('الأرداف والفخذ', 'Glutes and thighs'),
    how: [t('مسك دمبل قدام الصدر بالإيدين', 'Hold one dumbbell at your chest'), t('النزول كأنك تكعد على كرسي', 'Sit back as if onto a chair'), t('الصعود والدفع من الكعب', 'Stand up pushing through your heels')],
    poses: [merge(SIDE, { eL: [53, 42], hL: [58, 32], eR: [53, 42], hR: [58, 32] }), { head: [50, 38], neck: [48, 47], hip: [32, 68], eL: [52, 60], hL: [58, 52], eR: [52, 60], hR: [58, 52], kL: [56, 72], fL: [50, 94], kR: [58, 72], fR: [52, 94] }],
  },
  {
    id: 'rdl', name: t('رفعة رومانية بالدمبل', 'Dumbbell Romanian deadlift'), kind: 'strength', level: 2, unit: 'reps', base: 12, tags: ['back'], gear: 'db', load: 'light',
    muscles: t('الأرداف وخلف الفخذ', 'Glutes and hamstrings'),
    how: [t('الدمبلز قدام الفخذ والركب مثنية شوية', 'Dumbbells in front of thighs, knees soft'), t('دفع الحوض لورا والظهر مستقيم', 'Push your hips back, back flat'), t('الرجوع بعصر الأرداف', 'Come up squeezing your glutes')],
    poses: [merge(SIDE, { eL: [51, 40], hL: [52, 58], eR: [51, 40], hR: [52, 58] }), HINGE],
  },
  {
    id: 'dbrow', name: t('سحب الدمبل للظهر', 'Dumbbell row'), kind: 'strength', level: 1, unit: 'reps', base: 12, tags: ['back'], gear: 'db', load: 'light',
    muscles: t('الظهر وخلف الكتف', 'Back and rear shoulders'),
    how: [t('ميلان لقدام والظهر مستقيم', 'Lean forward with a flat back'), t('سحب الدمبلز صوب الخصر', 'Pull the dumbbells to your waist'), t('عصر لوحي الكتف وإنزال بهدوء', 'Squeeze your shoulder blades, lower slowly')],
    poses: [BENT, merge(BENT, { eL: [50, 42], hL: [58, 56], eR: [50, 42], hR: [58, 56] })],
  },
  {
    id: 'press', name: t('ضغط الكتف بالدمبل', 'Dumbbell shoulder press'), kind: 'strength', level: 1, unit: 'reps', base: 12, tags: ['shoulder'], gear: 'db', load: 'light',
    muscles: t('الكتوف والترايسبس', 'Shoulders and triceps'),
    how: [t('الدمبلز جنب الكتوف', 'Dumbbells beside your shoulders'), t('دفعها لفوك لحد ما الإيد تتمدد', 'Press up until your arms are straight'), t('إنزالها ببطء، والبطن مشدود', 'Lower slowly, belly tight')],
    poses: [merge(STAND, { eL: [33, 32], hL: [35, 20], eR: [67, 32], hR: [65, 20] }), merge(STAND, { eL: [38, 14], hL: [40, 3], eR: [62, 14], hR: [60, 3] })],
  },
  {
    id: 'floorpress', name: t('ضغط صدر على الأرض', 'Dumbbell floor press'), kind: 'strength', level: 1, unit: 'reps', base: 12, tags: ['floor', 'shoulder'], gear: 'db', load: 'light',
    muscles: t('الصدر والترايسبس', 'Chest and triceps'),
    how: [t('استلقاء والكوع على الأرض', 'Lie down, elbows on the floor'), t('دفع الدمبلز لفوك الصدر', 'Press the dumbbells up over your chest'), t('إنزال لحد ما الكوع يلمس الأرض', 'Lower until the elbows touch the floor')],
    poses: [merge(LIE, { eL: [34, 90], hL: [32, 76], eR: [34, 90], hR: [32, 76] }), merge(LIE, { eL: [32, 74], hL: [30, 62], eR: [32, 74], hR: [30, 62] })],
  },
  {
    id: 'curl', name: t('بايسبس بالدمبل', 'Biceps curl'), kind: 'strength', level: 1, unit: 'reps', base: 12, tags: [], gear: 'db', load: 'light',
    muscles: t('عضلة الزند الأمامية', 'Biceps'),
    how: [t('الوقفة عدل والكوع جنب الجسم', 'Stand tall, elbows by your sides'), t('رفع الدمبل للكتف', 'Curl the dumbbell to your shoulder'), t('إنزال بطيء بدون مرجحة', 'Lower slowly without swinging')],
    poses: [merge(SIDE, { eL: [50, 39], hL: [52, 54], eR: [50, 39], hR: [52, 54] }), merge(SIDE, { eL: [50, 39], hL: [58, 30], eR: [50, 39], hR: [58, 30] })],
  },
  {
    id: 'triceps', name: t('ترايسبس فوك الراس', 'Overhead triceps extension'), kind: 'strength', level: 1, unit: 'reps', base: 12, tags: ['shoulder'], gear: 'db', load: 'light',
    muscles: t('عضلة الزند الخلفية', 'Triceps'),
    how: [t('مسك دمبل بالإيدين فوك الراس', 'Hold one dumbbell overhead with both hands'), t('إنزاله ورا الراس والكوع ثابت', 'Lower it behind your head, elbows still'), t('رفعه لحد ما الإيد تتمدد', 'Raise until your arms are straight')],
    poses: [merge(SIDE, { eL: [52, 8], hL: [40, 18], eR: [52, 8], hR: [40, 18] }), merge(SIDE, { eL: [52, 8], hL: [54, 0], eR: [52, 8], hR: [54, 0] })],
  },
  {
    id: 'lateral', name: t('رفرفة جانبية', 'Lateral raise'), kind: 'strength', level: 1, unit: 'reps', base: 12, tags: ['shoulder'], gear: 'db', load: 'light',
    muscles: t('جوانب الكتوف', 'Side shoulders'),
    how: [t('الدمبلز جنب الجسم', 'Dumbbells by your sides'), t('رفعها على الجانبين لمستوى الكتف', 'Raise them out to shoulder height'), t('إنزال ببطء وبوزن خفيف', 'Lower slowly; keep it light')],
    poses: [merge(STAND, { eL: [40, 38], hL: [38, 52], eR: [60, 38], hR: [62, 52] }), merge(STAND, { eL: [34, 28], hL: [22, 26], eR: [66, 28], hR: [78, 26] })],
  },
  // ── heavy weights (gym) ──
  {
    id: 'backsquat', name: t('سكوات بالبار', 'Barbell back squat'), kind: 'strength', level: 2, unit: 'reps', base: 8, tags: ['knee', 'back', 'dr'], gear: 'bar', load: 'heavy',
    muscles: t('الفخذ والأرداف والظهر', 'Thighs, glutes, back'),
    how: [t('البار على أعلى الظهر مو على الرقبة', 'Bar on your upper back, not your neck'), t('النزول لحد ما الفخذ يوازي الأرض', 'Squat until thighs are level with the floor'), t('الصعود والصدر مرفوع، ويا شخص يسندك', 'Drive up, chest high, with a spotter')],
    poses: [merge(SIDE, { eL: [40, 32], hL: [45, 23], eR: [40, 32], hR: [45, 23] }), { head: [50, 38], neck: [48, 47], hip: [32, 68], eL: [40, 56], hL: [45, 47], eR: [40, 56], hR: [45, 47], kL: [56, 72], fL: [50, 94], kR: [58, 72], fR: [52, 94] }],
  },
  {
    id: 'deadlift', name: t('ديدلفت', 'Deadlift'), kind: 'strength', level: 2, unit: 'reps', base: 6, tags: ['back', 'dr'], gear: 'bar', load: 'heavy',
    muscles: t('الظهر والأرداف وخلف الفخذ', 'Back, glutes, hamstrings'),
    how: [t('البار فوك نص القدم والظهر مستقيم', 'Bar over mid-foot, back flat'), t('الدفع بالرجلين والبار ملتصق بالرجل', 'Push the floor away, bar close to your legs'), t('الوقوف عدل بدون ميلان لورا', 'Stand tall without leaning back')],
    poses: [{ head: [70, 42], neck: [62, 46], hip: [34, 62], eL: [62, 62], hL: [62, 80], eR: [62, 62], hR: [62, 80], kL: [52, 76], fL: [46, 94], kR: [54, 76], fR: [48, 94] }, merge(SIDE, { eL: [50, 40], hL: [51, 58], eR: [50, 40], hR: [51, 58] })],
  },
  {
    id: 'bench', name: t('بنج برس', 'Bench press'), kind: 'strength', level: 2, unit: 'reps', base: 8, tags: ['shoulder'], gear: 'bar', load: 'heavy', prop: 'bench',
    muscles: t('الصدر والكتوف والترايسبس', 'Chest, shoulders, triceps'),
    how: [t('استلقاء على البنج والقدم على الأرض', 'Lie on the bench, feet on the floor'), t('إنزال البار لوسط الصدر', 'Lower the bar to mid-chest'), t('دفعه لفوك، ويا شخص يسندك', 'Press it up, with a spotter')],
    poses: [merge(BENCH, { eL: [34, 76], hL: [32, 60], eR: [34, 76], hR: [32, 60] }), merge(BENCH, { eL: [32, 54], hL: [30, 40], eR: [32, 54], hR: [30, 40] })],
  },
  {
    id: 'bbrow', name: t('سحب البار للظهر', 'Barbell row'), kind: 'strength', level: 2, unit: 'reps', base: 8, tags: ['back'], gear: 'bar', load: 'heavy',
    muscles: t('الظهر كله', 'Whole back'),
    how: [t('ميلان لقدام والظهر مستقيم', 'Hinge forward with a flat back'), t('سحب البار لأسفل البطن', 'Pull the bar to your lower belly'), t('إنزاله بتحكم', 'Lower it with control')],
    poses: [BENT, merge(BENT, { eL: [50, 42], hL: [58, 56], eR: [50, 42], hR: [58, 56] })],
  },
  {
    id: 'ohp', name: t('ضغط كتف بالبار', 'Overhead press'), kind: 'strength', level: 2, unit: 'reps', base: 8, tags: ['shoulder', 'back'], gear: 'bar', load: 'heavy',
    muscles: t('الكتوف والترايسبس', 'Shoulders and triceps'),
    how: [t('البار على أعلى الصدر', 'Bar resting on your upper chest'), t('دفعه فوك الراس والبطن والأرداف مشدودة', 'Press overhead, belly and glutes tight'), t('إنزاله لنفس المكان', 'Lower it back to your chest')],
    poses: [merge(SIDE, { eL: [53, 36], hL: [56, 25], eR: [53, 36], hR: [56, 25] }), merge(SIDE, { eL: [51, 12], hL: [50, 1], eR: [51, 12], hR: [50, 1] })],
  },
  {
    id: 'pulldown', name: t('سحب أمامي بالجهاز', 'Lat pulldown'), kind: 'strength', level: 1, unit: 'reps', base: 10, tags: ['shoulder'], gear: 'bar', load: 'heavy', prop: 'seat',
    muscles: t('عرض الظهر', 'Upper back (lats)'),
    how: [t('القعدة ومسك البار أعرض من الكتف', 'Sit and grip the bar wider than your shoulders'), t('سحبه لأعلى الصدر', 'Pull it down to your upper chest'), t('رجوعه لفوك ببطء', 'Let it rise slowly')],
    poses: [merge(SEATED, { eL: [38, 22], hL: [30, 8], eR: [62, 22], hR: [70, 8] }), merge(SEATED, { eL: [32, 50], hL: [32, 36], eR: [68, 50], hR: [68, 36] })],
  },
];

export const byId = (id: string) => EXERCISES.find(e => e.id === id)!;

export interface Limits {
  /** tags she must avoid */
  avoid: Tag[];
  /** only gentle walking and stretching until her doctor clears her */
  gentleOnly: boolean;
  /** abdominal muscle separation: gap-closing core work only */
  diastasis: boolean;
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
  const diastasis = surgeries.includes('diastasis');
  if (diastasis) { avoid.add('dr'); avoid.add('jump'); }
  return { avoid: [...avoid], gentleOnly: surgeries.includes('recent') || surgeries.includes('csection'), diastasis };
}

export interface Move { id: string; sets: number; amount: number; unit: 'reps' | 'sec' }
export type DayType = 'full' | 'lower' | 'upper' | 'core' | 'cardio' | 'rest' | 'gentle';
export interface WorkoutDay { day: number; type: DayType; minutes: number; warm: Move[]; main: Move[]; cool: Move[] }

const LEVEL: Record<Activity, 1 | 2 | 3> = { sedentary: 1, light: 1, moderate: 2, active: 3, athlete: 3 };

const BODY: Record<'full' | 'lower' | 'upper', string[]> = {
  full: ['squat', 'chair', 'wallpush', 'kneepush', 'bridge', 'birddog', 'lunge', 'clam'],
  lower: ['squat', 'chair', 'lunge', 'bridge', 'donkey', 'sideleg', 'clam', 'calf'],
  upper: ['wallpush', 'kneepush', 'superman', 'birddog', 'arms'],
};
const LIGHT: Record<'full' | 'lower' | 'upper', string[]> = {
  full: ['goblet', 'dbrow', 'press', 'rdl', 'floorpress', 'bridge'],
  lower: ['goblet', 'rdl', 'lunge', 'bridge', 'sideleg', 'calf'],
  upper: ['dbrow', 'press', 'floorpress', 'curl', 'triceps', 'lateral'],
};
const HEAVY: Record<'full' | 'lower' | 'upper', string[]> = {
  full: ['backsquat', 'bench', 'bbrow', 'deadlift', 'ohp'],
  lower: ['backsquat', 'deadlift', 'goblet', 'rdl', 'lunge', 'calf'],
  upper: ['bench', 'bbrow', 'ohp', 'pulldown', 'curl', 'triceps'],
};
/** core moves from gentle to hard; the safe set is for muscle separation */
const CORE = ['deadbug', 'heeltap', 'sideplank', 'bicycle', 'shouldertap', 'plank', 'legraise', 'twist', 'crunch', 'hollow', 'birddog'];
const CORE_SAFE = ['breath', 'tilt', 'heelslide', 'deadbug', 'birddog', 'clam', 'bridge'];

/** 30 days: strength, core, cardio and rest days in a weekly rhythm, a little harder each week */
export function buildWorkouts(opts: { goal: Goal; activity: Activity; limits: Limits; equipment?: Equipment }): WorkoutDay[] {
  const { goal, activity, limits } = opts;
  const equipment = opts.equipment ?? 'none';
  const startLevel = LEVEL[activity];
  const ok = (e: Exercise, level: number) => e.level <= level && !e.tags.some(tg => limits.avoid.includes(tg));
  const week = (day: number) => Math.min(3, Math.floor((day - 1) / 7));
  // losing weight: more cardio; gaining: more strength
  const rhythm: DayType[] = goal === 'gain'
    ? ['full', 'cardio', 'lower', 'rest', 'upper', 'core', 'rest']
    : goal === 'lose'
      ? ['full', 'cardio', 'lower', 'core', 'upper', 'cardio', 'rest']
      : ['full', 'cardio', 'lower', 'core', 'upper', 'cardio', 'rest'];

  const pick = (type: 'full' | 'lower' | 'upper', level: number): string[] => {
    const lists = equipment === 'heavy' ? [HEAVY, LIGHT, BODY] : equipment === 'light' ? [LIGHT, BODY] : [BODY];
    const out: string[] = [];
    // weighted moves first, then body-weight ones to fill what her limits took out
    for (const l of lists) for (const id of l[type]) if (!out.includes(id) && ok(byId(id), level)) out.push(id);
    return out;
  };
  const corePick = (level: number) => (limits.diastasis ? CORE_SAFE : CORE).filter(id => ok(byId(id), level));

  return Array.from({ length: 30 }, (_, i): WorkoutDay => {
    const day = i + 1;
    const w = week(day);
    const level = Math.min(3, startLevel + (w >= 2 ? 1 : 0));
    const grow = 1 + w * 0.2; // 20 % more each week
    const sets = Math.min(4, (startLevel === 1 ? 2 : 3) + (w >= 2 ? 1 : 0));
    const mv = (id: string, s = sets): Move => {
      const e = byId(id);
      // weights: the reps stay in the strength range and the weight goes up instead
      if (e.load === 'heavy') return { id, sets: 4, unit: 'reps', amount: Math.min(10, e.base + (w % 2) * 2) };
      if (e.load === 'light') return { id, sets: 3, unit: 'reps', amount: Math.min(15, e.base + w) };
      return { id, sets: s, unit: e.unit, amount: Math.round((e.base * grow) / (e.unit === 'sec' ? 5 : 1)) * (e.unit === 'sec' ? 5 : 1) };
    };
    const warm = [mv('march', 1), mv('arms', 1)];
    const cool = limits.avoid.includes('floor') ? [] : [mv('catcow', 1), mv('child', 1)];
    const rotate = (ids: string[], n: number) => { const k = w % Math.max(1, ids.length); return ids.slice(k).concat(ids.slice(0, k)).slice(0, n); };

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
    if (type === 'core') {
      const ids = corePick(level);
      if (!ids.length) return { day, type: 'rest', minutes: 20, warm: [], main: [{ id: 'walk', sets: 1, unit: 'sec', amount: 20 * 60 }], cool };
      const main = rotate(ids, 5).map(id => mv(id));
      return { day, type, minutes: Math.round(6 + main.length * sets * 1.2 + 4), warm, main, cool };
    }
    const main = rotate(pick(type as 'full' | 'lower' | 'upper', level), equipment === 'heavy' ? 4 : 5).map(id => mv(id));
    // a short core finisher on strength days
    const fin = corePick(level).filter(id => !main.some(m => m.id === id));
    if (fin.length) main.push(mv(fin[(day + w) % fin.length], 2));
    const perSet = equipment === 'heavy' ? 2.5 : 1.5;
    return { day, type, minutes: Math.round(8 + main.length * sets * perSet + 4), warm, main, cool };
  });
}
