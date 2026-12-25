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
  fmtMoney,
  fullDateLabel,
  groupIncomesByDonor,
  isValidISO,
  matchesSearch,
  todayISO,
} from '../logic';
import { IncomeInput } from '../store';
import { cardShadow, colors, fabShadow, gradients, radius, type } from '../theme';
import { INCOME_SOURCES, Income, REFUND_SOURCE } from '../types';

export default function IncomeScreen({
  incomes,
  onAdd,
  onUpdateIncome,
  onDeleteIncome,
  openAddSignal,
}: {
  incomes: Income[];
  onAdd: (input: IncomeInput) => string | null;
  onUpdateIncome: (id: string, input: IncomeInput) => string | null;
  onDeleteIncome: (id: string) => void;
  openAddSignal: number;
}) {
  const insets = useSafeAreaInsets();
  const todayStr = todayISO();
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [source, setSource] = useState(INCOME_SOURCES[0]);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayStr);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<Income | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Income | null>(null);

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
      setError('اختر التاريخ من التقويم');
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

  const total = incomes.reduce((s, i) => s + i.amount, 0);
  const donationsTotal = incomes
    .filter((i) => i.source !== REFUND_SOURCE)
    .reduce((s, i) => s + i.amount, 0);
  const refundsTotal = total - donationsTotal;
  const donorCount = new Set(
    incomes.filter((i) => i.source === 'تبرعات').map((i) => i.title.trim()),
  ).size;
  const searching = query.trim().length > 0;
  const visible = searching
    ? incomes.filter((i) => matchesSearch(query, [i.title, i.source, i.note, i.date]))
    : incomes;
  const donors = groupIncomesByDonor(visible);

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
        <Text style={type.large}>الإيرادات</Text>
        <Text style={styles.pageSub}>المتبرعون وكل الإيرادات بالتفصيل</Text>

        <LinearGradient
          colors={gradients.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.glow} />
          <Text style={styles.heroLabel}>إجمالي الإيرادات</Text>
          <Text style={styles.heroValue} adjustsFontSizeToFit numberOfLines={1}>
            {fmtMoney(total)}
          </Text>
          {refundsTotal > 0 ? (
            <Text style={styles.heroNote}>
              تبرعات {fmtMoney(donationsTotal)} · مرتجعات {fmtMoney(refundsTotal)}
            </Text>
          ) : null}
          <View style={styles.heroRow}>
            <View style={styles.heroMini}>
              <Text style={styles.heroMiniLabel}>عدد المتبرعين</Text>
              <Text style={styles.heroMiniValue}>{donorCount}</Text>
            </View>
            <View style={styles.heroMini}>
              <Text style={styles.heroMiniLabel}>عدد الإيرادات</Text>
              <Text style={styles.heroMiniValue}>{incomes.length}</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={{ marginTop: 14 }}>
          <SearchField
            value={query}
            onChangeText={setQuery}
            placeholder="ابحث باسم المتبرع أو البيان"
          />
        </View>

        {donors.length === 0 ? (
          <View style={{ marginTop: 20 }}>
            <EmptyState
              icon={searching ? 'search' : 'arrowDownLeft'}
              title={searching ? 'ما في نتيجة للبحث' : 'ما في إيرادات مسجلة'}
              body={
                searching
                  ? 'جرب كلمة ثانية أو جزء من اسم المتبرع أو البيان.'
                  : 'سجل التبرعات والإيرادات عشان تظهر هنا بأسماء المتبرعين ومبالغهم.'
              }
              actionLabel={searching ? undefined : 'سجل إيراد'}
              onAction={searching ? undefined : openForm}
            />
          </View>
        ) : (
          <View>
            {searching ? (
              <Text style={styles.resultHint}>
                نتيجة البحث: {visible.length} إيراد من {donors.length} اسم
              </Text>
            ) : null}
            {donors.map((g) => (
              <View key={g.name} style={styles.donorCard}>
                <View style={styles.donorHead}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{g.name.charAt(0) || '؟'}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.donorName}>{g.name}</Text>
                    <Text style={styles.donorSub}>
                      {g.items.length === 1 ? 'إيراد واحد' : `${g.items.length} إيرادات`}
                      {g.items[0] ? ` · آخر تاريخ ${fullDateLabel(g.items[0].date)}` : ''}
                    </Text>
                  </View>
                  <Text style={styles.donorTotal}>{fmtMoney(g.total)}</Text>
                </View>
                <View style={styles.donorRows}>
                  {g.items.map((i, idx) => (
                    <View
                      key={i.id}
                      style={[
                        styles.row,
                        idx > 0 && { borderTopWidth: 1, borderTopColor: colors.line },
                      ]}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={styles.rowDate}>{fullDateLabel(i.date)}</Text>
                        <Text style={styles.rowSub} numberOfLines={1}>
                          {i.source}
                          {i.note ? ` · ${i.note}` : ''}
                        </Text>
                      </View>
                      <Text style={styles.amount}>+ {fmtMoney(i.amount)}</Text>
                      <Pressable
                        onPress={() => openForm(i)}
                        accessibilityRole="button"
                        accessibilityLabel={`تعديل ${i.title}`}
                        style={styles.iconBtn}
                      >
                        <Icon name="edit" size={17} color={colors.accent} />
                      </Pressable>
                      <Pressable
                        onPress={() => setDeleteTarget(i)}
                        accessibilityRole="button"
                        accessibilityLabel={`حذف ${i.title}`}
                        style={styles.iconBtn}
                      >
                        <Icon name="trash" size={18} color={colors.muted} />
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
          label="اسم المتبرع أو وصف الإيراد"
          placeholder="مثال: خير فاعل أو تبرع للصيانة"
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
        title="حذف الإيراد؟"
        message={
          deleteTarget
            ? `رح ينحذف "${deleteTarget.title}" بمبلغ ${fmtMoney(deleteTarget.amount)}. ما في رجوع.`
            : ''
        }
        confirmLabel="احذف"
        onConfirm={() => {
          if (deleteTarget) onDeleteIncome(deleteTarget.id);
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
  heroNote: {
    fontSize: 12,
    color: colors.onPrimaryMuted,
    textAlign: 'right',
    marginTop: 4,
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
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 2,
  },
  heroMiniLabel: {
    fontSize: 12,
    color: colors.onPrimaryMuted,
    textAlign: 'right',
  },
  heroMiniValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.onPrimary,
    textAlign: 'right',
  },
  resultHint: {
    marginTop: 14,
    fontSize: 13,
    color: colors.muted,
    textAlign: 'right',
  },
  donorCard: {
    marginTop: 14,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 14,
    ...cardShadow,
  },
  donorHead: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.onPrimary,
  },
  donorName: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'right',
  },
  donorSub: {
    fontSize: 12,
    color: colors.muted,
    textAlign: 'right',
    marginTop: 2,
  },
  donorTotal: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.success,
  },
  donorRows: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 11,
    minHeight: 58,
  },
  rowDate: {
    fontSize: 15,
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
    color: colors.success,
  },
  iconBtn: {
    width: 38,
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
