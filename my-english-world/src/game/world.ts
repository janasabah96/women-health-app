/**
 * Live (not saved) state of the 3D world: where the player goes, what is being shown,
 * which panel is open. Positions that change every frame live in refs, not here.
 */
import { create } from 'zustand';
import type { LessonRequest } from '../learning/questions';

export type Zone = 'house' | 'garden' | 'pond' | 'coop' | 'farm' | 'playground' | null;
export type PlayerAction = 'idle' | 'walk' | 'run' | 'pick' | 'eat' | 'sleep' | 'cheer' | 'wave';

export type Panel =
  | null
  | 'menu'
  | 'settings'
  | 'shop'
  | 'coloring'
  | 'numbers'
  | 'helpMom'
  | 'planting'
  | 'speaking'
  | 'words'
  | 'missions'
  | 'parent';

export interface Pending {
  id: string;
  x: number;
  z: number;
  /** how close the player must get */
  reach: number;
  run: () => void;
}

export interface ActiveLesson extends LessonRequest {
  /** called when the lesson panel closes */
  onClose?: () => void;
  /** used by the speaking challenge to chain lessons */
  source?: 'world' | 'challenge' | 'mic';
}

interface WorldState {
  /** where the player walks to (null = stand) */
  target: { x: number; z: number } | null;
  /** joystick vector, -1..1 */
  stick: { x: number; y: number };
  pending: Pending | null;
  action: PlayerAction;
  actionUntil: number;
  zone: Zone;
  lesson: ActiveLesson | null;
  panel: Panel;
  /** camera focus override (e.g. a fish brought close) */
  focus: { x: number; y: number; z: number; zoom: number } | null;
  zoom: number;
  /** increments to ask a system to do something once */
  feedFishTick: number;
  feedChickenTick: number;
  /** teleport request */
  teleport: { x: number; z: number; n: number } | null;
  night: boolean;

  walkTo: (x: number, z: number) => void;
  setStick: (x: number, y: number) => void;
  interact: (p: Pending) => void;
  clearPending: () => void;
  doAction: (a: PlayerAction, ms: number) => void;
  setZone: (z: Zone) => void;
  openLesson: (l: ActiveLesson) => void;
  closeLesson: () => void;
  setPanel: (p: Panel) => void;
  setFocus: (f: WorldState['focus']) => void;
  setZoom: (z: number) => void;
  feedFish: () => void;
  feedChickens: () => void;
  goTo: (x: number, z: number) => void;
  setNight: (n: boolean) => void;
}

export const useWorld = create<WorldState>()((set, get) => ({
  target: null,
  stick: { x: 0, y: 0 },
  pending: null,
  action: 'idle',
  actionUntil: 0,
  zone: null,
  lesson: null,
  panel: null,
  focus: null,
  zoom: 1,
  feedFishTick: 0,
  feedChickenTick: 0,
  teleport: null,
  night: false,

  walkTo: (x, z) => set({ target: { x, z }, pending: null }),
  setStick: (x, y) => set({ stick: { x, y } }),
  interact: (p) => set({ pending: p, target: { x: p.x, z: p.z } }),
  clearPending: () => set({ pending: null }),
  doAction: (a, ms) => set({ action: a, actionUntil: performance.now() + ms }),
  setZone: (z) => {
    if (get().zone !== z) set({ zone: z });
  },
  openLesson: (l) => set({ lesson: l }),
  closeLesson: () => {
    const l = get().lesson;
    set({ lesson: null });
    l?.onClose?.();
  },
  setPanel: (p) => set({ panel: p }),
  setFocus: (f) => set({ focus: f }),
  setZoom: (z) => set({ zoom: Math.max(0.55, Math.min(1.7, z)) }),
  feedFish: () => set({ feedFishTick: get().feedFishTick + 1 }),
  feedChickens: () => set({ feedChickenTick: get().feedChickenTick + 1 }),
  goTo: (x, z) => set({ teleport: { x, z, n: (get().teleport?.n ?? 0) + 1 }, target: null, pending: null }),
  setNight: (n) => set({ night: n }),
}));

/** World layout: one source of truth for where things are. */
export const LAYOUT = {
  house: { x: 0, z: -10, w: 16, d: 12 },
  garden: { x: 15, z: 1 },
  pond: { x: -14, z: 3, r: 4.3 },
  coop: { x: -7, z: 12 },
  farm: { x: 11, z: 13 },
  playground: { x: 2, z: 15 },
  bounds: 27,
  spawn: { x: 0, z: 0 },
};

export const PLACES_MENU: { id: Exclude<Zone, null>; ar: string; en: string; emoji: string; x: number; z: number }[] = [
  { id: 'house', ar: 'البيت', en: 'House', emoji: '🏠', x: -2, z: -2 },
  { id: 'garden', ar: 'الحديقة', en: 'Garden', emoji: '🍎', x: 11, z: 1 },
  { id: 'pond', ar: 'البركة', en: 'Pond', emoji: '🐟', x: -8.5, z: 3 },
  { id: 'coop', ar: 'قنّ الدجاج', en: 'Chicken coop', emoji: '🐔', x: -3, z: 9 },
  { id: 'playground', ar: 'الملعب', en: 'Playground', emoji: '🛝', x: 2, z: 11 },
  { id: 'farm', ar: 'المزرعة', en: 'Farm', emoji: '🪴', x: 7, z: 11 },
];
