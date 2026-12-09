# Fund Evde: Product, Growth & Scale Plan (DRAFT v1 for review)

> **Status:** proposal. Nothing here is built yet. Read it, strike things out, add things, and we will agree a final plan before any new feature work starts.
> **Companion file:** `PROJECT_OVERVIEW.md` (how the app works today).
> **Written:** 2026-12-09. Facts about stores, laws and prices change; items marked ⚠ must be re-checked at the moment you act on them.

---

## 0. The 60-second version

1. **Where Fund Evde already stands out:** it combines an expense tracker with a *"who owes whom"* debt ledger. Most apps do only one. Splitwise does the second but has become restrictive (daily entry caps, ads, rising Pro price), and many users are looking for alternatives.
2. **Why most finance apps fail:** people quit within weeks because of *effort* (manual entry, too many categories, forms), *trust* (handing over bank logins), and *guilt* (nagging notifications). The winning move for a small team is **"fastest possible entry, zero bank access, calm tone, privacy you can explain in one sentence."**
3. **Who to build for first:** *students and early-career people in India with irregular money* (pocket money, stipend, part-time or freelance income, UPI everywhere, lots of small "I'll pay you back" debts). That audience matches what you already built and is the easiest to reach for free.
4. **The biggest gaps in the app today** (in order): security rules not in the repo, debt balance can drift, no editing of entries, no account deletion, no onboarding, no recurring items, no per-category budgets, no search/filters, only INR, one language.
5. **Shipping to Google Play is realistic and cheap:** wrap the existing PWA (Trusted Web Activity). Costs a one-time $25. The real hurdle is Google's rule for new personal accounts: **12 testers for 14 days** before production.
6. **Recommended order:** Trust & correctness → Speed & simplicity → Play Store → Growth features → Auto-capture (SMS) later, only if users ask.

---

## 1. Market landscape

### 1.1 What is out there (and what each is known for)

| App | Type | Strength | Weakness / opening for us |
|---|---|---|---|
| **Walnut → now "axio"** (India) | Auto-tracking from bank SMS | 1 crore+ downloads; zero typing | Reads SMS (privacy worry); has become tied to loan/pay-later products |
| **Money Manager (Realbyte)** | Manual, offline, very detailed | Granular control, budgets, recurring, multi-account | Dense UI, many screens per entry, ads in free tier |
| **Splitwise** | Shared expenses / IOUs | Default for groups and roommates | Free tier now capped at a few entries per day, ads, Pro roughly US$40–50/yr, no per-group admins. Users publicly switching to Tricount and others |
| **Tricount** | Group splitting | Free, no caps | Not a personal tracker |
| **Spendee / Wallet (BudgetBakers) / Monefy** | Manual + optional sync | Polished UI, charts | Freemium walls, abroad-focused bank sync that doesn't cover India well |
| **YNAB** | Zero-based budgeting | Excellent method; free year for students | Steep learning curve, ~US$99/yr, built around steady paychecks |
| **Mint** | Auto-sync aggregator | (was) the mass-market default | **Shut down Jan 2024**, a reminder that bank-sync businesses are fragile |
| **Monarch, Simplifi, Copilot** | Bank-sync premium | Automation | US-centric, paid |
| **ET Money, Money View, INDmoney** (India) | Tracker bundled with investing/loans | Large reach | The tracker is a funnel to sell products; heavy apps |
| **Newer SMS-based, on-device apps** (PennyWise, Cashiro, Koshly, etc.) | Auto-capture, local-only | Privacy-forward positioning | Android-only, SMS-permission friction, small |
| **Quick-add minimalists** (Nudget, Next, Spent, SnapKoin) | 3-second entry, widgets | Speed | No debt tracking, often iOS-only, often paid |

### 1.2 The gap we can own

> **"The simplest way for Indian students and young earners to see where money goes and who owes whom. Two taps to log, no bank access, free, private."**

Nobody in the list above is *simple + free + personal tracker + IOU ledger + India-first (₹, UPI vocabulary, WhatsApp reminders)* in one app. That is the positioning to test.

### 1.3 Why people quit (consistent across forums, reviews and founder write-ups)

