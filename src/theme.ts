import { ThemeKey } from './settings';

export type ThemePreset = {
  name: string;
  colors: {
    bg: string;
    bg2: string;
    surface: string;
    surface2: string;
    border: string;
    text: string;
    textMuted: string;
    textSoft: string;
    primary: string;
    primaryDark: string;
    danger: string;
    warn: string;
    ok: string;
    accent: string;
  };
  gradients: {
    bg: string[];
    hero: string[];
    fab: string[];
    card: string[];
  };
};

const presets: Record<ThemeKey, ThemePreset> = {
  brown: {
    name: 'بني دافئ (افتراضي)',
    colors: {
      bg: '#F5EFE6',
      bg2: '#EDE4D6',
      surface: '#FFFFFF',
      surface2: '#FBF7F0',
      border: '#E6DCCB',
      text: '#2B1F18',
      textMuted: '#8A7A6A',
      textSoft: '#B0A090',
      primary: '#6B4A3A',
      primaryDark: '#4A3226',
      danger: '#C0392B',
      warn: '#D68910',
      ok: '#1E8449',
      accent: '#8E6B5C',
    },
    gradients: {
      bg: ['#F5EFE6', '#EDE4D6'],
      hero: ['#6B4A3A', '#4A3226'],
      fab: ['#6B4A3A', '#4A3226'],
      card: ['#FFFFFF', '#FBF7F0'],
    },
  },
  green: {
    name: 'أخضر زيتوني',
    colors: {
      bg: '#EEF2EA',
      bg2: '#E3E9DD',
      surface: '#FFFFFF',
      surface2: '#F6F9F3',
      border: '#D6DFCE',
      text: '#1F2B1F',
      textMuted: '#6B7A6B',
      textSoft: '#9AA89A',
      primary: '#3F6B3F',
      primaryDark: '#2A4A2A',
      danger: '#C0392B',
      warn: '#D68910',
      ok: '#1E8449',
      accent: '#5A8A5A',
    },
    gradients: {
      bg: ['#EEF2EA', '#E3E9DD'],
      hero: ['#3F6B3F', '#2A4A2A'],
      fab: ['#3F6B3F', '#2A4A2A'],
      card: ['#FFFFFF', '#F6F9F3'],
    },
  },
  blue: {
    name: 'أزرق طبي',
    colors: {
      bg: '#EDF1F7',
      bg2: '#E2E8F2',
      surface: '#FFFFFF',
      surface2: '#F5F8FC',
      border: '#D6DEEA',
      text: '#1A2433',
      textMuted: '#6A7A90',
      textSoft: '#9AA6B8',
      primary: '#2E5C8A',
      primaryDark: '#1F3F5F',
      danger: '#C0392B',
      warn: '#D68910',
      ok: '#1E8449',
      accent: '#4A7AAA',
    },
    gradients: {
      bg: ['#EDF1F7', '#E2E8F2'],
      hero: ['#2E5C8A', '#1F3F5F'],
      fab: ['#2E5C8A', '#1F3F5F'],
      card: ['#FFFFFF', '#F5F8FC'],
    },
  },
  purple: {
    name: 'بنفسجي',
    colors: {
      bg: '#F2EDF5',
      bg2: '#E9E2EF',
      surface: '#FFFFFF',
      surface2: '#F8F4FB',
      border: '#DDD4E4',
      text: '#231A2B',
      textMuted: '#7A6A85',
      textSoft: '#A89AB0',
      primary: '#6B4A8A',
      primaryDark: '#4A325F',
      danger: '#C0392B',
      warn: '#D68910',
      ok: '#1E8449',
      accent: '#8A6AAA',
    },
    gradients: {
      bg: ['#F2EDF5', '#E9E2EF'],
      hero: ['#6B4A8A', '#4A325F'],
      fab: ['#6B4A8A', '#4A325F'],
      card: ['#FFFFFF', '#F8F4FB'],
    },
  },
  dark: {
    name: 'داكن',
    colors: {
      bg: '#1C1815',
      bg2: '#231F1B',
      surface: '#2A2520',
      surface2: '#322C26',
      border: '#3F3830',
      text: '#F0E8DC',
      textMuted: '#B0A090',
      textSoft: '#807060',
      primary: '#C8A888',
      primaryDark: '#A88868',
      danger: '#E05A4A',
      warn: '#E8A830',
      ok: '#4FB87A',
      accent: '#C8A888',
    },
    gradients: {
      bg: ['#1C1815', '#231F1B'],
      hero: ['#3A3028', '#2A2520'],
      fab: ['#C8A888', '#A88868'],
      card: ['#2A2520', '#322C26'],
    },
  },
};

let activePreset: ThemePreset = presets.brown;

export const colors = activePreset.colors;
export const gradients = activePreset.gradients;

export function setActiveTheme(key: ThemeKey) {
  activePreset = presets[key] || presets.brown;
  // mutate exported objects in place so live binding works
  Object.assign(colors, activePreset.colors);
  Object.assign(gradients, activePreset.gradients);
}

export function initTheme(key: ThemeKey) {
  setActiveTheme(key);
}

export const cardShadow = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.08,
  shadowRadius: 12,
  elevation: 3,
};

export const fabShadow = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.2,
  shadowRadius: 12,
  elevation: 6,
};

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 26,
  pill: 999,
};

export const type = {
  h1: 26,
  h2: 22,
  h3: 18,
  body: 16,
  small: 14,
  tiny: 12,
};
