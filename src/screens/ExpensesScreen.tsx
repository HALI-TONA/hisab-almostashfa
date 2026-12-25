import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import {
  Button,
  ChipRow,
  ConfirmSheet,
  EmptyState,
  ErrorText,
  Field,
  SearchField,
  Sheet,
} from '../components/ui';
import {
  dayLabel,
  fmtMoney,
  groupExpensesByDate,
  isValidISO,
  matchesSearch,
  monthLabel,
  todayISO,
} from '../logic';
import { ExpenseInput } from '../store';
import { cardShadow, colors, fabShadow, gradients, radius, type } from '../theme';
import { EXPENSE_CATEGORIES, Expense } from '../types';

export default function ExpensesScreen({
  expenses,
  onAdd,
  onDelete,
  openAddSignal,
}: {
  expenses: Expense[];
  onAdd: (input: ExpenseInput) => string | null;
  onDelete: (id: string) => void;
  openAddSignal: number;
}) {
  const insets = useSafeAreaInsets();
  const today = todayISO();
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [date, setDate] = useState(today);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);

  useEffect(() => {
    if (openAddSignal > 0) openForm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openAddSignal]);

  function openForm() {
    setTitle('');
    setAmount('');
    setCategory(EXPENSE_CATEGORIES[0]);
    setDate(today);
    setNote('');
    setError(null);
    setFormOpen(true);
  }

  function save() {
    if (!isValidISO(date)) {
      setError('اكتب التاريخ بصيغة 2026-12-24');
      return;
    }
    const err = onAdd({ title, category, amount, date, note });
    if (err) {
      setError(err);
      return;
    }
    setFormOpen(false);
  }

  const searching = query.trim().length > 0;
  const visibleExpenses = searching
    ? expenses.filter((e) => matchesSearch(query, [e.title, e.category, e.note]))
    : expenses;
  const groups = groupExpensesByDate(visibleExpenses);
  const monthKey = today.slice(0, 7);
  const monthExpenses = expenses.filter((e) => e.date.startsWith(monthKey));
  const monthTotal = monthExpenses.reduce((sum, e) => sum + e.amount, 0);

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
        <Text style={type.large}>المصاريف</Text>
        <Text style={styles.pageSub}>كل المصاريف حسب اليوم والتصنيف</Text>

        <LinearGradient
          colors={gradients.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.summaryCard}
        >
          <View style={styles.glow} />
          <Text style={styles.summaryLabel}>إجمالي {monthLabel(today)}</Text>
          <Text style={styles.summaryValue} adjustsFontSizeToFit numberOfLines={1}>
            {fmtMoney(monthTotal)}
          </Text>
          <View style={styles.summaryPill}>
            <Text style={styles.summaryPillText}>{monthExpenses.length} عملية هذا الشهر</Text>
          </View>
        </LinearGradient>

        <View style={{ marginTop: 14 }}>
          <SearchField value={query} onChangeText={setQuery} placeholder="ابحث في البيان أو التصنيف" />
        </View>

        {groups.length === 0 ? (
          <View style={{ marginTop: 20 }}>
            <EmptyState
              icon={searching ? 'search' : 'receipt'}
              title={searching ? 'ما في نتيجة للبحث' : 'ما في مصاريف مسجلة'}
              body={
                searching
                  ? 'جرب كلمة ثانية أو جزء من البيان أو التصنيف.'
                  : 'سجل مصاريف الكهرباء والماء والرواتب والصيانة وأي شيء آخر.'
              }
              actionLabel={searching ? undefined : 'سجل مصروف'}
              onAction={searching ? undefined : openForm}
            />
          </View>
        ) : (
          <View>
            {groups.map((g) => (
              <View key={g.date} style={{ marginTop: 16 }}>
                <View style={styles.dayHeader}>
                  <Text style={styles.dayLabel}>{dayLabel(g.date)}</Text>
                  <View style={styles.dayNetPill}>
                    <Text style={styles.dayTotal}>{fmtMoney(g.total)}</Text>
                  </View>
                </View>
                <View style={styles.card}>
                  {g.items.map((e, idx) => (
                    <View
                      key={e.id}
                      style={[
                        styles.row,
                        idx > 0 && { borderTopWidth: 1, borderTopColor: colors.line },
                      ]}
                    >
                      <View style={styles.rowIcon}>
                        <Icon name="receipt" size={17} color={colors.accent} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.rowTitle} numberOfLines={1}>
                          {e.title}
                        </Text>
                        <Text style={styles.rowSub} numberOfLines={1}>
                          {e.category}
                          {e.note ? ` · ${e.note}` : ''}
                        </Text>
                      </View>
                      <Text style={styles.amount}>{fmtMoney(e.amount)}</Text>
                      <Pressable
                        onPress={() => setDeleteTarget(e)}
                        accessibilityRole="button"
                        accessibilityLabel={`حذف ${e.title}`}
                        style={styles.deleteBtn}
                      >
                        <Icon name="trash" size={19} color={colors.muted} />
                      </Pressable>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <Pressable
        onPress={openForm}
        accessibilityRole="button"
        accessibilityLabel="سجل مصروف"
        style={({ pressed }) => [styles.fab, pressed && { opacity: 0.85 }]}
      >
        <Icon name="plus" size={28} color={colors.ink} strokeWidth={2.4} />
      </Pressable>

      <Sheet
        visible={formOpen}
        title="مصروف جديد"
        onClose={() => setFormOpen(false)}
        footer={<Button label="حفظ المصروف" onPress={save} />}
      >
        <Field
          label="وصف المصروف"
          placeholder="مثال: فاتورة كهرباء"
          value={title}
          onChangeText={setTitle}
          error={!!error && !title.trim()}
        />
        <Field
          label="المبلغ (ج.س)"
          placeholder="0"
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          inputMode="numeric"
        />
        <View style={{ gap: 6 }}>
          <Text style={styles.label}>التصنيف</Text>
          <ChipRow options={EXPENSE_CATEGORIES} value={category} onChange={setCategory} />
        </View>
        <Field
          label="التاريخ"
          placeholder="2026-12-24"
          value={date}
          onChangeText={setDate}
          keyboardType="numbers-and-punctuation"
          hint="سنة-شهر-يوم"
        />
        <Field
          label="ملاحظة (اختياري)"
          placeholder="رقم الفاتورة أو أي تفصيل"
          value={note}
          onChangeText={setNote}
          multiline
        />
        {error ? <ErrorText>{error}</ErrorText> : null}
      </Sheet>

      <ConfirmSheet
        visible={!!deleteTarget}
        title="حذف المصروف؟"
        message={
          deleteTarget
            ? `رح ينحذف "${deleteTarget.title}" بمبلغ ${fmtMoney(deleteTarget.amount)}. ما في رجوع.`
            : ''
        }
        confirmLabel="احذف"
        onConfirm={() => {
          if (deleteTarget) onDelete(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onClose={() => setDeleteTarget(null)}
      />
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
  summaryCard: {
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
  summaryLabel: {
    fontSize: 15,
    color: colors.onPrimaryMuted,
    textAlign: 'right',
  },
  summaryValue: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.onPrimary,
    textAlign: 'right',
    marginTop: 2,
  },
  summaryPill: {
    alignSelf: 'flex-end',
    marginTop: 14,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassLine,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  summaryPillText: {
    fontSize: 12,
    color: colors.onPrimary,
    fontWeight: '600',
  },
  dayHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  dayLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
  },
  dayNetPill: {
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  dayTotal: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 14,
    ...cardShadow,
  },
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 13,
    minHeight: 62,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
    textAlign: 'right',
  },
  rowSub: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'right',
    marginTop: 2,
  },
  amount: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.ink,
  },
  deleteBtn: {
    width: 40,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  fab: {
    position: 'absolute',
    left: 18,
    bottom: 18,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...fabShadow,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.muted,
    textAlign: 'right',
  },
});
