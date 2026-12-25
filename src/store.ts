import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { monthLabel, newId, parseAmount, todayISO } from './logic';
import { REPORT_EXPENSES, REPORT_INCOMES, REPORT_SEED_KEY } from './report';
import { Expense, Income, StockItem, StockMove, Worker, WorkerPayment } from './types';

// بيانات التقرير تتحدث نسخة جديدة: أي حركة من التقرير القديم تنبدل بنسختها المصححة.
// الحركات اللي أضافها المستخدم ما تتغير.
function mergeSeed<T extends { id: string }>(current: T[], seed: T[]): T[] {
  const seedIds = new Set(seed.map((x) => x.id));
  const kept = current.filter((x) => !seedIds.has(x.id));
  return [...kept, ...seed];
}

const KEYS = {
  expenses: 'hisab:expenses',
  items: 'hisab:items',
  moves: 'hisab:moves',
  incomes: 'hisab:incomes',
  workers: 'hisab:workers',
  payments: 'hisab:payments',
};

async function readList<T>(key: string): Promise<T[]> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export type ExpenseInput = {
  title: string;
  category: string;
  amount: string;
  date: string;
  note?: string;
};

export type IncomeInput = {
  title: string;
  source: string;
  amount: string;
  date: string;
  note?: string;
};

export type WorkerInput = {
  name: string;
  role: string;
  type: 'fixed' | 'daily';
  amount: string;
};

export type ItemInput = {
  name: string;
  unit: string;
  quantity: string;
  unitPrice: string;
  minQuantity: string;
  expiryDate?: string;
};

