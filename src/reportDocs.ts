import { REFUND_SOURCE } from './types';
import { Expense, Income } from './types';

// جداول التقرير المالي بنفس ترتيب المستند: جدول تبرعات وجدول مصروفات
// مع الرصيد التراكمي وإجماليات الفترة.

export function shortDate(iso: string): string {
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
}

export type PeriodSummary = {
  donations: number;
  refunds: number;
  expensesGross: number;
  expensesNet: number;
  balance: number;
  countIncome: number;
  countExpense: number;
};

const asc = (a: { date: string }, b: { date: string }) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0);

export function summarize(incomes: Income[], expenses: Expense[], monthKey?: string): PeriodSummary {
  const inPeriod = (date: string) => !monthKey || date.startsWith(monthKey);
  let donations = 0;
  let refunds = 0;
  let expensesGross = 0;
  let countIncome = 0;
  let countExpense = 0;
  for (const i of incomes) {
    if (!inPeriod(i.date)) continue;
    if (i.source === REFUND_SOURCE) {
      refunds += i.amount;
    } else {
      donations += i.amount;
      countIncome++;
    }
  }
  for (const e of expenses) {
    if (!inPeriod(e.date)) continue;
    expensesGross += e.amount;
    countExpense++;
  }
  const expensesNet = expensesGross - refunds;
  return {
    donations,
    refunds,
    expensesGross,
    expensesNet,
    balance: donations - expensesNet,
    countIncome,
    countExpense,
  };
}

export type IncomeLine = {
  key: string;
  date: string;
  name: string;
  source: string;
  amount: number;
  cumulative: number;
};

export type ExpenseLine = {
  key: string;
  date: string;
  title: string;
  category: string;
  amount: number;
  isRefund?: boolean;
};

// جدول الإيرادات: التبرعات فقط بالتاريخ القديم أولاً مع الرصيد التراكمي.
export function incomeLines(incomes: Income[], monthKey?: string): IncomeLine[] {
  const rows = incomes
    .filter((i) => i.source !== REFUND_SOURCE)
    .filter((i) => !monthKey || i.date.startsWith(monthKey))
    .sort(asc);
  let cum = 0;
  return rows.map((i) => {
    cum += i.amount;
    return {
      key: i.id,
      date: i.date,
      name: i.title,
      source: i.source,
      amount: i.amount,
      cumulative: cum,
    };
  });
}

// جدول المصروفات: المصاريف ثم المرتجعات كسطر سالب في الآخر (زي المستند).
export function expenseLines(incomes: Income[], expenses: Expense[], monthKey?: string): ExpenseLine[] {
  const rows: ExpenseLine[] = expenses
    .filter((e) => !monthKey || e.date.startsWith(monthKey))
    .sort(asc)
    .map((e) => ({
      key: e.id,
      date: e.date,
      title: e.title,
      category: e.category,
      amount: e.amount,
    }));
  const refunds: ExpenseLine[] = incomes
    .filter((i) => i.source === REFUND_SOURCE)
    .filter((i) => !monthKey || i.date.startsWith(monthKey))
    .sort(asc)
    .map((i) => ({
      key: `refund:${i.id}`,
      date: i.date,
      title: i.title,
      category: REFUND_SOURCE,
      amount: -i.amount,
      isRefund: true,
    }));
  return [...rows, ...refunds];
}

export type ReportDoc = {
  periodLabel: string;
  summary: PeriodSummary;
  income: IncomeLine[];
  expenses: ExpenseLine[];
};

export function buildReportDoc(
  incomes: Income[],
  expenses: Expense[],
  monthKey?: string,
  periodLabel = 'كل الفترة',
): ReportDoc {
  return {
    periodLabel,
    summary: summarize(incomes, expenses, monthKey),
    income: incomeLines(incomes, monthKey),
    expenses: expenseLines(incomes, expenses, monthKey),
  };
}

