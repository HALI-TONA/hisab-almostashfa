import { LinearGradient } from 'expo-linear-gradient';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import { fmtMoney, monthlyBreakdown, monthLabel } from '../logic';
import { cardShadow, colors, fabShadow, gradients, radius, type } from '../theme';
import { Expense, Income } from '../types';

export default function MonthAccountsScreen({
  incomes,
  expenses,
  onClose,
}: {
  incomes: Income[];
  expenses: Expense[];
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const rows = useMemo(() => monthlyBreakdown(incomes, expenses), [incomes, expenses]);
  const totals = useMemo(() => {
    let donations = 0;
    let expensesGross = 0;
    let refunds = 0;
    for (const r of rows) {
      donations += r.donations;
      expensesGross += r.expensesGross;
      refunds += r.refunds;
    }
    const expensesNet = expensesGross - refunds;
    const balance = donations - expensesNet;
    return { donations, expensesGross, refunds, expensesNet, balance };
  }, [rows]);

  return (
    <View style={{ flex: 1, position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 20 }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 12,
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
          <Text style={type.large}>حسابات الشهر</Text>
        </View>
        <Text style={styles.pageSub}>إجمالي كل شهر ومجموعها = الميزانية الكاملة</Text>

        <LinearGradient
          colors={gradients.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <Text style={styles.heroLabel}>الميزانية الكاملة (مجموع الشهور)</Text>
          <Text style={styles.heroValue} adjustsFontSizeToFit numberOfLines={1}>
            {fmtMoney(totals.balance)}
          </Text>
          <View style={styles.heroRow}>
            <View style={styles.heroMini}>
              <Text style={styles.heroMiniLabel}>إجمالي التبرعات</Text>
              <Text style={styles.heroMiniValue} adjustsFontSizeToFit numberOfLines={1}>
                {fmtMoney(totals.donations)}
              </Text>
            </View>
            <View style={styles.heroMini}>
              <Text style={styles.heroMiniLabel}>إجمالي المصروفات</Text>
              <Text style={styles.heroMiniValue} adjustsFontSizeToFit numberOfLines={1}>
                {fmtMoney(totals.expensesNet)}
              </Text>
            </View>
          </View>
          <Text style={styles.heroNote}>{rows.length} شهر مسجل</Text>
        </LinearGradient>

        <View style={styles.tableCard}>
          <View style={[styles.tr, styles.thead]}>
            <Text style={[styles.th, styles.colMonth]}>الشهر</Text>
            <Text style={[styles.th, styles.colAmt]}>التبرعات</Text>
            <Text style={[styles.th, styles.colAmt]}>المصروفات</Text>
            <Text style={[styles.th, styles.colAmt]}>الرصيد</Text>
          </View>
          {rows.length === 0 ? (
            <Text style={styles.emptyRow}>ما في حسابات بعد.</Text>
          ) : (
            rows.map((r, idx) => (
              <View key={r.month} style={[styles.tr, idx % 2 === 1 && styles.trAlt]}>
                <Text style={[styles.td, styles.colMonth]}>{monthLabel(r.month)}</Text>
                <Text style={[styles.tdNum, styles.colAmt]}>{fmtMoney(r.donations)}</Text>
                <Text style={[styles.tdNum, styles.colAmt]}>{fmtMoney(r.expensesNet)}</Text>
                <Text
                  style={[
                    styles.tdNum,
                    styles.colAmt,
                    { color: r.balance >= 0 ? colors.success : colors.danger },
                  ]}
                >
                  {fmtMoney(r.balance)}
                </Text>
              </View>
            ))
          )}
          <View style={styles.totalRow}>
            <Text style={styles.totalText}>الميزانية الكاملة</Text>
            <Text style={styles.totalNum}>{fmtMoney(totals.balance)}</Text>
          </View>
        </View>

        <Text style={styles.footNote}>
          المبالغ بالجنيه السوداني (ج.س). الرصيد = التبرعات ناقص المصروفات (بعد خصم المرتجع).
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
    fontSize: 12,
    color: colors.onPrimaryMuted,
    textAlign: 'right',
    marginTop: 10,
  },
  tableCard: {
    marginTop: 16,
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
    paddingVertical: 10,
    minHeight: 44,
  },
  trAlt: {
    backgroundColor: '#FFFBF6',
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
    fontSize: 13,
    color: colors.ink,
    textAlign: 'right',
  },
  tdNum: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.ink,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  colMonth: {
    flex: 1.2,
  },
  colAmt: {
    flex: 1,
  },
  emptyRow: {
    padding: 16,
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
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
