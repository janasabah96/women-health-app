/**
 * Saved game state (one save per child) + global settings.
 * Persisted to localStorage on this device only. See docs/ARCHITECTURE.md for moving the
 * same shape to a backend (the `SaveFile` type is the sync unit).
 */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Look } from '../character/look';
import type { VoiceKind } from '../voice/tts';
import { review, type AnswerKind, type Tier, type WordProgress, effectiveTier, levelFromXp } from '../learning/srs';
import { emptyPot, emptyPots, plantSeed, potNow, waterPot, RIPE, type Pot } from './plants';
import { REWARDS, MAX_FISH } from './config';
import { emitGame } from './events';

export interface Profile {
  name: string;
  look: Look;
  voice: VoiceKind;
  age: number;
  createdAt: number;
}

export type TrackKind =
  | 'fruit'
  | 'egg'
  | 'feedFish'
  | 'feedChicken'
  | 'speakOk'
  | 'coloring'
  | 'numbers'
  | 'word'
  | 'harvest'
  | 'water'
  | 'helpMom';

export interface Mission {
  id: string;
  kind: TrackKind;
  target: number;
  progress: number;
  ar: string;
  en: string;
  emoji: string;
  done: boolean;
}

export interface Daily {
  date: string;
  missions: Mission[];
  chestOpened: boolean;
}

export interface Stats {
  secondsPlayed: number;
  speakTries: number;
  speakOk: number;
  choiceTries: number;
  choiceOk: number;
  listenTries: number;
  listenOk: number;
  counts: Partial<Record<TrackKind, number>>;
  /** activity id -> times completed */
  activities: Record<string, number>;
}

export interface PondState {
  /** fish instances: id -> type (shop item id) */
  fish: { id: string; type: string; growth: number }[];
  decor: string[];
}

export interface SaveFile {
  id: string;
  profile: Profile;
  coins: number;
  xp: number;
  words: Record<string, WordProgress>;
  recent: boolean[];
  stats: Stats;
  pond: PondState;
  badges: string[];
  daily: Daily | null;
  rewardLog: Record<string, number>;
  tierOverride: Tier | null;
  /** planting shelves; missing in saves made before they existed */
  pots?: Pot[];
}

export interface Settings {
  sfx: boolean;
  music: boolean;
  voiceVolume: number;
  speakArabic: boolean;
  micEnabled: boolean;
  preferOnDevice: boolean;
  speechRate: number;
}

interface State {
  saves: Record<string, SaveFile>;
  activeId: string | null;
  settings: Settings;
  // actions
  createChild: (p: Profile) => void;
  selectChild: (id: string | null) => void;
  deleteChild: (id: string) => void;
  updateProfile: (p: Partial<Profile>) => void;
  setSettings: (s: Partial<Settings>) => void;
  setTierOverride: (t: Tier | null) => void;
  addCoins: (n: number, reason: string) => void;
  spendCoins: (n: number) => boolean;
  addXp: (n: number) => void;
  recordAnswer: (wordId: string, kind: AnswerKind, correct: boolean) => void;
  /** a spoken answer that is not a vocabulary word (e.g. numbers game) */
  recordSpeech: (correct: boolean) => void;
  track: (kind: TrackKind, n?: number) => void;
  completeActivity: (id: string) => void;
  canReward: (key: string) => boolean;
  markRewarded: (key: string) => void;
  ensureDaily: () => void;
  openChest: () => boolean;
  buyPondItem: (type: string, kind: 'fish' | 'decor', price: number) => 'ok' | 'coins' | 'full' | 'owned';
  growFish: (id: string, by: number) => void;
  plantPot: (i: number, seed: string) => void;
  /** false when the pot did not need water */
  waterPotAt: (i: number) => boolean;
  /** the plant picked, or null when the pot was not ready */
  harvestPot: (i: number) => string | null;
  tickPlayed: (seconds: number) => void;
  awardBadge: (id: string) => void;
}

const emptyStats = (): Stats => ({
  secondsPlayed: 0,
  speakTries: 0,
  speakOk: 0,
  choiceTries: 0,
  choiceOk: 0,
  listenTries: 0,
  listenOk: 0,
  counts: {},
  activities: {},
});