const csvCell = (v: string): string =>
  /[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;

// جدول نصي بفواصل الجدولة (Tab) للنسخ واللصق مباشرة في Excel أو Word.
export function reportTSV(doc: ReportDoc): string {
  const rows: string[][] = [];
  const s = doc.summary;
  rows.push([`التقرير المالي - ${doc.periodLabel}`]);
  rows.push([]);
  rows.push(['ملخص الفترة']);
  rows.push(['البيان', 'المبلغ']);
  rows.push(['إجمالي التبرعات', String(s.donations)]);
  if (s.refunds > 0) rows.push(['المرتجعات', String(s.refunds)]);
  rows.push(['صافي المصروفات', String(s.expensesNet)]);
  rows.push(['الرصيد المتبقي', String(s.balance)]);
  rows.push([]);
  rows.push(['جدول الإيرادات (التبرعات)']);
  rows.push(['م', 'التاريخ', 'المتبرع', 'القيمة', 'الرصيد التراكمي']);
  doc.income.forEach((l, idx) =>
    rows.push([String(idx + 1), shortDate(l.date), l.name, String(l.amount), String(l.cumulative)]),
  );
  rows.push(['', '', 'إجمالي التبرعات', String(s.donations), '']);
  rows.push([]);
  rows.push(['جدول المصروفات']);
  rows.push(['م', 'التاريخ', 'البيان', 'القيمة']);
  doc.expenses.forEach((l, idx) =>
    rows.push([String(idx + 1), shortDate(l.date), l.title, String(l.amount)]),
  );
  rows.push(['', '', 'إجمالي المصروفات قبل المرتجع', String(s.expensesGross)]);
  if (s.refunds > 0) rows.push(['', '', 'المرتجع', String(-s.refunds)]);
  rows.push(['', '', 'صافي المصروفات', String(s.expensesNet)]);
  return rows.map((r) => r.join('\t')).join('\r\n');
}

// ملف CSV بترميز UTF-8 مع BOM عشان Excel العربي يفتحه صاحي.
export function reportCSV(doc: ReportDoc): string {
  const rows: string[][] = [];
  const s = doc.summary;
  rows.push([`التقرير المالي - ${doc.periodLabel}`]);
  rows.push([]);
  rows.push(['ملخص الفترة']);
  rows.push(['البيان', 'المبلغ']);
  rows.push(['إجمالي التبرعات', String(s.donations)]);
  if (s.refunds > 0) rows.push(['المرتجعات', String(s.refunds)]);
  rows.push(['صافي المصروفات', String(s.expensesNet)]);
  rows.push(['الرصيد المتبقي', String(s.balance)]);
  rows.push([]);
  rows.push(['جدول الإيرادات (التبرعات)']);
  rows.push(['م', 'التاريخ', 'المتبرع', 'القيمة', 'الرصيد التراكمي']);
  doc.income.forEach((l, idx) =>
    rows.push([String(idx + 1), shortDate(l.date), l.name, String(l.amount), String(l.cumulative)]),
  );
  rows.push(['', '', 'إجمالي التبرعات', String(s.donations), '']);
  rows.push([]);
  rows.push(['جدول المصروفات']);
  rows.push(['م', 'التاريخ', 'البيان', 'القيمة']);
  doc.expenses.forEach((l, idx) =>
    rows.push([String(idx + 1), shortDate(l.date), l.title, String(l.amount)]),
  );
  rows.push(['', '', 'إجمالي المصروفات قبل المرتجع', String(s.expensesGross)]);
  if (s.refunds > 0) rows.push(['', '', 'المرتجع', String(-s.refunds)]);
  rows.push(['', '', 'صافي المصروفات', String(s.expensesNet)]);
  return '\uFEFF' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
}

const esc = (v: string): string =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const n = (v: number) => v.toLocaleString('en-US');

// ملف Word (HTML بامتداد .doc) بجدولين منسقين بالعربي RTL.
export function reportWordHTML(doc: ReportDoc): string {
  const s = doc.summary;
  const incomeRows = doc.income
    .map(
      (l, idx) =>
        `<tr><td>${idx + 1}</td><td>${esc(shortDate(l.date))}</td><td>${esc(l.name)}</td><td class="num">${n(l.amount)}</td><td class="num">${n(l.cumulative)}</td></tr>`,
    )
    .join('');
  const expenseRows = doc.expenses
    .map(
      (l, idx) =>
        `<tr${l.isRefund ? ' class="refund"' : ''}><td>${idx + 1}</td><td>${esc(shortDate(l.date))}</td><td>${esc(l.title)}</td><td class="num">${n(l.amount)}</td></tr>`,
    )
    .join('');
  return `\uFEFF<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" dir="rtl" lang="ar">
<head><meta charset="utf-8"><title>التقرير المالي</title>
<style>
body{font-family:"Traditional Arabic","Arial",sans-serif;direction:rtl;color:#2B1F18;}
h1{font-size:22pt;text-align:center;margin:0 0 4pt;}
h2{font-size:14pt;margin:16pt 0 6pt;color:#4A3529;}
.meta{text-align:center;color:#7E6B5E;font-size:12pt;margin-bottom:12pt;}
table{border-collapse:collapse;width:100%;margin-bottom:10pt;}
th,td{border:1px solid #B8A595;padding:6pt 8pt;font-size:11pt;text-align:right;}
th{background:#4A3529;color:#FFFFFF;font-weight:bold;}
tr:nth-child(even) td{background:#F8F0E6;}
.num{direction:ltr;text-align:left;white-space:nowrap;}
td.num,th.num{text-align:left;}
tr.total td{background:#EFE3D5;font-weight:bold;}
tr.refund td{background:#E2EFE6;font-weight:bold;}
.summary{width:60%;margin:0 auto 14pt;}
.summary td{font-size:12pt;}
</style></head>
<body>
<h1>التقرير المالي</h1>
<div class="meta">الفترة: ${esc(doc.periodLabel)}</div>
<table class="summary">
<tr><td>إجمالي التبرعات</td><td class="num">${n(s.donations)} ج.س</td></tr>
${s.refunds > 0 ? `<tr><td>المرتجعات</td><td class="num">${n(s.refunds)} ج.س</td></tr>` : ''}
<tr><td>صافي المصروفات (بعد خصم المرتجع)</td><td class="num">${n(s.expensesNet)} ج.س</td></tr>
<tr class="total"><td>الرصيد المتبقي</td><td class="num">${n(s.balance)} ج.س</td></tr>
</table>
<h2>أولاً: جدول الإيرادات (التبرعات)</h2>
<table>
<tr><th>م</th><th>التاريخ</th><th>المتبرع</th><th class="num">القيمة (ج.س)</th><th class="num">الرصيد التراكمي</th></tr>
${incomeRows}
<tr class="total"><td></td><td></td><td>إجمالي التبرعات</td><td class="num">${n(s.donations)}</td><td></td></tr>
</table>
<h2>ثانياً: جدول المصروفات</h2>
<table>
<tr><th>م</th><th>التاريخ</th><th>البيان</th><th class="num">القيمة (ج.س)</th></tr>
${expenseRows}
<tr class="total"><td></td><td></td><td>إجمالي المصروفات قبل المرتجع</td><td class="num">${n(s.expensesGross)}</td></tr>
${s.refunds > 0 ? `<tr class="refund"><td></td><td></td><td>المرتجع</td><td class="num">${n(-s.refunds)}</td></tr>` : ''}
<tr class="total"><td></td><td></td><td>صافي المصروفات</td><td class="num">${n(s.expensesNet)}</td></tr>
</table>
</body></html>`;
}
