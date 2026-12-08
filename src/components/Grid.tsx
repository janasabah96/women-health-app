import { Children, ReactNode } from 'react';
import { View } from 'react-native';
import { useLayout } from '../lib/layout';

/**
 * Responsive grid: one column on phones, more on tablets and in landscape.
 * Items keep at least `minItem` width; rows stretch to equal height so text never overflows a fixed box.
 */
export function Grid({ children, minItem = 300, max = 3, gap }: { children: ReactNode; minItem?: number; max?: number; gap?: number }) {
  const L = useLayout();
  const cols = L.columns(minItem, max);
  const g = gap ?? L.gutter;
  const items = Children.toArray(children);
  const rows: ReactNode[][] = [];
  for (let i = 0; i < items.length; i += cols) rows.push(items.slice(i, i + cols));
  return (
    <View style={{ gap: g }}>
      {rows.map((row, r) => (
        <View key={r} style={{ flexDirection: 'row', gap: g, alignItems: 'stretch' }}>
          {row.map((item, i) => <View key={i} style={{ flex: 1, minWidth: 0 }}>{item}</View>)}
          {/* empty cells keep the last row's items the same width as the others */}
          {Array.from({ length: cols - row.length }, (_, i) => <View key={'e' + i} style={{ flex: 1 }} />)}
        </View>
      ))}
    </View>
  );
}