export function todayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const MISSION_TEMPLATES: Omit<Mission, 'id' | 'progress' | 'done'>[] = [
  { kind: 'fruit', target: 3, ar: 'اقطف ٣ فواكه من الحديقة', en: 'Pick 3 fruits', emoji: '🍎' },
  { kind: 'egg', target: 2, ar: 'اجمع بيضتين من قنّ الدجاج', en: 'Collect 2 eggs', emoji: '🥚' },
  { kind: 'feedFish', target: 1, ar: 'أطعم السمك في البركة', en: 'Feed the fish', emoji: '🐟' },
  { kind: 'feedChicken', target: 1, ar: 'أطعم الدجاج', en: 'Feed the chickens', emoji: '🌾' },
  { kind: 'speakOk', target: 5, ar: 'قُل ٥ إجابات صحيحة بصوتك', en: 'Say 5 right answers', emoji: '🎤' },
  { kind: 'coloring', target: 1, ar: 'لوّن صورة', en: 'Color a picture', emoji: '🎨' },
  { kind: 'numbers', target: 1, ar: 'العب لعبة الأرقام', en: 'Play the number game', emoji: '🔢' },
  { kind: 'word', target: 4, ar: 'اكتشف ٤ كلمات', en: 'Discover 4 words', emoji: '📖' },
  { kind: 'water', target: 3, ar: 'اسقِ النباتات ٣ مرات', en: 'Water the plants 3 times', emoji: '💧' },
  { kind: 'harvest', target: 1, ar: 'اقطف نبتة من رفوف الزراعة', en: 'Harvest a plant', emoji: '🥕' },
  { kind: 'helpMom', target: 1, ar: 'ساعد ماما في المطبخ', en: 'Help Mom', emoji: '👩' },
];

