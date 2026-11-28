# FinNote — Design System & UI Guidelines

> Mobile-first personal finance application · Soft Lavender Minimalist Glassmorphism

**Version:** 1.0  
**Platform:** Responsive web app (mobile-first)  
**Language:** Bahasa Indonesia  
**Currency:** IDR (Rp)  
**Scope:** Authentication, dashboard, transactions, categories, reports, and profile.

---

## 1. Design direction

FinNote helps users record income and expenses and understand their financial balance without complicated navigation. The design should feel like a thoughtfully designed native mobile app rather than a generic dashboard or an AI-generated template.

### Visual identity

- Soft Minimalist Glassmorphism in light mode.
- Pastel lavender, off-white surfaces, and dark readable text.
- Selective frosted glass: use it on the balance card, floating bottom navigation, and modal overlays only.
- Subtle neumorphic depth through restrained shadows, not low-contrast embossed controls.
- Generous whitespace, clear hierarchy, rounded shapes, and simple outline icons.
- One dominant action per screen; secondary actions should remain visually quiet.

### Avoid

- Heavy gradients on every element, excessive glow, neon colors, 3D decoration, or large background illustrations.
- Nested cards, borders around every list item, decorative badges, redundant headings, and unnecessary charts.
- Tiny text, ambiguous icons without labels, low-contrast glass, and oversized headers.
- Unnecessary features such as AI financial advice, bank synchronization, budgets, or investment tracking unless agreed separately by the team.

## 2. Design tokens

### Color palette

| Token | Hex | Usage |
| --- | --- | --- |
| `background` | `#F7F6FC` | Main screen background |
| `surface` | `#FFFFFF` | Forms, sheets, content surfaces |
| `lavender-soft` | `#EAE6FA` | Selected states and subtle background areas |
| `lavender-medium` | `#D1C6F5` | Balance card and soft accents |
| `primary` | `#967BE5` | Decorative accents and chart highlights |
| `primary-action` | `#7355C7` | Primary button, active navigation |
| `text-primary` | `#19182D` | Headings, amounts, primary labels |
| `text-secondary` | `#626278` | Supporting text and readable labels |
| `text-muted` | `#838398` | Nonessential decorative text only; verify contrast |
| `border` | `#E3DFEF` | Subtle dividers and field outlines |
| `income` | `#16A36C` | Income icon / decorative accent |
| `income-text` | `#08784F` | Income amounts and text |
| `income-soft` | `#E8F7EF` | Income icon background |
| `expense` | `#E64D65` | Expense icon / decorative accent |
| `expense-text` | `#B72E48` | Expense amounts and text |
| `expense-soft` | `#FDECEF` | Expense icon background |
| `focus` | `#7355C7` | Visible keyboard focus outline |

Use a restrained background gradient (`#F7F6FC` → `#EAE6FA`) only when it supports the visual hierarchy. The primary button uses solid `#7355C7` by default; a very subtle dark-purple gradient is optional. Normal text must meet WCAG AA contrast (at least 4.5:1), large text and meaningful UI boundaries at least 3:1. Verify against the final composited glass surface.

### Typography

**Font:** Plus Jakarta Sans. Fallback: Inter, system-ui, sans-serif.

| Role | Size / line height | Weight |
| --- | --- | --- |
| Screen title | 26 / 34 px | 700 |
| Balance amount | 32 / 40 px | 700 |
| Section title | 18 / 26 px | 600 |
| Body | 14 / 22 px | 400 |
| Button / label | 14 / 20 px | 600 |
| Transaction amount | 14–16 / 22 px | 600 |
| Caption / metadata | 12 / 18 px | 400–500 |
| Bottom navigation label | 11–12 / 16 px | 500–600 |

Use tabular numbers for monetary values. Keep headings short and avoid uppercase paragraphs. Use sentence case consistently.

### Spacing and shape

- Base spacing scale: `4, 8, 12, 16, 20, 24, 32, 40, 48px`.
- Mobile page horizontal padding: 20px (16px on very narrow screens).
- Section gap: 24px; related content gap: 8–12px.
- Card radius: 20–24px; input and button radius: 14–16px; sheets: 24px top corners.
- Minimum touch target: 44 × 44px; primary button height: 52px.
- Icons: Lucide outline, typically 20–24px, consistent 1.75–2px stroke.
- Soft shadow: `0 8px 24px rgba(49, 35, 91, 0.07)`.
- Glass blur: 12–20px (default 16px); use a mostly opaque fallback when unsupported.

