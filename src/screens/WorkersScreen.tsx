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
  Sheet,
} from '../components/ui';
import {
  dayLabel,
  fmtMoney,
  isValidISO,
  todayISO,
  workerLastPaid,
  workerPaid,
} from '../logic';
import { WorkerInput } from '../store';
import { cardShadow, colors, fabShadow, gradients, radius, type } from '../theme';
import { JOB_CATEGORIES, Worker, WorkerPayment } from '../types';

const FILTERS = ['الكل', 'ثابت', 'يومية'];
const TYPE_OPTIONS = ['ثابت', 'يومية'];

type PaymentTarget = { worker: Worker };

export default function WorkersScreen({
  workers,
  payments,
  onAddWorker,
  onUpdateWorker,
  onDeleteWorker,
  onPayWorker,
  openAddSignal,
}: {
  workers: Worker[];
  payments: WorkerPayment[];
  onAddWorker: (input: WorkerInput) => string | null;
  onUpdateWorker: (id: string, input: WorkerInput) => string | null;
  onDeleteWorker: (id: string) => void;
  onPayWorker: (workerId: string, amount: string, date: string, note?: string) => string | null;
  openAddSignal: number;
}) {
  const insets = useSafeAreaInsets();
  const today = todayISO();
  const monthKey = today.slice(0, 7);

  const [filter, setFilter] = useState(FILTERS[0]);

  // Worker form
  const [formOpen, setFormOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [workerType, setWorkerType] = useState<'fixed' | 'daily'>('fixed');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [deleteWorkerTarget, setDeleteWorkerTarget] = useState<Worker | null>(null);

  // Payment form
  const [payTarget, setPayTarget] = useState<PaymentTarget | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payDate, setPayDate] = useState(today);
  const [payNote, setPayNote] = useState('');
  const [payError, setPayError] = useState<string | null>(null);

  function openAddWorker() {
    setEditId(null);
    setName('');
    setRole('');
    setWorkerType('fixed');
    setAmount('');
    setError(null);
    setFormOpen(true);
  }

  function openEditWorker(w: Worker) {
    setEditId(w.id);
    setName(w.name);
    setRole(w.role);
    setWorkerType(w.type);
    setAmount(w.amount > 0 ? String(w.amount) : '');
    setError(null);
    setFormOpen(true);
  }

  useEffect(() => {
    if (openAddSignal > 0) openAddWorker();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openAddSignal]);

  function saveWorker() {
    const input: WorkerInput = { name, role, type: workerType, amount };
    const err = editId ? onUpdateWorker(editId, input) : onAddWorker(input);
    if (err) {
      setError(err);
      return;
    }
    setFormOpen(false);
  }

  function openPay(w: Worker) {
    setPayTarget({ worker: w });
    setPayAmount(w.amount > 0 ? String(w.amount) : '');
    setPayDate(today);
    setPayNote('');
    setPayError(null);
  }

  function savePay() {
    if (!payTarget) return;
    if (!isValidISO(payDate)) {
      setPayError('اكتب التاريخ بصيغة 2026-12-24');
      return;
    }
    const err = onPayWorker(payTarget.worker.id, payAmount, payDate, payNote);
    if (err) {
      setPayError(err);
      return;
    }
    setPayTarget(null);
  }

  const visible = workers.filter((w) =>
    filter === 'الكل' ? true : filter === 'ثابت' ? w.type === 'fixed' : w.type === 'daily',
  );
  const monthTotal = payments
    .filter((p) => p.date.startsWith(monthKey))
    .reduce((s, p) => s + p.amount, 0);

  // Group the visible workers by job category (الهيكل الوظيفي).
  const groups: { role: string; items: Worker[] }[] = [];
  for (const w of visible) {
    const g = groups.find((x) => x.role === w.role);
    if (g) g.items.push(w);
    else groups.push({ role: w.role, items: [w] });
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
        <Text style={type.large}>العمال والموظفين</Text>
        <Text style={styles.pageSub}>الهيكل الوظيفي والمرتبات واليومية</Text>

        <LinearGradient
          colors={gradients.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.summaryCard}
        >
          <View style={styles.glow} />
          <Text style={styles.summaryLabel}>استلموا هذا الشهر</Text>
          <Text style={styles.summaryValue} adjustsFontSizeToFit numberOfLines={1}>
            {fmtMoney(monthTotal)}
          </Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryMini}>
              <Text style={styles.summaryMiniLabel}>عدد الموظفين</Text>
              <Text style={styles.summaryMiniValue}>{workers.length}</Text>
            </View>
            <View style={styles.summaryMini}>
              <Text style={styles.summaryMiniLabel}>الفئات الوظيفية</Text>
              <Text style={styles.summaryMiniValue}>
                {new Set(workers.map((w) => w.role)).size}
              </Text>
            </View>
          </View>
        </LinearGradient>

        <View style={{ marginTop: 14 }}>
          <ChipRow options={FILTERS} value={filter} onChange={setFilter} />
        </View>

        {visible.length === 0 ? (
          <View style={{ marginTop: 20 }}>
            <EmptyState
              icon="users"
              title={workers.length === 0 ? 'ما في موظفين مسجلين' : 'ما في موظفين في هذا التصنيف'}
              body="سجل الموظف: الاسم، والفئة في الهيكل الوظيفي (مثل مدير عام أو ممرض)، ونوع الاستلام ثابت أو يومية. كل استلام يتسجل تلقائياً في المصاريف."
              actionLabel="سجل موظف"
              onAction={openAddWorker}
            />
          </View>
        ) : (
          <View>
            {groups.map((g) => (
              <View key={g.role} style={{ marginTop: 18 }}>
                <View style={styles.groupHeader}>
                  <View style={styles.groupTitleRow}>
                    <View style={styles.groupIcon}>
                      <Icon name="briefcase" size={16} color={colors.primary} />
                    </View>
                    <Text style={styles.groupTitle}>{g.role}</Text>
                  </View>
                  <View style={styles.groupCount}>
                    <Text style={styles.groupCountText}>{g.items.length}</Text>
                  </View>
                </View>

                <View style={{ gap: 12 }}>
                  {g.items.map((w) => {
                    const paid = workerPaid(payments, w.id, monthKey);
                    const last = workerLastPaid(payments, w.id);
                    const isFixed = w.type === 'fixed';
                    return (
                      <View key={w.id} style={styles.card}>
                        <View style={styles.cardTop}>
                          <View style={styles.avatar}>
                            <Text style={styles.avatarText}>
                              {w.name.trim().charAt(0) || '؟'}
                            </Text>
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.name} numberOfLines={1}>
                              {w.name}
                            </Text>
                            <Text style={styles.role} numberOfLines={1}>
                              {w.role}
                            </Text>
                          </View>
                          <View
                            style={[
                              styles.badge,
                              isFixed ? styles.badgeFixed : styles.badgeDaily,
                            ]}
                          >
                            <Text
                              style={[
                                styles.badgeText,
                                { color: isFixed ? colors.primary : colors.warning },
                              ]}
                            >
                              {isFixed ? 'ثابت' : 'يومية'}
                            </Text>
                          </View>
                          <Pressable
                            onPress={() => openEditWorker(w)}
                            accessibilityRole="button"
                            accessibilityLabel={`تعديل ${w.name}`}
                            style={styles.iconBtn}
                          >
                            <Icon name="edit" size={18} color={colors.muted} />
                          </Pressable>
                        </View>

                        <View style={styles.cardInfo}>
                          <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>
                              {isFixed ? 'الراتب الشهري' : 'أجر اليوم'}
                            </Text>
                            <Text style={styles.infoValue}>
                              {w.amount > 0 ? fmtMoney(w.amount) : 'غير محدد'}
                            </Text>
                          </View>
                          <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>استلم هذا الشهر</Text>
                            <Text style={[styles.infoValue, paid > 0 && { color: colors.success }]}>
                              {fmtMoney(paid)}
                            </Text>
                          </View>
                          {last ? (
                            <Text style={styles.lastPaid}>آخر استلام: {dayLabel(last)}</Text>
                          ) : null}
                        </View>

                        <Button
                          label="تسجيل استلام"
                          icon="plus"
                          variant="primary"
                          onPress={() => openPay(w)}
                        />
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
        onPress={openAddWorker}
        accessibilityRole="button"
        accessibilityLabel="سجل موظف"
        style={({ pressed }) => [styles.fab, pressed && { opacity: 0.85 }]}
      >
        <Icon name="plus" size={28} color={colors.ink} strokeWidth={2.4} />
      </Pressable>

      <Sheet
        visible={formOpen}
        title={editId ? 'تعديل الموظف' : 'موظف جديد'}
        onClose={() => setFormOpen(false)}
        footer={
          <View style={{ gap: 10 }}>
            <Button label={editId ? 'حفظ التعديل' : 'حفظ الموظف'} onPress={saveWorker} />
            {editId ? (
              <Button
                label="حذف الموظف"
                variant="danger"
                onPress={() => {
                  const w = workers.find((x) => x.id === editId);
                  setFormOpen(false);
                  if (w) setDeleteWorkerTarget(w);
                }}
              />
            ) : null}
          </View>
        }
      >
        <Field
          label="الاسم"
          placeholder="مثال: محمد عبدالعظيم"
          value={name}
          onChangeText={setName}
          error={!!error && !name.trim()}
        />
        <View style={{ gap: 6 }}>
          <Field
            label="الفئة الوظيفية (الهيكل الوظيفي)"
            placeholder="مثال: مدير عام"
            value={role}
            onChangeText={setRole}
            error={!!error && name.trim().length > 0 && !role.trim()}
            hint="اكتب الفئة كما تحب أن تظهر في الهيكل الوظيفي"
          />
          <Text style={styles.label}>فئات شائعة</Text>
          <ChipRow options={JOB_CATEGORIES} value={role} onChange={setRole} />
        </View>
        <View style={{ gap: 6 }}>
          <Text style={styles.label}>نوع الاستلام</Text>
          <ChipRow
            options={TYPE_OPTIONS}
            value={workerType === 'fixed' ? 'ثابت' : 'يومية'}
            onChange={(v) => setWorkerType(v === 'ثابت' ? 'fixed' : 'daily')}
          />
          <Text style={styles.hint}>
            {workerType === 'fixed'
              ? 'يستلم راتب شهري ثابت.'
              : 'يستلم أجر يوم العمل، مثل أيام الصيانة.'}
          </Text>
        </View>
        <Field
          label={workerType === 'fixed' ? 'الراتب الشهري (ج.س)' : 'أجر اليوم (ج.س)'}
          placeholder="0"
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          inputMode="numeric"
        />
        {error ? <ErrorText>{error}</ErrorText> : null}
      </Sheet>

      <Sheet
        visible={!!payTarget}
        title={payTarget ? `استلام ${payTarget.worker.name}` : 'تسجيل استلام'}
        onClose={() => setPayTarget(null)}
        footer={<Button label="سجل الاستلام" onPress={savePay} />}
      >
        {payTarget ? (
          <View style={styles.paySummary}>
            <Text style={styles.paySummaryType}>
              {payTarget.worker.role} ·{' '}
              {payTarget.worker.type === 'fixed' ? 'ثابت · راتب شهري' : 'يومية · أجر يوم'}
              {payTarget.worker.amount > 0 ? ` · ${fmtMoney(payTarget.worker.amount)}` : ''}
            </Text>
            <Text style={styles.hint}>
              الاستلام يتسجل تلقائياً في المصاريف والخزينة تحت تصنيف{' '}
              {payTarget.worker.type === 'fixed' ? 'رواتب' : 'عمال يومية'}.
            </Text>
          </View>
        ) : null}
        <Field
          label="المبلغ (ج.س)"
          placeholder="0"
          value={payAmount}
          onChangeText={setPayAmount}
          keyboardType="numeric"
          inputMode="numeric"
        />
        <Field
          label="التاريخ"
          placeholder="2026-12-24"
          value={payDate}
          onChangeText={setPayDate}
          keyboardType="numbers-and-punctuation"
          hint="سنة-شهر-يوم"
        />
        <Field
          label="ملاحظة (اختياري)"
          placeholder="مثال: صيانة السبت"
          value={payNote}
          onChangeText={setPayNote}
          multiline
        />
        {payError ? <ErrorText>{payError}</ErrorText> : null}
      </Sheet>

      <ConfirmSheet
        visible={!!deleteWorkerTarget}
        title="حذف الموظف؟"
        message={
          deleteWorkerTarget
            ? `رح ينحذف "${deleteWorkerTarget.name}" من الهيكل الوظيفي. الدفعات السابقة تبقى في المصاريف والخزينة.`
            : ''
        }
        confirmLabel="احذف"
        onConfirm={() => {
          if (deleteWorkerTarget) onDeleteWorker(deleteWorkerTarget.id);
          setDeleteWorkerTarget(null);
        }}
        onClose={() => setDeleteWorkerTarget(null)}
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
  summaryRow: {
    flexDirection: 'row-reverse',
    gap: 10,
    marginTop: 16,
  },
  summaryMini: {
    flex: 1,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassLine,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 2,
  },
  summaryMiniLabel: {
    fontSize: 12,
    color: colors.onPrimaryMuted,
    textAlign: 'right',
  },
  summaryMiniValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.onPrimary,
    textAlign: 'right',
  },
  groupHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  groupTitleRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  groupIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'right',
  },
  groupCount: {
    minWidth: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  groupCountText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.muted,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    gap: 12,
    ...cardShadow,
  },
  cardTop: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.onPrimary,
  },
  name: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'right',
  },
  role: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'right',
    marginTop: 2,
  },
  badge: {
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badgeFixed: {
    backgroundColor: colors.primarySoft,
  },
  badgeDaily: {
    backgroundColor: colors.warningSoft,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  iconBtn: {
    width: 40,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  cardInfo: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 6,
  },
  infoRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: colors.muted,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.ink,
  },
  lastPaid: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'right',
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
  hint: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'right',
    lineHeight: 20,
  },
  paySummary: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    padding: 12,
    gap: 4,
  },
  paySummaryType: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryDark,
    textAlign: 'right',
    lineHeight: 22,
  },
});
