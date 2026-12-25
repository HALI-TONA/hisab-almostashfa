import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import {
  Button,
  ChipRow,
  ConfirmSheet,
  DateField,
  EmptyState,
  ErrorText,
  Field,
  SearchField,
  Sheet,
} from '../components/ui';
import {
  dayLabel,
  fmtMoney,
  getFinance,
  groupTransactions,
  isValidISO,
  listTransactions,
  matchesSearch,
  todayISO,
} from '../logic';
import { IncomeInput } from '../store';
import { cardShadow, colors, fabShadow, gradients, radius, type } from '../theme';
import { Expense, INCOME_SOURCES, Income } from '../types';

const FILTERS = ['الكل', 'إيرادات', 'مصاريف'];

type DeleteTarget = { kind: 'in' | 'out'; id: string; title: string; amount: number };

export default function TreasuryScreen({
  expenses,
  incomes,
  onAdd,
  onUpdateIncome,
  onDeleteIncome,
  onDeleteExpense,
  openAddSignal,
}: {
  expenses: Expense[];
  incomes: Income[];
  onAdd: (input: IncomeInput) => string | null;
  onUpdateIncome: (id: string, input: IncomeInput) => string | null;
  onDeleteIncome: (id: string) => void;
  onDeleteExpense: (id: string) => void;
  openAddSignal: number;
}) {
  const insets = useSafeAreaInsets();
  const todayStr = todayISO();
  const f = getFinance(expenses, incomes, [], new Date());
  const [filter, setFilter] = useState(FILTERS[0]);
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [source, setSource] = useState(INCOME_SOURCES[0]);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayStr);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<Income | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

  function openForm(target?: Income) {
    setEditTarget(target ?? null);
    setTitle(target?.title ?? '');
    setSource(target?.source ?? INCOME_SOURCES[0]);
    setAmount(target ? String(target.amount) : '');
    setDate(target?.date ?? todayStr);
    setNote(target?.note ?? '');
    setError(null);
    setFormOpen(true);
  }

  useEffect(() => {
    if (openAddSignal > 0) openForm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openAddSignal]);

  function save() {
    if (!isValidISO(date)) {
      setError('اكتب التاريخ بصيغة 2026-12-24');
      return;
    }
    const err = editTarget
      ? onUpdateIncome(editTarget.id, { title, source, amount, date, note })
      : onAdd({ title, source, amount, date, note });
    if (err) {
      setError(err);
      return;
    }
    setFormOpen(false);
  }

  const kind = filter === 'إيرادات' ? 'in' : filter === 'مصاريف' ? 'out' : 'all';
  const searching = query.trim().length > 0;
  const txs = listTransactions(expenses, incomes).filter(
    (t) =>
      (kind === 'all' || t.kind === kind) && matchesSearch(query, [t.title, t.category, t.note]),
  );
  const groups = groupTransactions(txs);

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
        <Text style={type.large}>الخزينة</Text>
        <Text style={styles.pageSub}>الإيرادات والمصاريف والمرتجعات</Text>

        <LinearGradient
          colors={gradients.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.balanceCard}
        >
          <View style={styles.glow} />
          <Text style={styles.balanceLabel}>الرصيد الحالي</Text>
          <Text
            style={[styles.balanceValue, f.balance < 0 && { color: '#F3B5A9' }]}
            adjustsFontSizeToFit
            numberOfLines={1}
          >
            {fmtMoney(f.balance)}
          </Text>
          <View style={styles.balanceRow}>
            <View style={styles.balanceMini}>
              <Text style={styles.balanceMiniLabel}>إجمالي التبرعات</Text>
              <Text style={styles.balanceMiniValue} numberOfLines={1} adjustsFontSizeToFit>
                {fmtMoney(f.totalDonations)}
              </Text>
            </View>
            <View style={styles.balanceMini}>
              <Text style={styles.balanceMiniLabel}>إجمالي المصروفات</Text>
              <Text style={styles.balanceMiniValue} numberOfLines={1} adjustsFontSizeToFit>
                {fmtMoney(f.totalExpenses)}
              </Text>
            </View>
          </View>
          <View style={styles.balanceRow}>
            <View style={styles.balanceMini}>
              <Text style={styles.balanceMiniLabel}>تبرعات الشهر</Text>
              <Text style={styles.balanceMiniValue} numberOfLines={1} adjustsFontSizeToFit>
                {fmtMoney(f.monthIncome)}
              </Text>
            </View>
            <View style={styles.balanceMini}>
              <Text style={styles.balanceMiniLabel}>مصاريف الشهر</Text>
              <Text style={styles.balanceMiniValue} numberOfLines={1} adjustsFontSizeToFit>
                {fmtMoney(f.monthExpense)}
              </Text>
            </View>
          </View>
          {f.totalRefunds > 0 ? (
            <Text style={styles.balanceNote}>
              المصروفات بعد خصم المرتجع ({fmtMoney(f.totalRefunds)})
            </Text>
          ) : null}
        </LinearGradient>

        <View style={{ marginTop: 14 }}>
          <ChipRow options={FILTERS} value={filter} onChange={setFilter} />
        </View>
        <View style={{ marginTop: 12 }}>
          <SearchField value={query} onChangeText={setQuery} placeholder="ابحث باسم المتبرع أو البيان" />
        </View>

        {groups.length === 0 ? (
          <View style={{ marginTop: 20 }}>
            <EmptyState
              icon={searching ? 'search' : 'wallet'}
              title={
                searching
                  ? 'ما في نتيجة للبحث'
                  : filter === 'مصاريف'
                    ? 'ما في مصاريف'
                    : 'ما في حركات في الخزينة'
              }
              body={
                searching
                  ? 'جرب كلمة ثانية أو جزء من الاسم أو البيان.'
                  : 'سجل التبرعات والإيرادات والمرتجعات والمصاريف عشان تعرف الرصيد المتبقي.'
              }
              actionLabel={searching ? undefined : 'سجل إيراد'}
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
                    <Text style={styles.dayTotal}>
                      {g.net >= 0 ? '+' : '-'} {fmtMoney(Math.abs(g.net))}
                    </Text>
                  </View>
                </View>
                <View style={styles.card}>
                  {g.items.map((t, idx) => {
                    const isIn = t.kind === 'in';
                    return (
                      <View
                        key={t.id}
                        style={[
                          styles.row,
                          idx > 0 && { borderTopWidth: 1, borderTopColor: colors.line },
                        ]}
                      >
                        <View
                          style={[
                            styles.txIcon,
                            { backgroundColor: isIn ? colors.successSoft : colors.dangerSoft },
                          ]}
                        >
                          <Icon
                            name={isIn ? 'plus' : 'minus'}
                            size={16}
                            color={isIn ? colors.success : colors.danger}
                            strokeWidth={2.4}
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.rowTitle} numberOfLines={1}>
                            {t.title}
                          </Text>
                          <Text style={styles.rowSub} numberOfLines={1}>
                            {t.category}
                          </Text>
                        </View>
                        <Text style={[styles.amount, isIn && { color: colors.success }]}>
                          {isIn ? '+' : '-'} {fmtMoney(t.amount)}
                        </Text>
                        {isIn ? (
                          <Pressable
                            onPress={() => {
                              const inc = incomes.find((x) => x.id === t.id.split(':')[1]);
                              if (inc) openForm(inc);
                            }}
                            accessibilityRole="button"
                            accessibilityLabel={`تعديل ${t.title}`}
                            style={styles.iconBtn}
                          >
                            <Icon name="edit" size={17} color={colors.accent} />
                          </Pressable>
                        ) : null}
                        <Pressable
                          onPress={() =>
                            setDeleteTarget({
                              kind: t.kind,
                              id: t.id.split(':')[1],
                              title: t.title,
                              amount: t.amount,
                            })
                          }
                          accessibilityRole="button"
                          accessibilityLabel={`حذف ${t.title}`}
                          style={styles.iconBtn}
                        >
                          <Icon name="trash" size={18} color={colors.muted} />
                        </Pressable>
                      </View>
                    );
                  })}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <Pressable
        onPress={() => openForm()}
        accessibilityRole="button"
        accessibilityLabel="سجل إيراد"
        style={({ pressed }) => [styles.fab, pressed && { opacity: 0.85 }]}
      >
        <Icon name="plus" size={28} color={colors.ink} strokeWidth={2.4} />
      </Pressable>

      <Sheet
        visible={formOpen}
        title={editTarget ? 'تعديل الإيراد' : 'إيراد جديد'}
        onClose={() => setFormOpen(false)}
        footer={
          <Button label={editTarget ? 'حفظ التعديل' : 'حفظ الإيراد'} onPress={save} />
        }
      >
        <Field
          label="وصف الإيراد"
          placeholder="مثال: تبرع للصيانة"
          value={title}
          onChangeText={setTitle}
          error={!!error && !title.trim()}
        />
        <View style={{ gap: 6 }}>
          <Text style={styles.label}>المصدر</Text>
          <ChipRow options={INCOME_SOURCES} value={source} onChange={setSource} />
          {source === 'مرتجع مصروف' ? (
            <Text style={styles.sourceHint}>
              اكتب في الوصف اسم المصروف اللي رجع، والمبلغ يرجع للخزينة.
            </Text>
          ) : null}
        </View>
        <Field
          label="المبلغ (ج.س)"
          placeholder="0"
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          inputMode="numeric"
        />
        <DateField label="التاريخ" value={date} onChange={setDate} />
        <Field
          label="ملاحظة (اختياري)"
          placeholder="رقم الإيصال أو أي تفصيل"
          value={note}
          onChangeText={setNote}
          multiline
        />
        {error ? <ErrorText>{error}</ErrorText> : null}
      </Sheet>

      <ConfirmSheet
        visible={!!deleteTarget}
        title={deleteTarget?.kind === 'in' ? 'حذف الإيراد؟' : 'حذف المصروف؟'}
        message={
          deleteTarget
            ? `رح ينحذف "${deleteTarget.title}" بمبلغ ${fmtMoney(deleteTarget.amount)}. ما في رجوع.`
            : ''
        }
        confirmLabel="احذف"
        onConfirm={() => {
          if (deleteTarget) {
            if (deleteTarget.kind === 'in') onDeleteIncome(deleteTarget.id);
            else onDeleteExpense(deleteTarget.id);
          }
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
  balanceCard: {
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
  balanceLabel: {
    fontSize: 15,
    color: colors.onPrimaryMuted,
    textAlign: 'right',
  },
  balanceValue: {
    fontSize: 36,
    fontWeight: '800',
    color: colors.onPrimary,
    textAlign: 'right',
    marginTop: 2,
  },
  balanceRow: {
    flexDirection: 'row-reverse',
    gap: 10,
    marginTop: 16,
  },
  balanceMini: {
    flex: 1,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassLine,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 2,
  },
  balanceMiniLabel: {
    fontSize: 12,
    color: colors.onPrimaryMuted,
    textAlign: 'right',
  },
  balanceMiniValue: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.onPrimary,
    textAlign: 'right',
  },
  balanceNote: {
    fontSize: 12,
    color: colors.onPrimaryMuted,
    textAlign: 'right',
    marginTop: 10,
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
  txIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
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
  iconBtn: {
    width: 36,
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
  sourceHint: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'right',
    lineHeight: 20,
  },
});