## 3. Navigation & information architecture

Use a floating bottom navigation with four labeled destinations and a prominent central add action. Keep the order consistent across the authenticated main screens.

| Order | Label | Lucide icon | Route / action |
| --- | --- | --- | --- |
| 1 | Beranda | `house` | `/dashboard` |
| 2 | Transaksi | `arrow-left-right` | `/transactions` |
| 3 | Tambah | `plus` | Open add transaction sheet or `/transactions/new` |
| 4 | Laporan | `chart-no-axes-combined` | `/reports` |
| 5 | Profil | `user-round` | `/profile` |

Kategori is accessible from Profil → Kelola kategori and from the category picker in the transaction form. It does not require a sixth bottom-navigation item. Show both icons and text labels. Mark the current tab visually and with `aria-current`. Hide the navigation on authentication and full-screen forms to keep the user focused.

Place the navigation above the bottom safe area; reserve enough content padding so it never covers the last transaction. On desktop, adapt the same navigation hierarchy into a sidebar instead of stretching a mobile layout across the viewport.

## 4. Screen specifications

### 4.1 Splash / Welcome — Member 1

- Centered simple wallet logo and FinNote wordmark.
- Short description: “Catat, kelola, dan pantau keuanganmu dengan mudah.”
- One primary button: `Mulai` → login.
- Quiet lavender gradient with minimal abstract shape (optional).
- No forced delay, unnecessary carousel, or repeated onboarding for returning users.

### 4.2 Login and registration — Member 1

- Login: email, password, show/hide password, `Masuk`, and link `Daftar akun`.
- Registration: name, email, password, confirmation, `Daftar`.
- Persistent visible field labels; inline validation; clear loading state.
- Password reset or Google login may appear only if the team implements them end-to-end; these are not required baseline features.
- Successful login opens dashboard. Never store or display raw passwords.

### 4.3 Dashboard — Member 2

Content order from top to bottom:

1. Greeting and short subtitle.
2. Main lavender balance card: `Saldo saat ini`, large amount, optional eye toggle.
3. Two compact summaries: `Pemasukan` and `Pengeluaran` for the current month.
4. `Transaksi terbaru` with `Lihat semua` and the latest 3–5 records.
5. Floating bottom navigation with add transaction action.

Balance = all recorded income minus all recorded expenses. Monthly income and expense summaries use the same clearly indicated period. Do not add a chart to the default dashboard; detailed charts belong on Laporan. Sample amounts in designs are fictional.

### 4.4 Transaction history — Member 3

- Heading `Transaksi`, search action, optional date filter.
- Segmented filter: `Semua | Pemasukan | Pengeluaran`.
- Group records by date, newest first.
- Each record: category icon, description or category name, time/date, signed amount.
- A tap opens details with `Edit transaksi` and `Hapus transaksi` actions.
- Confirm deletion and refresh dashboard and report totals after successful changes.
- Empty result: “Belum ada transaksi” with `Tambah transaksi`, or “Tidak ada hasil” when filtering.

### 4.5 Add / edit transaction — Member 3

Prefer a bottom sheet for quick entry on mobile; use a full-screen form if the keyboard leaves too little space. Use the same form for edit.

Content order:

1. `Tambah transaksi` / `Edit transaksi` and close or back action.
2. Segmented control: `Pengeluaran | Pemasukan` (default Pengeluaran for new entries).
3. Large amount input with Rp prefix and numeric keyboard.
4. Category selector filtered by transaction type.
5. Date picker, default today for new entries.
6. Optional note.
7. Full-width primary button: `Simpan transaksi`.

Amount must be positive; category and date are required. Store a positive numeric amount with a separate transaction type. Format thousands separators for display without changing the numeric value. Preserve entered data on recoverable errors. Disable duplicate submission while saving. Show a concise success message and refresh affected screens.

### 4.6 Category management — Member 4

- Title `Kategori` and action `Tambah kategori`.
- Tabs: `Pengeluaran | Pemasukan`.
- Simple list with icon, category name, and chevron.
- Add/edit form: name, type, icon, and optional color from a preset palette.
- Expense examples: Makanan & Minuman, Transportasi, Belanja, Kebutuhan Rumah, Hiburan, Lainnya.
- Income examples: Gaji, Uang Jajan, Freelance, Lainnya.
- If a category is referenced by transactions, prevent deleting it or offer an explicit reassignment flow. Never silently delete related transactions.

