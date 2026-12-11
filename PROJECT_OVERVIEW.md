# Fund Evde: Project Overview

> **Purpose of this file.** A single source of truth for humans and AI agents.
> Read this first; you should not need to open every source file to understand the system.
> **Keep it updated**: add an entry to [Changelog](#13-changelog) whenever behaviour, data model or infrastructure changes.

| | |
|---|---|
| **App** | Fund Evde, a personal finance tracker (installable PWA) |
| **Live** | https://fund-evde.vercel.app |
| **Repo** | https://github.com/mortalprotagonist/fund-evde (branch `main`) |
| **Owner** | mortalprotagonist |
| **Last reviewed** | 2026-12-11 |
- **2026-12-11 (later)**: Category budget cards now use two icon buttons (list: Activity filtered to the category this month via `/activity?category=<name>`; pencil: edit limit), replacing the detail sheet. Deleting a category in Settings now also removes its monthly budget and shows what is affected (entry count and total stay in history; the budget is removed). There is no category rename in the app (only add and delete). Removed unused `ComingSoon.jsx` and `BudgetDetailSheet.jsx`.

---

## 1. What the app does

Two tools in one app, reached from the bottom tabs (Home = this month at a glance, Activity = one page: summary, categories and every entry, People = debts, Plan = upcoming bills and category budgets; Settings opens from the menu or the last tab slot when People is off):

1. **Expense tracker** – log expenses and income ("credits"), organise by category/source, set a monthly limit, see any period (week, month, year, custom) in Activity and Insights (category donut, bars, comparison with the previous period), and export CSV.
2. **Debt tracker** – track money lent to / borrowed from people ("who owes whom"). Each person has a running balance, a transaction history, and a "settle up" flow.

Extras: Settings (categories, sources, password reset, delete account), dark mode, in-app smart notifications (budget warnings, daily reminder, streaks), optional web push via OneSignal, CSV export, installable/offline-capable PWA.

Currency is hard-coded to INR (₹) and the locale is `en-IN` for dates in CSV exports.

---

## 2. Tech stack

| Layer | Choice | Notes |
|---|---|---|
| UI | React 19 (JSX, no TypeScript) | Function components + hooks only |
| Build | Vite 8 | `npm run dev / build / preview / lint` |
| Styling | Tailwind CSS 4 (`@tailwindcss/postcss`) + `lucide-react` icons | Dark mode via `dark` class on `<html>`; palette is indigo → violet |
| Routing | `react-router-dom` 7 | `BrowserRouter` (needs SPA rewrite, see `vercel.json`) |
| Charts | `recharts` 3 | One donut (`PieChart`) on Insights; the bars are plain HTML |
| Auth | Firebase Authentication | Email + password only |
| Database | Cloud Firestore | Client SDK direct from browser; no custom server |
| Push | OneSignal Web SDK v16 (`react-onesignal`) | Optional, user-initiated |
| PWA | `vite-plugin-pwa` (Workbox `generateSW`) | See [§9](#9-pwa--offline) |
| Hosting | Vercel (auto-deploy from GitHub) | Analytics via `@vercel/analytics` |

There is **no backend server, no API routes and no environment variables**; all config is committed (Firebase web config is public by design).

---

## 3. Repository layout

```
.
├── index.html                  # HTML shell + PWA / iOS meta tags
├── vite.config.js              # Vite + PWA manifest + Workbox config
├── vercel.json                 # SPA rewrite + sw.js/manifest cache headers
├── tailwind.config.js          # Tailwind (v4 mostly CSS-driven; see src/index.css)
├── postcss.config.js
├── eslint.config.js
├── .npmrc                      # legacy-peer-deps=true
├── start.bat                   # Windows helper to run dev server
├── PROJECT_OVERVIEW.md         # ← this file
├── public/
│   ├── logo.svg, favicon.svg   # Brand mark (indigo→violet "F" + gold coin)
│   ├── favicon-32x32.png
│   ├── apple-touch-icon.png    # 180×180, full-bleed (iOS rounds it)
│   ├── pwa-192x192.png         # "any" icon (rounded)
│   ├── pwa-512x512.png         # "any" icon (rounded)
│   ├── pwa-maskable-512x512.png# "maskable" icon (full-bleed, glyph in safe zone)
│   └── OneSignalSDKWorker.js   # legacy worker file, kept so old subscribers don't 404
├── tests/                      # Vitest: recurring, categoryBudgets, quickAdd/people/homeStats basics, demo data integrity (`npm test`)
├── vitest.config.js
├── docs/                       # PRODUCT_PLAN.md, TEST_SCENARIOS.md (manual checklist, uses the demo data)
└── src/
    ├── main.jsx                # React root (StrictMode)
    ├── App.jsx                 # Providers, routes, ProtectedRoute, <Analytics/>
    ├── index.css               # Tailwind import, Inter font, dark variant
    ├── firebase/config.js      # Firebase init; exports `auth`, `db` (persistent cache)
    ├── context/AuthContext.jsx # Auth state + login/register/logout
    ├── hooks/
    │   ├── useFirestore.js     # usePeople, useTransactions  (debt tracker)
    │   ├── useExpenses.js      # useExpenses, useIncomes, useCategories,
    │   │                       #   useIncomeSources, useBudgets (expense tracker)
    │   ├── useCategoryBudgets.js # monthly limit per category (setBudget by category name, delete)
    │   ├── useRecurring.js     # recurring bills: rules, advance on Paid, auto-add when due
    │   ├── useSettings.js      # per-person preferences doc (lendBorrow, hideAmounts, usage)
    │   └── useNotifications.js # derives in-app notification messages (pure/memoised)
    ├── lib/demoData.js         # Pure: builds ~360 sample expenses + people, bills, budgets, edge cases (all `demo: true`); used only by local Developer tools
    ├── lib/demoSeed.js         # Writes / removes the demo documents in Firestore (imported dynamically, dev builds only)
    ├── lib/categoryBudgets.js  # Pure: budgetRows (spent/left/over/pct/state), budgetSummary, needsAttention, monthSpendByCategory
    ├── lib/recurring.js        # Pure: nextOccurrence (incl. one-time), dueOccurrences, dueLabel, dueSoon, totalDue (bill dates)
    ├── lib/install.js          # Install-app support: catches `beforeinstallprompt`, iOS detection, useInstall()
    ├── lib/oneSignal.js        # OneSignal init / permission / subscribe helpers
    ├── lib/toast.js            # Event-based toast API: toast.info/success/error(...)
    ├── lib/exportCsv.js        # exportExpenseCSV / exportDebtCSV
    ├── lib/quickAdd.js         # Pure helpers: local dates, usage sorting, recentRepeats, amount cleaning, formatInr / compactInr
    ├── lib/homeStats.js        # Pure: homeStats (spent/left/over, streak, week bars, upcoming), recentEntries, greeting
    ├── lib/insights.js         # Pure: totals, previous/comparable window, categoryBreakdown, series (bars), highlights
    ├── lib/people.js           # Pure: netSummary, personStatus, visiblePeople, timeline (running balance), settle helpers
    ├── lib/trash.js            # Pure: soft-delete helpers (30-day Trash: isTrashed, trashDaysLeft, isExpired, trashEntries)
    ├── lib/activity.js         # Pure: periodWindow, toEntries, filterEntries, groupByDay, summarize, filterOptions
    ├── components/shell/       # AppShell (layout), BottomNav (phones), Sidebar (desktop), navItems, QuickAdd (add AND edit sheet), LimitSheet, AccountMenu, Onboarding
    ├── components/activity/    # PeriodBar, FiltersSheet, EntryRow (swipe actions), InsightsView (charts body)
    ├── components/people/      # SettleSheet (full or partial repayment)
    ├── components/plan/        # BillsView, BudgetsView (sections of Plan), SectionHeader, BillSheet, BudgetSheet
    ├── pages/
    │   ├── Login.jsx           # Sign in / sign up toggle
    │   ├── Home.jsx            # Home: filling limit circle (3 states), budget alert card, Log it again, Coming up, Recent
    │   ├── Activity.jsx        # One page (summary, tappable categories, list), back arrow, period control, filters, day groups, paging, edit, swipe, undo
    │   ├── People.jsx          # Net position, filter chips, search, people list
    │   ├── Trash.jsx           # Deleted entries: Restore, Delete forever (two taps), Empty trash
    │   ├── Settings.jsx        # Account, dark mode, export, categories and money-in sources (add/delete), password reset, delete account
    │   ├── Plan.jsx            # One page: summary tiles + Upcoming bills + Category budgets (both always visible, side by side on desktop)
    │   └── PersonDetail.jsx    # One person: balance, Add / Settle up / Remind, timeline with running balance, delete
    └── components/
        ├── ThemeToggle.jsx
        ├── NotificationBanner.jsx, NotificationPrompt.jsx
        ├── InstallButton.jsx, InstallCard.jsx   # Install the app (Login, Home card, Settings)
        └── Toaster.jsx         # Renders toasts (mounted once in App.jsx)
```

---

## 4. Architecture

```
                 ┌────────────────────────── Browser / installed PWA ──────────────────────────┐
                 │                                                                              │
 Vercel CDN ───► │  React SPA ──► Hooks (useX) ──► Firebase JS SDK ──► IndexedDB cache (offline)│
 (static files   │      ▲              │                 │                                      │
  + SPA rewrite) │      │ context      │ onSnapshot      │ HTTPS / WebChannel                   │
                 │  AuthContext        ▼                 ▼                                      │
                 │                 React state     Firebase Auth + Cloud Firestore (fund-evde)  │
                 │                                                                              │
                 │  Service worker (/sw.js, Workbox)  ◄── imports OneSignal SDK worker ──► OneSignal
                 └──────────────────────────────────────────────────────────────────────────────┘
```

Key architectural facts:

- **Serverless, client-only.** The browser talks to Firebase directly. Authorisation therefore lives **entirely in Firestore Security Rules** (see [§8](#8-security-model)).
- **Hooks are the data layer.** Components never import Firestore; they call hooks that return `{data, loading, addX, deleteX}`.
- **Realtime.** Every collection hook subscribes with `onSnapshot`, so UI updates live (also across devices).
- **Client-side querying and sorting.** Queries use `where('userId','==',uid)` only (to avoid composite indexes); sorting and period filtering are done in JS.
- **Single service worker.** Workbox owns `/sw.js`; the OneSignal SDK is loaded *into* it with `importScripts`, and `src/lib/oneSignal.js` sets `serviceWorkerPath: 'sw.js'`. Do not register a second worker on the same scope.

### State management
No Redux/Zustand. State = React `useState` inside hooks + `AuthContext`. Page-level UI state (modals, active tab, period, selected category) is local `useState`. Light persistence in `localStorage` (see [§10](#10-local-storage-keys)).

### Dead code to know about
`useExpenses.js` still has `isMock` branches (localStorage "database") used only if Firebase `projectId` is missing. Since `projectId` is set, **`isMock` is always false in production**. The mock branches were already removed from `useFirestore.js` (debt tracker); remove the rest in a future cleanup.

---

## 5. Authentication & users

- Provider: **Firebase Auth, email + password** (`signInWithEmailAndPassword`, `createUserWithEmailAndPassword`). No Google/phone sign-in, no email verification. Password reset is an email link from Settings.
- `AuthContext` subscribes to `onAuthStateChanged`; while resolving it renders a full-screen spinner ("Starting Fund Evde...") so protected routes never flash.
- `ProtectedRoute` (in `App.jsx`) redirects unauthenticated users to `/login`; unknown paths redirect to `/`.
- **How a user is stored:** the user record exists only in Firebase Auth (uid, email). **There is no `users` collection.** A user's data is linked purely by a `userId` field (= Firebase `uid`) written on every document they create.
- Avatar: `currentUser.photoURL` or a DiceBear placeholder (`api.dicebear.com`, an external request).
- Login errors are mapped for `invalid-credential`, `email-already-in-use`, `weak-password`; others show the raw Firebase message.

---

## 6. Data model (Firestore)

Project ID: `fund-evde`. All collections are **top-level** and every document carries `userId`.
Dates are stored as **ISO-8601 strings** (not Firestore `Timestamp`s); amounts are JS numbers (floating point, INR).

### Debt tracker

**`people/{id}`**
| field | type | notes |
|---|---|---|
| `userId` | string | owner uid |
| `name` | string | |
| `totalBalance` | number | **Denormalised running balance.** `> 0` = they owe you; `< 0` = you owe them |

**`transactions/{id}`**
| field | type | notes |
|---|---|---|
| `userId` | string | |
| `personId` | string | → `people/{id}` |
| `type` | `"lend"` \| `"owe"` | `lend` = +amount to balance, `owe` = −amount |
| `isSettlement` | boolean (optional) | `true` on repayments recorded with Settle up. Older repayments are recognised by their note ("repayment") |
| `amount` | number | always positive |
| `note` | string | repayments use "Received Repayment" / "Paid Repayment" |
| `date` | ISO string | |
| `deletedAt` | ISO string (optional) | present means the entry is in Trash; its effect on `people.totalBalance` has already been reversed |

### Expense tracker

**`expenses/{id}`**: `userId`, `amount`, `note`, `date`, `categoryId`, `categoryName`, `colorHex` (category name/colour are **copied onto the expense** at write time so history survives category edits). Optional `deletedAt` (ISO string): present means the entry is in Trash.

**`incomes/{id}`**: `userId`, `amount`, `note`, `date`, `sourceId`, `sourceName`, `colorHex` (same denormalisation pattern), optional `deletedAt` (Trash).

**`categories/{id}`**: `userId`, `name`, `colorHex`.
**`incomeSources/{id}`**: `userId`, `name`, `colorHex`.
> Defaults are **virtual**: if a user has none, the UI shows built-ins with ids `default-N` (categories: Food, Travel, Rent, Entertainment, Side Hustle) and `isrc-default-N` (sources: Salary/Stipend, Freelance, Scholarship, Side Hustle, Pocket Money, Gift/Other). They are not in Firestore until the user adds or deletes one in Settings (or adds one while adding an entry); at that moment the built-ins are stored as real documents so none vanish.

**`settings/{uid}`**: `userId`, `usage` (`track`|`limit`, chosen at onboarding, informational: Home still derives its state from the monthly budget), `lendBorrow` (bool, People tab and Lend/Owe option; treated as `true` when the document is missing), `hideAmounts` (bool). One document per person, document id = uid, written with `setDoc(..., {merge:true})`.

**`recurring/{id}`**: `userId`, `name`, `amount`, `categoryId`, `categoryName`, `colorHex`, `frequency` (`once`|`weekly`|`monthly`|`yearly`; `once` = one-time bill, deleted when paid), `nextDate` (local `YYYY-MM-DD`, the next due date), `anchorDay` (day of month it was first due, so a bill on the 31st does not drift to the 28th), `autoAdd` (bool, never true for `once`). Demo documents (local testing only) also carry `demo: true`. Expenses created from a bill carry `recurringId`; automatic ones have the fixed id `rec_<ruleId>_<date>`.

**`categoryBudgets/{id}`**: `userId`, `categoryName`, `categoryId`, `colorHex`, `amount` (monthly limit). One per category; matched to expenses by category NAME (trimmed, case-insensitive) because entries keep a copy of the name and old entries may carry old ids. Calendar month, resets on the 1st, no rollover.

**`budgets/{id}`**: `userId`, `timeFrame` (`weekly`|`monthly`|`yearly`), `amount`. One doc per (user, timeFrame); `setBudget` updates the existing doc or creates one.

### Relationships (no enforced foreign keys)
```
Auth user (uid) ──< people ──< transactions
               ├──< expenses  >── categories  (by categoryId, + name/colour copy)
               ├──< incomes   >── incomeSources
               ├──< budgets
               ├──< recurring  ──< expenses (by recurringId)
               ├──< categoryBudgets  >── expenses (by category name)
               └──── settings (one doc, id = uid)
```

### Integrity rules implemented in code (not by the database)
- Adding a lend/borrow transaction → `recordTransaction()`: one atomic `writeBatch` that creates the transaction **and** applies `increment(±amount)` to `people.totalBalance`.
- Deleting a transaction → `removeTransaction(tx)`: one atomic batch that sets `deletedAt` (Trash) and applies the reverse `increment`. `restoreTransaction(tx)` removes `deletedAt` and applies the effect again in one batch. `purgeTransaction(tx)` deletes the document only (balance was already adjusted).
- Deleting a person → `deletePerson(id)`: deletes that person's `transactions` (filtered by `userId` + `personId`, in batches of 400), then the person. A failure midway leaves the person in place so it can be retried.
- Deleting a category or source (Settings) → deletes that document only; entries remain (they keep the copied name/colour). The last one cannot be deleted.
- Deleting the account → `deleteAllUserData` removes every document with the user's `userId` (10 collections), then `deleteUser`.

---

## 7. Data flow & user flows

### 7.1 App start
1. `main.jsx` → `App` → `AuthProvider` subscribes to auth.
2. Spinner until auth resolves → router renders.
3. Unauthenticated → `/login`. Authenticated → `/` (Home inside `AppShell`).

### 7.2 Sign up / sign in
`Login` form → `registerWithEmail` or `loginWithEmail` → on success `navigate('/')`. No Firestore write happens at sign-up.

### 7.3 Logging an expense (typical flow)
1. Any tab → tap the centre **+** in the bottom bar → `QuickAdd` opens on **Expense** (amount field focused).
2. Type the amount, tap a category chip (most used first, or "Log it again" for a repeated entry), choose Today / Yesterday / Pick date, optionally add a note and payment method, **Save**. An expense dated in the future is saved as a one-time bill in Plan instead (§7.15). A new category is created first (random colour).
3. `onAddExpense` → `addExpense` → `addDoc('expenses', {..., userId, date})`. The write is not awaited, so saving works offline; failures show a toast.
4. `onSnapshot` fires → `useExpenses` state updates → Home, Activity and Insights re-aggregate (`useMemo`), so totals, charts and lists update instantly. If offline, the write is queued in Firestore's local cache and synced later.

### 7.4 Viewing a period
Activity (its List and Insights views share one period state) uses `periodWindow(type, offset, custom)` from `lib/activity.js` (`{start,end,label}`, `end` exclusive; weeks run Mon to Sun) and the shared `PeriodBar` (arrows plus Week / Month / Year / Custom). Entries dated in the future are not counted as spent.

### 7.5 Debt flow
1. **+** → **Lend / Owe** tab in `QuickAdd` (I lent / I owe, person chip or new, amount, date, note). `PersonDetail`'s Add button opens the same sheet with that person pre-selected (`openAdd({kind:'debt', personId})`).
2. `AppShell.handleAddDebt`: create person if new → `recordTransaction` (atomic transaction + balance update).
3. The People tab (`People.jsx`, §7.11) lists everyone → tap → `/person/:id`.
4. `PersonDetail`: balance, **Add**, **Settle up** (`SettleSheet`, full or partial, never more than what is open), **Remind** (WhatsApp, only when they owe you), a day-grouped history showing the balance after each entry, delete entry (moves to Trash, 6-second Undo) and delete person (confirmation; permanent, includes entries in Trash).

### 7.6 Notifications
- **In-app** (`useNotifications`, pure & memoised) on Home: daily reminder after 19:00 if nothing logged today, and a logging streak (≥ 3 days) message. The budget warning / exceeded messages are still produced by the hook but Home filters them out, because the hero already shows limit progress calmly. Randomised messages. `NotificationBanner` lets the user dismiss each one per day (`localStorage`).
- **Push** (`NotificationPrompt` on Home → `lib/oneSignal.js`): user opts in → browser permission → OneSignal init (lazy) → `Notifications.requestPermission` + `PushSubscription.optIn`. Pushes themselves are sent from the OneSignal dashboard; nothing in this repo sends them.

### 7.7 CSV export
The avatar menu exports **expenses** (grouped by year) on Home or **lend/borrow entries** on People (`lib/exportCsv.js`). Trashed entries are not exported. Generated client-side with `Blob`.

### 7.8 Home (step 3)
`Home.jsx` reads `useExpenses`, `useIncomes` and `useBudgets`, and calls `homeStats()` (`lib/homeStats.js`). The hero state is **derived, not stored**: a **monthly budget** document means a limit exists.
- no monthly budget → **track**: "Spent in <month>", 7-day bars, comparison with the same days last month
- budget and spent ≤ limit → **limit**: left to spend, progress bar, per-day allowance for the remaining days (excluding today), days left
- spent > limit → **over**: "₹X over", calm dark-red card, reset date
"Spent" counts only entries dated up to now. Entries dated later are "Coming up" (first two shown); new expenses can no longer be future-dated (they become one-time bills), so this list holds older entries, money in and lend/borrow entries. "Log it again" shows the most repeated category + amount pairs (last 60 entries); tapping one opens `QuickAdd` pre-filled (`openAdd(preset)` via the outlet context). The streak is consecutive days with an entry, counting back from today or yesterday. "Set a monthly limit" and "Edit limit" use `LimitSheet` → `setBudget('monthly', n)`. Under the hero: the push opt-in card and the reminder / streak banners. Tapping the hero opens Activity (with a back arrow to Home); the Edit limit button inside it does not. The avatar opens `AccountMenu` (dark mode, export, Settings, Trash, log out). The calendar month is used; a custom month start day is not built yet.

### 7.9 Activity (step 4)
`Activity.jsx` merges expenses and money in (`toEntries`) and shows one period at a time: Week (Mon–Sun), Month, Year or a Custom from/to range, with previous/next arrows. `FiltersSheet` filters by type, category or source, payment method, amount range and sort order (active filters show as removable chips; the sheet's button shows the live match count). Entries are grouped by day with a daily total (or one flat list when sorted by amount). Only 30 rows show at first; "Show 30 more" reveals more, and paging resets when the period or filters change. Tap a row to edit it (same `QuickAdd` sheet in edit mode, with a delete button); swipe a row left for Edit / Delete. **Delete moves the entry to Trash** (see §7.10) and shows a 6-second Undo toast that restores it. Debt (lend/borrow) transactions are not shown here; they live under People. Activity is **one page, no List | Insights switch**: period control, then the summary card and top categories (`InsightsView`), a "More insights" row that opens the full-screen Insights page (`/activity/insights`, `pages/ActivityInsights.jsx`, back arrow to Activity; split chart, bars, highlights, money in by source; it has its own period bar), then the Filters row and the list. The **Filters row is sticky**: it stays pinned at the top while scrolling and, once the page has scrolled past its place, also shows a compact previous / period / next control. A **search** button next to Filters opens a text box that searches name, category or source, payment method and amount (every word must match) across **all dates** (`searchEntries`); while searching, the period bar and summary are hidden. The period and the category filter live in the page address (`?p=year&o=-1`, `?p=custom&from=&to=`, `?category=`; `readPeriod` / `periodToParams` in `lib/activity.js`, `hooks/usePeriodParams.js`), so both screens share them and Back restores them. Tapping the active tab again scrolls to the top, and a new page always opens at the top (`AppShell`). Tapping a category row filters the list below by category name (and scrolls to it); tapping it again clears it. The list header shows Spent and In for entries up to now only (same rule as Home and Insights, `splitPlanned` in `lib/activity.js`), plus Planned / Expected for later-dated entries, so the numbers agree on the whole page. Pages that link here pass `state: { backTo, backLabel }` (Home's hero and See all, Plan's list icon) and Activity then shows a back arrow that returns there; opened from the bottom bar it has none. `/activity?category=Food` pre-filters by name.

### 7.10 Trash (step 5)
Deleting an expense or money-in entry only sets `deletedAt` (ISO timestamp) on the document (`deleteExpense` / `deleteIncome`). `useExpenses` / `useIncomes` return `expenses` / `incomes` without trashed documents, so Home, Activity, Insights, "Log it again" and CSV export never see them, plus a `trashed` list. The Trash page (`/trash`, opened from the account menu) lists them with days left; **Restore** removes the field (`restoreExpense(id)` uses `deleteField()`), **Delete forever** (second tap to confirm) and **Empty trash** call `purgeExpense` / `purgeIncome` (hard delete). Entries older than 30 days are hard-deleted by the hooks whenever the snapshot loads (`purgeExpired`; client side, no server job). Lend/borrow entries are covered too: `useTransactions` returns `transactions` (without trashed) plus `trashed`, and the Trash page shows them as "You lent Asha" etc. Restoring one re-applies its balance effect. Documents only gain a field, so the Firestore rules are unaffected.

### 7.11 People (step 6)
`People.jsx` shows the **net position** (everyone's balances added up: "Overall, people owe you ₹X" / "you owe ₹X" / "Everything is settled") with "They owe you" and "You owe" totals underneath, filter chips (All / Owe you / You owe / Settled, each with a count), a name search once there are 6 or more people, and the list sorted by biggest open balance with settled people last and dimmed. Each row shows the status and when the last entry was made. Balances within half a paisa of zero count as settled (`lib/people.js`, `roundMoney`). Deleted entries go to the shared Trash (§7.10).

### 7.13 Settings (step 8a)
`/settings` (from the avatar menu). Account (email, dark mode, CSV export), `ManageList` for categories and money-in sources (add by name, delete with a confirm; entries keep their own name and colour, so deleting never changes history; at least one must remain), password reset email (`sendPasswordResetEmail`), log out, and Delete account. Delete account (also removes the `settings` document) asks for the password, re-checks it (`reauthenticateWithCredential`), erases every document with the person's `userId` in all ten collections (`lib/accountData.js`, batches of 400), then `deleteUser` and clears local storage. Data is erased before the sign-in so the rules still allow it. The built-in category/source lists are virtual until the first change; `useCategories`/`useIncomeSources` now store them first so adding or deleting one never makes the rest vanish. `categoryBreakdown` groups by category name so old default ids and stored ids merge in Insights. Also in Settings (step 8b): **Monthly limit** (opens `LimitSheet`), **Lend and borrow** switch (hides the People tab and the Lend / Owe tab in the add sheet; the `/people` route still works), **Hide amounts** switch (also an eye button on Home). Hide amounts works through `setAmountsHidden()` in `lib/quickAdd.js`: `formatInr` returns `₹•••`; `AppShell` sets it on every render and keys the `Outlet` by the setting so pages remount and pick it up. Settings are shared with pages through the outlet context (`openAdd`, `settings`, `saveSettings`).

### 7.14 Onboarding (step 8b)
`Onboarding.jsx`, a full-screen overlay mounted by `AppShell`, shown once to a brand new account: no `settings` document and no expenses, money in, people or budgets, all loaded and unchanged for 1.2 s (so an existing user on a new device does not see it). Questions: Just track / Keep me within a limit (then the monthly amount, saved as the monthly budget) / do you lend or borrow (adds the People tab, default off). "Skip for now" saves track mode with People on. Existing users never see it and keep People on. The month start day is **not built**; the calendar month is used.

### 7.15 Plan: bills (step 9) and the Plan page
`/plan` is one page: summary tiles (monthly limit, budgeted, **bills left this calendar month**: overdue plus everything due up to the last day, `billsLeftInMonth`; `compactInr` shortens ₹5,00,000 to ₹5L), then the **Upcoming bills** and **Category budgets** sections (§7.16). Both sections are always visible (no toggle or accordion): each has a heading with a status line ("7 bills · Netflix due today", "8 budgets · 4 over", red when something needs attention), an Add button, and previews its **3 most relevant rows** (bills by due date, budgets most used first); side by side from 1024px. "Show all N" expands the rest in place. Bills: the list shows the person's bills (`recurring` collection) sorted by next due date, each with a due label (Overdue by N days / Due today / Due tomorrow / In N days / date; `lib/recurring.js`), its repeat and whether it is automatic, plus "Due in the next 30 days" (every occurrence in the window, so a weekly bill counts four or five times). **Add bill** / tap a row opens `BillSheet` (name, amount, category, One time / Weekly / Monthly / Yearly, next due date, "Log it automatically" (the app pays nothing, it only records the expense when the bill is due and the app is opened); delete asks twice). Two ways a bill becomes an expense:
- **Paid button** (every bill, automatic ones too; paying early moves the bill on so it is never added twice): opens the normal add sheet filled in (`openAdd({kind:'expense', ..., recurringId})`, so the amount can be changed for varying bills). `AppShell.handleAddExpense` moves the bill to its next date (`advance`) when that expense is saved; cancelling the sheet changes nothing.
- **Automatic bills**: once per app start, after data loads, `useRecurring.runDue` creates an expense for every missed due date (at most 12 per bill, the rest are skipped) in one batch with fixed ids `rec_<rule>_<date>` (so two devices cannot double one up and existing or trashed entries are never overwritten) and moves the bill to its next date; a toast says how many were added. Nothing runs on a server, so a bill is only added when the app is opened.
**One-time bills:** `frequency: 'once'`, never automatic; paying one (`advance`) deletes it. They are created when an expense with a future date is saved from the Add sheet (note: "Not paid yet? It will be saved as an upcoming bill... Already paid? Pick Today."), or by choosing One time in the bill sheet. Nothing unpaid counts as spent or in a category budget. Editing an existing future-dated expense keeps it an expense. Home shows a card for bills (not automatic ones) that are overdue or due within 7 days, linking to Plan. Month ends: a monthly bill on the 29th to 31st falls on the last day of shorter months and returns to its day.

### 7.16 Category budgets (step 10)
The **Category budgets** section of Plan (`BudgetsView`; `/plan?view=budgets` opens Plan with it open and scrolled into view) lists one row per category budget for the calendar month: "₹X left" or "₹X over", a progress bar (indigo, gold from 85%, red when over) and "₹spent of ₹limit"; rows are sorted most-used-up first. The only note kept is a red warning when budgets add up to more than the monthly limit (`budgetSummary` still computes `unassigned` and `unbudgetedSpent`, no longer shown). Each row has two icon buttons: **list**, which opens Activity for this month filtered to that category (`/activity?category=Food`, matched by category name so older entries are included; a removable chip shows the filter), and **pencil**, which opens `BudgetSheet` (shows the amount spent, a "Monthly limit" field, Remove with a second tap). Tapping elsewhere on the card does nothing. `BudgetSheet` adds (category chips for categories that have no budget yet) or edits (change amount, Remove budget with a second tap). Going over never blocks anything. `lib/categoryBudgets.js` counts only expenses dated up to now in the current month and matches by category name. **Home** shows a card when any category is at 85% or more or over ("Food budget is 90% used", "and N more") linking to the budgets section; nothing shows when all is fine. Not built: rollover of unspent money (kept off on purpose), per-category weekly budgets.

### 7.12 Insights (step 7)
`InsightsView` (`components/activity/InsightsView.jsx`) is the top part of the Activity page: summary card, a swipeable strip of category chips (tappable), and a "More insights" row that opens `InsightsDetails` on its own screen (split chart, By category bars, bars by day, highlights, money in) (data from `hooks/useInsightsData.js`; the old `/insights` address redirects to `/activity`). It receives the period window and the data from Activity. `lib/insights.js` holds the logic:
- **Summary card**: Spent, how it compares with the previous period (previous month / year, the previous 7 days for a week, or the same number of days before a custom range; while the current period is still running only the same number of days of the previous one are compared, e.g. "than the same days of November"), Money in, and Left over (or "Spent more than in") when there is money in.
- **Where it went**: donut and list by category (top 5 plus "Other (n)"), with percentages.
- **Spending by day / week / month**: bars chosen by window length (up to 31 days = days, up to 126 days = 7-day chunks, longer = calendar months). Tap a bar for the amount; the highest bar is gold; future bars are greyed.
- **Highlights**: average per day (elapsed days only), highest day/week/month, biggest single expense.
- **Money in**: totals by source.
The old `ExpenseView` (weekly / yearly budgets, in-page category delete, pie chart, history list) and `AppHeader` were deleted. Existing weekly / yearly `budgets` documents stay in Firestore but are ignored; only the monthly limit is used.

---

### 7.17 Desktop layout (step 11)
- Breakpoint `lg` (1024px). Below it nothing changed: bottom bar, one column, `max-w-lg`.
- At `lg` and up: `Sidebar` (fixed, 240px, `lg:pl-60` on `<main>`) replaces `BottomNav` (`lg:hidden`). It holds the logo, **Add entry** (press **N** anywhere, except while typing or with a dialog open), Home/Activity/Plan/People/Settings, Trash, the signed-in email and Log out. `navItems.js` is shared by both navs.
- Content is centred: Home `max-w-5xl` in two columns (money and warnings left, Coming up/Recent right), other pages `max-w-3xl`. The toaster moves to the bottom and clears the sidebar.
- Sheets were already centred dialogs from 640px up.
- The avatar menu stays in the Home and People headers (it carries the CSV export).

## 8. Security model

> **Update:** `firestore.rules` and `firebase.json` are now in the repo (owner-only rules for the 10 collections, everything else denied). **They are not deployed yet and have not been tested against the emulator.** Test in the Firebase console Rules Playground, then deploy with `firebase deploy --only firestore:rules --project fund-evde`.

**Honest status:** what is actually enforced in production is whatever is deployed in the Firebase console, which **cannot be verified from the code**. *The first thing to do in any security review is open Firebase Console → Firestore → Rules and compare with `firestore.rules` in the repo.*

What the code relies on:
- Every read query filters by `where('userId','==',uid)`; every write sets `userId` from `currentUser.uid`.
- This is **client-side scoping only**. It protects nothing unless rules enforce it.
- The Firebase `apiKey` in `src/firebase/config.js` is a public identifier, not a secret, and is fine to commit. Security must come from Rules (and optionally App Check).
- OneSignal App ID is public by design. There is no REST API key in the repo (keep it that way).

### Recommended baseline rules (proposed, not yet deployed)
```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    function signedIn() { return request.auth != null; }
    function owns()     { return signedIn() && resource.data.userId == request.auth.uid; }
    function creates()  { return signedIn() && request.resource.data.userId == request.auth.uid; }

    match /{col}/{id} {
      allow read, delete: if owns();
      allow create:       if creates();
      allow update:       if owns() && request.resource.data.userId == resource.data.userId;
    }
    // restrict `col` to: people, transactions, expenses, incomes, categories, incomeSources, budgets, settings, recurring, categoryBudgets
  }
}
```
The earlier caveat (`deletePerson` queried `transactions` without a `userId` filter, which strict rules would reject) is fixed.

Other security notes: no email verification, no rate limiting beyond Firebase defaults, no Firebase App Check.

---

## 9. PWA & offline

- **Manifest** (generated from `vite.config.js`): name "Fund Evde", `display: standalone`, `scope`/`start_url` `/`, theme `#4f46e5`, icons 192 + 512 (`any`) and a **separate** 512 `maskable` icon.
- **Installability requirements all met:** HTTPS (Vercel), manifest with 192/512 icons, registered service worker with fetch handling, `apple-touch-icon` + iOS meta tags for "Add to Home Screen".
- **Service worker:** Workbox `generateSW`, `registerType: 'autoUpdate'`, `skipWaiting` + `clientsClaim`, `cleanupOutdatedCaches`, precache of build assets, `navigateFallback: /index.html` (offline app shell + deep links), runtime cache for Google Fonts (Inter). Registered automatically by an injected `/registerSW.js`.
- **Offline data:** comes from Firestore's persistent IndexedDB cache (`persistentLocalCache` + multi-tab manager) in `src/firebase/config.js`. The service worker deliberately does **not** cache Firestore traffic (it uses WebChannel streams, which can't be cached).
- **Push + SW:** the OneSignal worker script is pulled into `sw.js` via `workbox.importScripts`. `public/OneSignalSDKWorker.js` remains only for backwards compatibility.
- **Updates:** a new deploy produces a new `sw.js`; `vercel.json` serves it with `max-age=0, must-revalidate` so clients pick it up on next launch.
- **Testing locally:** the SW only works on a production build: `npm run build && npm run preview`, then Chrome DevTools → Application → Manifest / Service Workers; run Lighthouse "PWA".
- **Known limitation:** after the SW/OneSignal change, users who already subscribed to push may need to re-open the app once (and possibly re-enable notifications) for the new worker to take over. Verify push after the first deploy.

---

## 10. Local storage keys

| key | purpose |
|---|---|
| `theme` | `light` / `dark`, only once the person has chosen (otherwise the phone's setting is followed). Applied by `lib/theme.js` and an inline script in `index.html` |
| `fundEvde_notifPromptDismissed` | user dismissed the push opt-in card |
| `fundEvde_dismissedNotifs` | per-day dismissed in-app notification ids |
| `fundEvde_installSnoozeUntil` | timestamp until which the Home install card stays hidden |
| `fundEvde_lastPayment` | last payment method chosen in the quick-add sheet |
| `people`, `transactions`, `expenses`, `categories`, `budgets`, `incomes`, `incomeSources` | **only** used by the dead `isMock` mode |

---

## 11. Build, run, deploy

```bash
npm install            # .npmrc sets legacy-peer-deps=true
npm run dev            # http://localhost:5173 (SW is not active in dev)
npm run build          # outputs dist/ (+ sw.js, manifest.webmanifest)
npm run preview        # serve the production build locally (test PWA here)
npm run lint
npm test               # Vitest, pure logic and demo data integrity
```
Local-only: in `npm run dev` Settings shows **Developer tools** (load / remove demo data); `import.meta.env.DEV` removes it from production builds. It writes to the Firebase project the local copy points at, so use a test account.
**Deploy:** push to `main` on GitHub → Vercel builds (`vite build`, output `dist`) and publishes to https://fund-evde.vercel.app. No env vars needed. `vercel.json` rewrites all paths to `/index.html` (static files still win) so deep links like `/person/abc` survive a refresh.

Build gotchas: Windows dev machine (`start.bat`); `build_output*.txt` in the repo are stale logs from an old failed build and can be deleted.

---

## 12. Known issues, risks & roadmap

**Correctness / data**
- ~~`people.totalBalance` read-modify-write~~ fixed: the balance now changes with `increment()` inside the same batch as the transaction. Balances that were already corrupted are not repaired; a one-off recompute from transactions can be added.
- Deleting a category leaves its expenses pointing at a removed id (they keep the copied name and colour, so nothing breaks).
- Money is stored as floating-point numbers; consider integer paise.
- Dates are ISO strings in the user's local timezone context; consider Firestore `Timestamp` and an indexed `date` field with `orderBy`/range queries (needed once data grows, since all documents are currently downloaded).
- Expenses and income can be edited in place from Activity (`updateExpense` / `updateIncome`). Delete moves an entry (expense, money in, or lend/borrow) to a 30-day Trash (step 5/6).

**Security**
- `firestore.rules` is in the repo but **not yet deployed or emulator-tested**; deploy with the Firebase CLI and consider App Check (see [§8](#8-security-model)).
- No email verification / Google sign-in. Account deletion needs a recently entered password and removes data before the sign-in; a network failure midway leaves the account in place so it can be retried.

**UX / quality**
- ~~Native `alert()`~~ replaced with toasts (`src/lib/toast.js`).
- The Login screen lacks some dark-mode styling.
- Entries created before the built-ins were stored keep ids like `default-0`; the Activity category filter matches by id, so it will not match those older entries after the list is stored (Insights groups by name and is unaffected).
- Single ~1.15 MB JS bundle; `oneSignal.js` is both statically and dynamically imported; add route-level `lazy()` splitting.
- Vitest covers the pure logic (`npm test`, 75 tests); no UI tests, no CI lint step, README is the Vite template. Pre-existing lint errors: `AuthContext.jsx` (react-refresh) and 3 setState-in-effect in `useExpenses.js` (mock-mode lines).
- Currency/locale hard-coded to INR / en-IN.

**Ideas / later:** accounts and transfers, splits and groups, regional languages, rollover, multi-currency, exclude-from-budget toggle, month start day, "bills still due" hint under budgets, monthly summary email/push.

---

## 13. Changelog

Newest first. Add an entry for every meaningful change.

### 2026-12-11
- **Plan refinements:** the bills tile is now **Bills left in <month>** (calendar month, not rolling 30 days); each budget row has a list icon (Activity filtered to that category for the month) and a pencil icon (edit the limit); the Activity page accepts `?category=<name>`; budget rows lost the percentage and the two bookkeeping notes; **Paid** now shows on every bill; the auto switch is "Log it automatically" (records the expense when due, pays nothing).
- **Plan (final form):** one page, both sections always visible, 3 preview rows each with "Show all N", compact rows, status line under each heading, summary tiles with `compactInr`. An accordion (one section open at a time) was built and replaced the same day: hiding half the page cost a tap and the open/closed rules confused people. `/plan?view=budgets` scrolls to the budgets section. Demo data skips a budget for any category that already has a real one.
- **Plan is one page** (no Bills | Budgets toggle): a summary strip (monthly limit, budgeted, bills due in 30 days), then **Upcoming bills** and **Category budgets** sections (side by side from 1024px). Each previews 3 rows with "Show all N", has its own Add button and empty state. `Plan.jsx` loads the data once and passes it to `components/plan/BillsView.jsx` and `BudgetsView.jsx`; `SectionHeader.jsx` is shared. `/plan?view=budgets` now scrolls to the budgets section (Home's budget card uses it).
- **One-time bills:** `recurring` frequency `once`. Adding a **new expense dated in the future** in the Add sheet now saves it as a one-time bill in Plan (reminder, Paid button) instead of a future-dated expense, so nothing unpaid counts as spent. Paying a one-time bill adds the expense and deletes the bill (`advance`). One-time bills are never auto-added. Home's bills card now looks 7 days ahead (was 3). Editing an existing future-dated entry still keeps it an expense (counts from its date). Old future-dated entries still show under Coming up.
- Desktop layout: `Sidebar`, `navItems`, two-column Home, wider centred pages, N shortcut (see 7.17).
- Local-only Developer tools in Settings (`import.meta.env.DEV`): load/remove demo data (`lib/demoData.js`, `lib/demoSeed.js`), absent from production builds. Demo documents carry `demo: true`.
- Added Vitest (`npm test`, `tests/`), `unassigned` line in the category budgets summary.

### 2026-12-11: Activity is one page
- **Home hero is now a filling circle** (`components/home/LimitCircle.jsx`): a circle that fills with the share of the monthly limit still left (soft indigo tint, amber under 15%, empty with a rose outline when over, dashed and empty with a "Set a monthly limit" button when there is no limit), the amount in whole rupees inside (font shrinks with length, `circleFontPx`), "₹x/day · N days" under it, streak pill and Edit limit below. It rises once on load and a slow wave runs along the surface (CSS in `index.css`, stopped for reduced motion). The single budget alert card stays under it and shows only when a category budget is near its limit or over (opens Plan > budgets); there is no budgets section on Home (the full list is in Plan). The dashed "Set a monthly limit" card was removed (the circle card has the button). To go back: `git checkout -- src/pages/Home.jsx src/index.css src/lib/homeStats.js tests/basics.test.js` and remove `LimitCircle.jsx` from `src/components/home/`.
- Category chips (`CategoryChips.jsx`): soft fade on the right edge while more chips are hidden, and one small nudge (slide and settle) the first time per browser session, skipped for reduced motion; no continuous marquee (moving tap targets cause mis-taps). The Insights screen gained a **By category** card (every category with bar and share) under the split chart.
- Activity's "Where it went" is now a horizontal strip of category chips (name, amount, share), swipe sideways, tap to filter the list, tap again to clear; replaces the vertical list with bars and "Show all N". Try-out: revert `components/activity/InsightsView.jsx` to go back.
- Home's big number now shrinks with its length (`heroSizeClass` in `lib/homeStats.js`), so amounts like ₹4,61,485.25 are no longer cut off at the card edge (the rectangle hero was replaced by the circle later the same day; `heroSizeClass` is now unused but kept for a revert).
- Later the same day: "More insights" now opens its own full-screen page with a back arrow (period carried in the page address); sticky Filters row with a compact period control; search over all dates; tapping the active tab scrolls to the top; pages open at the top.
- The List | Insights switch is gone. Activity shows the summary and top categories first, then the list; categories are tappable filters; the donut, bars and highlights moved into a collapsed "More insights". Fixed a mismatch: the list total counted future-dated entries while Insights did not; both now count only entries up to now, and later ones show as Planned / Expected. Home's hero and "See all", and Plan's list icon, open Activity with a back arrow to where the person came from. New test file `tests/activity.test.js`.

### 2026-12-10: Insights moved into Activity
- Insights is no longer a separate page: Activity has a **List | Insights** switch and both views share the period control. `/insights` redirects to `/activity?view=charts`. The bottom bar highlights Activity for it (Home no longer does). `pages/Insights.jsx` became `components/activity/InsightsView.jsx` (body only).

### 2026-12-10: Phase 2 step 10, category budgets
- New `categoryBudgets` collection, `useCategoryBudgets`, `lib/categoryBudgets.js` (tested in three time zones), `BudgetsView`, `BudgetSheet`; Plan gets a Bills | Budgets switch; Home shows a card for categories at 85% or more. `firestore.rules` and account deletion include `categoryBudgets`. See §7.16.
- The bills and budgets load errors show once per session with the Firebase error code.

### 2026-12-10: Phase 2 step 9, Plan tab with recurring bills
- New `recurring` collection, `useRecurring`, `lib/recurring.js` (tested in three time zones), `Plan` page, `BillSheet`, shared `Switch` component. The Plan tab is back in the bottom bar: Home, Activity, +, Plan, then People or (when People is off) Settings. `firestore.rules` and account deletion include `recurring`.
- `QuickAdd` passes `preset.recurringId` onto the saved expense; Home shows bills due soon.
- Scope decisions: bank/UPI message sharing, CSV import, bank sync and Play Store packaging are dropped for now; accounts are manual; desktop layout follows Phase 2.

### 2026-12-10: Theme and login polish
- New `lib/theme.js` plus an inline script in `index.html`: the theme is applied before first paint. With no saved choice the phone's light/dark setting is followed (and tracked live); choosing in the menu or Settings saves `theme`. The browser bar colour (`theme-color`) follows the theme. Fixes a bug where the `dark` class was only applied once the toggle had been drawn.
- Page background is the `bg-app` token (`#f5f6fb`, the original value; a darker tint was tried and dropped as it looked flat); `body` uses the tokens too. A soft indigo radial glow sits behind the top of every screen (`AppShell`, `Login`), the Home hero has a shadow and a chevron showing it is tappable. Login page rewritten with the tokens (dark mode works, bigger touch targets, autocomplete hints).

### 2026-12-10: Install the app
- `lib/install.js` keeps the browser's `beforeinstallprompt` event (imported from `main.jsx` so it is not missed) and detects iOS. `InstallButton` installs directly on Chrome/Edge/Android and opens Add to Home Screen steps on iPhone/iPad; it renders nothing when already installed or unsupported. Shown as a quiet link on the Login page, a dismissible card on Home after the first entry (snoozed 14 days, `fundEvde_installSnoozeUntil`), and an entry in Settings > Account.

### 2026-12-10: Phase 1 step 8b, onboarding, preferences, banners
- Bottom bar: Plan tab hidden (placeholder). People on: Home, Activity, +, People, Settings. People off: Home, +, Activity. `BottomNav` takes `showPeople`.
- New `settings` collection (`useSettings`), `Onboarding`, Settings preferences (monthly limit, lend/borrow switch, hide amounts), eye button on Home. `firestore.rules` and account deletion include `settings`. `BottomNav` takes `showPeople`; `QuickAdd` takes `showDebt`.
- `NotificationBanner` and `NotificationPrompt` restyled with the design tokens (no emojis or gradients); the banner's effect-driven state was replaced by derived state (fixes its lint error).
- Not built: month start day. Empty states already existed on Home, Activity, People and Trash.

### 2026-12-10: Phase 1 step 8a, Settings
- New `/settings` page, `components/settings/ManageList.jsx`, `lib/accountData.js`; `AccountMenu` links to Settings.
- Home hero is tappable (opens Insights); the bottom Insights link was removed.
- Category and source deletion no longer cascade-deletes entries in demo mode; built-in lists are stored on first change.
- Insights groups categories by name.

### 2026-12-10: Phase 1 step 7, Insights
- New Insights screen (`InsightsView` + `lib/insights.js`, see §7.12; first built as its own page, then moved into Activity): spent / money in / left over with a comparison to the previous period, category donut, bars by day / week / month, highlights and money in by source. Works for Week, Month, Year and Custom ranges.
- Deleted `ExpenseView.jsx` and `AppHeader.jsx`. Gone for now: weekly and yearly budgets (only the monthly limit exists), deleting categories from the old screen (comes back in settings, step 8), the old history list (use Activity).
- The push opt-in card and the daily-reminder / streak banners moved from the old screen to Home; the budget warning banners are no longer shown (the Home hero covers it).
- Home's link text changed from "Charts and budgets" to "Insights".

### 2026-12-10: Trash covers lend/borrow entries
- Deleting an entry on a person's page now moves it to Trash instead of erasing it (`removeTransaction` sets `deletedAt` and reverses the balance in one batch; `restoreTransaction` re-applies it; `purgeTransaction` removes it for good). Entries older than 30 days are removed on load.
- The Trash page lists these as "You lent Asha" / "Asha paid you back" and restores or deletes them like the others. People totals, last-entry hints and the debt CSV ignore trashed entries.

### 2026-12-10: Phase 1 step 6, People tab
- `People.jsx` and `PersonDetail.jsx` rewritten with the new design tokens (dark mode works): net position, filters, search, sorted list, last-entry hints; person page with Add / Settle up / Remind and a day-grouped history with the running balance after each entry. See §7.11.
- New `SettleSheet` replaces `SettleModal` (full or partial repayments; blocks amounts above the open balance). Repayments get `isSettlement: true`.
- The Add button on a person opens the main `QuickAdd` sheet on Lend / Owe with that person selected (`preset.kind`, `preset.personId`, `preset.debtType`). `TransactionForm`, `SettleModal`, `PersonRow`, `HistoryItem`, `StatCard` deleted.
- Deleting an entry on the person page has an Undo toast instead of a confirmation dialog. The WhatsApp reminder only shows when they owe you (the old "reminder to myself" text is gone).
- `AccountMenu` takes an `exportLabel`; on People it exports lend/borrow entries.

### 2026-12-10: Phase 1 step 5, Trash (soft delete)
- Deleting an expense or money-in entry sets `deletedAt` instead of removing the document; hooks hide trashed entries and expose `trashed`, `purgeExpense`/`purgeIncome`, and `restoreExpense(id)`/`restoreIncome(id)` (now `deleteField()` based).
- New `/trash` page with Restore, Delete forever, Empty trash; account menu has a Trash item. Entries older than 30 days are removed automatically on load (`lib/trash.js`).
- Activity's Undo restores from Trash. Old Insights view delete also goes to Trash.
- Trip/custom-period budgets were considered and dropped: Activity's Custom period covers it.

### 2026-12-10: Phase 1 step 4, Activity screen
- New `Activity` tab (see §7.9): period control, filters sheet, removable filter chips, day groups with totals, "Show 30 more" paging, tap to edit, swipe Edit/Delete, Undo toast.
- `QuickAdd` has an **edit mode** (`editing` prop): the same sheet, kind fixed, prefilled, Save changes and a delete button. Editing keeps the original timestamp when the day is unchanged.
- Hooks: `updateExpense`, `restoreExpense`, `updateIncome`, `restoreIncome` (undo writes the document back under its old id), and `deleteBudget`. `lib/toast.js` / `Toaster` support an action button (used for Undo).
- The old full expense view moved from Activity to **`/insights`** (`Insights.jsx`) so charts and weekly/yearly budgets stay reachable; Home links to it ("Charts and budgets"). Step 7 replaces it.
- `LimitSheet` has **Remove limit** (Home returns to the "Spent" state).

### 2026-12-10: Phase 1 step 3, new Home
- `Home.jsx` rewritten: greeting, hero card in three states (track / limit / over, derived from the monthly budget), "Log it again" chips that open the add sheet pre-filled, Coming up (future-dated entries), Recent (expenses and money in), account menu. See §7.8.
- The old full expense view (history, charts, budgets, delete) moved to the **Activity** tab (`Activity.jsx`) as a temporary home; step 4 replaces it.
- New: `lib/homeStats.js`, `components/shell/AccountMenu.jsx`, `LimitSheet.jsx`. `QuickAdd` accepts a `preset`; `AppShell` shares `openAdd(preset)` through the outlet context. `useBudgets` now returns `loading`.
- Quick add now allows future dates.

### 2026-12-10: Phase 1 step 2, quick-add sheet
- New `QuickAdd` sheet (amount-first, one screen with Expense / Money in / Lend-Owe tabs) replaces the add chooser and the `ExpenseForm` and `IncomeForm` modals (deleted). Chips for categories (sorted by use), sources and people; Today / Yesterday / Pick date; note and payment method behind one link; "Log it again" chips for the most repeated entries; last payment method remembered.
- Dates now use the local calendar day (`lib/quickAdd.js`). The old forms used the UTC date, so entries logged between 00:00 and 05:30 IST were dated the previous day. Past and future dates are stored at local noon; future-dated entries appear under Coming up on Home.
- Entries are saved without awaiting Firestore, so adding works offline.
- Lost for now: deleting categories and income sources from inside the add form (categories can still be deleted in `ExpenseView`; income sources have no delete UI until settings, step 8).
- `TransactionForm` stays for `PersonDetail`.

### 2026-12-10: Phase 1 step 1, bottom-tab shell
- New `AppShell` layout wraps all signed-in routes: bottom tabs Home, Activity, +, People, Plan, and a temporary add chooser (replaced in step 2).
- Routes: `/` Home (existing expense view), `/people` debts, `/person/:id` (People tab stays highlighted), `/activity`, `/plan`, `/insights` (placeholders).
- `Dashboard.jsx` removed; its header, CSV export and debt list moved to `AppHeader`, `lib/exportCsv.js`, `Home.jsx`, `People.jsx`. No data or hook changes.
- Not done yet: desktop sidebar, People tab hidden by usage mode (needs onboarding, step 8).

### 2026-12-10: Phase 0 foundation (no visible redesign yet)
- **Debt writes are atomic:** `recordTransaction` / `removeTransaction` in `useFirestore.js` replace the `addTransaction` + `updatePersonBalance` pairs. `Dashboard.jsx` and `PersonDetail.jsx` updated. `usePeople` no longer exposes `updatePersonBalance`.
- **`deletePerson`** now filters by `userId`, deletes in batches, and removes the person last.
- **Listeners** in the debt hooks report errors with a toast instead of failing silently.
- **Toasts:** `src/lib/toast.js` + `src/components/Toaster.jsx`; all `alert()` calls replaced.
- **Design tokens** added to `src/index.css` (`bg-brand`, `text-money-out`, `border-line`, ... with dark values) from the redesign draft.
- **Security:** added `firestore.rules` and `firebase.json` (not deployed, not emulator-tested).
- Removed the dead `isMock` branches from `useFirestore.js`.

### 2026-12-09: PWA fix, logo, documentation
- **Logo/brand:** new "F + gold coin" mark (`public/logo.svg`), shown on Login and the app header; `favicon.svg` replaced (was empty).
- **PWA now installable:** added the missing `pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png`, `apple-touch-icon.png`, `favicon-32x32.png` (previously referenced by the manifest but absent from `public/`).
- **Manifest:** separated `any` and `maskable` icons, added `id`, `scope`, `categories`, corrected theme/background colours.
- **Service worker:** `navigateFallback` for SPA/offline shell, `cleanupOutdatedCaches`, `skipWaiting`/`clientsClaim`, font runtime caching; removed ineffective Firestore runtime caching.
- **Push/SW conflict fixed:** OneSignal is now loaded inside the single Workbox worker (`importScripts` + `serviceWorkerPath: 'sw.js'`) instead of a second worker on scope `/`.
- **Offline data:** Firestore now uses `persistentLocalCache` (IndexedDB, multi-tab).
- **Hosting:** added `vercel.json` (SPA rewrite so refreshing `/person/:id` works; no-cache headers for `sw.js` and the manifest).
- **index.html:** theme-color, apple-touch-icon, iOS standalone meta tags, description, `viewport-fit=cover`.
- **Docs:** added this file.

### Before 2026-12-09 (from git history, summarised)
- Added week/month/year navigation, search and download features, UI and functionality updates.
- OneSignal push integration iterated (separate init from `registerPush`, explicit `optIn`).
- Income tracking ("credits") and income sources added alongside expenses.
- Debt tracker with settle-up flow, WhatsApp reminders and person detail page.
