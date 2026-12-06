// Responsive layout for phones, tablets (iPad included) and both orientations.
// One source for breakpoints, content width, columns and touch-target sizes, so every screen adapts the same way.
import { useWindowDimensions } from 'react-native';

// Window size classes (Material 3): compact < 600 dp, medium 600–839, expanded ≥ 840.
// iPad portrait (744–1032 pt wide) is medium/expanded; iPad landscape and large tablets are expanded.
export type SizeClass = 'compact' | 'medium' | 'expanded';

export const TOUCH = {
  // smallest tappable size: 44 pt (Apple HIG) and 48 dp (Material); 48 satisfies both
  min: 48,
  // invisible extra area around small icons so the tap area reaches 48
  slop: (visual: number) => Math.max(0, Math.ceil((48 - visual) / 2)),
};

export const SPACE = { gutter: { compact: 16, medium: 24, expanded: 32 } };

// readable widths: forms and reading flows stay narrow on big screens; dashboards and grids may use more
export const MAX_WIDTH = { reading: 560, content: 840, wide: 1200 };

export interface Layout {
  width: number;
  height: number;
  size: SizeClass;
  isTablet: boolean; // shortest side ≥ 600: tablet in either orientation
  landscape: boolean;
  gutter: number;
  fontScale: number;
  /** columns that fit at least `minItem` wide, capped at `max` */
  columns: (minItem: number, max?: number) => number;
  /** width the content area will get after centring at `maxWidth` */
  contentWidth: (maxWidth?: number) => number;
}

export function sizeClassOf(width: number): SizeClass {
  return width >= 840 ? 'expanded' : width >= 600 ? 'medium' : 'compact';
}

export function useLayout(): Layout {
  const { width, height, fontScale } = useWindowDimensions();
  const size = sizeClassOf(width);
  const gutter = SPACE.gutter[size];
  const contentWidth = (maxWidth = MAX_WIDTH.content) => Math.min(width, maxWidth) - 2 * gutter;
  return {
    width, height, size, fontScale, gutter,
    isTablet: Math.min(width, height) >= 600,
    landscape: width > height,
    contentWidth,
    columns: (minItem, max = 4) => Math.max(1, Math.min(max, Math.floor((contentWidth(MAX_WIDTH.wide) + gutter) / (minItem + gutter)))),
  };
}
