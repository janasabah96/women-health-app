// Everything the coach saves on the device, and one hook that turns her profile into targets, a meal month and a workout month.
import { useMemo } from 'react';
import { setCoachSex } from '../lib/gender';
import { useStored } from '../lib/store';
import { computeTargets, type Profile } from './engine';
import { buildWorkouts, limitsFor } from './exercises';
import { buildPlan } from './meals';

export const CK = {
  profile: 'coachProfile',
  done: 'coachDone', // { 'w12': true (workout day 12), 'm12-0': true (meal 0 of day 12) }
  water: 'coachWater', // { 'YYYY-MM-DD': glasses }
  weights: 'coachWeights', // [{ day: 'YYYY-MM-DD', kg }]
  chat: 'coachChat', // messages with «مدربي»
  steps: 'coachSteps', // { 'YYYY-MM-DD': { sensor, manual } }
  buddy: 'coachBuddy', // Buddy | null
  buddyChat: 'coachBuddyChat',
  myCode: 'coachMyCode',
  myKey: 'coachMyKey', // this phone's secret for its ID
  account: 'coachAccount', // { email, token, backedUp } when signed in
  reminders: 'coachReminders', // boolean
  swaps: 'coachSwaps', // { [day]: { [meal index]: meal id } }
} as const;

export interface CoachProfile extends Profile {
  name: string;
  start: string; // YYYY-MM-DD, day 1 of the month
  seed: number;
}

export const today = (d = new Date()) => {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

/** day of the 30-day plan for a date (1–30; after 30 the month starts over) */
export function planDay(start: string, d = new Date()): number {
  const [y, m, dd] = start.split('-').map(Number);
  const s = new Date(y, m - 1, dd).getTime();
  const n = Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - s) / 864e5);
  return (((n % 30) + 30) % 30) + 1;
}

export function useCoach() {
  const [profile, setProfile, loaded] = useStored<CoachProfile | null>(CK.profile, null);
  setCoachSex(profile?.sex);
  const derived = useMemo(() => {
    if (!profile) return null;
    const targets = computeTargets(profile);
    const limits = limitsFor(profile.conditions, profile.surgeries, targets.bmi);
    return {
      targets,
      limits,
      plan: buildPlan(targets, profile.seed),
      workouts: buildWorkouts({ goal: targets.weeklyKg > 0 ? 'gain' : profile.goal, activity: profile.activity, limits, equipment: profile.equipment ?? (profile.sex === 'm' ? 'heavy' : 'light') }),
      day: planDay(profile.start),
    };
  }, [profile]);
  return { profile, setProfile, loaded, ...derived } as const;
}
