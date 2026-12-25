import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import TabBar, { TabKey } from './src/components/TabBar';
import ExpensesScreen from './src/screens/ExpensesScreen';
import HomeScreen from './src/screens/HomeScreen';
import IncomeScreen from './src/screens/IncomeScreen';
import InventoryScreen from './src/screens/InventoryScreen';
import ReportScreen from './src/screens/ReportScreen';
import TreasuryScreen from './src/screens/TreasuryScreen';
import WorkersScreen from './src/screens/WorkersScreen';
import { useStore } from './src/store';
import { gradients } from './src/theme';

export default function App() {
  const store = useStore();
  const [tab, setTab] = useState<TabKey>('home');
  const [expenseSignal, setExpenseSignal] = useState(0);
  const [incomeSignal, setIncomeSignal] = useState(0);
  const [itemSignal, setItemSignal] = useState(0);
  const [workerSignal, setWorkerSignal] = useState(0);

  return (
    <SafeAreaProvider>
      <LinearGradient colors={gradients.bg} style={styles.root}>
        <StatusBar style="dark" />
        <View style={styles.screen}>
          {tab === 'home' ? (
            <HomeScreen
              expenses={store.expenses}
              incomes={store.incomes}
              items={store.items}
              workerCount={store.workers.length}
              onOpenTreasury={() => setTab('treasury')}
              onOpenExpenses={() => setTab('expenses')}
              onOpenInventory={() => setTab('inventory')}
              onOpenWorkers={() => setTab('workers')}
              onAddIncome={() => {
                setTab('income');
                setIncomeSignal((n) => n + 1);
              }}
              onAddExpense={() => {
                setTab('expenses');
                setExpenseSignal((n) => n + 1);
              }}
              onAddItem={() => {
                setTab('inventory');
                setItemSignal((n) => n + 1);
              }}
            />
          ) : null}
          {tab === 'treasury' ? (
            <TreasuryScreen
              expenses={store.expenses}
              incomes={store.incomes}
              onAdd={store.addIncome}
              onUpdateIncome={store.updateIncome}
              onDeleteIncome={store.deleteIncome}
              onDeleteExpense={store.deleteExpense}
              openAddSignal={incomeSignal}
            />
          ) : null}
          {tab === 'income' ? (
            <IncomeScreen
              incomes={store.incomes}
              onAdd={store.addIncome}
              onUpdateIncome={store.updateIncome}
              onDeleteIncome={store.deleteIncome}
              openAddSignal={incomeSignal}
            />
          ) : null}
          {tab === 'expenses' ? (
            <ExpensesScreen
              expenses={store.expenses}
              onAdd={store.addExpense}
              onDelete={store.deleteExpense}
              openAddSignal={expenseSignal}
            />
          ) : null}
          {tab === 'inventory' ? (
            <InventoryScreen
              items={store.items}
              onAdd={store.addItem}
              onUpdate={store.updateItem}
              onDelete={store.deleteItem}
              onMove={store.applyMove}
              openAddSignal={itemSignal}
            />
          ) : null}
          {tab === 'workers' ? (
            <WorkersScreen
              workers={store.workers}
              payments={store.payments}
              onAddWorker={store.addWorker}
              onUpdateWorker={store.updateWorker}
              onDeleteWorker={store.deleteWorker}
              onPayWorker={store.payWorker}
              openAddSignal={workerSignal}
            />
          ) : null}
          {tab === 'report' ? (
            <ReportScreen incomes={store.incomes} expenses={store.expenses} />
          ) : null}
        </View>
        <TabBar active={tab} onChange={setTab} />
      </LinearGradient>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  screen: {
    flex: 1,
  },
});
