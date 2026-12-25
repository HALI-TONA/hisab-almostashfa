import { ReactNode, useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fullDateLabel, isValidISO, monthLabel, todayISO } from '../logic';
import { cardShadow, colors, radius, type } from '../theme';
import Icon, { IconName } from './Icon';

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'soft' | 'outline' | 'danger';
  icon?: IconName;
  disabled?: boolean;
}) {
  const bg =
    variant === 'primary'
      ? colors.primary
      : variant === 'soft'
        ? colors.primarySoft
        : variant === 'danger'
          ? colors.dangerSoft
          : colors.surface;
  const fg =
    variant === 'primary'
      ? colors.onPrimary
      : variant === 'danger'
        ? colors.danger
        : colors.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: bg,
          borderColor: variant === 'outline' ? colors.line : bg,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
        },
      ]}
    >
      {icon ? <Icon name={icon} size={20} color={fg} /> : null}
      <Text style={[styles.buttonText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function Field({
  label,
  error,
  hint,
  style,
  ...inputProps
}: {
  label: string;
  error?: boolean;
  hint?: string;
} & TextInputProps) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        placeholderTextColor="#A89583"
        {...inputProps}
        style={[styles.input, error && { borderColor: colors.danger }, style]}
      />
      {hint ? <Text style={styles.fieldHint}>{hint}</Text> : null}
    </View>
  );
}

