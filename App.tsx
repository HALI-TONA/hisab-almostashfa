import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lazy, Suspense, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import TabBar, { TabKey } from './src/components/TabBar';
import { useStore } from './src/store';
import { gradients, initTheme } from './src/theme';
import { readSettings, AppSettings } from './src/settings';
import { setCurrencySymbol, setPrivacyMode } from './src/settings';

const HomeScreen = lazy(() => import('./src/screens/HomeScreen'));
const TreasuryScreen = lazy(() => import('./src/screens/TreasuryScreen'));
const IncomeScreen = lazy(() => import('./src/screens/IncomeScreen'));
const ExpensesScreen = lazy(() => import('./src/screens/ExpensesScreen'));
const InventoryScreen = lazy(() => import('./src/screens/InventoryScreen'));
const WorkersScreen = lazy(() => import('./src/screens/WorkersScreen'));
const ReportScreen = lazy(() => import('./src/screens/ReportScreen'));
const MonthAccountsScreen = lazy(() => import('./src/screens/MonthAccountsScreen'));
const SettingsScreen = lazy(() => import('./src/screens/SettingsScreen'));
const PinLockScreen = lazy(() => import('./src/screens/PinLockScreen'));

export default function App() {
  const store = useStore();
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<AppSettings>({
    theme: 'brown',
    hospitalName: 'حساب مستشفى الجلدية',
    currency: 'ج.س',
    monthlyBudget: 0,
    privacyMode: false,
    pin: '',
  });
  const [tab, setTab] = useState<TabKey>('home');
  const [expenseSignal, setExpenseSignal] = useState(0);
  const [incomeSignal, setIncomeSignal] = useState(0);
  const [itemSignal, setItemSignal] = useState(0);
  const [workerSignal, setWorkerSignal] = useState(0);
  const [showMonths, setShowMonths] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [unlocked, setUnlocked] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      const s = await readSettings();
      if (!alive) return;
      initTheme(s.theme);
      setCurrencySymbol(s.currency);
      setPrivacyMode(s.privacyMode);
      setSettings(s);
      setReady(true);
      setUnlocked(!s.pin);
    })();
    return () => {
      alive = false;
    };
  }, []);

  async function handleSettingsChange(next: Partial<AppSettings>) {
    const merged = { ...settings, ...next };
    setSettings(merged);
    if (next.theme) initTheme(next.theme);
    if (next.currency) setCurrencySymbol(next.currency);
    if (typeof next.privacyMode === 'boolean') setPrivacyMode(next.privacyMode);
    if (next.pin !== undefined) setUnlocked(!next.pin);
    // persist
    try {
      await AsyncStorage.setItem('hisab:settings', JSON.stringify(merged));
    } catch {}
  }

  async function handleResetData() {
    try {
      await AsyncStorage.multiRemove([
        'hisab:expenses',
        'hisab:items',
        'hisab:moves',
        'hisab:incomes',
        'hisab:workers',
        'hisab:payments',
        'hisab:seed:report-2026-12-v2',
      ]);
    } catch {}
    // force reload by reloading the page on web; native requires restart (note shown)
    if (typeof window !== 'undefined' && window.location) {
      window.location.reload();
    }
  }

  function handleRestoreData(data: any) {
    store.restoreBackup(data);
  }

  if (!ready) {
    return (
      <SafeAreaProvider>
        <LinearGradient colors={gradients.bg as any} style={styles.root} />
      </SafeAreaProvider>
    );
  }

  if (!unlocked) {
    return (
      <SafeAreaProvider>
        <Suspense fallback={null}>
          <PinLockScreen pin={settings.pin} onUnlock={() => setUnlocked(true)} />
        </Suspense>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <LinearGradient colors={gradients.bg as any} style={styles.root}>
        <StatusBar style="dark" />
        <View style={styles.screen}>
          <Suspense fallback={null}>
            {showSettings ? (
              <SettingsScreen
                settings={settings}
                onChange={handleSettingsChange}
                onClose={() => setShowSettings(false)}
                onOpenReport={() => {
                  setShowSettings(false);
                  setTab('report');
                }}
                onResetData={handleResetData}
                onRestoreData={handleRestoreData}
                incomes={store.incomes}
                expenses={store.expenses}
                items={store.items}
                moves={store.moves}
                workers={store.workers}
                payments={store.payments}
              />
            ) : showMonths ? (
              <MonthAccountsScreen
                incomes={store.incomes}
                expenses={store.expenses}
                onClose={() => setShowMonths(false)}
              />
            ) : (
              <>
                {tab === 'home' ? (
                  <HomeScreen
                    expenses={store.expenses}
                    incomes={store.incomes}
                    items={store.items}
                    workerCount={store.workers.length}
                    hospitalName={settings.hospitalName}
                    monthlyBudget={settings.monthlyBudget}
                    onOpenTreasury={() => setTab('treasury')}
                    onOpenExpenses={() => setTab('expenses')}
                    onOpenInventory={() => setTab('inventory')}
                    onOpenWorkers={() => setTab('workers')}
                    onOpenMonths={() => setShowMonths(true)}
                    onOpenSettings={() => setShowSettings(true)}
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
              </>
            )}
          </Suspense>
        </View>
        {!showSettings && !showMonths ? (
          <TabBar active={tab} onChange={setTab} />
        ) : null}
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