1. **Data entry fatigue** is cited as the top reason; too many forms and taps.
2. **Category homework**: dozens of categories turn money into a chore; most people just want "is this month better or worse than last?"
3. **Bank-credential anxiety** and fear of data being sold, plus sync breaking.
4. **Guilt-trip notifications** that feel like scolding.
5. **Paywalls on basics** (the Splitwise backlash).
6. **Steady-income assumptions**: apps designed around a monthly salary fail students and gig workers.

**Design rules we take from this:** (a) one-handed entry in ≤3 taps, (b) 6–8 default categories, rename/hide not build, (c) never ask for bank logins, (d) encouraging tone, quiet by default, (e) free core with no entry caps, (f) budgets that work with irregular income.

### 1.4 Retention reality check

Across sources, typical **Day-30 retention for mobile apps is in the single digits** (roughly 4–8% overall; finance apps are among the better categories but figures range from ~3% on Android to ~17% depending on the study and definition). So: if 100 people install, expect only a handful still active after a month. The best predictor of staying is **completing a meaningful first action on day 1** (for us: logging the first expense or first IOU in under a minute). Everything in onboarding should serve that.

---

## 2. Who uses it: audiences & their needs

| # | Segment | Typical money situation | What they need | Pain with current Fund Evde |
|---|---|---|---|---|
| A | **School/college students** (primary) | Pocket money, stipend, scholarship, part-time or freelance bursts, lots of UPI micro-spends, trips and treats split with friends | "Money left this week", tiny entries, split with friends, remembers who owes me ₹50 | No weekly "safe to spend", no split, ₹-only is fine, no onboarding |
| B | **First-job professionals (22–30)** | Fixed salary, rent, EMIs, subscriptions, SIP | Monthly overview, recurring bills, savings rate, category budgets | No recurring, no per-category budgets, no accounts (cash/bank/UPI) |
| C | **Freelancers / gig workers** | Irregular, lumpy income, delayed client payments | Income by source, "who still owes me" (invoice-lite), month-to-month trend | Debt tracker helps; needs due dates and reminders |
| D | **Homemakers / household managers** | Cash heavy, grocery and utility spend, chit/kitty | Very simple UI, large text, local language, cash tracking | English-only, small UI |
| E | **Roommates / friend groups / trips** | Shared rent, food, trips | Split equally/unequally, who settles whom | 1-to-1 debt only; no groups |
| F | **Small lenders / informal credit** (family, friends, small shops) | Money lent to many people, partial repayments | Running balance per person, history, WhatsApp reminder, statement to share | Mostly covered. Needs due dates, interest (optional), shareable statement |
| G | **Couples / families** | Shared household budget | Shared view of one budget | Not supported (single-user data) |

**Recommendation:** build for **A first, with B/C/F falling out naturally**, then E (groups) as the main growth feature. Treat D (language, accessibility) as a design constraint from day one, not a separate product. G is a later, optional phase.

### 2.1 Student-specific scenarios to support explicitly
- Money arrives in **bursts** (stipend, scholarship, a gig). Budgets must support "this *term* / this *month* / until next credit", not only a calendar month.
- **"Safe to spend today/this week"** number derived from remaining budget ÷ days left.
- **Tuition/hostel fees and exam-season** spikes: tag as "one-off" so they don't wreck monthly averages.
- **Lending/borrowing among friends** (the debt tracker) and **splitting** a canteen or trip bill.
- **Cash vs UPI** (an "account" field): many students track both.
- Possibly **under-18** users, which has legal implications (see §6).

---

## 3. Requirements & gap analysis

Legend: ✅ have · 🟡 partial · ❌ missing. Priority: **M**ust · **S**hould · **C**ould · **W**on't (for now).

### 3.1 Capture (getting data in)
| Requirement | Status | Pri | Notes |
|---|---|---|---|
| Add expense (amount, category, date, note) | ✅ | M | Works; needs speed pass (§4) |
| Add income / credit with source | ✅ | M | |
| **Edit** expense / income | ❌ | M | Today you must delete and re-add |
| Quick-add (amount first, last category preselected) | ❌ | M | Biggest simplicity win |
| Recurring items (rent, subscriptions, SIP, salary) | ❌ | M | Auto-create or remind |
| Accounts / wallets (Cash, UPI, Bank, Card) | ❌ | S | One optional field, not full accounting |
| Transfer between accounts | ❌ | C | |
| Undo after save/delete (snackbar) | ❌ | S | Prevents regret and support questions |
| Split a bill with friends | ❌ | S | Becomes the group feature (§5) |
| Receipt photo attach | ❌ | C | Storage cost, privacy |
| Paste/Share a bank SMS or UPI text → parse into entry | ❌ | S | Gets 80% of "auto" without SMS permission (see §7.4) |
| Auto-capture from SMS/notifications | ❌ | C | Android native only; Play policy review (§7.4) |
| Import CSV / bank statement | ❌ | C | |
| Voice entry ("₹120 chai") | ❌ | C | Nice-to-have |

