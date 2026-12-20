// «حية ودرج»: the traditional race board for two. Ladders climb, snakes slide; exactly 100 wins (overshoot bounces back).
export const LADDERS: Record<number, number> = { 4: 14, 9: 31, 20: 38, 28: 84, 40: 59, 51: 67, 63: 81, 71: 91 };
export const SNAKES: Record<number, number> = { 17: 7, 54: 34, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 99: 78 };

export interface Race { pos: [number, number]; turn: 0 | 1; winner: 0 | 1 | null; last: { who: 0 | 1; roll: number; from: number; to: number; via?: 'ladder' | 'snake' } | null }

export const startRace = (): Race => ({ pos: [0, 0], turn: 0, winner: null, last: null });

export function move(r: Race, roll: number): Race {
  if (r.winner !== null) return r;
  const who = r.turn;
  const from = r.pos[who];
  let to = from + roll;
  if (to > 100) to = 100 - (to - 100);
  let via: 'ladder' | 'snake' | undefined;
  if (LADDERS[to]) { to = LADDERS[to]; via = 'ladder'; } else if (SNAKES[to]) { to = SNAKES[to]; via = 'snake'; }
  const pos: [number, number] = [r.pos[0], r.pos[1]];
  pos[who] = to;
  const winner = to === 100 ? who : null;
  // a six gives another roll
  const turn = winner !== null || roll === 6 ? who : ((1 - who) as 0 | 1);
  return { pos, turn, winner, last: { who, roll, from, to, via } };
}

/** row and column of a square (1–100) on a 10×10 board drawn from the bottom, snaking left-right */
export function cell(n: number): { row: number; col: number } {
  const i = n - 1;
  const rowFromBottom = Math.floor(i / 10);
  const inRow = i % 10;
  const col = rowFromBottom % 2 === 0 ? inRow : 9 - inRow;
  return { row: 9 - rowFromBottom, col };
}
