// Four in a row on a 7 × 6 board against the computer, which looks one move ahead and
// prefers the middle columns.
export const COLS = 7, ROWS = 6;
export type Disc = 1 | 2 | 0; // 1 = her, 2 = computer
export type Board = Disc[][]; // [col][row], row 0 at the bottom

export const empty = (): Board => Array.from({ length: COLS }, () => Array(ROWS).fill(0));
export const canDrop = (b: Board, c: number) => b[c].some(d => d === 0);

export function drop(b: Board, c: number, who: 1 | 2): Board {
  const n = b.map(col => col.slice());
  const r = n[c].indexOf(0);
  if (r < 0) return b;
  n[c][r] = who;
  return n;
}

export function winLine(b: Board): { who: 1 | 2; cells: [number, number][] } | null {
  const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
    const who = b[c][r];
    if (!who) continue;
    for (const [dc, dr] of dirs) {
      const cells: [number, number][] = [[c, r]];
      for (let k = 1; k < 4; k++) {
        const cc = c + dc * k, rr = r + dr * k;
        if (cc < 0 || cc >= COLS || rr < 0 || rr >= ROWS || b[cc][rr] !== who) break;
        cells.push([cc, rr]);
      }
      if (cells.length === 4) return { who, cells };
    }
  }
  return null;
}
export const full = (b: Board) => b.every(col => col.every(Boolean));

export function aiColumn(b: Board, rnd = Math.random): number {
  const cols = [3, 2, 4, 1, 5, 0, 6].filter(c => canDrop(b, c));
  for (const c of cols) if (winLine(drop(b, c, 2))?.who === 2) return c;
  for (const c of cols) if (winLine(drop(b, c, 1))?.who === 1 && rnd() > 0.08) return c;
  // don't hand her a win on top of the computer's disc
  const safe = cols.filter(c => { const n = drop(b, c, 2); return !cols.some(c2 => canDrop(n, c2) && winLine(drop(n, c2, 1))?.who === 1); });
  const pool = safe.length ? safe : cols;
  return rnd() < 0.6 ? pool[0] : pool[Math.floor(rnd() * pool.length)];
}
