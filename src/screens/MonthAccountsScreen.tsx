import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { fmtMoney, monthlyBreakdown } from '../logic';
import { colors, gradients } from '../theme';
import { LinearGradient } from 'expo-linear-gradient';
import Button from '../components/ui';
import Icon from '../components/Icon';

export default function MonthAccountsScreen({
  incomes,
  expenses,
  onClose,
}: {
  incomes: any[];
  expenses: any[];
  onClose: () => void;
}) {
  const rows = monthlyBreakdown(incomes, expenses);
  const fullBudget = rows.reduce((s, r) => s + r.balance, 0);
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Button onPress={onClose} style={styles.backBtn}>
          <Icon name="chevronRight" size={20} color={colors.primary} />
        </Button>
        <Text style={styles.title}>حسابات الشهر</Text>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.table}>
          <View style={[styles.row, styles.head]}>
            <Text style={[styles.cell, styles.headTxt, { flex: 1.2 }]}>الشهر</Text>
            <Text style={[styles.cell, styles.headTxt]}>تبرعات</Text>
            <Text style={[styles.cell, styles.headTxt]}>مصروفات</Text>
            <Text style={[styles.cell, styles.headTxt]}>رصيد</Text>
          </View>
          {rows.map((r) => (
            <View key={r.month} style={styles.row}>
              <Text style={[styles.cell, { flex: 1.2, color: colors.text }]}>{r.month}</Text>
              <Text style={[styles.cell, { color: colors.ok }]}>{fmtMoney(r.donations)}</Text>
              <Text style={[styles.cell, { color: colors.danger }]}>{fmtMoney(r.expensesNet)}</Text>
              <Text style={[styles.cell, { color: colors.text, fontWeight: '700' }]}>{fmtMoney(r.balance)}</Text>
            </View>
          ))}
          <View style={[styles.row, styles.totalRow]}>
            <Text style={[styles.cell, styles.totalTxt, { flex: 1.2 }]}>الميزانية الكاملة</Text>
            <Text style={styles.cell} />
            <Text style={styles.cell} />
            <Text style={[styles.cell, styles.totalTxt]}>{fmtMoney(fullBudget)}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10, marginBottom: 12 },
  backBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  title: { fontSize: 20, fontWeight: '700', color: colors.text },
  table: { backgroundColor: colors.surface, borderRadius: 14, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  row: { flexDirection: 'row-reverse', paddingVertical: 10, paddingHorizontal: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  head: { backgroundColor: colors.surface2 },
  headTxt: { fontWeight: '700', color: colors.textMuted, fontSize: 12 },
  cell: { flex: 1, fontSize: 12, textAlign: 'center', color: colors.textMuted },
  totalRow: { backgroundColor: colors.surface2 },
  totalTxt: { fontWeight: '800', color: colors.text },
});
