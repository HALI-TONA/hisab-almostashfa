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
import { fmtMoney, fmtNumber, isValidISO, itemValue, todayISO } from '../logic';
import { ItemInput } from '../store';
import { cardShadow, colors, fabShadow, gradients, radius, type } from '../theme';
import { StockItem, UNITS } from '../types';

type FormState = {
  name: string;
  unit: string;
  quantity: string;
  unitPrice: string;
  minQuantity: string;
  expiryDate: string;
};

const emptyForm: FormState = {
  name: '',
  unit: UNITS[0],
  quantity: '',
  unitPrice: '',
  minQuantity: '',
  expiryDate: '',
};

export default function InventoryScreen({
  items,
  onAdd,
  onUpdate,
  onDelete,
  onMove,
  openAddSignal,
}: {
  items: StockItem[];
  onAdd: (input: ItemInput) => string | null;
  onUpdate: (id: string, input: ItemInput) => string | null;
  onDelete: (id: string) => void;
  onMove: (
    itemId: string,
    type: 'in' | 'out',
    quantity: string,
    date: string,
    note?: string,
  ) => string | null;
  openAddSignal: number;
}) {
  const insets = useSafeAreaInsets();
  const today = todayISO();
  const [filter, setFilter] = useState<'all' | 'low'>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<StockItem | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StockItem | null>(null);

  const [moveItem, setMoveItem] = useState<StockItem | null>(null);
  const [moveType, setMoveType] = useState<'in' | 'out'>('in');
  const [moveQty, setMoveQty] = useState('');
  const [moveDate, setMoveDate] = useState(today);
  const [moveNote, setMoveNote] = useState('');
  const [moveError, setMoveError] = useState<string | null>(null);

  useEffect(() => {
    if (openAddSignal > 0) openAdd();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openAddSignal]);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setFormOpen(true);
  }

  function openEdit(item: StockItem) {
    setEditing(item);
    setForm({
      name: item.name,
      unit: item.unit,
      quantity: String(item.quantity),
      unitPrice: String(item.unitPrice),
      minQuantity: String(item.minQuantity),
      expiryDate: item.expiryDate ?? '',
    });
    setError(null);
    setFormOpen(true);
  }

  function saveForm() {
    if (form.expiryDate && !isValidISO(form.expiryDate)) {
      setError('اكتب تاريخ الانتهاء بصيغة 2026-12-24 أو اتركه فاضي');
      return;
    }
    const err = editing ? onUpdate(editing.id, form) : onAdd(form);
    if (err) {
      setError(err);
      return;
    }
    setFormOpen(false);
  }

  function openMove(item: StockItem, type: 'in' | 'out') {
    setMoveItem(item);
    setMoveType(type);
    setMoveQty('');
    setMoveDate(today);
    setMoveNote('');
    setMoveError(null);
  }

  function saveMove() {
    if (!moveItem) return;
    if (!isValidISO(moveDate)) {
      setMoveError('اكتب التاريخ بصيغة 2026-12-24');
      return;
    }
    const err = onMove(moveItem.id, moveType, moveQty, moveDate, moveNote);
    if (err) {
      setMoveError(err);
      return;
    }
    setMoveItem(null);
  }

  const lowCount = items.filter((i) => i.quantity <= i.minQuantity).length;
  const visible = filter === 'low' ? items.filter((i) => i.quantity <= i.minQuantity) : items;
  const totalValue = items.reduce((s, i) => s + itemValue(i), 0);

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
        <Text style={type.large}>المخزون</Text>
        <Text style={styles.pageSub}>الأدوية والمستلزمات والمتبقي</Text>

        <LinearGradient
          colors={gradients.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.summaryCard}
        >
          <View style={styles.glow} />
          <Text style={styles.summaryLabel}>قيمة المخزون المتبقي</Text>
          <Text style={styles.summaryValue} adjustsFontSizeToFit numberOfLines={1}>
            {fmtMoney(totalValue)}
          </Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryMini}>
              <Text style={styles.summaryMiniLabel}>عدد الأصناف</Text>
              <Text style={styles.summaryMiniValue}>{items.length}</Text>
            </View>
            <View style={styles.summaryMini}>
              <Text style={styles.summaryMiniLabel}>أصناف ناقصة</Text>
              <Text style={styles.summaryMiniValue}>{lowCount}</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.filterRow}>
          <Pressable
            onPress={() => setFilter('all')}
            accessibilityRole="button"
            accessibilityState={{ selected: filter === 'all' }}
            style={[styles.filterChip, filter === 'all' && styles.filterChipActive]}
          >
            <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
              الكل ({items.length})
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setFilter('low')}
            accessibilityRole="button"
            accessibilityState={{ selected: filter === 'low' }}
            style={[styles.filterChip, filter === 'low' && styles.filterChipActive]}
          >
            <Text style={[styles.filterText, filter === 'low' && styles.filterTextActive]}>
              نواقص ({lowCount})
            </Text>
          </Pressable>
        </View>

        {visible.length === 0 ? (
          <View style={{ marginTop: 14 }}>
            {items.length === 0 ? (
              <EmptyState
                icon="cube"
                title="المخزون فاضي"
                body="سجل الأدوية والمستلزمات: الاسم والكمية والسعر والحد الأدنى."
                actionLabel="أضف صنف"
                onAction={openAdd}
              />
            ) : (
              <EmptyState
                icon="checkCircle"
                title="ما في نواقص"
                body="كل الأصناف كمياتها فوق الحد الأدنى."
              />
            )}
          </View>
        ) : (
          <View style={{ gap: 12, marginTop: 14 }}>
            {visible.map((item) => {
              const low = item.quantity <= item.minQuantity;
              return (
                <View key={item.id} style={styles.itemCard}>
                  <View style={styles.itemTop}>
                    <View style={styles.itemIcon}>
                      <Icon name="cube" size={20} color={colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemName}>{item.name}</Text>
                      <Text style={styles.itemSub}>
                        {fmtMoney(item.unitPrice)} / {item.unit} · القيمة {fmtMoney(itemValue(item))}
                      </Text>
                      {item.expiryDate ? (
                        <Text style={styles.itemSub}>ينتهي: {item.expiryDate}</Text>
                      ) : null}
                    </View>
                    <View style={[styles.qtyBadge, low && styles.qtyBadgeLow]}>
                      <Text style={[styles.qtyText, low && { color: colors.warning }]}>
                        {fmtNumber(item.quantity)} {item.unit}
                      </Text>
                      {low ? <Text style={styles.qtyHint}>ناقص</Text> : null}
                    </View>
                  </View>
                  <View style={styles.itemActions}>
                    <Pressable
                      onPress={() => openMove(item, 'in')}
                      accessibilityRole="button"
                      accessibilityLabel={`توريد ${item.name}`}
                      style={({ pressed }) => [
                        styles.actionBtn,
                        styles.actionBtnPrimary,
                        pressed && { opacity: 0.8 },
                      ]}
                    >
                      <Icon name="plus" size={17} color={colors.onPrimary} strokeWidth={2.4} />
                      <Text style={[styles.actionText, { color: colors.onPrimary }]}>توريد</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => openMove(item, 'out')}
                      accessibilityRole="button"
                      accessibilityLabel={`صرف ${item.name}`}
                      style={({ pressed }) => [styles.actionBtn, pressed && { opacity: 0.8 }]}
                    >
                      <Icon name="minus" size={17} color={colors.ink} />
                      <Text style={styles.actionText}>صرف</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => openEdit(item)}
                      accessibilityRole="button"
                      accessibilityLabel={`تعديل ${item.name}`}
                      style={({ pressed }) => [styles.actionBtn, pressed && { opacity: 0.8 }]}
                    >
                      <Icon name="edit" size={16} color={colors.ink} />
                      <Text style={styles.actionText}>تعديل</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      <Pressable
        onPress={openAdd}
        accessibilityRole="button"
        accessibilityLabel="أضف صنف"
        style={({ pressed }) => [styles.fab, pressed && { opacity: 0.85 }]}
      >
        <Icon name="plus" size={28} color={colors.ink} strokeWidth={2.4} />
      </Pressable>

      {/* Add / edit item */}
      <Sheet
        visible={formOpen}
        title={editing ? 'تعديل الصنف' : 'صنف جديد'}
        onClose={() => setFormOpen(false)}
        footer={
          <View style={{ gap: 10 }}>
            <Button label={editing ? 'حفظ التعديل' : 'أضف الصنف'} onPress={saveForm} />
            {editing ? (
              <Button
                label="حذف الصنف"
                variant="danger"
                icon="trash"
                onPress={() => {
                  const target = editing;
                  setFormOpen(false);
                  setDeleteTarget(target);
                }}
              />
            ) : null}
          </View>
        }
      >
        <Field label="اسم الصنف" placeholder="مثال: كريم مرطب" value={form.name} onChangeText={(v) => set('name', v)} />
        <View style={{ gap: 6 }}>
          <Field label="الوحدة" placeholder="علبة" value={form.unit} onChangeText={(v) => set('unit', v)} />
          <ChipRow options={UNITS} value={form.unit} onChange={(v) => set('unit', v)} />
        </View>
        <Field
          label="الكمية الحالية"
          placeholder="0"
          value={form.quantity}
          onChangeText={(v) => set('quantity', v)}
          keyboardType="numeric"
          inputMode="numeric"
        />
        <Field
          label="سعر الوحدة (ج.س)"
          placeholder="0"
          value={form.unitPrice}
          onChangeText={(v) => set('unitPrice', v)}
          keyboardType="numeric"
          inputMode="numeric"
        />
        <Field
          label="الحد الأدنى للتنبيه"
          placeholder="0"
          value={form.minQuantity}
          onChangeText={(v) => set('minQuantity', v)}
          keyboardType="numeric"
          inputMode="numeric"
          hint="لما الكمية توصل لهذا الرقم يظهر تنبيه ناقص"
        />
        <Field
          label="تاريخ الانتهاء (اختياري)"
          placeholder="2026-12-24"
          value={form.expiryDate}
          onChangeText={(v) => set('expiryDate', v)}
          keyboardType="numbers-and-punctuation"
          hint="سنة-شهر-يوم"
        />
        {error ? <ErrorText>{error}</ErrorText> : null}
      </Sheet>

      {/* Stock in / out */}
      <Sheet
        visible={!!moveItem}
        title={moveType === 'in' ? 'توريد للمخزون' : 'صرف من المخزون'}
        onClose={() => setMoveItem(null)}
        footer={
          <Button
            label={moveType === 'in' ? 'سجل التوريد' : 'سجل الصرف'}
            variant={moveType === 'in' ? 'primary' : 'soft'}
            onPress={saveMove}
          />
        }
      >
        {moveItem ? (
          <Text style={styles.moveInfo}>
            {moveItem.name} · المتوفر حالياً {fmtNumber(moveItem.quantity)} {moveItem.unit}
          </Text>
        ) : null}
        <View style={{ gap: 6 }}>
          <Text style={styles.label}>نوع الحركة</Text>
          <ChipRow
            options={['توريد', 'صرف']}
            value={moveType === 'in' ? 'توريد' : 'صرف'}
            onChange={(v) => setMoveType(v === 'توريد' ? 'in' : 'out')}
          />
        </View>
        <Field
          label="الكمية"
          placeholder="0"
          value={moveQty}
          onChangeText={setMoveQty}
          keyboardType="numeric"
          inputMode="numeric"
          autoFocus
        />
        <Field
          label="التاريخ"
          placeholder="2026-12-24"
          value={moveDate}
          onChangeText={setMoveDate}
          keyboardType="numbers-and-punctuation"
          hint="سنة-شهر-يوم"
        />
        <Field
          label="ملاحظة (اختياري)"
          placeholder={moveType === 'in' ? 'رقم الفاتورة أو المورد' : 'القسم أو الطبيب'}
          value={moveNote}
          onChangeText={setMoveNote}
        />
        {moveError ? <ErrorText>{moveError}</ErrorText> : null}
      </Sheet>

      <ConfirmSheet
        visible={!!deleteTarget}
        title="حذف الصنف؟"
        message={
          deleteTarget
            ? `رح ينحذف "${deleteTarget.name}" من المخزون مع كل حركاته. ما في رجوع.`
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
  filterRow: {
    flexDirection: 'row-reverse',
    gap: 8,
    marginTop: 14,
  },
  filterChip: {
    minHeight: 42,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.ink,
  },
  filterTextActive: {
    color: colors.onPrimary,
    fontWeight: '700',
  },
  itemCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    gap: 12,
    ...cardShadow,
  },
  itemTop: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: 10,
  },
  itemIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemName: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.ink,
    textAlign: 'right',
  },
  itemSub: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'right',
    marginTop: 3,
  },
  qtyBadge: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: 'center',
    minWidth: 76,
  },
  qtyBadgeLow: {
    backgroundColor: colors.warningSoft,
  },
  qtyText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.primary,
  },
  qtyHint: {
    fontSize: 12,
    color: colors.warning,
    marginTop: 1,
  },
  itemActions: {
    flexDirection: 'row-reverse',
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceAlt,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  actionBtnPrimary: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink,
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
  moveInfo: {
    fontSize: 15,
    color: colors.ink,
    textAlign: 'right',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
});
