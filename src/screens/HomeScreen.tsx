import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon, { IconName } from '../components/Icon';
import { SectionTitle } from '../components/ui';
import { dayLabel, fmtMoney, getFinance, monthLabel, monthlyBreakdown } from '../logic';
import { cardShadow, colors, fabShadow, gradients, radius } from '../theme';
import { Expense, Income, StockItem } from '../types';

function QuickAction({
  icon,
  label,
  onPress,
  highlight,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  highlight?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.action, pressed && { opacity: 0.8 }]}
    >
      <View style={[styles.actionCircle, highlight && styles.actionCircleDark]}>
        <Icon
          name={icon}
          size={22}
          color={highlight ? colors.onPrimary : colors.ink}
          strokeWidth={2.2}
        />
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

export default function HomeScreen({
  expenses,
  incomes,
  items,
  workerCount,
  hospitalName,
  monthlyBudget,
  onOpenTreasury,
  onOpenExpenses,
  onOpenInventory,
  onOpenWorkers,
  onOpenMonths,
  onOpenSettings,
  onAddIncome,
  onAddExpense,
  onAddItem,
}: {
  expenses: Expense[];
  incomes: Income[];
  items: StockItem[];
  workerCount: number;
  hospitalName?: string;
  monthlyBudget?: number;
  onOpenTreasury: () => void;
  onOpenExpenses: () => void;
  onOpenInventory: () => void;
  onOpenWorkers: () => void;
  onOpenMonths: () => void;
  onOpenSettings: () => void;
  onAddIncome: () => void;
  onAddExpense: () => void;
  onAddItem: () => void;
}) {
  const insets = useSafeAreaInsets();
  const f = getFinance(expenses, incomes, items);
  const recent = [...expenses].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5);
  const low = f.lowStock.slice(0, 4);
  const months = monthlyBreakdown(incomes, expenses).slice(-6);
  const maxBar = Math.max(1, ...months.map((m) => Math.max(m.donations, m.expensesNet)));
  const expiring = items
    .filter((i) => i.expiryDate)
    .map((i) => {
      const days = Math.ceil((new Date(i.expiryDate!).getTime() - Date.now()) / 86400000);
      return { item: i, days };
    })
    .filter((x) => x.days <= 30)
    .sort((a, b) => a.days - b.days)
    .slice(0, 4);
  const budget = monthlyBudget && monthlyBudget > 0 ? monthlyBudget : 0;
  const budgetPct = budget > 0 ? Math.min(100, (f.monthExpense / budget) * 100) : 0;
  const budgetOver = budget > 0 && f.monthExpense > budget;

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingBottom: 20 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.wrap, { paddingTop: insets.top + 12 }]}>
        <View style={styles.topBar}>
          <View style={styles.userRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>ح</Text>
            </View>
            <View>
              <Text style={styles.hi}>أهلاً بك</Text>
              <Text style={styles.sub}>{hospitalName || 'حساب مستشفى الجلدية'}</Text>
            </View>
          </View>
          <View style={styles.monthPill}>
            <Icon name="calendar" size={14} color={colors.muted} />
            <Text style={styles.monthText}>{monthLabel(f.today)}</Text>
          </View>
        </View>

        <LinearGradient
          colors={gradients.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.heroGlowLarge} />
          <View style={styles.heroGlowSmall} />
          <Text style={styles.heroLabel}>رصيد الخزينة</Text>
          <Text style={styles.heroAmount} adjustsFontSizeToFit numberOfLines={1}>
            {fmtMoney(f.balance)}
          </Text>
          <View style={styles.heroRow}>
            <View style={styles.heroMini}>
              <Text style={styles.heroMiniLabel}>تبرعات الشهر</Text>
              <Text style={styles.heroMiniValue} adjustsFontSizeToFit numberOfLines={1}>
                {fmtMoney(f.monthIncome)}
              </Text>
            </View>
            <View style={styles.heroMini}>
              <Text style={styles.heroMiniLabel}>مصاريف الشهر</Text>
              <Text style={styles.heroMiniValue} adjustsFontSizeToFit numberOfLines={1}>
                {fmtMoney(f.monthExpense)}
              </Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.actionsCard}>
          <QuickAction icon="plus" label="سجل إيراد" onPress={onAddIncome} highlight />
          <QuickAction icon="minus" label="سجل مصروف" onPress={onAddExpense} />
          <QuickAction icon="users" label="العمال" onPress={onOpenWorkers} />
          <QuickAction icon="cube" label="المخزون" onPress={onOpenInventory} />
        </View>

        {budget > 0 ? (
          <View style={[styles.monthsCard, budgetOver && { borderColor: colors.danger, backgroundColor: colors.dangerSoft }]}>
            <View style={styles.monthsIcon}>
              <Icon name="wallet" size={20} color={budgetOver ? colors.danger : colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.monthsTitle}>ميزانية الشهر</Text>
              <Text style={styles.monthsBody}>
                {fmtMoney(f.monthExpense)} من {fmtMoney(budget)}
                {budgetOver ? ' · تجاوزت الميزانية' : ''}
              </Text>
              <View style={{ marginTop: 8, height: 8, borderRadius: 4, backgroundColor: colors.line, overflow: 'hidden' }}>
                <View
                  style={{
                    width: `${budgetPct}%`,
                    height: '100%',
                    backgroundColor: budgetOver ? colors.danger : colors.success,
                  }}
                />
              </View>
            </View>
          </View>
        ) : null}

        <Pressable
          onPress={onOpenMonths}
          accessibilityRole="button"
          accessibilityLabel="حسابات الشهر"
          style={({ pressed }) => [styles.monthsCard, pressed && { opacity: 0.85 }]}
        >
          <View style={styles.monthsIcon}>
            <Icon name="calendar" size={20} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.monthsTitle}>حسابات الشهر</Text>
            <Text style={styles.monthsBody}>إجمالي الإيرادات والمصروفات لكل شهر</Text>
          </View>
          <Icon name="chevronLeft" size={18} color={colors.muted} />
        </Pressable>

        <View style={styles.budgetCard}>
          <Text style={styles.budgetTitle}>الميزانية الكاملة</Text>
          <Text style={styles.budgetHint}>مجموع كل الشهور</Text>
          <View style={styles.budgetRow}>
            <View style={styles.budgetItem}>
              <Text style={styles.budgetLabel}>إجمالي التبرعات</Text>
              <Text style={styles.budgetValue} adjustsFontSizeToFit numberOfLines={1}>
                {fmtMoney(f.totalDonations)}
              </Text>
            </View>
            <View style={styles.budgetItem}>
              <Text style={styles.budgetLabel}>إجمالي المصروفات</Text>
              <Text style={styles.budgetValue} adjustsFontSizeToFit numberOfLines={1}>
                {fmtMoney(f.totalExpenses)}
              </Text>
            </View>
          </View>
          <View style={styles.budgetRow}>
            <View style={styles.budgetItem}> 
              <Text style={styles.budgetLabel}>الرصيد المتبقي</Text>
              <Text
                style={[styles.budgetValue, { color: colors.success }]}
                adjustsFontSizeToFit
                numberOfLines={1}
              >
                {fmtMoney(f.balance)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.statRow}>
          <Pressable
            onPress={onOpenInventory}
            accessibilityRole="button"
            style={({ pressed }) => [styles.statCard, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.statLabel}>قيمة المخزون المتبقي</Text>
            <Text style={styles.statValue} adjustsFontSizeToFit numberOfLines={1}>
              {fmtMoney(f.inventoryValue)}
            </Text>
            <Text style={styles.statHint}>{items.length} صنف مسجل</Text>
          </Pressable>

          <Pressable
            onPress={onOpenInventory}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.statCard,
              f.lowStock.length > 0 && styles.statCardWarn,
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={styles.statLabel}>أصناف ناقصة</Text>
            <Text style={[styles.statValue, f.lowStock.length > 0 && { color: colors.warning }]}>
              {f.lowStock.length}
            </Text>
            <Text style={styles.statHint}>
              {f.lowStock.length > 0 ? 'تحتاج توريد' : 'المخزون كافي'}
            </Text>
          </Pressable>
        </View>

        <Pressable
          onPress={onOpenSettings}
          accessibilityRole="button"
          accessibilityLabel="الإعدادات"
          style={({ pressed }) => [styles.monthsCard, pressed && { opacity: 0.85 }]}
        >
          <View style={styles.monthsIcon}>
            <Icon name="settings" size={20} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.monthsTitle}>الإعدادات</Text>
            <Text style={styles.monthsBody}>الألوان والاسم والعملة والنسخ الاحتياطي</Text>
          </View>
          <Icon name="chevronLeft" size={18} color={colors.muted} />
        </Pressable>

        <Pressable
          onPress={onOpenWorkers}
          accessibilityRole="button"
          style={({ pressed }) => [pressed && { opacity: 0.9 }]}
        >
          <LinearGradient
            colors={gradients.hero}
            start={{ x: 1, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.workersCard}
          >
            <View style={styles.workersIcon}>
              <Icon name="users" size={22} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.workersTitle}>العمال والمرتبات</Text>
              <Text style={styles.workersBody}>
                {workerCount > 0
                  ? `${workerCount} موظف في الهيكل الوظيفي · سجل الاستلامات`
                  : 'سجل الموظفين بالفئة الوظيفية والمرتبات واليومية'}
              </Text>
            </View>
          </LinearGradient>
        </Pressable>

        <View style={styles.budgetCard}>
          <Text style={styles.budgetTitle}>رسوم بيانية (آخر 6 شهور)</Text>
          <Text style={styles.budgetHint}>تبرعات (أخضر) ومصروفات (أحمر)</Text>
          <View style={{ flexDirection: 'row-reverse', alignItems: 'flex-end', gap: 8, height: 110, marginTop: 8 }}>
            {months.map((m) => {
              const hIn = (m.donations / maxBar) * 90;
              const hOut = (m.expensesNet / maxBar) * 90;
              return (
                <View key={m.month} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                  <View style={{ flexDirection: 'row-reverse', alignItems: 'flex-end', gap: 2, height: 90 }}>
                    <View style={{ width: 6, height: Math.max(2, hIn), backgroundColor: colors.success, borderRadius: 3 }} />
                    <View style={{ width: 6, height: Math.max(2, hOut), backgroundColor: colors.danger, borderRadius: 3 }} />
                  </View>
                  <Text style={{ fontSize: 9, color: colors.muted }}>{m.month.slice(5)}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {expiring.length > 0 ? (
          <View>
            <SectionTitle title="أدوية قريبة الانتهاء" actionLabel="المخزون" onAction={onOpenInventory} />
            <View style={styles.listCard}>
              {expiring.map(({ item, days }, idx) => (
                <View
                  key={item.id}
                  style={[styles.row, idx > 0 && { borderTopWidth: 1, borderTopColor: colors.line }]}
                >
                  <View style={styles.rowIconWarn}>
                    <Icon name="alert" size={16} color={colors.warning} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>{item.name}</Text>
                    <Text style={styles.rowSub}>
                      ينتهي خلال {days} يوم · {item.expiryDate}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {low.length > 0 ? (
          <View>
            <SectionTitle title="نواقص المخزون" actionLabel="المخزون" onAction={onOpenInventory} />
            <View style={styles.listCard}>
              {low.map((item, idx) => (
                <View
                  key={item.id}
                  style={[styles.row, idx > 0 && { borderTopWidth: 1, borderTopColor: colors.line }]}
                >
                  <View style={styles.rowIconWarn}>
                    <Icon name="alert" size={16} color={colors.warning} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>{item.name}</Text>
                    <Text style={styles.rowSub}>
                      المتوفر {item.quantity} {item.unit} · الحد الأدنى {item.minQuantity}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        <View>
          <SectionTitle title="آخر المصاريف" actionLabel="عرض الكل" onAction={onOpenExpenses} />
          {recent.length === 0 ? (
            <Pressable
              onPress={onAddExpense}
              accessibilityRole="button"
              style={({ pressed }) => [styles.emptyCard, pressed && { opacity: 0.85 }]}
            >
              <View style={styles.emptyIcon}>
                <Icon name="receipt" size={22} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.emptyTitle}>ما سجلت مصاريف بعد</Text>
                <Text style={styles.emptyBody}>اضغط هنا لتسجيل أول مصروف</Text>
              </View>
            </Pressable>
          ) : (
            <View style={styles.listCard}>
              {recent.map((e, idx) => (
                <View
                  key={e.id}
                  style={[styles.row, idx > 0 && { borderTopWidth: 1, borderTopColor: colors.line }]}
                >
                  <View style={styles.rowIcon}>
                    <Icon name="receipt" size={17} color={colors.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle} numberOfLines={1}>
                      {e.title}
                    </Text>
                    <Text style={styles.rowSub}>
                      {e.category} · {dayLabel(e.date)}
                    </Text>
                  </View>
                  <Text style={styles.amount}>{fmtMoney(e.amount)}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {items.length === 0 ? (
          <Pressable
            onPress={onAddItem}
            accessibilityRole="button"
            style={({ pressed }) => [styles.emptyCard, pressed && { opacity: 0.85 }]}
          >
            <View style={styles.emptyIcon}>
              <Icon name="cube" size={22} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.emptyTitle}>ابدأ بتسجيل أصناف المخزون</Text>
              <Text style={styles.emptyBody}>الأدوية والمستلزمات والكميات والأسعار</Text>
            </View>
          </Pressable>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 16,
    gap: 16,
  },
  topBar: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  userRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    flex: 1,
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
    color: colors.onPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  hi: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'right',
  },
  sub: {
    fontSize: 12,
    color: colors.muted,
    textAlign: 'right',
    marginTop: 1,
  },
  monthPill: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  monthText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.ink,
  },
  hero: {
    borderRadius: radius.xl,
    padding: 22,
    overflow: 'hidden',
    ...fabShadow,
  },
  heroGlowLarge: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(255,255,255,0.06)',
    top: -80,
    left: -50,
  },
  heroGlowSmall: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(233,201,155,0.12)',
    bottom: -40,
    right: -20,
  },
  heroLabel: {
    fontSize: 15,
    color: colors.onPrimaryMuted,
    textAlign: 'right',
  },
  heroAmount: {
    fontSize: 38,
    fontWeight: '800',
    color: colors.onPrimary,
    textAlign: 'right',
    marginTop: 2,
  },
  heroRow: {
    flexDirection: 'row-reverse',
    gap: 10,
    marginTop: 18,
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
    fontSize: 15,
    fontWeight: '700',
    color: colors.onPrimary,
    textAlign: 'right',
  },
  actionsCard: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 12,
    paddingVertical: 14,
    marginTop: -4,
    ...cardShadow,
  },
  monthsCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    minHeight: 64,
    ...cardShadow,
  },
  monthsIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthsTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'right',
  },
  monthsBody: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'right',
    marginTop: 2,
  },
  budgetCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    gap: 10,
    ...cardShadow,
  },
  budgetTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'right',
  },
  budgetHint: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'right',
    marginTop: -6,
  },
  budgetRow: {
    flexDirection: 'row-reverse',
    gap: 10,
  },
  budgetItem: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 2,
  },
  budgetLabel: {
    fontSize: 12,
    color: colors.muted,
    textAlign: 'right',
  },
  budgetValue: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'right',
  },
  action: {
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  actionCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionCircleDark: {
    backgroundColor: colors.primary,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.ink,
  },
  statRow: {
    flexDirection: 'row-reverse',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    gap: 4,
    ...cardShadow,
  },
  statCardWarn: {
    backgroundColor: colors.warningSoft,
    borderColor: '#EFD7B8',
  },
  statLabel: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'right',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'right',
  },
  statHint: {
    fontSize: 12,
    color: colors.muted,
    textAlign: 'right',
  },
  workersCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
    borderRadius: radius.lg,
    padding: 16,
    overflow: 'hidden',
  },
  workersIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  workersTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.onPrimary,
    textAlign: 'right',
  },
  workersBody: {
    fontSize: 13,
    color: colors.onPrimaryMuted,
    textAlign: 'right',
    marginTop: 2,
    lineHeight: 19,
  },
  listCard: {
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
    gap: 10,
    paddingVertical: 13,
    minHeight: 58,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconWarn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F6E2C8',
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
    fontSize: 15,
    fontWeight: '800',
    color: colors.ink,
  },
  emptyCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#D3C2B1',
    padding: 16,
  },
  emptyIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
    textAlign: 'right',
  },
  emptyBody: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'right',
    marginTop: 2,
  },
});