### 3.2 Understand (insights)
| Requirement | Status | Pri | Notes |
|---|---|---|---|
| Totals by week/month/year with navigation | ✅ | M | |
| Category breakdown (pie) | ✅ | M | Add bar/trend; pie is hard to read with many slices |
| Income vs expense, savings rate | ✅ | M | |
| Month-over-month comparison ("better or worse than last month?") | ❌ | M | The one insight most people actually want |
| "Safe to spend today" | ❌ | S | Student hero feature |
| Search + filters (text, amount, category, date) | ❌ | M | History is unusable beyond a few weeks without it |
| Trends over 6/12 months | ❌ | S | |
| Weekly/monthly summary notification | ❌ | S | Replace nagging with a calm recap |

### 3.3 Control (budgets, goals, reminders)
| Requirement | Status | Pri | Notes |
|---|---|---|---|
| Overall budget per period | ✅ | M | |
| **Per-category budgets** | ❌ | S | |
| Irregular-income friendly budget ("until next credit") | ❌ | S | |
| Savings goals | ❌ | S | Simple: name, target, saved so far |
| Bill/EMI due-date reminders | ❌ | S | |
| Budget warnings (80%/100%) | ✅ | M | Keep, make tone gentle and snoozable |
| Daily reminder | ✅ | M | Make time and on/off configurable |

### 3.4 Debts & people
| Requirement | Status | Pri | Notes |
|---|---|---|---|
| Lend/borrow per person, running balance | ✅ | M | |
| Settle up / partial repayment | ✅ | M | |
| WhatsApp reminder | ✅ | M | |
| **Atomic, drift-proof balances** | ❌ | M | Correctness bug, see §6 |
| Due date per debt + overdue highlight | ❌ | S | |
| Shareable statement (PDF/image/link) | ❌ | S | Also a growth loop |
| Groups / split (equal, exact, %) | ❌ | S | Main growth feature |
| Interest (simple) | ❌ | C | Only if lenders ask |

### 3.5 Trust, data & account
| Requirement | Status | Pri | Notes |
|---|---|---|---|
| Firestore security rules in repo, tested | ❌ | **M (urgent)** | Whole privacy model depends on it |
| Delete account + all data (in-app **and** web link) | ❌ | **M** | Required by Google Play and by India's DPDP rules |
| Privacy policy + terms (public URL) | ❌ | **M** | Needed for Play and for trust |
| Password reset, email verification | ❌ | M | |
| Google sign-in | ❌ | S | Fewer passwords → faster onboarding |
| Data export (CSV) | ✅ | M | Extend to full JSON backup |
| Import / restore from backup | ❌ | S | |
| App lock (PIN/biometric) | ❌ | S | Common ask for finance apps |
| Hide amounts toggle ("privacy mode") | ❌ | C | Useful in public/college settings |
| Multi-device sync | ✅ | M | Firestore realtime |
| Offline use | 🟡 | M | Added in this session; needs testing on devices |
| Guest/"try without account" mode | ❌ | S | Boosts first-session completion; data stays local until sign-up |

### 3.6 Experience & reach
| Requirement | Status | Pri | Notes |
|---|---|---|---|
| Installable PWA + logo | ✅ | M | Done this session |
| Dark mode | 🟡 | M | Some modals/login are light-only |
| Onboarding (≤60 s, pick currency/categories, first entry) | ❌ | M | |
| Empty states that teach | 🟡 | M | |
| Accessibility (contrast, text scaling, screen reader labels, tap targets ≥44px) | 🟡 | M | |
| Languages (English + Hindi/Malayalam/…?) | ❌ | S | ⚠ decide based on your audience |
| Multi-currency | ❌ | C | Only for travellers/NRIs |
| Home-screen shortcuts / widgets | ❌ | S | PWA shortcuts now; real widgets need native wrapper |
| Play Store listing | ❌ | M | §7 |

