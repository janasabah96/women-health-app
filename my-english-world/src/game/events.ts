/** Small event bus for one-off game moments (coin bursts, badges, toasts). */

export type GameEvent =
  | { type: 'coins'; amount: number; reason: string }
  | { type: 'badge'; id: string }
  | { type: 'mission'; missionId: string; amount: number }
  | { type: 'newWord'; wordId: string }
  | { type: 'toast'; text: string; emoji?: string };

type Listener = (e: GameEvent) => void;
const listeners = new Set<Listener>();

export function onGame(l: Listener): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function emitGame(e: GameEvent) {
  // defer so emitters inside state updates never re-enter React synchronously
  queueMicrotask(() => listeners.forEach((l) => l(e)));
}

export function toast(text: string, emoji?: string) {
  emitGame({ type: 'toast', text, emoji });
}
