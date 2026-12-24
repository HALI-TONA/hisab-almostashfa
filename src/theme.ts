import { Platform } from 'react-native';

export const colors = {
  bg: '#F1E7DC',
  bgDeep: '#E6D6C6',
  surface: '#FBF6F0',
  surfaceAlt: '#F4EBE1',
  ink: '#2B1F18',
  muted: '#7E6B5E',
  line: '#E4D6C7',
  primary: '#3B2B23',
  primaryDark: '#241813',
  primarySoft: '#EFE3D5',
  onPrimary: '#FFFFFF',
  onPrimaryMuted: '#D8C8BB',
  glass: 'rgba(255,255,255,0.12)',
  glassLine: 'rgba(255,255,255,0.2)',
  warning: '#9A5B13',
  warningSoft: '#F8E7CF',
  danger: '#A8483A',
  dangerSoft: '#F9E3DD',
  success: '#3F7A58',
  successSoft: '#E2EFE6',
  accent: '#B9825A',
  accentSoft: '#F2E3D2',
};

export const gradients = {
  bg: ['#F6EEE5', '#EADCCD'] as const,
  hero: ['#7A5F4D', '#4A3529', '#2A1C15'] as const,
};

export const radius = {
  sm: 12,
  md: 18,
  lg: 26,
  xl: 34,
  pill: 999,
};

export const space = (n: number) => n * 4;

export const cardShadow = Platform.select({
  web: { boxShadow: '0 12px 32px rgba(59,43,35,0.10)' },
  default: {
    shadowColor: '#3B2B23',
    shadowOpacity: 0.14,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
}) as object;

export const fabShadow = Platform.select({
  web: { boxShadow: '0 10px 24px rgba(43,28,21,0.28)' },
  default: {
    shadowColor: '#2A1C15',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
}) as object;

export const type = {
  large: { fontSize: 32, fontWeight: '800' as const, color: colors.ink },
  title: { fontSize: 22, fontWeight: '700' as const, color: colors.ink },
  section: { fontSize: 18, fontWeight: '700' as const, color: colors.ink },
  body: { fontSize: 16, color: colors.ink },
  small: { fontSize: 14, color: colors.muted },
  caption: { fontSize: 13, color: colors.muted },
};
