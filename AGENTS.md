# Project guide

Mobile app for an accountant at a dermatology and venereology hospital (Arabic, RTL).
Built with Expo (React Native), runs on Android, iOS and web.

## Features (logic)

- **الإيرادات (Income):** tab that lists all incomes grouped by donor name (name, total, count)
  with every donation row (date, source, note, amount, edit, delete). Search by donor name or note.
  Hero card shows total income (تبرعات + مرتجعات), donor count and income count. FAB adds an income.
  Every income row has a pencil (تعديل) that opens the same form filled with its data.
- **الخزينة (Treasury):** balance = total donations minus net expenses.
  Incomes: title, source (تبرعات، مرتجع مصروف، خدمات، أخرى), amount (SDG), date, note.
  A refund (مرتجع مصروف) is recorded as an income and is subtracted from expenses
  (`totalExpenses = expensesGross - refunds`), so it returns to the balance and matches
  the financial document: تبرعات 35,235,000 − صافي مصروفات 26,054,607 = رصيد 9,180,393.
  Screen shows balance, total donations, total expenses (net), month donations and month
  expenses (net), filter chips, search field, and all transactions by day. Income rows
  can be edited or deleted.
- **التقرير (Report):** tab «التقرير» with the overall totals (تبرعات, صافي المصروفات, الرصيد),
  a period chip (كل الفترة or any month with data) with its summary (تبرعات, مرتجعات,
  صافي المصروفات, الرصيد), and two tables like the financial document:
  income table (تاريخ، المتبرع، القيمة، الرصيد التراكمي) and expense table
  (تاريخ، البيان، القيمة) with refund rows as negative lines and totals rows.
  Export: «نسخ الجدول» copies TSV (pastes into Excel/Word), «تصدير Excel» shares a UTF-8
  BOM CSV, «تصدير Word» shares an RTL HTML .doc (downloads on web). Logic in
  `src/reportDocs.ts`, sharing in `src/share.ts` (expo-clipboard, expo-sharing,
  expo-file-system).
- **المصاريف (Expenses):** title, amount (SDG), category, date, optional note.
  Categories: أدوية ومستلزمات، رواتب، عمال يومية، كهرباء وماء، إيجار، صيانة، نقل، أخرى.
- **المخزون (Inventory):** name, unit, quantity, unit price, minimum quantity, optional expiry date.
  Each item has three actions: توريد (stock in), صرف (stock out), تعديل (edit).
  Stock out cannot go below zero.
- **العمال والموظفين (Workers):** name, **الفئة الوظيفية** (job category in الهيكل الوظيفي,
  free text + common suggestions such as مدير عام، محاسب، ممرض), type (ثابت = monthly salary,
  يومية = daily wage), amount. Workers are grouped by job category on the screen.
  Every payment (استلام) is saved as an expense too: "رواتب" for fixed workers,
  "عمال يومية" for daily workers, with title `مرتب <name> - <month>` or `يومية <name>`.
  Deleting that expense (from المصاريف or الخزينة) also removes the payment record.
  Card shows amount received this month and last payment day.
- **الرئيسية (Home):** treasury balance, month income/expense, quick actions,
  inventory value, low-stock count and list (quantity <= min quantity), last 5 expenses.
  Shows the full budget (الميزانية الكاملة = sum of all months) with a button to
  "حسابات الشهر", and a button to "الإعدادات".
- **حسابات الشهر (Month Accounts):** screen reached from the home button "حسابات الشهر";
  lists every month with data (تبرعات, مصروفات, رصيد) and a total row named
  "الميزانية الكاملة".
- **الإعدادات (Settings):** reached from the home button "الإعدادات". Theme presets
  (brown/green/blue/purple/dark, applied on next launch), hospital name, currency,
  open report, JSON backup export, reset all data, and a list of suggested future
  improvements.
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
- `src/reportDocs.ts` — pure report builders: `summarize`, `incomeLines`, `expenseLines`,
  `reportTSV`, `reportCSV`, `reportWordHTML`. `src/share.ts` — copy text and share/download
  files (native share sheet on Android, browser download on web).
- `src/report.ts` — data of the attached financial report (24/12/2026): 60 donor incomes
  (source تبرعات, note متبرع, each with its date), one refund income (مرتجع مصروف),
  and 157 expense lines with dates. `useStore` loads it when the seed key version changes
  (AsyncStorage flag `hisab:seed:report-2026-12-v2`): seed ids replace the stored copies,
  user-added items stay. Bump the key version whenever `src/report.ts` rows change.
- `src/theme.ts` — colors, gradients, shadows, radius, type scale.
- `src/components/` — `ui.tsx` (Button, Field, SearchField, DateField + CalendarModal, ChipRow,
  Sheet, ConfirmSheet, EmptyState), `Icon.tsx` (SVG icons, no icon font — the preview proxy
  blocks font files), `TabBar.tsx` (7 tabs: الرئيسية، الخزينة، الإيرادات، المصاريف، المخزون، العمال، التقرير).
  `Sheet` uses `KeyboardAvoidingView behavior="padding"` on all platforms so the keyboard
  does not cover the form.
- `src/screens/` — `HomeScreen.tsx`, `TreasuryScreen.tsx`, `IncomeScreen.tsx`,
  `ExpensesScreen.tsx`, `InventoryScreen.tsx`, `WorkersScreen.tsx`, `ReportScreen.tsx`,
  `MonthAccountsScreen.tsx`, `SettingsScreen.tsx`. All date fields use
  `DateField` (Arabic calendar picker, week starts Saturday) instead of typing the date.
- `.github/workflows/android.yml` — builds an Android APK and updates the
  `android-latest` release asset `app-release.apk` on every push to `main` or manual run.
  It signs with a fixed key stored in the repository secret `ANDROID_KEYSTORE_BASE64`
  (store password `android`, alias `androiddebugkey`), then re-signs with apksigner using
  v1 + v2 + v3 schemes, so it installs on old and new phones and updates install over the
  old app. A backup of the key is at `~/hisab-release.keystore`. The APK keeps only
  `armeabi-v7a` and `arm64-v8a` (32-bit and 64-bit phones).
- The web build/Pages workflow was removed on request: the user wants the APK only.

## Skills

Installed in `.agents/skills/` (via `npx -y skills add <repo> -y`):

- `ui-ux-pro-max`, `brand`, `brand-guidelines`, `design`, `design-system`, `ui-styling`,
  `banner-design`, `slides`, `theme-factory` — design guidance.
- `impeccable` — craft floor, polish, critique.
- `frontend-design`, `mobile-native`, `mobile-ui-design` — UI and mobile rules.
- `webapp-testing`, `skill-creator` and other Anthropic example skills.
- `n8n-*` — n8n workflow skills (installed on request; not used by this app).
- Personas from `msitarzewski/agency-agents` are cloned in `.agents/agency-agents/`
  (the repo has no SKILL.md files, so the skills CLI could not install it).

Read `impeccable/reference/craft-floor.md` and
`ui-ux-pro-max/references/pro-rules.md` before UI work.

## Conventions

- UI is Arabic RTL. Use `flexDirection: 'row-reverse'` and `textAlign: 'right'`
  instead of `I18nManager`, so web and native look the same.
- Money strings start with U+200E (LRM) so the minus sign stays on the left.
- Touch targets are at least 44px. Body text is 16px or more.
- Run `npx tsc --noEmit` after changes.
- Dev server: `npx expo start --web --port 3000`.