export function useStore() {
  const [ready, setReady] = useState(false);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [items, setItems] = useState<StockItem[]>([]);
  const [moves, setMoves] = useState<StockMove[]>([]);
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [payments, setPayments] = useState<WorkerPayment[]>([]);

  useEffect(() => {
    let alive = true;
    (async () => {
      const [e, i, m, inc, w, p, seeded] = await Promise.all([
        readList<Expense>(KEYS.expenses),
        readList<StockItem>(KEYS.items),
        readList<StockMove>(KEYS.moves),
        readList<Income>(KEYS.incomes),
        readList<Worker>(KEYS.workers),
        readList<WorkerPayment>(KEYS.payments),
        AsyncStorage.getItem(REPORT_SEED_KEY),
      ]);
      if (!alive) return;
      // أول تشغيل بعد التحديث: نزل بيانات التقرير المالي مرة واحدة.
      if (!seeded) {
        setExpenses(mergeSeed(e, REPORT_EXPENSES));
        setIncomes(mergeSeed(inc, REPORT_INCOMES));
        AsyncStorage.setItem(REPORT_SEED_KEY, '1').catch(() => {});
      } else {
        setExpenses(e);
        setIncomes(inc);
      }
      setItems(i);
      setMoves(m);
      setWorkers(w);
      setPayments(p);
      setReady(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEYS.expenses, JSON.stringify(expenses)).catch(() => {});
  }, [expenses, ready]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEYS.items, JSON.stringify(items)).catch(() => {});
  }, [items, ready]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEYS.moves, JSON.stringify(moves)).catch(() => {});
  }, [moves, ready]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEYS.incomes, JSON.stringify(incomes)).catch(() => {});
  }, [incomes, ready]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEYS.workers, JSON.stringify(workers)).catch(() => {});
  }, [workers, ready]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEYS.payments, JSON.stringify(payments)).catch(() => {});
  }, [payments, ready]);

  const addExpense = useCallback((input: ExpenseInput): string | null => {
    const title = input.title.trim();
    const amount = parseAmount(input.amount);
    if (!title) return 'اكتب وصف المصروف';
    if (!(amount > 0)) return 'اكتب مبلغ صحيح أكبر من صفر';
    const expense: Expense = {
      id: newId(),
      title,
      category: input.category,
      amount,
      date: input.date,
      note: input.note?.trim() || undefined,
    };
    setExpenses((prev) => [expense, ...prev]);
    return null;
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    setPayments((prev) => prev.filter((p) => p.expenseId !== id));
  }, []);

  const addIncome = useCallback((input: IncomeInput): string | null => {
    const title = input.title.trim();
    const amount = parseAmount(input.amount);
    if (!title) return 'اكتب وصف الإيراد';
    if (!(amount > 0)) return 'اكتب مبلغ صحيح أكبر من صفر';
    const income: Income = {
      id: newId(),
      title,
      source: input.source,
      amount,
      date: input.date,
      note: input.note?.trim() || undefined,
    };
    setIncomes((prev) => [income, ...prev]);
    return null;
  }, []);

  const updateIncome = useCallback((id: string, input: IncomeInput): string | null => {
    const title = input.title.trim();
    const amount = parseAmount(input.amount);
    if (!title) return 'اكتب وصف الإيراد';
    if (!(amount > 0)) return 'اكتب مبلغ صحيح أكبر من صفر';
    setIncomes((prev) =>
      prev.map((i) =>
        i.id === id
          ? {
              ...i,
              title,
              source: input.source,
              amount,
              date: input.date,
              note: input.note?.trim() || undefined,
            }
          : i,
      ),
    );
    return null;
  }, []);

  const deleteIncome = useCallback((id: string) => {
    setIncomes((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const addItem = useCallback((input: ItemInput): string | null => {
    const name = input.name.trim();
    const quantity = parseAmount(input.quantity);
    const unitPrice = parseAmount(input.unitPrice);
    const minQuantity = input.minQuantity.trim() === '' ? 0 : parseAmount(input.minQuantity);
    if (!name) return 'اكتب اسم الصنف';
    if (!input.unit.trim()) return 'اكتب الوحدة (علبة، قطعة...)';
    if (!(quantity >= 0)) return 'اكتب كمية صحيحة';
    if (!(unitPrice >= 0)) return 'اكتب سعر صحيح';
    if (!(minQuantity >= 0)) return 'اكتب حد أدنى صحيح';
    const item: StockItem = {
      id: newId(),
      name,
      unit: input.unit.trim(),
      quantity,
      unitPrice,
      minQuantity,
      expiryDate: input.expiryDate?.trim() || undefined,
    };
    setItems((prev) => [item, ...prev]);
    return null;
  }, []);

  const updateItem = useCallback((id: string, input: ItemInput): string | null => {
    const name = input.name.trim();
    const quantity = parseAmount(input.quantity);
    const unitPrice = parseAmount(input.unitPrice);
    const minQuantity = input.minQuantity.trim() === '' ? 0 : parseAmount(input.minQuantity);
    if (!name) return 'اكتب اسم الصنف';
    if (!input.unit.trim()) return 'اكتب الوحدة (علبة، قطعة...)';
    if (!(quantity >= 0)) return 'اكتب كمية صحيحة';
    if (!(unitPrice >= 0)) return 'اكتب سعر صحيح';
    if (!(minQuantity >= 0)) return 'اكتب حد أدنى صحيح';
    setItems((prev) =>
      prev.map((i) =>
        i.id === id
          ? {
              ...i,
              name,
              unit: input.unit.trim(),
              quantity,
              unitPrice,
              minQuantity,
              expiryDate: input.expiryDate?.trim() || undefined,
            }
          : i,
      ),
    );
    return null;
  }, []);

  const deleteItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    setMoves((prev) => prev.filter((m) => m.itemId !== id));
  }, []);

  const applyMove = useCallback(
    (itemId: string, type: 'in' | 'out', quantity: string, date: string, note?: string): string | null => {
      const qty = parseAmount(quantity);
      if (!(qty > 0)) return 'اكتب كمية أكبر من صفر';
      const item = items.find((i) => i.id === itemId);
      if (!item) return 'الصنف غير موجود';
      if (type === 'out' && qty > item.quantity) {
        return `المتوفر ${item.quantity} ${item.unit} فقط`;
      }
      setItems((prev) =>
        prev.map((i) =>
          i.id === itemId ? { ...i, quantity: type === 'in' ? i.quantity + qty : i.quantity - qty } : i,
        ),
      );
      setMoves((prev) => [
        { id: newId(), itemId, itemName: item.name, type, quantity: qty, date, note: note?.trim() || undefined },
        ...prev,
      ]);
      return null;
    },
    [items],
  );

  const addWorker = useCallback((input: WorkerInput): string | null => {
    const name = input.name.trim();
    const role = input.role.trim();
    const amount = input.amount.trim() === '' ? 0 : parseAmount(input.amount);
    if (!name) return 'اكتب اسم الموظف';
    if (!role) return 'اكتب الفئة الوظيفية (مثال: مدير عام)';
    if (!(amount >= 0)) return 'اكتب مبلغ صحيح';
    const worker: Worker = { id: newId(), name, role, type: input.type, amount };
    setWorkers((prev) => [worker, ...prev]);
    return null;
  }, []);

  const updateWorker = useCallback((id: string, input: WorkerInput): string | null => {
    const name = input.name.trim();
    const role = input.role.trim();
    const amount = input.amount.trim() === '' ? 0 : parseAmount(input.amount);
    if (!name) return 'اكتب اسم الموظف';
    if (!role) return 'اكتب الفئة الوظيفية (مثال: مدير عام)';
    if (!(amount >= 0)) return 'اكتب مبلغ صحيح';
    setWorkers((prev) =>
      prev.map((w) => (w.id === id ? { ...w, name, role, type: input.type, amount } : w)),
    );
    return null;
  }, []);

  const deleteWorker = useCallback((id: string) => {
    setWorkers((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const payWorker = useCallback(
    (workerId: string, amountStr: string, date: string, note?: string): string | null => {
      const worker = workers.find((w) => w.id === workerId);
      if (!worker) return 'العامل غير موجود';
      const amount = parseAmount(amountStr);
      if (!(amount > 0)) return 'اكتب مبلغ صحيح أكبر من صفر';
      const isFixed = worker.type === 'fixed';
      const expenseId = newId();
      const paymentId = newId();
      const title = isFixed
        ? `مرتب ${worker.name} - ${monthLabel(date)}`
        : `يومية ${worker.name}`;
      const expense: Expense = {
        id: expenseId,
        title,
        category: isFixed ? 'رواتب' : 'عمال يومية',
        amount,
        date,
        note: note?.trim() || undefined,
      };
      const payment: WorkerPayment = {
        id: paymentId,
        workerId: worker.id,
        workerName: worker.name,
        amount,
        date,
        note: note?.trim() || undefined,
        expenseId,
      };
      setExpenses((prev) => [expense, ...prev]);
      setPayments((prev) => [payment, ...prev]);
      return null;
    },
    [workers],
  );

  const restoreBackup = useCallback((data: any) => {
    if (Array.isArray(data?.expenses)) setExpenses(data.expenses);
    if (Array.isArray(data?.items)) setItems(data.items);
    if (Array.isArray(data?.moves)) setMoves(data.moves);
    if (Array.isArray(data?.incomes)) setIncomes(data.incomes);
    if (Array.isArray(data?.workers)) setWorkers(data.workers);
    if (Array.isArray(data?.payments)) setPayments(data.payments);
  }, []);

  return {
    ready,
    expenses,
    items,
    moves,
    incomes,
    workers,
    payments,
    addExpense,
    deleteExpense,
    addIncome,
    updateIncome,
    deleteIncome,
    addItem,
    updateItem,
    deleteItem,
    applyMove,
    addWorker,
    updateWorker,
    deleteWorker,
    payWorker,
    restoreBackup,
    today: todayISO(),
  };
}
