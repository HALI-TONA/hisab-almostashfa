import { StyleSheet, Text, View } from 'react-native';
import { fmtMoney } from '../logic';
import { colors, gradients } from '../theme';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from '../components/Icon';
import Button from '../components/ui';

export default function HomeScreen({
  expenses,
  incomes,
  items,
  workerCount,
  hospitalName,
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
  expenses: any[];
  incomes: any[];
  items: any[];
  workerCount: number;
  hospitalName: string;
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
  const totalIncome = incomes.reduce((s: number, i: any) => s + i.amount, 0);
  const totalExpense = expenses.reduce((s: number, e: any) => s + e.amount, 0);
  const balance = totalIncome - totalExpense;
  const lowStock = items.filter((i: any) => i.quantity <= i.minQuantity);
  const inventoryValue = items.reduce((s: number, i: any) => s + i.quantity * i.unitPrice, 0);
  const recent = [...expenses].sort((a: any, b: any) => (a.date < b.date ? 1 : -1)).slice(0, 5);
  const monthsTotal = incomes.reduce((s: number, i: any) => s + i.amount, 0) - expenses.reduce((s: number, e: any) => s + e.amount, 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{hospitalName}</Text>
        <Text style={styles.subtitle}>لوحة التحكم</Text>
      </View>

      <LinearGradient colors={gradients.hero as any} style={styles.hero}>
        <Text style={styles.heroLabel}>الرصيد (الخزينة)</Text>
        <Text style={styles.heroValue}>{fmtMoney(balance)}</Text>
        <View style={styles.heroRow}>
          <View style={styles.heroCell}>
            <Text style={styles.heroCellLabel}>إيرادات</Text>
            <Text style={styles.heroCellVal}>{fmtMoney(totalIncome)}</Text>
          </View>
          <View style={styles.heroCell}>
            <Text style={styles.heroCellLabel}>مصروفات</Text>
            <Text style={styles.heroCellVal}>{fmtMoney(totalExpense)}</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Full budget card */}
      <LinearGradient colors={gradients.hero as any} style={styles.budgetCard}>
        <Text style={styles.budgetLabel}>الميزانية الكاملة</Text>
        <Text style={styles.budgetValue}>{fmtMoney(monthsTotal)}</Text>
        <Text style={styles.budgetHint}>مجموع رصيد كل الشهور</Text>
      </LinearGradient>

      <View style={styles.quickRow}>
        <QuickBtn label="الخزينة" icon="wallet" onPress={onOpenTreasury} />
        <QuickBtn label="المصاريف" icon="receipt" onPress={onOpenExpenses} />
        <QuickBtn label="المخزون" icon="cube" onPress={onOpenInventory} />
        <QuickBtn label="العمال" icon="users" onPress={onOpenWorkers} />
      </View>

      <View style={styles.row2}>
        <SmallCard label="حسابات الشهر" icon="chart" value="عرض كل الشهور" onPress={onOpenMonths} />
        <SmallCard label="الإعدادات" icon="settings" value="ثيمات وخيارات" onPress={onOpenSettings} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>المخزون</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>قيمة المخزون</Text>
          <Text style={styles.infoVal}>{fmtMoney(inventoryValue)}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>نواقص ({lowStock.length})</Text>
          <Text style={styles.infoVal}>{lowStock.length > 0 ? lowStock.map((i: any) => i.name).join('، ') : 'لا يوجد'}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>آخر المصاريف</Text>
        {recent.length === 0 ? (
          <Text style={styles.empty}>لا توجد مصاريف بعد</Text>
        ) : (
          recent.map((e: any) => (
            <View key={e.id} style={styles.expenseRow}>
              <Text style={styles.expenseTitle}>{e.title}</Text>
              <Text style={styles.expenseAmt}>{fmtMoney(-e.amount)}</Text>
            </View>
          ))
        )}
      </View>
    </View>
  );
}

function QuickBtn({ label, icon, onPress }: { label: string; icon: any; onPress: () => void }) {
  return (
    <View style={styles.quickBtnWrap}>
      <Button onPress={onPress} style={styles.quickBtn}>
        <Icon name={icon} size={22} color={colors.primary} />
      </Button>
      <Text style={styles.quickLabel}>{label}</Text>
    </View>
  );
}

function SmallCard({ label, icon, value, onPress }: { label: string; icon: any; value: string; onPress: () => void }) {
  return (
    <Button onPress={onPress} style={styles.smallCard}>
      <Icon name={icon} size={20} color={colors.primary} />
      <View style={{ flex: 1 }}>
        <Text style={styles.smallCardLabel}>{label}</Text>
        <Text style={styles.smallCardValue}>{value}</Text>
      </View>
    </Button>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 120 },
  header: { marginBottom: 12 },
  title: { fontSize: 22, fontWeight: '700', color: colors.text, textAlign: 'right' },
  subtitle: { fontSize: 13, color: colors.textMuted, textAlign: 'right' },
  hero: { borderRadius: 22, padding: 18, marginBottom: 12 },
  heroLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 13, textAlign: 'right' },
  heroValue: { color: '#fff', fontSize: 26, fontWeight: '800', textAlign: 'right', marginVertical: 6 },
  heroRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', marginTop: 8 },
  heroCell: { alignItems: 'flex-end' },
  heroCellLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 12 },
  heroCellVal: { color: '#fff', fontSize: 15, fontWeight: '700' },
  budgetCard: { borderRadius: 18, padding: 14, marginBottom: 12 },
  budgetLabel: { color: 'rgba(255,255,255,0.85)', fontSize: 13, textAlign: 'right', fontWeight: '600' },
  budgetValue: { color: '#fff', fontSize: 22, fontWeight: '800', textAlign: 'right', marginVertical: 4 },
  budgetHint: { color: 'rgba(255,255,255,0.7)', fontSize: 11, textAlign: 'right' },
  quickRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', marginBottom: 12 },
  quickBtnWrap: { alignItems: 'center', width: '23%' },
  quickBtn: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  quickLabel: { fontSize: 12, color: colors.text, marginTop: 4, textAlign: 'center' },
  row2: { flexDirection: 'row-reverse', gap: 10, marginBottom: 12 },
  smallCard: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', gap: 10, padding: 12, borderRadius: 14, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  smallCardLabel: { fontSize: 14, fontWeight: '700', color: colors.text, textAlign: 'right' },
  smallCardValue: { fontSize: 11, color: colors.textMuted, textAlign: 'right' },
  section: { backgroundColor: colors.surface, borderRadius: 16, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: colors.border },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: colors.text, textAlign: 'right', marginBottom: 8 },
  infoRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', paddingVertical: 4 },
  infoLabel: { color: colors.textMuted, fontSize: 13 },
  infoVal: { color: colors.text, fontSize: 13, fontWeight: '600' },
  expenseRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: colors.border },
  expenseTitle: { color: colors.text, fontSize: 13 },
  expenseAmt: { color: colors.danger, fontSize: 13, fontWeight: '600' },
  empty: { color: colors.textMuted, fontSize: 13, textAlign: 'right' },
});
