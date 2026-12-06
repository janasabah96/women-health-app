# Platform guidelines (App Store + Google Play)

Every screen follows these rules. They apply to new screens and to every edit of an old one.

## Stack
- Expo / React Native (one codebase, native views, Hermes). No web-only layout tricks.
- Native config only through `app.json` and config plugins (never hand-edit `ios/` or `android/`).

## Safe areas
- Every screen is wrapped in `src/components/Screen.tsx`. It uses `SafeAreaView` from
  `react-native-safe-area-context` with all four edges (notch, Dynamic Island, home indicator,
  Android status/navigation bars, landscape side insets).
- Nothing absolutely positioned may sit under an inset: read `useSafeAreaInsets()` for any overlay.

## Size classes (`src/lib/layout.ts`)
`useLayout()` gives `size` from the window width (Material window size classes):

| class    | width       | typical device                      | layout                         |
|----------|-------------|-------------------------------------|--------------------------------|
| compact  | < 600       | all phones (portrait)               | one vertical column            |
| medium   | 600 – 839   | iPad mini / small tablets portrait, phones landscape | centred column or 2-column grid |
| expanded | ≥ 840       | iPad / iPad Pro, tablets landscape  | split view or 2–3 column grid  |

Also: `isTablet` (shortest side ≥ 600), `landscape`, `gutter`, `fontScale`, `columns(minItem, max)`.

## Width and grids
- Content never stretches edge to edge on a tablet: `Screen` caps it with `maxWidth`
  (`reading` 560, `content` 840, `wide` 1200) and centres it.
- Lists of cards use `src/components/Grid.tsx` (`minItem`, `max`): 1 column on phones, 2–3 on iPad.
- Tablet landscape: put related parts side by side (split view) instead of a tall column.

## Orientation
- `app.json`: `"orientation": "default"` and `ios.supportsTablet: true`. Every screen must work
  in portrait and landscape on phone and iPad. Sizes come from `useWindowDimensions()`
  (never `Dimensions.get` once at import time), so rotation and iPad Split View re-layout.

## Text
- No fixed heights on anything holding text; use `minHeight` and padding.
- Text inside rows gets `flexShrink: 1` / `minWidth: 0` so it wraps instead of overflowing.
- Respect the system font size (`fontScale`); don't disable `allowFontScaling`.
- RTL: use `start`/`end` (`marginStart`, `paddingEnd`) not `left`/`right` for direction-aware spacing.

## Touch targets
- Minimum 48×48 (Material 48dp; covers Apple HIG 44pt): `TOUCH.min`.
- A smaller visual icon gets `hitSlop={TOUCH.slop(size)}`.
- At least 8 between neighbouring targets.

## Spacing
- Use `gutter` from `useLayout()` (16 / 24 / 32) and the same gaps across a screen; no one-off numbers.

## Check before done
1. `npx tsc --noEmit` and `npx expo lint`.
2. Look at the screen at: iPhone SE (375×667), iPhone Pro Max (430×932), phone landscape,
   iPad mini (744×1133), iPad Pro 13" (1024×1366) portrait and landscape.
3. No clipped text, no horizontal scroll, nothing under the notch or home indicator.
4. Before store submission: test on real devices / simulators through an EAS build.
