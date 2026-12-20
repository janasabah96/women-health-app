// The app palette: #F0E7E5 · #EEDBD8 · #E8D0D0 · #C6AFC6 · #9C93B5, with deeper shades for text and buttons
// (white on `indigo` and `ink` on every pastel pass WCAG AA contrast). Key names are kept from the first palette.
export const K = {
  lilac: '#C6AFC6',
  lilacSoft: '#F0E7E5',
  lilacDeep: '#9C93B5',
  vanilla: '#EEDBD8',
  vanillaDeep: '#E8D0D0',
  butter: '#D9A3AE',
  indigo: '#746A8F',
  ink: '#3F3650',
  text: '#54496A',
  muted: '#76697F',
  white: '#FFFFFF',
  mint: '#D9E6DA',
  rose: '#E8D0D0',
  ok: '#3E8E6A',
  warn: '#B4572F',
} as const;

/** page background: mauve blush at the top fading into the palest pink */
export const COACH_BG = ['#FFFCFB', '#FBF5F4', '#F6EDEB'] as const;
