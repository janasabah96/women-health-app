export const C = {
  ink: '#45394A',
  soft: '#7C6E80',
  muted: '#8A7F8E',
  plum: '#5B4C8E',
  lilac: '#8A76C8',
  lilacLight: '#E6DDF4',
  lilacBg: '#F3EEFB',
  white: '#FFFFFF',
  pink: '#E3A0B1',
};

export const F = {
  body: 'IBMPlexSansArabic_400Regular',
  bodyMedium: 'IBMPlexSansArabic_500Medium',
  bodySemi: 'IBMPlexSansArabic_600SemiBold',
  title: 'BalooBhaijaan2_800ExtraBold',
  titleBold: 'BalooBhaijaan2_700Bold',
};

export const shadow = (color = '#8B78CE', opacity = 0.2, radius = 16, y = 8) => ({
  shadowColor: color,
  shadowOpacity: opacity,
  shadowRadius: radius,
  shadowOffset: { width: 0, height: y },
  elevation: Math.round(radius / 3),
});
