export type Expense = {
  id: string;
  title: string;
  category: string;
  amount: number;
  date: string; // YYYY-MM-DD
  note?: string;
};

export type Income = {
  id: string;
  title: string;
  source: string;
  amount: number;
  date: string; // YYYY-MM-DD
  note?: string;
};

export type StockItem = {
  id: string;
  name: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  minQuantity: number;
  expiryDate?: string; // YYYY-MM-DD
};

export type StockMove = {
  id: string;
  itemId: string;
  itemName: string;
  type: 'in' | 'out';
  quantity: number;
  date: string; // YYYY-MM-DD
  note?: string;
};

export type Worker = {
  id: string;
  name: string;
  role: string; // الفئة الوظيفية في الهيكل الوظيفي، مثال: مدير عام
  type: 'fixed' | 'daily';
  amount: number; // monthly salary for fixed, daily wage for daily
};

export type WorkerPayment = {
  id: string;
  workerId: string;
  workerName: string;
  amount: number;
  date: string; // YYYY-MM-DD
  note?: string;
  expenseId: string;
};

export const EXPENSE_CATEGORIES = [
  'أدوية ومستلزمات',
  'رواتب',
  'عمال يومية',
  'كهرباء وماء',
  'إيجار',
  'صيانة',
  'نقل',
  'أخرى',
];

export const INCOME_SOURCES = ['تبرعات', 'مرتجع مصروف', 'خدمات', 'أخرى'];

// المرتجع مصروف: يقلل المصروفات الكلية في التقرير (نفس شكل المستند المالي).
export const REFUND_SOURCE = 'مرتجع مصروف';

export const JOB_CATEGORIES = [
  'مدير عام',
  'مدير مالي',
  'محاسب',
  'طبيب جلدية',
  'طبيب تناسلية',
  'ممرض',
  'فني مختبر',
  'صيدلي',
  'إداري',
  'عامل',
  'سباك',
  'كهربائي',
  'نجار',
  'دهان',
];

export const WORKER_ROLES = JOB_CATEGORIES;

export const UNITS = ['علبة', 'قطعة', 'أنبوب', 'زجاجة', 'كيس'];
