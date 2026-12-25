import { Expense, Income, REFUND_SOURCE, StockItem, StockMove, WorkerPayment } from './types';
import { getCurrencySymbol, isPrivacyMode } from './settings';

const AR_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

const pad = (n: number) => String(n).padStart(2, '0');

export function todayISO(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function isValidISO(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export function fmtMoney(n: number): string {
  if (isPrivacyMode()) return '••••';
  const sign = n < 0 ? '-' : '';
  return `\u200E${sign}${Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 2 })} ${getCurrencySymbol()}`;
}

export function fmtNumber(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export function monthLabel(iso: string): string {
  const [y, m] = iso.split('-').map(Number);
  return `${AR_MONTHS[m - 1]} ${y}`;
}

export function dayLabel(iso: string, now: Date = new Date()): string {
  const today = todayISO(now);
  if (iso === today) return 'اليوم';
  const y = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  if (iso === todayISO(y)) return 'أمس';
  const [, m, d] = iso.split('-').map(Number);
  return `${d} ${AR_MONTHS[m - 1]}`;
}

export function fullDateLabel(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${AR_MONTHS[m - 1]} ${y}`;
}

export function newId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

export function getFinance(
  expenses: Expense[],
  incomes: Income[],
  items: StockItem[],
  now: Date = new Date(),
) {
  const today = todayISO(now);
  const monthKey = today.slice(0, 7);
  let totalDonations = 0;
  let totalRefunds = 0;
  let totalExpensesGross = 0;
  let monthDonations = 0;
  let monthRefunds = 0;
  let monthExpensesGross = 0;
  let todayIncome = 0;
  let todayExpense = 0;

  // التبرعات والإيرادات العادية إيراد، والمرتجع مصروف يخصم من المصروفات.
  for (const i of incomes) {
    const inMonth = i.date.startsWith(monthKey);
    if (i.source === REFUND_SOURCE) {
      totalRefunds += i.amount;
      if (inMonth) monthRefunds += i.amount;
    } else {
      totalDonations += i.amount;
      if (inMonth) monthDonations += i.amount;
    }
    if (i.date === today) todayIncome += i.amount;
  }
  for (const e of expenses) {
    totalExpensesGross += e.amount;
    if (e.date.startsWith(monthKey)) monthExpensesGross += e.amount;
    if (e.date === today) todayExpense += e.amount;
  }
  const totalExpenses = totalExpensesGross - totalRefunds;
  const monthExpense = monthExpensesGross - monthRefunds;
  const monthIncome = monthDonations;
  const balance = totalDonations - totalExpenses;
  const inventoryValue = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
  const lowStock = items.filter((i) => i.quantity <= i.minQuantity);
  return {
    today,
    monthKey,
    balance,
    totalIncome: totalDonations + totalRefunds,
    totalDonations,
    totalRefunds,
    totalExpenses,
    totalExpensesGross,
    monthIncome,
    monthDonations,
    monthRefunds,
    monthExpense,
    monthExpensesGross,
    monthNet: monthIncome - monthExpense,
    todayIncome,
    todayExpense,
    inventoryValue,
    lowStock,
  };
}

export function groupExpensesByDate(expenses: Expense[]) {
  const sorted = [...expenses].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const groups: { date: string; total: number; items: Expense[] }[] = [];
  for (const e of sorted) {
    const last = groups[groups.length - 1];
    if (last && last.date === e.date) {
      last.items.push(e);
      last.total += e.amount;
    } else {
      groups.push({ date: e.date, total: e.amount, items: [e] });
    }
  }
  return groups;
}

export type Tx = {
  id: string;
  kind: 'in' | 'out';
  title: string;
  category: string;
  amount: number;
  date: string;
  note?: string;
};

// تطبيع النص العربي للبحث: يتجاهل التشكيل ويوحد الحروف المتشابهة.
export function normalizeSearch(s: string): string {
  return s
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim();
}

// البحث بكلمة أو أكثر: كل كلمة لازم تظهر في واحد من الحقول.
export function matchesSearch(query: string, parts: (string | undefined)[]): boolean {
  const words = normalizeSearch(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const hay = normalizeSearch(parts.filter(Boolean).join(' '));
  return words.every((w) => hay.includes(w));
}

export function listTransactions(expenses: Expense[], incomes: Income[]): Tx[] {
  const ins: Tx[] = incomes.map((i) => ({
    id: `in:${i.id}`,
    kind: 'in',
    title: i.title,
    category: i.source,
    amount: i.amount,
    date: i.date,
    note: i.note,
  }));
  const outs: Tx[] = expenses.map((e) => ({
    id: `out:${e.id}`,
    kind: 'out',
    title: e.title,
    category: e.category,
    amount: e.amount,
    date: e.date,
    note: e.note,
  }));
  return [...ins, ...outs].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function groupTransactions(txs: Tx[]) {
  const groups: { date: string; net: number; items: Tx[] }[] = [];
  for (const t of txs) {
    const last = groups[groups.length - 1];
    if (last && last.date === t.date) {
      last.items.push(t);
      last.net += t.kind === 'in' ? t.amount : -t.amount;
    } else {
      groups.push({
        date: t.date,
        net: t.kind === 'in' ? t.amount : -t.amount,
        items: [t],
      });
    }
  }
  return groups;
}

// تجميع الإيرادات باسم المتبرع: كل اسم بمبلغه الكلي وحركاته بالتاريخ.
export function groupIncomesByDonor(incomes: Income[]) {
  const map = new Map<string, { name: string; total: number; items: Income[] }>();
  for (const i of incomes) {
    const key = i.title.trim() || 'بدون اسم';
    const g = map.get(key);
    if (g) {
      g.total += i.amount;
      g.items.push(i);
    } else {
      map.set(key, { name: key, total: i.amount, items: [i] });
    }
  }
  return [...map.values()]
    .map((g) => ({
      ...g,
      items: [...g.items].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)),
    }))
    .sort((a, b) => b.total - a.total);
}

// الشهور اللي فيها حركات (YYYY-MM) من الأحدث للأقدم.
// تفكيك شهري: كل شهر مع تبرعاته ومرتجعاته ومصروفاته (قبل/بعد المرتجع) ورصيده.
export function monthlyBreakdown(incomes: Income[], expenses: Expense[]) {
  const months = dataMonths(incomes, expenses).slice().reverse(); // تصاعدي (الأقدم أولاً)
  return months.map((m) => {
    let donations = 0;
    let refunds = 0;
    let expensesGross = 0;
    for (const i of incomes) {
      if (!i.date.startsWith(m)) continue;
      if (i.source === REFUND_SOURCE) refunds += i.amount;
      else donations += i.amount;
    }
    for (const e of expenses) {
      if (e.date.startsWith(m)) expensesGross += e.amount;
    }
    const expensesNet = expensesGross - refunds;
    const balance = donations - expensesNet;
    return { month: m, donations, refunds, expensesGross, expensesNet, balance };
  });
}

export function dataMonths(incomes: Income[], expenses: Expense[]): string[] {
  const set = new Set<string>();
  for (const i of incomes) set.add(i.date.slice(0, 7));
  for (const e of expenses) set.add(e.date.slice(0, 7));
  return [...set].sort().reverse();
}

export function parseAmount(v: string): number {
  const n = Number(v.replace(/,/g, '').replace(/[^\d.]/g, ''));
  return Number.isFinite(n) ? n : NaN;
}

export function itemValue(i: StockItem): number {
  return i.quantity * i.unitPrice;
}

export function workerPaid(
  payments: WorkerPayment[],
  workerId: string,
  monthKey: string,
): number {
  return payments
    .filter((p) => p.workerId === workerId && p.date.startsWith(monthKey))
    .reduce((s, p) => s + p.amount, 0);
}

export function workerLastPaid(payments: WorkerPayment[], workerId: string): string | undefined {
  const dates = payments.filter((p) => p.workerId === workerId).map((p) => p.date);
  if (dates.length === 0) return undefined;
  return dates.sort().reverse()[0];
}

export function getSummary(expenses: Expense[], items: StockItem[], now: Date = new Date()) {
  const f = getFinance(expenses, [], items, now);
  return {
    today: f.today,
    monthTotal: f.monthExpense,
    todayTotal: f.todayExpense,
    inventoryValue: f.inventoryValue,
    lowStock: f.lowStock,
  };
}

export function recentMoves(moves: StockMove[], limit = 4): StockMove[] {
  return [...moves].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, limit);
}
