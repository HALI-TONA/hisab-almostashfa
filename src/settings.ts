import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

export type ThemePreset = 'brown' | 'green' | 'blue' | 'purple' | 'dark';

export type AppSettings = {
  theme: ThemePreset;
  hospitalName: string;
  currency: string;
  monthlyBudget: number;
  privacyMode: boolean;
  pin: string;
};

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'brown',
  hospitalName: 'حساب مستشفى الجلدية',
  currency: 'ج.س',
  monthlyBudget: 0,
  privacyMode: false,
  pin: '',
};

const KEY = 'hisab:settings';

// مزامنة مع theme.ts / logic.ts (تُقرأ at module load في App gate).
let currencySymbol = DEFAULT_SETTINGS.currency;
export function getCurrencySymbol() {
  return currencySymbol;
}
export function setCurrencySymbol(v: string) {
  currencySymbol = v;
}

let privacyMode = DEFAULT_SETTINGS.privacyMode;
export function isPrivacyMode() {
  return privacyMode;
}
export function setPrivacyMode(v: boolean) {
  privacyMode = v;
}

export async function readSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    return {
      theme: (parsed?.theme as ThemePreset) || DEFAULT_SETTINGS.theme,
      hospitalName: (parsed?.hospitalName as string) || DEFAULT_SETTINGS.hospitalName,
      currency: (parsed?.currency as string) || DEFAULT_SETTINGS.currency,
      monthlyBudget: Number(parsed?.monthlyBudget) >= 0 ? Number(parsed?.monthlyBudget) : DEFAULT_SETTINGS.monthlyBudget,
      privacyMode: typeof parsed?.privacyMode === 'boolean' ? parsed.privacyMode : DEFAULT_SETTINGS.privacyMode,
      pin: typeof parsed?.pin === 'string' ? parsed.pin : DEFAULT_SETTINGS.pin,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function writeSettings(next: Partial<AppSettings>) {
  const current = await readSettings();
  const merged = { ...current, ...next };
  await AsyncStorage.setItem(KEY, JSON.stringify(merged));
  return merged;
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const s = await readSettings();
      if (!alive) return;
      setSettings(s);
      setCurrencySymbol(s.currency);
      setPrivacyMode(s.privacyMode);
      setReady(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const update = useCallback(async (next: Partial<AppSettings>) => {
    const merged = await writeSettings(next);
    setSettings(merged);
    if (next.currency) setCurrencySymbol(next.currency);
    if (typeof next.privacyMode === 'boolean') setPrivacyMode(next.privacyMode);
    return merged;
  }, []);

  return { settings, ready, update };
}
