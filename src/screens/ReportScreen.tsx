import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../components/ui';
import { dataMonths, fmtMoney, fmtNumber, monthLabel } from '../logic';
import {
  buildReportDoc,
  expenseLines,
  incomeLines,
  reportCSV,
  reportTSV,
  reportWordHTML,
  shortDate,
  summarize,
} from '../reportDocs';
import { copyText, shareFile } from '../share';
import { cardShadow, colors, fabShadow, gradients, radius, type } from '../theme';
import { Expense, Income } from '../types';

const ALL = 'all';

export default function ReportScreen({
  incomes,
  expenses,
}: {
  incomes: Income[];
  expenses: Expense[];
}) {
  const insets = useSafeAreaInsets();
  const [monthKey, setMonthKey] = useState<string>(ALL);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const months = useMemo(() => dataMonths(incomes, expenses), [incomes, expenses]);
  const periodKey = monthKey === ALL ? undefined : monthKey;
  const periodLabel = monthKey === ALL ? 'كل الفترة' : monthLabel(monthKey);
  const overall = useMemo(() => summarize(incomes, expenses), [incomes, expenses]);
  const summary = useMemo(() => summarize(incomes, expenses, periodKey), [incomes, expenses, periodKey]);
  const incLines = useMemo(() => incomeLines(incomes, periodKey), [incomes, periodKey]);
  const expLines = useMemo(
    () => expenseLines(incomes, expenses, periodKey),
    [incomes, expenses, periodKey],
  );
  const doc = useMemo(
    () => buildReportDoc(incomes, expenses, periodKey, periodLabel),
    [incomes, expenses, periodKey, periodLabel],
  );

  async function handleCopy() {
    setBusy(true);
    const ok = await copyText(reportTSV(doc));
    setBusy(false);
    setMessage(ok ? 'تم نسخ الجدول. الصقه في Excel أو Word.' : 'ما قدرنا ننسخ الجدول.');
  }

  async function handleExcel() {
    setBusy(true);
    const err = await shareFile(
      `altakreer-${monthKey === ALL ? 'kull' : monthKey}.csv`,
      reportCSV(doc),
      'text/csv',
      'تصدير Excel',
    );
    setBusy(false);
    if (err) setMessage(err);
    else setMessage('تم تجهيز ملف Excel. اختر Excel أو أي تطبيق تبيه.');
  }

  async function handleWord() {
    setBusy(true);
    const err = await shareFile(
      `altakreer-${monthKey === ALL ? 'kull' : monthKey}.doc`,
      reportWordHTML(doc),
      'application/msword',
      'تصدير Word',
    );
    setBusy(false);
    if (err) setMessage(err);
    else setMessage('تم تجهيز ملف Word. اختر Word أو أي تطبيق تبيه.');
  }

  const chips = [ALL, ...months];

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
        <Text style={type.large}>التقرير المالي</Text>
        <Text style={styles.pageSub}>إجمالي الإيرادات والمصروفات وجدول منظم</Text>

        <LinearGradient
          colors={gradients.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.glow} />
          <Text style={styles.heroLabel}>الرصيد المتبقي (الإجمالي الكلي)</Text>
          <Text style={styles.heroValue} adjustsFontSizeToFit numberOfLines={1}>
            {fmtMoney(overall.balance)}
          </Text>
          <View style={styles.heroRow}>
            <View style={styles.heroMini}>
              <Text style={styles.heroMiniLabel}>إجمالي التبرعات</Text>
              <Text style={styles.heroMiniValue} adjustsFontSizeToFit numberOfLines={1}>
                {fmtMoney(overall.donations)}
              </Text>
            </View>
            <View style={styles.heroMini}>
              <Text style={styles.heroMiniLabel}>إجمالي المصروفات الصافية</Text>
              <Text style={styles.heroMiniValue} adjustsFontSizeToFit numberOfLines={1}>
                {fmtMoney(overall.expensesNet)}
              </Text>
            </View>
          </View>
          {overall.refunds > 0 ? (
            <Text style={styles.heroNote}>
              المصروفات قبل خصم المرتجع {fmtMoney(overall.expensesGross)} · المرتجع{' '}
              {fmtMoney(overall.refunds)}
            </Text>
          ) : null}
        </LinearGradient>

        <Text style={styles.sectionLabel}>اختر الفترة</Text>
        <View style={styles.chipRow}>
          {chips.map((m) => {
            const active = m === monthKey;
            return (
              <Pressable
                key={m}
                onPress={() => {
                  setMonthKey(m);
                  setMessage(null);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {m === ALL ? 'كل الفترة' : monthLabel(m)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.cardTitle}>ملخص {periodLabel}</Text>
          <SummaryRow label="إجمالي التبرعات" value={fmtMoney(summary.donations)} strong />
          {summary.refunds > 0 ? (
            <SummaryRow label="المرتجعات" value={fmtMoney(summary.refunds)} />
          ) : null}
          <SummaryRow
            label="صافي المصروفات (بعد خصم المرتجع)"
            value={fmtMoney(summary.expensesNet)}
            strong
          />
          <SummaryRow label="الرصيد المتبقي" value={fmtMoney(summary.balance)} positive />
        </View>

        <View style={styles.exportCard}>
          <Text style={styles.cardTitle}>نسخ وتصدير التقرير</Text>
          <Text style={styles.exportHint}>
            انسخ الجدول والصقه في Excel، أو صدّر ملف Excel أو Word جاهز للطباعة.
          </Text>
          <View style={styles.exportRow}>
            <View style={{ flex: 1 }}>
              <Button label="نسخ الجدول" onPress={handleCopy} variant="soft" disabled={busy} />
            </View>
            <View style={{ flex: 1 }}>
              <Button label="تصدير Excel" onPress={handleExcel} variant="primary" disabled={busy} />
            </View>
          </View>
          <Button label="تصدير Word" onPress={handleWord} variant="outline" disabled={busy} />
          {message ? <Text style={styles.message}>{message}</Text> : null}
        </View>

        <Text style={styles.tableTitle}>أولاً: جدول الإيرادات (التبرعات)</Text>
        <View style={styles.tableCard}>
          <View style={[styles.tr, styles.thead]}>
            <Text style={[styles.th, styles.colDate]}>التاريخ</Text>
            <Text style={[styles.th, { flex: 1 }]}>المتبرع</Text>
            <Text style={[styles.th, styles.colAmount]}>القيمة</Text>
            <Text style={[styles.th, styles.colCum]}>الرصيد</Text>
          </View>
          {incLines.length === 0 ? (
            <Text style={styles.emptyRow}>ما في تبرعات في الفترة دي.</Text>
          ) : (
            incLines.map((l, idx) => (
              <View key={l.key} style={[styles.tr, idx % 2 === 1 && styles.trAlt]}>
                <Text style={[styles.td, styles.colDate]}>{shortDate(l.date)}</Text>
                <Text style={[styles.td, { flex: 1 }]}>{l.name}</Text>
                <Text style={[styles.tdNum, styles.colAmount]}>{fmtNumber(l.amount)}</Text>
                <Text style={[styles.tdNum, styles.colCum]}>{fmtNumber(l.cumulative)}</Text>
              </View>
            ))
          )}
          <View style={styles.totalRow}>
            <Text style={styles.totalText}>إجمالي التبرعات</Text>
            <Text style={styles.totalNum}>{fmtNumber(summary.donations)}</Text>
          </View>
        </View>

        <Text style={styles.tableTitle}>ثانياً: جدول المصروفات</Text>
        <View style={styles.tableCard}>
          <View style={[styles.tr, styles.thead]}>
            <Text style={[styles.th, styles.colDate]}>التاريخ</Text>
            <Text style={[styles.th, { flex: 1 }]}>البيان</Text>
            <Text style={[styles.th, styles.colAmount]}>القيمة</Text>
          </View>
          {expLines.length === 0 ? (
            <Text style={styles.emptyRow}>ما في مصروفات في الفترة دي.</Text>
          ) : (
            expLines.map((l, idx) => (
              <View
                key={l.key}
                style={[
                  styles.tr,
                  idx % 2 === 1 && styles.trAlt,
                  l.isRefund && styles.trRefund,
                ]}
              >
                <Text style={[styles.td, styles.colDate]}>{shortDate(l.date)}</Text>
                <Text style={[styles.td, { flex: 1 }]}>{l.title}</Text>
                <Text
                  style={[
                    styles.tdNum,
                    styles.colAmount,
                    l.amount < 0 && { color: colors.success },
                  ]}
                >
                  {fmtNumber(l.amount)}
                </Text>
              </View>
            ))
          )}
          <View style={styles.footRow}>
            <Text style={styles.footText}>إجمالي المصروفات قبل المرتجع</Text>
            <Text style={styles.footNum}>{fmtNumber(summary.expensesGross)}</Text>
          </View>
          {summary.refunds > 0 ? (
            <View style={styles.footRow}>
              <Text style={styles.footText}>المرتجع</Text>
              <Text style={[styles.footNum, { color: colors.success }]}>
                {fmtNumber(-summary.refunds)}
              </Text>
            </View>
          ) : null}
          <View style={styles.totalRow}>
            <Text style={styles.totalText}>صافي المصروفات</Text>
            <Text style={styles.totalNum}>{fmtNumber(summary.expensesNet)}</Text>
          </View>
        </View>

        <Text style={styles.footNote}>
          المبلغ بالجنيه السوداني (ج.س). الصافي = التبرعات ناقص المصروفات بعد خصم المرتجع.
        </Text>
      </ScrollView>
    </View>
  );
}

function SummaryRow({
  label,
  value,
  strong,
  positive,
}: {
  label: string;
  value: string;
  strong?: boolean;
  positive?: boolean;
}) {
  return (
    <View style={styles.sumRow}>
      <Text style={styles.sumLabel}>{label}</Text>
      <Text
        style={[
          styles.sumValue,
          strong && { fontWeight: '800' },
          positive && { color: colors.success, fontWeight: '800' },
        ]}
        adjustsFontSizeToFit
        numberOfLines={1}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pageSub: {
    marginTop: 2,
    fontSize: 14,
    color: colors.muted,
    textAlign: 'right',
  },
  hero: {
    marginTop: 14,
    borderRadius: radius.xl,
    padding: 22,
    overflow: 'hidden',
    ...fabShadow,
  },
  glow: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(255,255,255,0.06)',
    top: -70,
    left: -40,
  },
  heroLabel: {
    fontSize: 15,
    color: colors.onPrimaryMuted,
    textAlign: 'right',
  },
  heroValue: {
    fontSize: 34,
    fontWeight: '800',
    color: colors.onPrimary,
    textAlign: 'right',
    marginTop: 2,
  },
  heroRow: {
    flexDirection: 'row-reverse',
    gap: 10,
    marginTop: 16,
  },
  heroMini: {
    flex: 1,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassLine,
    borderRadius: radius.md,
    paddingHorizontal: 10,
    paddingVertical: 10,
    gap: 2,
  },
  heroMiniLabel: {
    fontSize: 11,
    color: colors.onPrimaryMuted,
    textAlign: 'right',
  },
  heroMiniValue: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.onPrimary,
    textAlign: 'right',
  },
  heroNote: {
    fontSize: 11,
    color: colors.onPrimaryMuted,
    textAlign: 'right',
    marginTop: 10,
    lineHeight: 17,
  },
  sectionLabel: {
    marginTop: 16,
    fontSize: 14,
    fontWeight: '600',
    color: colors.muted,
    textAlign: 'right',
  },
  chipRow: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  chip: {
    minHeight: 42,
    paddingHorizontal: 14,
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
    fontWeight: '500',
    color: colors.ink,
  },
  chipTextActive: {
    color: colors.onPrimary,
    fontWeight: '700',
  },
  summaryCard: {
    marginTop: 14,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    gap: 10,
    ...cardShadow,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'right',
  },
  sumRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  sumLabel: {
    flex: 1,
    fontSize: 14,
    color: colors.muted,
    textAlign: 'right',
  },
  sumValue: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.ink,
  },
  exportCard: {
    marginTop: 14,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    gap: 10,
    ...cardShadow,
  },
  exportHint: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'right',
    lineHeight: 20,
  },
  exportRow: {
    flexDirection: 'row-reverse',
    gap: 10,
  },
  message: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.success,
    textAlign: 'right',
    lineHeight: 20,
  },
  tableTitle: {
    marginTop: 20,
    fontSize: 17,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'right',
  },
  tableCard: {
    marginTop: 8,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: 'hidden',
    ...cardShadow,
  },
  tr: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 9,
    minHeight: 42,
  },
  trAlt: {
    backgroundColor: '#FFFBF6',
  },
  trRefund: {
    backgroundColor: colors.successSoft,
  },
  thead: {
    backgroundColor: colors.primary,
  },
  th: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.onPrimary,
    textAlign: 'right',
  },
  td: {
    fontSize: 12.5,
    color: colors.ink,
    textAlign: 'right',
    lineHeight: 18,
  },
  tdNum: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.ink,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  colDate: {
    width: 42,
  },
  colAmount: {
    width: 72,
  },
  colCum: {
    width: 76,
  },
  emptyRow: {
    padding: 16,
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
  },
  footRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  footText: {
    flex: 1,
    fontSize: 12.5,
    color: colors.muted,
    textAlign: 'right',
  },
  footNum: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.ink,
  },
  totalRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 11,
    backgroundColor: colors.primarySoft,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  totalText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'right',
  },
  totalNum: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.ink,
  },
  footNote: {
    marginTop: 16,
    fontSize: 12,
    color: colors.muted,
    textAlign: 'right',
    lineHeight: 18,
  },
});
