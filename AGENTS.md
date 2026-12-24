# Project guide

Mobile app for an accountant at a dermatology and venereology hospital (Arabic, RTL).
Built with Expo (React Native), runs on Android, iOS and web.

## Features (logic)

- **الخزينة (Treasury):** balance = all incomes minus all expenses.
  Incomes: title, source (تبرعات، مرتجع مصروف، خدمات، أخرى), amount (SDG), date, note.
  A refund (مرتجع مصروف) is recorded as an income, so it returns to the balance.
  Screen shows balance, month income/expense, filter chips, and all transactions by day.
- **المصاريف (Expenses):** title, amount (SDG), category, date, optional note.
  Categories: أدوية ومستلزمات، رواتب، عمال يومية، كهرباء وماء، إيجار، صيانة، نقل، أخرى.
- **المخزون (Inventory):** name, unit, quantity, unit price, minimum quantity, optional expiry date.
  Each item has three actions: توريد (stock in), صرف (stock out), تعديل (edit).
  Stock out cannot go below zero.
- **العمال والموظفين (Workers):** name, الفئة الوظيفية (job category in الهيكل الوظيفي,
  free text + common suggestions such as مدير عام، محاسب، ممرض), type (ثابت = monthly salary,
  يومية = daily wage), amount. Workers are grouped by job category on the screen.
  Every payment (استلام) is saved as an expense too: "رواتب" for fixed workers,
  "عمال يومية" for daily workers, with title `مرتب <name> - <month>` or `يومية <name>`.
  Deleting that expense (from المصاريف or الخزينة) also removes the payment record.
  Card shows amount received this month and last payment day.
- **الرئيسية (Home):** treasury balance, month income/expense, quick actions,
  inventory value, low-stock count and list (quantity <= min quantity), last 5 expenses.
- Data is stored on the device with AsyncStorage (keys `hisab:*`). No backend.

## Design

Warm taupe/brown look, close to the reference screenshot: cream gradient background
(`expo-linear-gradient`), dark brown gradient hero cards, white round quick-action
buttons, pill chips and buttons, floating dark bottom tab bar with a white active bubble,
white circular FABs. Colors live in `src/theme.ts` (`colors`, `gradients`, `cardShadow`,
`fabShadow`).

## Code map

- `App.tsx` — root, gradient background, tab state, connects the store to the screens.
- `src/store.ts` — `useStore` hook: loading, saving and all data actions.
- `src/logic.ts` — pure helpers: money/date format, finance summary, grouping, worker totals.
- `src/types.ts` — data types and category/source/job/unit lists.
- `src/theme.ts` — colors, gradients, shadows, radius, type scale.
- `src/components/` — `ui.tsx` (Button, Field, ChipRow, Sheet, ConfirmSheet, EmptyState),
  `Icon.tsx` (SVG icons, no icon font), `TabBar.tsx` (5 tabs).
- `src/screens/` — `HomeScreen.tsx`, `TreasuryScreen.tsx`, `ExpensesScreen.tsx`,
  `InventoryScreen.tsx`, `WorkersScreen.tsx`.
- `.github/workflows/web.yml` — builds the web app and publishes it to GitHub Pages on
  every push to `main` or manual run.
- `.github/workflows/android.yml` — builds an Android APK and updates the
  `android-latest` release on every push to `main` or manual run.

## Conventions

- UI is Arabic RTL. Use `flexDirection: 'row-reverse'` and `textAlign: 'right'`
  instead of `I18nManager`, so web and native look the same.
- Money strings start with U+200E (LRM) so the minus sign stays on the left.
- Touch targets are at least 44px. Body text is 16px or more.
- Run `npx tsc --noEmit` after changes.
- Dev server: `npx expo start --web --port 3000`.