export function SearchField({
  value,
  onChangeText,
  placeholder,
}: {
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <View style={styles.searchWrap}>
      <Icon name="search" size={18} color={colors.muted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder ?? 'ابحث بالاسم أو البيان'}
        placeholderTextColor="#A89583"
        style={styles.searchInput}
        textAlign="right"
        returnKeyType="search"
      />
      {value ? (
        <Pressable
          onPress={() => onChangeText('')}
          accessibilityRole="button"
          accessibilityLabel="مسح البحث"
          style={styles.searchClear}
        >
          <Icon name="close" size={15} color={colors.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

const WEEKDAYS = ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'];
const p2 = (n: number) => String(n).padStart(2, '0');

function CalendarModal({
  visible,
  value,
  allowEmpty,
  onPick,
  onClear,
  onClose,
}: {
  visible: boolean;
  value: string;
  allowEmpty?: boolean;
  onPick: (iso: string) => void;
  onClear?: () => void;
  onClose: () => void;
}) {
  const base = isValidISO(value) ? value : todayISO();
  const [cursor, setCursor] = useState(base.slice(0, 7));

  useEffect(() => {
    if (visible) setCursor((isValidISO(value) ? value : todayISO()).slice(0, 7));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const [y, m] = cursor.split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  // الأسبوع يبدأ من السبت (السبت في اليمين).
  const offset = (first.getDay() + 1) % 7;
  const daysInMonth = new Date(y, m, 0).getDate();
  const cells: (number | null)[] = [...Array(offset).fill(null)];
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  const today = todayISO();

  function shiftMonth(delta: number) {
    const dt = new Date(y, m - 1 + delta, 1);
    setCursor(`${dt.getFullYear()}-${p2(dt.getMonth() + 1)}`);
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.calRoot}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="إغلاق" />
        <View style={styles.calCard}>
          <View style={styles.calHeader}>
            <Pressable
              onPress={() => shiftMonth(1)}
              accessibilityRole="button"
              accessibilityLabel="الشهر التالي"
              style={styles.calNavBtn}
            >
              <Icon name="chevronLeft" size={20} color={colors.ink} />
            </Pressable>
            <Text style={styles.calTitle}>{monthLabel(cursor)}</Text>
            <Pressable
              onPress={() => shiftMonth(-1)}
              accessibilityRole="button"
              accessibilityLabel="الشهر السابق"
              style={styles.calNavBtn}
            >
              <Icon name="chevronRight" size={20} color={colors.ink} />
            </Pressable>
          </View>
          <View style={styles.calWeekRow}>
            {WEEKDAYS.map((w) => (
              <Text key={w} style={styles.calWeekday}>
                {w}
              </Text>
            ))}
          </View>
          {weeks.map((week, wi) => (
            <View key={wi} style={styles.calWeekRow}>
              {week.map((day, di) => {
                if (day === null) {
                  return <View key={di} style={styles.calCell} />;
                }
                const iso = `${y}-${p2(m)}-${p2(day)}`;
                const selected = iso === base;
                const isToday = iso === today;
                return (
                  <Pressable
                    key={di}
                    onPress={() => onPick(iso)}
                    accessibilityRole="button"
                    accessibilityLabel={`${day} ${monthLabel(cursor)}`}
                    accessibilityState={{ selected }}
                    style={styles.calCell}
                  >
                    <View
                      style={[
                        styles.calDay,
                        isToday && styles.calDayToday,
                        selected && styles.calDaySelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.calDayText,
                          isToday && { color: colors.accent, fontWeight: '700' },
                          selected && { color: colors.onPrimary, fontWeight: '800' },
                        ]}
                      >
                        {day}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ))}
          <View style={styles.calFooter}>
            <Pressable
              onPress={() => onPick(today)}
              accessibilityRole="button"
              style={styles.calFooterBtn}
            >
              <Text style={styles.calFooterText}>اليوم</Text>
            </Pressable>
            {allowEmpty && onClear ? (
              <Pressable
                onPress={onClear}
                accessibilityRole="button"
                style={styles.calFooterBtn}
              >
                <Text style={styles.calFooterText}>مسح التاريخ</Text>
              </Pressable>
            ) : null}
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              style={styles.calFooterBtn}
            >
              <Text style={[styles.calFooterText, { color: colors.muted }]}>إلغاء</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function DateField({
  label,
  value,
  onChange,
  hint,
  allowEmpty,
}: {
  label: string;
  value: string;
  onChange: (iso: string) => void;
  hint?: string;
  allowEmpty?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const valid = isValidISO(value);
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${valid ? fullDateLabel(value) : 'اختر التاريخ من التقويم'}`}
        style={({ pressed }) => [styles.dateBox, pressed && { opacity: 0.8 }]}
      >
        <Icon name="calendar" size={20} color={colors.accent} />
        <Text style={[styles.dateText, !valid && { color: '#A89583' }]}>
          {valid ? fullDateLabel(value) : 'اختر التاريخ من التقويم'}
        </Text>
      </Pressable>
      {hint ? <Text style={styles.fieldHint}>{hint}</Text> : null}
      <CalendarModal
        visible={open}
        value={value}
        allowEmpty={allowEmpty}
        onPick={(iso) => {
          onChange(iso);
          setOpen(false);
        }}
        onClear={() => {
          onChange('');
          setOpen(false);
        }}
        onClose={() => setOpen(false)}
      />
    </View>
  );
}

export function ChipRow({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <View style={styles.chipRow}>
      {options.map((opt) => {
        const active = opt === value;
        return (
          <Pressable
            key={opt}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(opt)}
            style={[
              styles.chip,
              active && { backgroundColor: colors.primary, borderColor: colors.primary },
            ]}
          >
            <Text style={[styles.chipText, active && { color: colors.onPrimary, fontWeight: '700' }]}>
              {opt}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: object }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionTitle({
  title,
  actionLabel,
  onAction,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionRow}>
      <Text style={type.section}>{title}</Text>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} hitSlop={8} style={styles.sectionAction}>
          <Text style={styles.sectionActionText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  actionLabel,
  onAction,
}: {
  icon: IconName;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Icon name={icon} size={28} color={colors.primary} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
      {actionLabel && onAction ? (
        <View style={{ marginTop: 16, alignSelf: 'stretch' }}>
          <Button label={actionLabel} onPress={onAction} variant="primary" />
        </View>
      ) : null}
    </View>
  );
}

export function Sheet({
  visible,
  title,
  onClose,
  children,
  footer,
}: {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.modalRoot} behavior="padding">
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="إغلاق" />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <View style={styles.handle} />
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>{title}</Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="إغلاق"
              style={styles.closeBtn}
            >
              <Icon name="close" size={22} color={colors.ink} />
            </Pressable>
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.sheetContent}
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
          {footer ? <View style={styles.sheetFooter}>{footer}</View> : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function ConfirmSheet({
  visible,
  title,
  message,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Sheet
      visible={visible}
      title={title}
      onClose={onClose}
      footer={
        <View style={styles.confirmBtns}>
          <View style={{ flex: 1 }}>
            <Button label={confirmLabel} onPress={onConfirm} variant="danger" />
          </View>
          <View style={{ flex: 1 }}>
            <Button label="رجوع" onPress={onClose} variant="outline" />
          </View>
        </View>
      }
    >
      <Text style={[type.body, { textAlign: 'right', lineHeight: 26 }]}>{message}</Text>
    </Sheet>
  );
}

export function ErrorText({ children }: { children: ReactNode }) {
  return (
    <View style={styles.errorBox}>
      <Icon name="alertCircle" size={18} color={colors.danger} />
      <Text style={styles.errorText}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
  },
  buttonText: {
    fontSize: 17,
    fontWeight: '700',
  },
  fieldWrap: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.muted,
    textAlign: 'right',
  },
  input: {
    minHeight: 54,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: '#FFFDF9',
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 17,
    color: colors.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  fieldHint: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'right',
    lineHeight: 20,
  },
  dateBox: {
    minHeight: 54,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: '#FFFDF9',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
  },
  dateText: {
    flex: 1,
    fontSize: 17,
    color: colors.ink,
    textAlign: 'right',
  },
  calRoot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  calCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#F8F0E6',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    gap: 4,
    ...cardShadow,
  },
  calHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  calNavBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  calTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'center',
  },
  calWeekRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  calWeekday: {
    flex: 1,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '600',
    color: colors.muted,
    paddingVertical: 4,
  },
  calCell: {
    flex: 1,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calDay: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calDayToday: {
    borderWidth: 1,
    borderColor: colors.accent,
  },
  calDaySelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    borderWidth: 1,
  },
  calDayText: {
    fontSize: 15,
    color: colors.ink,
  },
  calFooter: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  calFooterBtn: {
    minHeight: 44,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calFooterText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.accent,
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
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.ink,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    ...cardShadow,
  },
  sectionRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionAction: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  sectionActionText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.accent,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 36,
    paddingHorizontal: 24,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
    textAlign: 'center',
    marginBottom: 6,
  },
  emptyBody: {
    fontSize: 15,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 23,
  },
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(30,19,14,0.55)',
  },
  sheet: {
    backgroundColor: '#F8F0E6',
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    maxHeight: '100%',
    flexShrink: 1,
    paddingTop: 8,
  },
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#D3C2B1',
    marginBottom: 6,
  },
  sheetHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 6,
  },
  sheetTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: colors.ink,
  },
  closeBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: colors.surfaceAlt,
  },
  searchWrap: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    minHeight: 50,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: colors.ink,
    paddingVertical: 10,
  },
  searchClear: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceAlt,
  },
  sheetContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
    gap: 14,
  },
  sheetFooter: {
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 10,
  },
  confirmBtns: {
    flexDirection: 'row-reverse',
    gap: 10,
  },
  errorBox: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    color: colors.danger,
    textAlign: 'right',
  },
});
