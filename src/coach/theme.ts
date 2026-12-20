// The coach's colours: lilac #CBCFF4 and vanilla #FFF9DC, with deeper shades for text and buttons
// (white on `indigo` and `ink` on both pastels pass WCAG AA contrast).
export const K = {
  lilac: '#CBCFF4',
  lilacSoft: '#E4E6FA',
  lilacDeep: '#9EA3E6',
  vanilla: '#FFF9DC',
  vanillaDeep: '#F7EBB0',
  butter: '#EFD772',
  indigo: '#5A5FB3',
  ink: '#33376A',
  text: '#4A4E7A',
  muted: '#6E7299',
  white: '#FFFFFF',
  mint: '#BFE6D4',
  rose: '#F6C9D3',
  ok: '#3E8E6A',
  warn: '#B4572F',
} as const;

/** page background: lilac at the top fading into vanilla, like the palette card */
export const COACH_BG = ['#CBCFF4', '#E6E4F2', '#FFF9DC'] as const;
