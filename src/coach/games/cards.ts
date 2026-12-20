// «لعبة الألوان»: an original colour-and-number shedding card game for two (match the colour or the number;
// first to empty her hand wins). Pure state functions; the screen and the computer player use them.
export type Color = 'lilac' | 'butter' | 'mint' | 'rose';
export type Kind = 'num' | 'skip' | 'plus2' | 'wild' | 'wild4';
export interface Card { id: number; color: Color | 'wild'; kind: Kind; n?: number }
export interface Game {
  deck: Card[];
  pile: Card[]; // top is last
  hands: [Card[], Card[]]; // 0 = her, 1 = buddy
  turn: 0 | 1;
  color: Color;
  winner: 0 | 1 | null;
  /** she drew this turn and may play that card or pass */
  drew: boolean;
  last: { who: 0 | 1; what: 'play' | 'draw' | 'pass'; card?: Card; forced?: number } | null;
}

export const COLORS: Color[] = ['lilac', 'butter', 'mint', 'rose'];

function shuffle<T>(a: T[], rnd = Math.random): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

export function newDeck(): Card[] {
  const cards: Card[] = [];
  let id = 0;
  for (const color of COLORS) {
    cards.push({ id: id++, color, kind: 'num', n: 0 });
    for (let n = 1; n <= 9; n++) for (let k = 0; k < 2; k++) cards.push({ id: id++, color, kind: 'num', n });
    for (let k = 0; k < 2; k++) {
      cards.push({ id: id++, color, kind: 'skip' });
      cards.push({ id: id++, color, kind: 'plus2' });
    }
  }
  for (let k = 0; k < 4; k++) {
    cards.push({ id: id++, color: 'wild', kind: 'wild' });
    cards.push({ id: id++, color: 'wild', kind: 'wild4' });
  }
  return cards;
}

export function start(rnd = Math.random): Game {
  let deck = shuffle(newDeck(), rnd);
  const hands: [Card[], Card[]] = [deck.slice(0, 7), deck.slice(7, 14)];
  deck = deck.slice(14);
  // the first card on the pile is a number
  const first = deck.findIndex(c => c.kind === 'num');
  const top = deck[first];
  deck = deck.filter((_, i) => i !== first);
  return { deck, pile: [top], hands, turn: 0, color: top.color as Color, winner: null, drew: false, last: null };
}

export const top = (g: Game) => g.pile[g.pile.length - 1];

export function canPlay(g: Game, c: Card): boolean {
  const t = top(g);
  if (c.color === 'wild') return true;
  if (c.color === g.color) return true;
  if (c.kind === 'num' && t.kind === 'num') return c.n === t.n;
  return c.kind !== 'num' && c.kind === t.kind;
}

function take(g: Game, n: number): { cards: Card[]; deck: Card[]; pile: Card[] } {
  let deck = g.deck.slice();
  let pile = g.pile.slice();
  const cards: Card[] = [];
  for (let i = 0; i < n; i++) {
    if (!deck.length) {
      // the pile (but its top card) is shuffled back in
      deck = shuffle(pile.slice(0, -1));
      pile = pile.slice(-1);
      if (!deck.length) break;
    }
    cards.push(deck.pop()!);
  }
  return { cards, deck, pile };
}

export function play(g: Game, who: 0 | 1, cardId: number, chosen?: Color): Game {
  if (g.winner !== null || g.turn !== who) return g;
  const card = g.hands[who].find(c => c.id === cardId);
  if (!card || !canPlay(g, card)) return g;
  const hands: [Card[], Card[]] = [g.hands[0].slice(), g.hands[1].slice()];
  hands[who] = hands[who].filter(c => c.id !== cardId);
  let next: Game = { ...g, hands, pile: [...g.pile, card], color: card.color === 'wild' ? chosen ?? 'lilac' : card.color, drew: false, last: { who, what: 'play', card } };
  if (!hands[who].length) return { ...next, winner: who };
  const other = (1 - who) as 0 | 1;
  const forced = card.kind === 'plus2' ? 2 : card.kind === 'wild4' ? 4 : 0;
  if (forced) {
    const r = take(next, forced);
    const h: [Card[], Card[]] = [next.hands[0].slice(), next.hands[1].slice()];
    h[other] = [...h[other], ...r.cards];
    next = { ...next, hands: h, deck: r.deck, pile: r.pile, last: { ...next.last!, forced } };
  }
  // skip, +2 and +4 make the other player miss her turn
  const again = card.kind === 'skip' || forced > 0;
  return { ...next, turn: again ? who : other };
}

/** draw one card; if it can't be played the turn passes */
export function draw(g: Game, who: 0 | 1): Game {
  if (g.winner !== null || g.turn !== who || g.drew) return g;
  const r = take(g, 1);
  if (!r.cards.length) return { ...g, turn: (1 - who) as 0 | 1, last: { who, what: 'pass' } };
  const hands: [Card[], Card[]] = [g.hands[0].slice(), g.hands[1].slice()];
  hands[who] = [...hands[who], r.cards[0]];
  const next: Game = { ...g, hands, deck: r.deck, pile: r.pile, last: { who, what: 'draw' } };
  return canPlay(next, r.cards[0]) ? { ...next, drew: true } : { ...next, turn: (1 - who) as 0 | 1, drew: false };
}

export function pass(g: Game, who: 0 | 1): Game {
  if (g.turn !== who || !g.drew) return g;
  return { ...g, turn: (1 - who) as 0 | 1, drew: false, last: { who, what: 'pass' } };
}

/** the computer's move: actions first, then numbers of the current colour, wild cards last */
export function aiMove(g: Game): Game {
  const who = 1;
  if (g.turn !== who || g.winner !== null) return g;
  const hand = g.hands[who];
  const options = hand.filter(c => canPlay(g, c));
  const rank = (c: Card) => (c.color === 'wild' ? 3 : c.kind !== 'num' ? 0 : c.color === g.color ? 1 : 2);
  const best = options.sort((a, b) => rank(a) - rank(b))[0];
  const favourite = () => {
    const counts = COLORS.map(col => hand.filter(c => c.color === col).length);
    return COLORS[counts.indexOf(Math.max(...counts))];
  };
  if (best) return play(g, who, best.id, best.color === 'wild' ? favourite() : undefined);
  const after = draw(g, who);
  if (after.drew) {
    const c = after.hands[who][after.hands[who].length - 1];
    return play(after, who, c.id, c.color === 'wild' ? favourite() : undefined);
  }
  return after;
}
