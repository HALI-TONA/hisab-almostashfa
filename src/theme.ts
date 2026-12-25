import { Platform } from 'react-native';
import { DEFAULT_SETTINGS } from './settings';

export type ThemePreset = 'brown' | 'green' | 'blue' | 'purple' | 'dark';

type Palette = {
  bg: string;
  bgDeep: string;
  surface: string;
  surfaceAlt: string;
  ink: string;
  muted: string;
  line: string;
  primary: string;
  primaryDark: string;
  primarySoft: string;
  onPrimary: string;
  onPrimaryMuted: string;
  glass: string;
  glassLine: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  success: string;
  successSoft: string;
  accent: string;
  accentSoft: string;
};

const BASE: Palette = {
  bg: '#F1E7DC',
  bgDeep: '#EADCCD',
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

function makePalette(overrides: Partial<Palette>): Palette {
  return { ...BASE, ...overrides };
}

export const THEMES: Record<ThemePreset, { name: string; colors: Palette; gradients: { bg: readonly [string, string]; hero: readonly [string, string, string] } }> = {
  brown: {
    name: 'بني دافئ',
    colors: BASE,
    gradients: { bg: ['#F6EEE5', '#EADCCD'] as const, hero: ['#7A5F4D', '#4A3529', '#2A1C15'] as const },
  },
  green: {
    name: 'أخضر',
    colors: makePalette({ primary: '#2F5D3A', primaryDark: '#1F3F27', primarySoft: '#DCEADE', accent: '#5B8A6A', accentSoft: '#E4F0E6', warning: '#8A6A13' }),
    gradients: { bg: ['#EEF5F0', '#DCEADE'] as const, hero: ['#4F7A5A', '#2F5D3A', '#1F3F27'] as const },
  },
  blue: {
    name: 'أزرق',
    colors: makePalette({ primary: '#2B4A6F', primaryDark: '#1C3350', primarySoft: '#DCE5F0', accent: '#5A7FB9', accentSoft: '#E4ECF7', warning: '#9A6B13' }),
    gradients: { bg: ['#EEF2F7', '#DCE5F0'] as const, hero: ['#4A6F95', '#2B4A6F', '#1C3350'] as const },
  },
  purple: {
    name: 'بنفسجي',
    colors: makePalette({ primary: '#4A3560', primaryDark: '#302240', primarySoft: '#E7E0F0', accent: '#8A6BB9', accentSoft: '#EDE6F7', warning: '#9A6B13' }),
    gradients: { bg: ['#F2EEF7', '#E7E0F0'] as const, hero: ['#6B4F85', '#4A3560', '#302240'] as const },
  },
  dark: {
    name: 'داكن',
    colors: makePalette({
      bg: '#1E1A17',
      bgDeep: '#15120F',
      surface: '#2A2420',
      surfaceAlt: '#332C27',
      ink: '#F1E7DC',
      muted: '#B8A89A',
      line: '#3F3630',
      primary: '#D8C8BB',
      primaryDark: '#B8A89A',
      primarySoft: '#3F3630',
      onPrimary: '#1E1A17',
      onPrimaryMuted: '#D8C8BB',
      accent: '#C9A07A',
      accentSoft: '#3F3630',
    }),
    gradients: { bg: ['#2A2420', '#1E1A17'] as const, hero: ['#3F3630', '#2A2420', '#15120F'] as const },
  },
};

// live bindings (ES module live): reassign updates all importers' view at next access.
export let colors: Palette = THEMES.brown.colors;
export let gradients: { bg: readonly [string, string]; hero: readonly [string, string, string] } = THEMES.brown.gradients;

export function setActiveTheme(preset: ThemePreset) {
  const t = THEMES[preset] || THEMES.brown;
  colors = t.colors;
  gradients = t.gradients;
  // rebuild type with new colors
  type = {
    large: { fontSize: 32, fontWeight: '800' as const, color: colors.ink },
    title: { fontSize: 22, fontWeight: '700' as const, color: colors.ink },
    section: { fontSize: 18, fontWeight: '700' as const, color: colors.ink },
    body: { fontSize: 16, color: colors.ink },
    small: { fontSize: 14, color: colors.muted },
    caption: { fontSize: 13, color: colors.muted },
  };
}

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

export let type = {
  large: { fontSize: 32, fontWeight: '800' as const, color: colors.ink },
  title: { fontSize: 22, fontWeight: '700' as const, color: colors.ink },
  section: { fontSize: 18, fontWeight: '700' as const, color: colors.ink },
  body: { fontSize: 16, color: colors.ink },
  small: { fontSize: 14, color: colors.muted },
  caption: { fontSize: 13, color: colors.muted },
};

// تهيئة الثيم الافتراضي من الإعدادات (يُستدعى في App gate).
export function initTheme(preset: ThemePreset) {
  setActiveTheme(preset || DEFAULT_SETTINGS.theme);
}