---

## 4. UX & UI plan: "simple, but covers most needs"

### 4.1 Principles
1. **One screen, one job.** Home answers: *how much have I spent, how much is left, what did I do last.*
2. **Entry in ≤3 taps:** open → type amount → tap a category chip → done. Date = today, account = last used, note optional.
3. **Smart defaults over settings:** remember last category/account, suggest category from the note ("chai" → Food), pre-fill recurring.
4. **Progressive disclosure:** advanced options (split, account, tags, recurring) behind a "More" row, never in the main path.
5. **Calm tone:** celebratory/neutral, never scolding. Quiet notifications by default; user picks frequency.
6. **Numbers a human understands:** "₹1,240 left this week", "₹380 less than last month".
7. **Forgive mistakes:** undo, edit, soft-delete (30-day trash).
8. **Works one-handed on a small, cheap Android phone** (the primary device), including slow networks.

### 4.2 Proposed information architecture (bottom navigation)
`Home` · `Activity` (history + search) · **`+` (quick add)** · `People` (debts/groups) · `Insights` (budgets, trends, goals) with `Settings` under profile.
Today everything hangs off a Dashboard with two tabs and a FAB; moving to bottom-nav + central `+` matches what users already know from UPI apps.

### 4.3 Visual identity
Done: indigo→violet gradient, "F + gold coin" mark, Inter font. Next: a small **design-token** set (colours, spacing, radii, type scale) so every screen matches, consistent dark theme, 44px minimum tap targets, and one illustration style for empty states. We should also review it on a real phone, since I could not open the live site from this environment.

### 4.4 Onboarding (target: first entry in < 60 seconds)
1. Pick a persona ("Student / Working / Freelancer / Household") → pre-selects categories, budget style and tips.
2. Currency (default ₹) and optional monthly budget or "until next credit".
3. Prompt: "Log your first expense"; guided with the keypad open.
4. Optional later: notifications, install-to-home-screen prompt (after value is seen).

### 4.5 Quality bar before every release
Lighthouse (PWA/performance/accessibility ≥ 90), test on a low-end Android device and on iOS Safari, offline test, dark-mode test, 200% text-scale test, empty/loading/error state for every screen.

---

## 5. Feature roadmap (by theme)

**Theme 1: Trust & correctness (must come first)**
Security rules + tests · atomic balances (`increment` + batched writes, or derive from transactions) · edit entries · undo · delete-my-account · privacy policy/terms pages · error toasts (replace `alert()`) · password reset/verify · remove dead mock code · tests for money logic.

**Theme 2: Speed & simplicity**
Quick-add keypad · smart defaults · search/filter · month-vs-last-month insight · recurring items · onboarding · bottom nav · accessibility pass · dark-mode completion · PWA shortcuts ("Add expense").

**Theme 3: Student/irregular-income features**
"Safe to spend" · "until next credit" budgets · one-off tag · per-category budgets · simple savings goals · weekly calm recap.

**Theme 4: Social & growth**
Groups & splits · shareable settle-up link/statement · invite-a-friend loop through WhatsApp · due dates and overdue nudges.

**Theme 5: Auto-capture & platform (only after Themes 1–3 prove retention)**
Paste/share-to-parse bank SMS (no permission) · CSV/statement import · Capacitor build for widgets, biometrics, optional on-device SMS detection (Play review required).

**Out of scope for now (W):** bank-account aggregation, investments, loans/cards marketplace, ads. These add risk, regulation or a conflict of interest with a "simple and private" brand.

---

## 6. Security, privacy & compliance