### 4.7 Reports & analytics — Member 5

- Heading `Laporan` with clearly labeled period filter (default this month).
- Compact income and expense summary with selected-period totals.
- One donut chart for expense breakdown by category; show total expenses in the center.
- Category breakdown: name, amount, percentage. The list must be readable without relying on chart colors.
- Optional second chart for income versus expenses by month; keep below the fold or behind a simple view selector.
- Secondary action `Unduh CSV` for the selected report period.
- Handle zero expense / no data without dividing by zero or rendering a misleading donut.

### 4.8 Profile & settings — Member 1

- Simple avatar, name, and email.
- Menu: `Edit profil`, `Kelola kategori`, `Keluar`.
- `Ubah kata sandi` is optional if supported by backend.
- Confirm logout when appropriate; use red text for destructive actions.
- No decorative account tiers or notification settings unless implemented.

## 5. Shared component library

All members use shared components; avoid duplicating colors, spacing, or component styles across pages.

| Component | Usage / variants |
| --- | --- |
| `AppShell` | Responsive layout, safe area, navigation |
| `PageHeader` | Page title, optional subtitle and labeled action |
| `BottomNav` | Four destinations plus central add action |
| `BalanceCard` | Main glass card, optional privacy toggle |
| `SummaryCard` | Income / expense summary |
| `Button` | Primary, secondary, ghost, destructive; disabled/loading |
| `IconButton` | Accessible name, focus and pressed states |
| `TextField` / `AmountField` | Label, value, helper, error, disabled |
| `SegmentedControl` | Transaction type and simple view filters |
| `TransactionRow` | Icon, label, date, signed amount |
| `CategoryRow` | Icon, label, optional chevron |
| `CategoryPicker` | Select existing category; link to management |
| `PeriodPicker` | Month / date range filter |
| `DonutChart` | Expense composition plus accessible data list |
| `BottomSheet` / `Dialog` | Forms, confirmations, focus management |
| `EmptyState` / `Skeleton` | No data, loading, recoverable error |
| `Toast` | Brief success/error feedback; live region |

## 6. Responsive behavior

- Reference mobile frame: **390 × 844px** (CSS viewport), not a fixed rendering size.
- Support 320px-wide screens without horizontal scrolling. At narrow widths, stack summaries when amounts would overflow.
- Mobile: single-column reading flow, bottom navigation, full-width primary actions.
- Tablet (768px+): wider content, optional two-column summaries.
- Desktop (1024px+): sidebar, content max width around 1120px, two-column dashboard only if useful.
- Use flexible widths, safe-area insets, and content-driven heights. Avoid fixed-height forms, absolute positioning for content, and layout shifts when validation appears.

## 7. Interaction & motion

| Interaction | Behavior | Duration |
| --- | --- | --- |
| Button press | Slight scale (0.98) or background change | 100–150ms |
| Tab selection | Smooth indicator / color change | 180–220ms |
| Sheet open / close | Short translate and fade | 220–280ms |
| Screen transition | Subtle fade, no elaborate page animation | 150–220ms |
| Save success | Toast with concise message | 2–4s display |

Respect `prefers-reduced-motion`. Keep forms usable with the on-screen keyboard. Dialogs trap focus, close via Escape when appropriate, and return focus to their trigger. Provide visible focus indicators and support keyboard navigation. Never make animations delay important actions.

## 8. Implementation starter (CSS)

