import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import { Button, Field } from '../components/ui';
import { fmtMoney, getFinance } from '../logic';
import { AppSettings, DEFAULT_SETTINGS, ThemePreset } from '../settings';
import { shareFile } from '../share';
import { colors, radius, THEMES } from '../theme';
import { Expense, Income, StockItem, StockMove, Worker, WorkerPayment } from '../types';

const THEME_KEYS: ThemePreset[] = ['brown', 'green', 'blue', 'purple', 'dark'];
const CURRENCIES = ['ج.س', 'ر.س', 'د.إ', 'ج.م', '$'];

export default function SettingsScreen({
  settings,
  onChange,
  onClose,
  onOpenReport,
  onResetData,
  onRestoreData,
  incomes,
  expenses,
  items,
  moves,
  workers,
  payments,
}: {
  settings: AppSettings;
  onChange: (next: Partial<AppSettings>) => void;
  onClose: () => void;
  onOpenReport: () => void;
  onResetData: () => void;
  onRestoreData: (data: any) => void;
  incomes: Income[];
  expenses: Expense[];
  items: StockItem[];
  moves: StockMove[];
  workers: Worker[];
  payments: WorkerPayment[];
}) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState(settings.hospitalName);
  const [budgetInput, setBudgetInput] = useState(String(settings.monthlyBudget || ''));
  const [pinInput, setPinInput] = useState(settings.pin || '');
  const [importText, setImportText] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const f = useMemo(() => getFinance(expenses, incomes, items), [expenses, incomes, items]);

  function saveName() {
    const v = name.trim();
    if (!v) {
      setMessage('اكتب اسم المستشفى');
      return;
    }
    onChange({ hospitalName: v });
    setMessage('تم حفظ الاسم');
  }

  function saveBudget() {
    const n = Number(budgetInput.replace(/,/g, ''));
    if (!Number.isFinite(n) || n < 0) {
      setMessage('اكتب ميزانية صحيحة');
      return;
    }
    onChange({ monthlyBudget: n });
    setMessage('تم حفظ الميزانية');
  }

  function savePin() {
    const v = pinInput.trim().replace(/[^0-9]/g, '');
    onChange({ pin: v });
    setMessage(v ? 'تم تعيين رمز PIN' : 'تم إلغاء رمز PIN');
  }

  function doImport() {
    try {
      const data = JSON.parse(importText);
      onRestoreData(data);
      setMessage('تم استيراد البيانات');
      setShowImport(false);
      setImportText('');
    } catch {
      setMessage('ملف JSON غير صالح');
    }
  }

  async function backup() {
    const data = {
      exportedAt: new Date().toISOString(),
      incomes,
      expenses,
      items,
      moves,
      workers,
      payments,
    };
    const err = await shareFile(
      `hisab-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(data, null, 2),
      'application/json',
      'نسخة احتياطية',
    );
    setMessage(err ?? 'تم تجهيز النسخة الاحتياطية. اختر مكان الحفظ.');
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 16,
          paddingBottom: 30,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]}
          >
            <Icon name="chevronRight" size={20} color={colors.onPrimary} />
            <Text style={styles.backText}>رجوع</Text>
          </Pressable>
          <Text style={styles.title}>الإعدادات</Text>
        </View>
        <Text style={styles.sub}>المظهر والاسم والعملة والنسخ الاحتياطي</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>الألوان والمظهر</Text>
          <Text style={styles.hint}>اختر الثيم اللي يريحك. يُطبَّق عند إعادة تشغيل التطبيق.</Text>
          <View style={styles.themeRow}>
            {THEME_KEYS.map((k) => {
              const active = settings.theme === k;
              const t = THEMES[k];
              return (
                <Pressable
                  key={k}
                  onPress={() => onChange({ theme: k })}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  style={[styles.themeItem, active && styles.themeItemActive]}
                >
                  <View style={[styles.swatch, { backgroundColor: t.colors.primary }]}>
                    <View style={[styles.swatchDot, { backgroundColor: t.colors.accent }]} />
                  </View>
                  <Text style={[styles.themeName, active && { color: t.colors.primary }]}>
                    {t.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>اسم المستشفى</Text>
          <Field label="الاسم الظاهر في الرئيسية" value={name} onChangeText={setName} placeholder="حساب مستشفى الجلدية" />
          <Button label="حفظ الاسم" onPress={saveName} variant="soft" />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>العملة</Text>
          <Text style={styles.hint}>تظهر مع كل المبالغ في التطبيق.</Text>
          <View style={styles.chipRow}>
            {CURRENCIES.map((c) => {
              const active = settings.currency === c;
              return (
                <Pressable
                  key={c}
                  onPress={() => onChange({ currency: c })}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{c}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>التقرير المالي</Text>
          <Text style={styles.hint}>
            الرصيد الحالي {fmtMoney(f.balance)} · {incomes.length} إيراد · {expenses.length} مصروف
          </Text>
          <Button label="فتح التقرير" onPress={onOpenReport} variant="primary" />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>النسخ الاحتياطي</Text>
          <Text style={styles.hint}>صدّر كل البيانات في ملف JSON واحتفظ به في مكان آمن.</Text>
          <Button label="تصدير نسخة احتياطية" onPress={backup} variant="soft" />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>الميزانية الشهرية</Text>
          <Text style={styles.hint}>حد أقصى لمصروفات الشهر (0 = بدون حد). يظهر تنبيه عند التجاوز.</Text>
          <Field
            label="الميزانية (ج.س)"
            value={budgetInput}
            onChangeText={setBudgetInput}
            placeholder="0"
            keyboardType="numeric"
          />
          <Button label="حفظ الميزانية" onPress={saveBudget} variant="soft" />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>وضع الخصوصية</Text>
          <Text style={styles.hint}>إخفاء المبالغ في الشاشات (يُطبَّق فوراً).</Text>
          <Button
            label={settings.privacyMode ? 'إيقاف إخفاء المبالغ' : 'إخفاء المبالغ'}
            onPress={() => onChange({ privacyMode: !settings.privacyMode })}
            variant="soft"
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>قفل التطبيق (PIN)</Text>
          <Text style={styles.hint}>أدخل رمزاً (أرقام) لقفل التطبيق عند فتحه. اتركه فارغاً لإلغاء القفل.</Text>
          <Field
            label="رمز PIN"
            value={pinInput}
            onChangeText={(v) => setPinInput(v.replace(/[^0-9]/g, ''))}
            placeholder="4 أرقام"
            keyboardType="number-pad"
            secureTextEntry
            maxLength={8}
          />
          <Button label="حفظ الرمز" onPress={savePin} variant="soft" />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>استيراد نسخة احتياطية</Text>
          <Text style={styles.hint}>الصق محتوى ملف JSON (الذي تم تصديره) ثم اضغط استيراد.</Text>
          {showImport ? (
            <>
              <Field
                label="محتوى JSON"
                value={importText}
                onChangeText={setImportText}
                placeholder="{ ... }"
                multiline
                style={{ minHeight: 120, textAlign: 'right' }}
              />
              <View style={styles.confirmRow}>
                <View style={{ flex: 1 }}>
                  <Button label="استيراد" onPress={doImport} variant="primary" />
                </View>
                <View style={{ flex: 1 }}>
                  <Button label="إلغاء" onPress={() => setShowImport(false)} variant="outline" />
                </View>
              </View>
            </>
          ) : (
            <Button label="استيراد من JSON" onPress={() => setShowImport(true)} variant="soft" />
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>إعادة تعيين البيانات</Text>
          <Text style={styles.hint}>
            يحذف كل الإيرادات والمصروفات والمخزون والعمال من الجهاز. لا يمكن التراجع.
          </Text>
          {confirmReset ? (
            <View style={styles.confirmRow}>
              <View style={{ flex: 1 }}>
                <Button
                  label="تأكيد الحذف"
                  onPress={() => {
                    setConfirmReset(false);
                    onResetData();
                    setMessage('تم حذف البيانات');
                  }}
                  variant="primary"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Button label="إلغاء" onPress={() => setConfirmReset(false)} variant="outline" />
              </View>
            </View>
          ) : (
            <Button label="حذف كل البيانات" onPress={() => setConfirmReset(true)} variant="outline" />
          )}
        </View>

        {message ? <Text style={styles.message}>{message}</Text> : null}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>اقتراحات لتحسين الميزانية</Text>
          <Text style={styles.hint}>• تم: ميزانية شهرية، وضع الخصوصية، قفل PIN، استيراد/تصدير، رسوم بيانية.</Text>
          <Text style={styles.hint}>• تقرير PDF (طباعة) وتقرير شهري مختصر.</Text>
          <Text style={styles.hint}>• نسخ احتياطي سحابي (Google Drive) ومزامنة بين أجهزة.</Text>
          <Text style={styles.hint}>• إشعارات (تذكير إدخال المصاريف، نواقص المخزون).</Text>
          <Text style={styles.hint}>• حسابات متعددة (مستخدمون) وصلاحيات.</Text>
          <Text style={styles.hint}>• إعدادات الطابعة والطباعة المباشرة.</Text>
        </View>

        <Text style={styles.footNote}>
          الإعدادات الافتراضية: {THEMES[DEFAULT_SETTINGS.theme].name} · {DEFAULT_SETTINGS.currency}
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 4,
  },
  backBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  backText: {
    color: colors.onPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'right',
  },
  sub: {
    marginTop: 2,
    fontSize: 14,
    color: colors.muted,
    textAlign: 'right',
  },
  card: {
    marginTop: 14,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    gap: 10,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'right',
  },
  hint: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'right',
    lineHeight: 20,
  },
  themeRow: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 10,
  },
  themeItem: {
    alignItems: 'center',
    gap: 6,
    padding: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'transparent',
    minWidth: 70,
  },
  themeItemActive: {
    borderColor: colors.line,
    backgroundColor: colors.surfaceAlt,
  },
  swatch: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  themeName: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.ink,
  },
  chipRow: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    minHeight: 42,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  chipTextActive: {
    color: colors.onPrimary,
  },
  confirmRow: {
    flexDirection: 'row-reverse',
    gap: 10,
  },
  message: {
    marginTop: 14,
    fontSize: 13,
    fontWeight: '600',
    color: colors.success,
    textAlign: 'right',
  },
  footNote: {
    marginTop: 16,
    fontSize: 12,
    color: colors.muted,
    textAlign: 'right',
  },
});