### 6.1 Technical security (priority order)
1. **Firestore Security Rules** committed to the repo (`firestore.rules`), default-deny, owner-only per document, validated field types and amount ranges, and **tested with the Firebase emulator in CI**. Firebase's own checklist states that API keys only identify the project and that access is controlled by Rules, so this is the single most important task. *(Fix first: `deletePerson` queries transactions without a `userId` filter and would be rejected by strict rules.)*
2. **Firebase App Check** (reCAPTCHA for web; Play Integrity once on Android) to block scripted abuse of your project.
3. **Billing guardrails:** budget alerts and quotas so a bug or abuse can't create a surprise bill.
4. **Auth hardening:** email verification, password reset, Google sign-in, rate limiting (Firebase defaults + App Check), optional re-auth before account deletion.
5. **Data minimisation:** collect only email + the user's own entries. No analytics that capture amounts or notes. No third-party SDKs that see financial data (note OneSignal and Vercel Analytics see device/usage metadata; disclose them).
6. **Transport & storage:** HTTPS only (given), Firestore encrypts at rest. Consider client-side encryption of notes only if users ask (it breaks search/server features).
7. **Secrets hygiene:** never commit service-account keys or OneSignal REST keys; dependency audits (`npm audit`, Dependabot); pin and review plugins.
8. **Content Security Policy** headers in `vercel.json` once third-party scripts are known.
9. **Backups:** scheduled Firestore export (needs Blaze plan) and user-level JSON export.
10. **Incident plan:** a one-page runbook (revoke keys, rotate rules, notify users).

### 6.2 Google Play requirements that affect design
- **Account deletion:** if users can create an account in the app, you must provide an in-app path to delete the account and its data *and* a public web page/link for the same, declared in the Data safety form.
- **Data safety form + privacy policy** must accurately describe what you collect (email, user content, device IDs for push).
- **Sensitive permissions:** SMS permissions are restricted to default SMS/phone handlers, with a narrow review-based exception for "SMS-based money management". Ignoring this is the fastest way to get an app rejected, so SMS auto-capture is deliberately postponed (§7.4).
- ⚠ Target-API-level requirements rise yearly; check at submission.

### 6.3 Indian privacy law (DPDP Act 2023 + Rules 2025)
Not legal advice. Please consult a lawyer before public launch. Points likely to matter to a small consumer app:
- **Clear, standalone consent notice** saying what data is used and why; **withdrawing consent must be as easy as giving it**, with a link in the app/site.
- **Deletion when the purpose ends** (ties in with delete-account).
- **Reasonable security safeguards** and **breach notification** duties (obligations are phased in over roughly the next 12–18 months ⚠ confirm dates).
- **Children (under 18):** processing requires **verifiable parental consent**. Since students may be minors, the simplest safe path is an **age gate: 18+ only** at launch (or 13+ with a clear plan). Decide this deliberately.
- Because we only store the user's own entries and never read bank data, our compliance surface is small. Keep it that way.

---

## 7. Shipping to Google Play (and beyond)

### 7.1 Options compared
| Path | What it is | Pros | Cons | Verdict |
|---|---|---|---|---|
| **A. TWA via PWABuilder/Bubblewrap** | Android shell that opens your PWA full-screen | Fastest (days), tiny APK, web deploys update the app instantly, one codebase | No native widgets/SMS/biometrics; must pass PWA quality criteria; needs a Digital Asset Links file | **Do first** |
| **B. Capacitor** | Your web build inside a native app with plugins | Widgets, biometrics, SMS (if approved), more control; can add iOS | More build work, updates via store (or live-update service), larger app | **Later**, when a native feature is needed |
| **C. Rewrite (Flutter/React Native/Kotlin)** | New native app | Max polish | Throws away working code; weeks/months | **No** |
| **D. iOS App Store** | Needs Mac/Capacitor + $99/yr | iOS reach | Cost + review effort; PWA already installs on iOS Safari | **Later** |