function seeded(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

export function makeDaily(date: string, childId: string): Daily {
  const rng = seeded(date + childId);
  const pool = [...MISSION_TEMPLATES];
  // always one speaking mission: speaking is the heart of the game
  const speak = pool.splice(
    pool.findIndex((m) => m.kind === 'speakOk'),
    1,
  )[0];
  const picks: typeof pool = [speak];
  while (picks.length < 3) picks.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  return {
    date,
    chestOpened: false,
    missions: picks.map((m, i) => ({ ...m, id: `${date}-${i}`, progress: 0, done: false })),
  };
}

export const BADGES: Record<string, { ar: string; emoji: string }> = {
  first_word: { ar: 'أول كلمة قلتها!', emoji: '🗣️' },
  speaker_10: { ar: '١٠ إجابات بصوتك', emoji: '🎤' },
  speaker_50: { ar: '٥٠ إجابة بصوتك', emoji: '🏆' },
  words_10: { ar: 'اكتشفت ١٠ كلمات', emoji: '📚' },
  egg_5: { ar: 'جامع البيض', emoji: '🥚' },
  fish_friend: { ar: 'صديق السمك', emoji: '🐠' },
  artist: { ar: 'فنان صغير', emoji: '🎨' },
  counter: { ar: 'بطل الأرقام', emoji: '🔢' },
  chest: { ar: 'أنهيت مهام اليوم', emoji: '🎁' },
  gardener: { ar: 'مزارع صغير', emoji: '🧑‍🌾' },
  helper: { ar: 'مساعد ماما', emoji: '💐' },
};

function newSave(profile: Profile): SaveFile {
  const id = `c${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;
  return {
    id,
    profile,
    coins: 20,
    xp: 0,
    words: {},
    recent: [],
    stats: emptyStats(),
    pond: {
      fish: [
        { id: 'f1', type: 'goldfish', growth: 1 },
        { id: 'f2', type: 'goldfish', growth: 0.9 },
        { id: 'f3', type: 'bluefish', growth: 1 },
      ],
      decor: ['rock'],
    },
    badges: [],
    daily: makeDaily(todayKey(), id),
    rewardLog: {},
    tierOverride: null,
    pots: emptyPots(),
  };
}

export const useGame = create<State>()(
  persist(
    (set, get) => {
      /** update the active child's save */
      const upd = (fn: (s: SaveFile) => SaveFile | void) => {
        const { activeId, saves } = get();
        if (!activeId || !saves[activeId]) return;
        const copy: SaveFile = structuredClone(saves[activeId]);
        const out = fn(copy) ?? copy;
        set({ saves: { ...get().saves, [activeId]: out } });
      };

      const checkBadges = (s: SaveFile) => {
        const add = (id: string) => {
          if (!s.badges.includes(id)) {
            s.badges.push(id);
            emitGame({ type: 'badge', id });
          }
        };
        if (s.stats.speakOk >= 1) add('first_word');
        if (s.stats.speakOk >= 10) add('speaker_10');
        if (s.stats.speakOk >= 50) add('speaker_50');
        if (Object.keys(s.words).length >= 10) add('words_10');
        if ((s.stats.counts.egg ?? 0) >= 5) add('egg_5');
        if ((s.stats.counts.coloring ?? 0) >= 3) add('artist');
        if ((s.stats.counts.numbers ?? 0) >= 3) add('counter');
        if ((s.stats.counts.harvest ?? 0) >= 3) add('gardener');
        if ((s.stats.counts.helpMom ?? 0) >= 3) add('helper');
      };

      return {
        saves: {},
        activeId: null,
        settings: {
          sfx: true,
          music: true,
          voiceVolume: 1,
          speakArabic: true,
          micEnabled: true,
          preferOnDevice: true,
          speechRate: 1,
        },

        createChild: (p) => {
          const s = newSave(p);
          set({ saves: { ...get().saves, [s.id]: s }, activeId: s.id });
        },
        selectChild: (id) => set({ activeId: id }),
        deleteChild: (id) => {
          const saves = { ...get().saves };
          delete saves[id];
          set({ saves, activeId: get().activeId === id ? null : get().activeId });
        },
        updateProfile: (p) =>
          upd((s) => {
            s.profile = { ...s.profile, ...p };
          }),
        setSettings: (p) => set({ settings: { ...get().settings, ...p } }),
        setTierOverride: (t) =>
          upd((s) => {
            s.tierOverride = t;
          }),

        addCoins: (n, reason) => {
          upd((s) => {
            s.coins += n;
            s.xp += n;
          });
          emitGame({ type: 'coins', amount: n, reason });
        },
        spendCoins: (n) => {
          const s = activeSave(get());
          if (!s || s.coins < n) return false;
          upd((x) => {
            x.coins -= n;
          });
          return true;
        },
        addXp: (n) =>
          upd((s) => {
            s.xp += n;
          }),

        recordAnswer: (wordId, kind, correct) =>
          upd((s) => {
            const now = Date.now();
            const isNew = !s.words[wordId];
            s.words[wordId] = review(s.words[wordId], kind, correct, now);
            if (kind !== 'seen') {
              s.recent = [...s.recent, correct].slice(-12);
            }
            if (kind === 'spoken') {
              s.stats.speakTries += 1;
              if (correct) s.stats.speakOk += 1;
            } else if (kind === 'choice') {
              s.stats.choiceTries += 1;
              if (correct) s.stats.choiceOk += 1;
            }
            if (isNew) {
              emitGame({ type: 'newWord', wordId });
            }
            checkBadges(s);
            if (isNew) trackInto(s, 'word', 1);
            if (kind === 'spoken' && correct) trackInto(s, 'speakOk', 1);
          }),

        recordSpeech: (correct) =>
          upd((s) => {
            s.stats.speakTries += 1;
            s.recent = [...s.recent, correct].slice(-12);
            if (correct) {
              s.stats.speakOk += 1;
              trackInto(s, 'speakOk', 1);
            }
            checkBadges(s);
          }),

        track: (kind, n = 1) =>
          upd((s) => {
            s.stats.counts[kind] = (s.stats.counts[kind] ?? 0) + n;
            trackInto(s, kind, n);
            checkBadges(s);
          }),

        completeActivity: (id) =>
          upd((s) => {
            s.stats.activities[id] = (s.stats.activities[id] ?? 0) + 1;
          }),

        canReward: (key) => {
          const s = activeSave(get());
          if (!s) return false;
          const last = s.rewardLog[key] ?? 0;
          return Date.now() - last > REWARDS.sameQuestionCooldownMs;
        },
        markRewarded: (key) =>
          upd((s) => {
            s.rewardLog[key] = Date.now();
            // keep the log small
            const entries = Object.entries(s.rewardLog)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 60);
            s.rewardLog = Object.fromEntries(entries);
          }),

        ensureDaily: () => {
          const s = activeSave(get());
          if (!s) return;
          const today = todayKey();
          if (s.daily?.date !== today) {
            upd((x) => {
              x.daily = makeDaily(today, x.id);
            });
          }
        },
        openChest: () => {
          const s = activeSave(get());
          if (!s?.daily || s.daily.chestOpened || !s.daily.missions.every((m) => m.done)) return false;
          upd((x) => {
            x.daily!.chestOpened = true;
            if (!x.badges.includes('chest')) {
              x.badges.push('chest');
              emitGame({ type: 'badge', id: 'chest' });
            }
          });
          get().addCoins(REWARDS.dailyChest, 'chest');
          return true;
        },

        plantPot: (i, seed) =>
          upd((s) => {
            s.pots ??= emptyPots();
            if (s.pots[i]) s.pots[i] = plantSeed(s.pots[i], seed);
          }),

        waterPotAt: (i) => {
          const s = activeSave(get());
          const pot = (s?.pots ?? emptyPots())[i];
          const next = pot ? waterPot(pot, Date.now()) : null;
          if (!next) return false;
          upd((x) => {
            x.pots ??= emptyPots();
            x.pots[i] = next;
            x.stats.counts.water = (x.stats.counts.water ?? 0) + 1;
            trackInto(x, 'water', 1);
          });
          return true;
        },

        harvestPot: (i) => {
          const s = activeSave(get());
          const pot = (s?.pots ?? emptyPots())[i];
          if (!pot) return null;
          const cur = potNow(pot, Date.now());
          if (!cur.plant || cur.stage < RIPE) return null;
          upd((x) => {
            x.pots ??= emptyPots();
            x.pots[i] = emptyPot();
          });
          return cur.plant;
        },

        buyPondItem: (type, kind, price) => {
          const s = activeSave(get());
          if (!s) return 'coins';
          if (kind === 'fish' && s.pond.fish.length >= MAX_FISH) return 'full';
          if (kind === 'decor' && s.pond.decor.includes(type)) return 'owned';
          if (s.coins < price) return 'coins';
          upd((x) => {
            x.coins -= price;
            if (kind === 'fish') {
              x.pond.fish.push({ id: `f${Date.now().toString(36)}`, type, growth: 0.7 });
              if (!x.badges.includes('fish_friend')) {
                x.badges.push('fish_friend');
                emitGame({ type: 'badge', id: 'fish_friend' });
              }
            } else x.pond.decor.push(type);
          });
          return 'ok';
        },
        growFish: (id, by) =>
          upd((s) => {
            const f = s.pond.fish.find((x) => x.id === id);
            if (f) f.growth = Math.min(1.35, f.growth + by);
          }),

        tickPlayed: (seconds) =>
          upd((s) => {
            s.stats.secondsPlayed += seconds;
          }),
        awardBadge: (id) =>
          upd((s) => {
            if (!s.badges.includes(id)) {
              s.badges.push(id);
              emitGame({ type: 'badge', id });
            }
          }),
      };
    },
    {
      name: 'my-english-world-v1',
      storage: createJSONStorage(() => localStorage),
      version: 1,
      partialize: (s) => ({ saves: s.saves, activeId: s.activeId, settings: s.settings }),
    },
  ),
);

function trackInto(s: SaveFile, kind: TrackKind, n: number) {
  if (!s.daily) return;
  for (const m of s.daily.missions) {
    if (m.kind === kind && !m.done) {
      m.progress = Math.min(m.target, m.progress + n);
      if (m.progress >= m.target) {
        m.done = true;
        s.coins += REWARDS.missionDone;
        s.xp += REWARDS.missionDone;
        emitGame({ type: 'mission', missionId: m.id, amount: REWARDS.missionDone });
      }
    }
  }
}

export function activeSave(s: Pick<State, 'saves' | 'activeId'>): SaveFile | null {
  return s.activeId ? (s.saves[s.activeId] ?? null) : null;
}

export function useSave(): SaveFile | null {
  return useGame((s) => activeSave(s));
}

export function currentTier(s: SaveFile | null): Tier {
  if (!s) return 1;
  return effectiveTier(s.profile.age, s.recent, s.tierOverride);
}

export function levelOf(s: SaveFile | null) {
  return levelFromXp(s?.xp ?? 0);
}
