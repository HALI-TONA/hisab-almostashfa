import { StyleSheet, Text, View, ScrollView, TextInput, Alert, Platform } from 'react-native';
import { useState } from 'react';
import { fmtMoney } from '../logic';
import { colors, gradients, setActiveTheme } from '../theme';
import { ThemeKey, AppSettings } from '../settings';
import { writeSettings } from '../settings';
import { LinearGradient } from 'expo-linear-gradient';
import Button from '../components/ui';
import Icon from '../components/Icon';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const THEMES: { key: ThemeKey; label: string; swatch: string }[] = [
  { key: 'brown', label: 'بني دافئ', swatch: '#6B4A3A' },
  { key: 'green', label: 'أخضر', swatch: '#3F6B3F' },
  { key: 'blue', label: 'أزرق', swatch: '#2E5C8A' },
  { key: 'purple', label: 'بنفسجي', swatch: '#6B4A8A' },
  { key: 'dark', label: 'داكن', swatch: '#1C1815' },
];

const CURRENCIES = ['ج.س', 'دولار', 'يورو', 'ريال', 'درهم'];

export default function SettingsScreen({
  settings,
  onChange,
  onClose,
  onOpenReport,
  onResetData,
  incomes,
  expenses,
  items,
  moves,
  workers,
  payments,
}: {
  settings: AppSettings;
  onChange: (p: Partial<AppSettings>) => void;
  onClose: () => void;
  onOpenReport: () => void;
  onResetData: () => void;
  incomes: any[];
  expenses: any[];
  items: any[];
  moves: any[];
  workers: any[];
  payments: any[];
}) {
  const [hospitalName, setHospitalName] = useState(settings.hospitalName);
  const [currency, setCurrency] = useState(settings.currency);

  function applyTheme(key: ThemeKey) {
    setActiveTheme(key);
    onChange({ theme: key });
  }

  async function backup() {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      incomes,
      expenses,
      items,
      moves,
      workers,
      payments,
      settings,
    };
    const json = JSON.stringify(payload, null, 2);
    try {
      const path = `${FileSystem.cacheDirectory}hisab-backup.json`;
      await FileSystem.writeAsStringAsync(path, json);
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(path, { mimeType: 'application/json' });
      } else {
        Alert.alert('تم', 'تم إنشاء ملف النسخة الاحتياطية');
      }
    } catch (e) {
      Alert.alert('خطأ', String(e));
    }
  }

  function saveName() {
    onChange({ hospitalName: hospitalName.trim() || settings.hospitalName });
  }
  function saveCurrency(c: string) {
    setCurrency(c);
    onChange({ currency: c });
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.header}>
        <Button onPress={onClose} style={styles.backBtn}>
          <Icon name="chevronRight" size={20} color={colors.primary} />
        </Button>
        <Text style={styles.title}>الإعدادات</Text>
      </View>

      <Section title="المظهر (الثيم)">
        <View style={styles.swatchRow}>
          {THEMES.map((t) => (
            <Button
              key={t.key}
              onPress={() => applyTheme(t.key)}
              style={[styles.swatch, settings.theme === t.key && styles.swatchActive]}
            >
              <View style={[styles.swatchDot, { backgroundColor: t.swatch }]} />
              <Text style={styles.swatchLabel}>{t.label}</Text>
            </Button>
          ))}
        </View>
        <Text style={styles.hint}>يُطبق الثيم عند إعادة تشغيل التطبيق.</Text>
      </Section>

      <Section title="اسم المستشفى">
        <TextInput
          value={hospitalName}
          onChangeText={setHospitalName}
          onBlur={saveName}
          style={styles.input}
          textAlign="right"
        />
      </Section>

      <Section title="العملة">
        <View style={styles.chipRow}>
          {CURRENCIES.map((c) => (
            <Button
              key={c}
              onPress={() => saveCurrency(c)}
              style={[styles.chip, currency === c && styles.chipActive]}
            >
              <Text style={[styles.chipTxt, currency === c && styles.chipTxtActive]}>{c}</Text>
            </Button>
          ))}
        </View>
      </Section>

      <Section title="التقرير">
        <Button onPress={onOpenReport} style={styles.rowBtn}>
          <Icon name="chart" size={18} color={colors.primary} />
          <Text style={styles.rowBtnTxt}>فتح التقرير</Text>
        </Button>
      </Section>

      <Section title="النسخ الاحتياطي">
        <Button onPress={backup} style={styles.rowBtn}>
          <Icon name="arrowDownLeft" size={18} color={colors.primary} />
          <Text style={styles.rowBtnTxt}>تصدير نسخة احتياطية (JSON)</Text>
        </Button>
      </Section>

      <Section title="منطقة الخطر">
        <Button
          onPress={() => {
            Alert.alert('تأكيد', 'سيتم حذف جميع البيانات. متابعة؟', [
              { text: 'إلغاء', style: 'cancel' },
              { text: 'حذف', style: 'destructive', onPress: onResetData },
            ]);
          }}
          style={[styles.rowBtn, { borderColor: colors.danger }]}
        >
          <Icon name="trash" size={18} color={colors.danger} />
          <Text style={[styles.rowBtnTxt, { color: colors.danger }]}>إعادة تعيين جميع البيانات</Text>
        </Button>
      </Section>

      <Section title="اقتراحات for تحسينات مستقبلية">
        {[
          'تحديد ميزانية شهرية (حد أعلى للمصروفات) مع تنبيه عند تجاوزها.',
          'تصدير التقرير PDF (حاليًا CSV/Word).',
          'نسخ احتياطي سحابي (Google Drive / iCloud).',
          'إشعارات لتواريخ انتهاء صلاحية المخزون.',
          'قفل التطبيق بكلمة مرور / بصمة.',
          'حسابات متعددة (مستخدمون/صلاحيات).',
          'طباعة recibos/فواتير.',
          'رسوم بيانية (مصروفات حسب الفئة، اتجاهات شهرية).',
          'خصوصية: إخفاء المبالغ في الوضع العام.',
        ].map((s, i) => (
          <Text key={i} style={styles.suggestion}>• {s}</Text>
        ))}
      </Section>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: any }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10, marginBottom: 12 },
  backBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  title: { fontSize: 20, fontWeight: '700', color: colors.text },
  section: { backgroundColor: colors.surface, borderRadius: 16, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: colors.border },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: colors.text, textAlign: 'right', marginBottom: 8 },
  swatchRow: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 },
  swatch: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface2 },
  swatchActive: { borderColor: colors.primary, backgroundColor: colors.surface },
  swatchDot: { width: 18, height: 18, borderRadius: 9 },
  swatchLabel: { fontSize: 12, color: colors.text },
  hint: { fontSize: 11, color: colors.textMuted, textAlign: 'right', marginTop: 6 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 10, color: colors.text, backgroundColor: colors.surface2, fontSize: 15 },
  chipRow: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface2 },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipTxt: { fontSize: 13, color: colors.text },
  chipTxtActive: { color: '#fff', fontWeight: '700' },
  rowBtn: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface2 },
  rowBtnTxt: { fontSize: 14, color: colors.text, fontWeight: '600' },
  suggestion: { fontSize: 13, color: colors.textMuted, textAlign: 'right', paddingVertical: 2, lineHeight: 20 },
});