### 7.2 Play Console prerequisites
- Developer account, **one-time US$25**, identity verification.
- ⚠ **New personal accounts (created after 13 Nov 2023): closed test with ≥12 testers opted-in for 14 continuous days before you can apply for production.** Organisation accounts (need a D-U-N-S number and business verification) are exempt but verification can take weeks. Plan to recruit ~15–20 testers (classmates, family) in advance; they must install from the Play testing link and stay opted in.
- Store listing: name, short + full description, 512×512 icon (ready), 1024×500 feature graphic, ≥2 phone screenshots (we'll make 6–8), privacy policy URL, content rating, Data safety form, target audience (**18+** recommended, see §6.3), app category *Finance* (note: Finance category triggers extra policy declarations, so be explicit that we are a *tracker*, not a lender or payment app).
- Android developer verification (Google's identity rollout) is live in a few countries since Sept 2026 and expands globally from 2027. Play developers are automatically registered, so no extra work expected, but keep your signing key safe.

### 7.3 Technical checklist for the TWA
`manifest` valid ✅ · HTTPS ✅ · service worker ✅ · `assetlinks.json` hosted at `/.well-known/` · signing key stored safely (back it up; losing it = can't update) · app bundle (.aab) built with Bubblewrap/PWABuilder · test on a real device · privacy/delete pages live.

### 7.4 About SMS auto-tracking (the feature everyone asks about)
- It is the main reason Walnut-style apps feel "magic", and it is **not** available to a TWA/PWA.
- Google restricts SMS permissions heavily; a narrow exception for SMS-based money management exists but is subject to Play review and a justification/declaration.
- Several privacy-first competitors do it fully on-device, which is a credible model, but it is Android-only and a permission-heavy sell for trust-sensitive users.
- **Recommendation:** postpone. First deliver **"paste or share a bank SMS → one-tap entry"** (no permission) and **CSV/statement import**, measure demand, then consider a Capacitor build with on-device parsing.

---

## 8. Scaling plan (technical)

### 8.1 Where the current design will strain
- Every hook subscribes to **all** of a user's documents (`where userId == uid`), then filters by period in JavaScript. Cost and load grow with *each user's history*, not just user count.
- Firestore bills **per document read** (including realtime updates and rules evaluation). Free tier: **50k reads, 20k writes, 20k deletes per day, 1 GiB storage** per project; beyond that roughly US$0.03–0.06 per 100k reads (region-dependent). ⚠
- *Rough estimate (mine, not a measured figure):* 500 daily users × 2 opens × ~500 stored documents ≈ 500k reads/day, i.e. over the free tier by 10×; that's still only a few dollars per week, but it grows linearly with history size and would become noticeable at 10k+ users. The persistent offline cache helps (re-opening mostly reuses cached docs), but not enough to rely on.
- Client-side balance math and multi-step writes (see §6) become data-corruption risks as concurrent devices grow.

### 8.2 Planned improvements (cheapest first)
1. **Query by date range** (`where userId == uid` + `date >= start`), requires storing `date` as a Firestore `Timestamp` and a composite index. Load only the visible period.
2. **Pagination / infinite scroll** for history.
3. **Monthly summary documents** (`summaries/{uid_YYYY-MM}`: totals by category) updated in the same batch as each write; charts/trends read 12 small docs instead of thousands of entries. (Alternative: Firestore aggregation queries, `sum()`/`count()`, billed cheaply.)
4. **Atomic writes** with `writeBatch` + `increment()`.
5. **Sub-collections under `users/{uid}/…`** so rules become a simple path match and you can delete everything per user easily (also simplifies "delete my account").
6. **Cloud Functions (Blaze plan)** only where needed: delete-account cascade, scheduled recurring entries, weekly recap push, backups.
7. **Observability:** Firebase Performance + Crashlytics (or a privacy-respecting alternative), usage dashboard in Firebase/Google Cloud, budget alerts.
8. **Hosting:** Vercel's free tier is fine for now; static assets + CDN scale well. Add Vercel/Firebase monitoring before any campaign or launch spike.

### 8.3 Growth stages
| Stage | Users | What to do |
|---|---|---|
| Prototype | <100 | Today. Fix rules + correctness |
| Early traction | 100–2k | Date-range queries, summaries, analytics, crash reporting, Blaze with budget alert |
| Scaling | 2k–50k | Cloud Functions, backups, support inbox, abuse monitoring, performance tuning |
| Beyond | 50k+ | Revisit data model (sharding hot docs), consider a SQL backend if reporting needs outgrow Firestore |

---

## 9. Marketing & growth (the other 50%)

### 9.1 Positioning
- **Promise:** "Know where your money went and who owes you, in 10 seconds a day."
- **Proof points:** free with no entry caps, no bank login, works offline, your data you can export/delete.
- **Name/brand:** "Fund Evde" is distinctive (and meaningful in Malayalam?). ⚠ Check the Play Store/trademark for name clashes, and decide whether the brand is regional or national before investing in it.

### 9.2 Zero-budget channels (ranked for our situation)
1. **App-store optimisation (ASO):** the highest-ROI free channel; title/short-description keywords ("expense tracker", "debt/IOU tracker", "student budget"), good screenshots, regular "What's new" text.
2. **Landing page + SEO** at the same domain: pages like "Expense tracker for students in India", "Track money you lent to friends", privacy page. Content compounds.
3. **Campus & community seeding:** college WhatsApp/Telegram groups, hostel networks, student clubs, finance-literacy clubs; ask 10 friends to recruit 10 each (also solves the 12-tester requirement).
4. **Reddit / communities (carefully):** answer real questions ("how do you track pocket money?"), disclose that you built it, respect subreddit rules; lead with insight, not a pitch.
5. **Product Hunt / Indie Hackers / dev.to "build in public":** one well-prepared launch plus ongoing posts. Brings early feedback more than mass users.
6. **Short-form video** (Instagram Reels/YouTube Shorts): 20-second "how I track pocket money" demos; the app's speed is visual.
7. **Built-in viral loops:** the **WhatsApp reminder / shareable statement** is a natural invite ("Open Fund Evde to see what you owe me"); group splits pull in friends.
8. **Referrals/ratings prompts:** ask for a Play review only after a success moment (e.g. after the 5th entry), never on first launch.

Always add unique tracking (UTM) links per channel, so you learn which one works.

### 9.3 Metrics that matter (instrument these early, privately)
- **Activation:** % of new users who log a first entry within 5 minutes.
- **Retention:** Day-1 / Day-7 / Day-30 (expect single digits to low teens at D30; improving this beats chasing installs).
- **Habit:** entries per active user per week; % using recurring/budgets.
- **Growth:** installs by channel, invites sent/accepted (WhatsApp shares).
- **Quality:** crash-free sessions, store rating, support requests.
- **Cost:** Firestore reads per active user per day.

### 9.4 Monetisation (decide later, design for it now)
Lessons from Splitwise: capping free entries and adding ads pushed users away, so **never paywall the core loop**. Options when the time comes, in order of fit: (1) optional **Pro** for convenience features (cloud backup history, advanced reports, widgets, themes, multi-currency), priced for students, (2) one-time "support the developer" purchase, (3) partnerships only if transparent and non-intrusive. Avoid selling data or pushing loans (that is what users complain about in other apps). ⚠ Paid features on Play must use Google Play Billing.

---

## 10. Phased roadmap (proposed)

Time is relative effort for one developer working with Claude; adjust to your availability.

| Phase | Goal | Contents | Exit criteria |
|---|---|---|---|
| **0 ✅ Done** | Installable, branded | PWA fixed, logo/icons, offline cache, SPA rewrite, `PROJECT_OVERVIEW.md` | Lighthouse PWA passes; installs on phone |
| **1** (≈1–2 wks) | **Trust & correctness** | Security rules + emulator tests, atomic balances, edit entries, undo, delete account (in-app + web page), privacy policy/terms, password reset/verify, toasts, remove mock code, money-logic unit tests | Rules deployed & tested; no known data-corruption paths |
| **2** (≈2–3 wks) | **Simplicity & speed** | Quick-add, onboarding (persona), bottom nav, search/filter, month-vs-last, recurring, dark-mode/accessibility pass, PWA shortcuts | New user logs first entry <60 s in usability tests with 5 people |
| **3** (≈1 wk + 14 days wait) | **Play Store closed test** | TWA build, assetlinks, listing assets, Data safety, recruit ≥12 testers, 14-day clock | Production access granted |
| **4** (≈2–3 wks) | **Student & irregular-income features** | Safe-to-spend, until-next-credit budgets, one-off tag, category budgets, savings goals, weekly recap | Testers say it "fits how my money works" |
| **5** (≈3–4 wks) | **Social & growth** | Groups/splits, shareable statements, due dates, invite loop, landing/SEO site, ASO polish | Measurable referrals; D7 retention target set from real data |
| **6** (later) | **Auto-capture & native** | Paste-SMS/CSV import → Capacitor, widgets, biometrics, optional on-device SMS capture (Play review) | Driven by user demand |
| **Ongoing** | Scale & ops | Date-range queries, summaries, Cloud Functions, backups, monitoring, support | Cost/user and crash-free rate tracked |

Phases 1 and 2 can overlap with preparing store assets; **Phase 1 must finish before any public promotion**, since it protects user data.

---

## 11. Edge-case checklist

**Money & data**
- Zero, negative, huge, or many-decimal amounts; paise precision; rounding in splits (₹100 ÷ 3).
- Two devices editing the same person at once; double-tap on Save; offline write conflicts.
- Deleting a category/person that has history; renaming a category after use (history keeps old name by design).
- Settling more than owed (flip direction), settling exactly zero, deleting a transaction that was part of a settlement.
- Future-dated entries; backdated entries across month/year boundary; timezone/DST changes (store UTC `Timestamp`, display local).
- Week start (Mon vs Sun), financial year vs calendar year (India: Apr–Mar), leap days, 31st-day recurring items.
- Very long notes/names, emoji, Indic scripts, RTL, name duplicates ("Rahul" twice).
- 10k+ entries performance; CSV export with commas/quotes/newlines/Excel-formula injection (`=`, `+`, `-`, `@` prefixes).

**Account & access**
- Forgot password; email change; unverified email; account deletion mid-sync; session on a shared/public device (auto-logout, app lock).
- Sign-in with Google and email using the same address.
- Offline first launch, expired auth token while offline, clock skew.

**Platform**
- iOS Safari PWA quirks (no install prompt, limited push, storage eviction); Android WebView/TWA fallback when Chrome is old.
- Service-worker update stuck on old version; cache bust after breaking change; push permission denied/revoked; notification duplicates.
- Low-end phones, small screens (320 px), large text, dark/light switch, landscape.

**Product & legal**
- Minors using the app (age gate), shared phones, user asks "export everything" and "delete everything", breach scenario, store rejection (policy), Firebase quota exhaustion.

---

## 12. Decisions I need from you

1. **Primary audience:** are students (A) the first target, or do you want to lead with another segment?
2. **Age policy:** 18+ only at launch, or allow younger students with consent flow?
3. **Languages:** English only for now, or add Hindi/Malayalam/other early?
4. **Play account type:** personal ($25, 12-tester rule) or organisation (needs D-U-N-S, slower to set up but no tester rule)?
5. **Monetisation stance:** free forever for now, or plan an optional Pro?
6. **Auto-capture (SMS):** keep postponed (recommended), or is it a must-have for you?
7. **Group splitting:** is it core for your vision or a "later" idea?
8. **Time budget:** hours/week you can give, so we size phases honestly.
9. **Data policy:** OK with the "owner-only, delete-anything" privacy promise as a headline feature?
10. **Brand:** keep "Fund Evde", and who is the public-facing "publisher" name on the store listing?

---

## 13. Sources (accessed 2026-12-09)

- Expense-tracker landscape (India): calcwise.finance guide; pocketclear.app; getfinny.app; echai.ventures; moneyview.in; decentro.tech
- Why people quit: Product Hunt discussions (“Why do most people stop using expense tracking apps…”, “What's the money app you rage-quit…”); dev.to “why people hate finance apps”; joingerald.com articles
- Splitwise changes: moneycrashers.com/splitwise-review; getfinny.app/blog/splitwise-pricing-2026; localsinsider.com Splitwise review
- Student budgeting: moneycrashers.com best budgeting apps for college students; educba.com; joingerald.com student articles
- Retention benchmarks: uxcam.com mobile retention benchmarks 2026; getstream.io app retention guide; braze.com mobile app retention; emarketer.com (Airship data); CleverTap BFSI benchmark
- Google Play: support.google.com/googleplay/android-developer/answer/14151465 (testing requirement); /13327111 (account deletion); /9047303 and /16909972 (SMS permissions); developer.android.com default-handlers; developer.android.com/developer-verification
- TWA/PWABuilder: developer.chrome.com Trusted Web Activity; developers.google.com/codelabs/pwa-in-play; web.dev using-a-pwa-in-your-android-app; capgo.app PWABuilder vs Capacitor
- India DPDP Rules 2025: PIB release (Nov 2025); Khaitan & Co ERGO note; scconline.com summary; EY, Treelife, Inc42 analyses
- Firebase: firebase.google.com/docs/firestore/pricing; firebase.google.com/pricing; firebase.google.com/support/guides/security-checklist; firebase.google.com/docs/projects/dev-workflows/general-security-guidelines
- Marketing: setapp.com (advertise without paid ads); appalize.com (zero-budget indie app); buildd.co (first 1,000 users); catdoes.com (promote app no budget)
- India SMS-based, on-device trackers (for positioning only): Play/F-Droid/GitHub listings for PennyWise AI, Cashiro, Koshly
