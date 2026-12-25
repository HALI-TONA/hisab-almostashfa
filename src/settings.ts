import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

export type ThemeKey = 'brown' | 'green' | 'blue' | 'purple' | 'dark';

export type AppSettings = {
  theme: ThemeKey;
  hospitalName: string;
  currency: string;
};

export const STORAGE_KEY = 'hisab:settings';

const DEFAULTS: AppSettings = {
  theme: 'brown',
  hospitalName: 'حساب مستشفى الجلدية',
  currency: 'ج.س',
};

// global currency symbol used by fmtMoney (read at format time)
let currencySymbol = DEFAULTS.currency;
export function getCurrencySymbol(): string {
  return currencySymbol;
}
export function setCurrencySymbol(s: string) {
  currencySymbol = s || DEFAULTS.currency;
}

export async function readSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      const merged = { ...DEFAULTS, ...p };
      setCurrencySymbol(merged.currency);
      return merged;
    }
  } catch {}
  setCurrencySymbol(DEFAULTS.currency);
  return { ...DEFAULTS };
}

export async function writeSettings(s: AppSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {}
  setCurrencySymbol(s.currency);
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULTS);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    readSettings().then((s) => {
      if (!alive) return;
      setSettings(s);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);
  return { settings, setSettings, ready };
}
