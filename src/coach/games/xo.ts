// XO (noughts and crosses) against the computer: it wins when it can, blocks when it must,
// and otherwise picks a good square, with a little chance of a mistake so she can win.
export type Cell = 'x' | 'o' | null;
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

export function winner(b: Cell[]): { who: 'x' | 'o'; line: number[] } | 'draw' | null {
  for (const l of LINES) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return { who: b[l[0]] as 'x' | 'o', line: l };
  return b.every(Boolean) ? 'draw' : null;
}

export function aiMove(b: Cell[], me: 'x' | 'o' = 'o', rnd = Math.random): number {
  const free = b.map((c, i) => (c ? -1 : i)).filter(i => i >= 0);
  const them = me === 'o' ? 'x' : 'o';
  const finds = (who: 'x' | 'o') => free.find(i => { const t = b.slice(); t[i] = who; const w = winner(t); return !!w && w !== 'draw' && w.who === who; });
  const win = finds(me); if (win !== undefined) return win;
  const block = finds(them); if (block !== undefined && rnd() > 0.1) return block;
  if (b[4] === null && rnd() > 0.2) return 4;
  const corners = [0, 2, 6, 8].filter(i => b[i] === null);
  if (corners.length && rnd() > 0.3) return corners[Math.floor(rnd() * corners.length)];
  return free[Math.floor(rnd() * free.length)];
}