```css
:root {
  color-scheme: light;
  --bg: #f7f6fc;
  --surface: #fff;
  --lavender: #eae6fa;
  --lavender-medium: #d1c6f5;
  --accent: #967be5;
  --primary: #7355c7;
  --text: #19182d;
  --text-secondary: #626278;
  --border: #e3dfef;
  --income: #08784f;
  --income-soft: #e8f7ef;
  --expense: #b72e48;
  --expense-soft: #fdecef;
  --radius-card: 24px;
  --radius-control: 16px;
  --space-page: 20px;
  --shadow-soft: 0 8px 24px rgba(49, 35, 91, .07);
  font-family: 'Plus Jakarta Sans', Inter, system-ui, sans-serif;
  background: var(--bg);
  color: var(--text);
}
* { box-sizing: border-box; }
body { margin: 0; }
button, input, select, textarea { font: inherit; }
button { min-height: 44px; }
:focus-visible { outline: 2px solid var(--primary); outline-offset: 3px; }
.page { padding: 24px var(--space-page) calc(112px + env(safe-area-inset-bottom, 0px)); }
.card { background: var(--surface); border-radius: var(--radius-card); padding: 20px; }
.glass {
  background: #faf9fe;
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-soft);
}
@supports (backdrop-filter: blur(16px)) {
  .glass { background: rgba(255, 255, 255, .78); backdrop-filter: blur(16px); }
}
.balance-card {
  background: linear-gradient(135deg, #eae6fa, #d1c6f5);
  border-radius: var(--radius-card);
  padding: 24px;
  box-shadow: var(--shadow-soft);
}
.amount { font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
.btn-primary {
  width: 100%; min-height: 52px; border: 0;
  border-radius: var(--radius-control); background: var(--primary);
  color: white; font-weight: 600; padding: 12px 20px;
  transition: transform 140ms ease, opacity 140ms ease;
}
.btn-primary:active { transform: scale(.98); }
.btn-primary:disabled { opacity: .55; cursor: not-allowed; }
.bottom-nav {
  position: fixed; z-index: 10; left: 16px; right: 16px;
  bottom: calc(12px + env(safe-area-inset-bottom, 0px));
  display: grid; grid-template-columns: repeat(5, minmax(0, 1fr));
  align-items: center; padding: 8px; min-height: 68px;
}
@media (max-width: 360px) { :root { --space-page: 16px; } }
@media (min-width: 1024px) { .bottom-nav { display: none; } /* Render desktop sidebar instead. */ }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; }
}
```

The CSS is a starter, not a complete application. Import or self-host the font separately. If React + TypeScript and Tailwind CSS are selected, map these tokens into the shared stylesheet or Tailwind theme and build reusable components.

## 9. Data display and UI states

- Format money with `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })`.
- Show `+` for income and `−` for expenses in transaction rows, not only color.
- Show dates in Indonesian (e.g. `28 Nov 2026`). Use a consistent application timezone policy.
- Do not display sample numbers when an API returns no data. Use `Rp0` for confirmed empty totals and a skeleton while loading.
- All data screens support loading, empty, success, error, and retry states.
- Do not expose another user's data; server-side authorization is mandatory for private resources.
- Do not rely on a chart alone for financial values; always provide readable numeric summaries.

## 10. Team ownership and delivery

| Member | Module | Baseline deliverables |
| --- | --- | --- |
| 1 | Authentication & User | Register, login, logout, profile editing; welcome and profile UI |
| 2 | Dashboard | Balance, income summary, expense summary, recent transactions |
| 3 | Transaction | Create income, create expense, edit, delete; history and details UI |
| 4 | Category | List, add, edit, delete with safe handling of references |
| 5 | Report | Income/expense chart, category breakdown, period filter, CSV export |

Each member owns the UI, relevant API integration/backend, validation, and tests for their module. Agree on shared types, API contracts, and database relationships before implementation. Dashboard and report modules consume the same transaction data, so totals must remain consistent after edits or deletions.

## 11. Acceptance checklist

- [ ] All screens use the shared tokens, font, icon style, and spacing scale.
- [ ] Mobile navigation has consistent labels and a central add action.
- [ ] Dashboard communicates balance and recent activity without unnecessary charts.
- [ ] A user can record a transaction without navigating through unrelated screens.
- [ ] Forms have labels, validation, clear errors, and loading feedback.
- [ ] All financial values are readable and correctly formatted in IDR.
- [ ] Income and expense are distinguishable without color alone.
- [ ] Every interactive control has a meaningful action and accessible label.
- [ ] No horizontal overflow at 320px; bottom navigation does not overlap content.
- [ ] Keyboard, focus, contrast, reduced motion, and touch targets are checked.
- [ ] Empty, loading, and error states are implemented.
- [ ] Sample data, decorative placeholders, and unimplemented buttons are removed before release.
- [ ] All five modules are integrated and tested against the same API/database.

## 12. Design decisions and scope notes

This design specification is based on the agreed light lavender mobile mockup. Colors and exact spacing are proposed design tokens, not pixel measurements of the mockup. The navigation is simplified and labeled, category management is routed through profile and transaction entry, and glass effects are limited to improve usability. Google login, password reset, and optional settings are excluded from the baseline unless implemented. The app name FinNote is a working title and may be changed by the team. The original assignment focuses on Transaction API, Category API, and Report API; Authentication and Dashboard are proposed extensions for the five-person division of work.
