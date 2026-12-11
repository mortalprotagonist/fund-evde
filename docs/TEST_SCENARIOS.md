# Test scenarios

Run locally with `npm run dev`, sign in with a **test account**, then Settings > Developer tools > **Load demo data** (tap twice). Numbers below are approximate and assume the demo data was loaded on the same day. Tick each box as you go. **Remove demo data** clears everything it added.

## 0. Setup
- [ ] Firestore rules published (includes `categoryBudgets`). Loading demo data shows "Loaded N demo items", not a red error.
- [ ] Reload the page: nothing disappears, no red toast.

## 1. Home
- [ ] Set the monthly limit to 45,000: hero says about 3,700 left, with a per-day figure for the days remaining.
- [ ] Set it to 20,000: hero shows over by about 21,000 and left shows 0.
- [ ] Remove the limit: hero switches to plain tracking, plus a "Set a monthly limit" prompt.
- [ ] Tap the hero: opens Activity with a back arrow; the arrow returns to Home.
- [ ] Eye button hides all amounts everywhere (Home, Activity, Plan, People); reload keeps the choice. Show them again.
- [ ] "Coming up" lists the future-dated concert ticket and trip advance (not counted in spent).
- [ ] "Log it again" chips show the most repeated amounts; tapping one opens Add pre-filled.
- [ ] Bills card shows Electricity overdue and Netflix due tomorrow. Budget card warns about Entertainment (over).

## 2. Adding entries
- [ ] Add an expense: Food, 150.50, no note. Appears at the top of Recent; hero changes.
- [ ] Amount 0, empty, or letters: cannot save, no crash. Typing "1a2.3.4" keeps only digits and one dot.
- [ ] Add an expense with a future date (Tomorrow or Pick date): a note says it will be saved as an upcoming bill, the button reads "Save as upcoming bill"; afterwards it is in Plan > Bills (one time), not in Recent or spent.
- [ ] Pay that bill (Paid): Add opens pre-filled, Save: an expense dated today exists and the bill is gone.
- [ ] Edit an old future-dated expense (demo concert ticket): stays an expense, with a note that it counts from that day.
- [ ] Income or lend/borrow with a future date: still saved as an entry, with a short note.
- [ ] Plan: add a bill with "One time": no auto-add switch is shown; it disappears after Paid.
- [ ] Add with a date last month: not in this month's total.
- [ ] Add income: shows green with +; does not reduce "left to spend".
- [ ] Add a new category on the fly; it appears in the list; add one with the same name in different case (` food `): reuses Food.
- [ ] Double-tap Save quickly: only one entry is created.
- [ ] On desktop press **N**: Add opens. Not while typing in a field.

## 3. Activity
- [ ] This month shows about 5 entries per day; scroll stays smooth.
- [ ] Previous / next month and week / year views change totals; last month's entries (including the one at 23:59 on the last day) are in last month, the one at 00:01 on the 1st is in this month.
- [ ] Filter by category Food: the entry with category name " FOOD " is included; the entry using an old `default-0` id may not be (known limit).
- [ ] Search by a note word ("Biryani"): matches only those.
- [ ] Open the ₹85,000 laptop entry: amount displays fully, no overflow. The very long note wraps and does not break the row.
- [ ] Edit an entry (amount and category): totals update. Delete it: "Undo" toast works.
- [ ] Swipe an entry (phone): delete/edit actions work.
- [ ] Insights: donut totals equal the month total; categories with different capitalisation are merged.

## 4. Trash
- [ ] Trash shows 3 expenses and 1 income; entries 2 and 29 days old have "days left"; the 31-day-old one is gone after a reload.
- [ ] Restore one: it returns to Activity and totals. Delete one forever: it is gone.
- [ ] Trash and restore a **lend/borrow** entry: the person's balance changes and changes back.

## 5a. Plan page layout
- [ ] One page, no toggle: summary tiles (monthly limit, budgeted, bills left this month: overdue + due until the last day of the month; later bills are not in it), then Upcoming bills and Category budgets.
- [ ] Both sections are visible on a phone with no toggle; each heading has a status line (red for overdue / over budget).
- [ ] Each section shows 3 rows with "Show all N" (demo data has 8 bills and 5 budgets); it expands and collapses in place.
- [ ] Empty account: both sections show a friendly empty state with an Add button.
- [ ] Home budget card opens Plan scrolled to Category budgets.
- [ ] 1024px and wider: the two sections sit side by side; narrower: stacked.

## 5. Plan: Upcoming bills section
- [ ] Gym (automatic, weekly, 4 weeks behind): after opening the app, 4 gym expenses of ₹500 exist, the bill moves to a future date, and reloading does **not** add more.
- [ ] Netflix due tomorrow, Electricity overdue (red). Tap Paid on Electricity: Add opens pre-filled; Save: the bill moves one month on.
- [ ] Phone plan on the 31st: next dates land on month ends (30, 28/29), then back to the 31st.
- [ ] Insurance (yearly): shows the date, not "in N days" for far dates. 30-day total counts every occurrence in the window.
- [ ] Add a bill, edit its amount, delete it.
- [ ] Remove demo data: the gym expenses it created automatically are also removed.

## 6. Plan: Category budgets section
- [ ] Rows show status ("₹X over" / "₹X left"), a bar and "₹spent of ₹limit" (no percentage). A red line appears only when budgets exceed the monthly limit.
- [ ] Each row has a list icon and a pencil icon; tapping the rest of the card does nothing.
- [ ] List icon (e.g. Food): Activity opens on this month with a "Food" chip; only Food expenses show (including the entry with category " FOOD "); the chip's x or Clear all removes it.
- [ ] Pencil: the edit screen shows what was spent this month, a "Monthly limit" field, Save, and Remove (second tap confirms).
- [ ] Add a budget for an unused category; lower the monthly limit below the total budgeted: the red warning appears.
- [ ] Demo data after Remove + Load again: Food near its limit, Entertainment over, Travel/Health comfortable, Pets unused, no duplicate rows.

## 7. People (lend / borrow)
- [ ] Asha: settled (0), history shows lend 5,000 and two repayments.
- [ ] Ravi: you owe 800. Meera: owes you 800 (the trashed 300 is not counted). Kiran: owes you 880, about 16 entries.
- [ ] Summary at the top: net across all people matches the sum.
- [ ] Settle up Kiran partly (e.g. 500): balance 380. Settle the remainder: becomes settled.
- [ ] Try to settle more than is owed: the app blocks or warns.
- [ ] Add a new person with the same name as an existing one; delete a person who has entries (should ask first).
- [ ] Turn "Lend / borrow" off in Settings: People tab and the Add sheet option disappear; Settings takes its slot. Turn on again: data is intact.

## 8. Settings
- [ ] Edit the monthly limit; toggle dark mode (also try system dark mode before first choice).
- [ ] Rename/add/delete categories and sources: the last one cannot be deleted; deleting one does not alter old entries.
- [ ] Export CSV from the avatar menu opens a valid file with this month's entries.
- [ ] Install button (HTTPS or localhost only), and notification prompt behave without errors.

## 9. Layout and devices
- [ ] Phone width (about 390px): bottom bar, + in the middle, nothing hidden behind the bar.
- [ ] Tablet (about 800px): still the phone layout, sheets as centred dialogs.
- [ ] Desktop (1024px and wider): sidebar, two-column Home, centred pages; resize across 1024px without anything jumping or overlapping.
- [ ] Dark mode on every page; Plan, Budgets, dialogs and Trash included.
- [ ] Keyboard: Tab through the sidebar and a dialog; Esc closes dialogs and menus.

## 10. Offline and sync (real phone)
- [ ] Airplane mode: open the app, add an expense, see it listed. Turn the network on: it syncs (check in a second browser).
- [ ] Open the same account on two devices: add on one, it appears on the other.
- [ ] Sign out and in: data is still there. Sign in as a different account: sees none of the first account's data.

## 11. Cleanup
- [ ] Remove demo data: counts shown; your real entries (if any) are untouched; demo people, bills, budgets are gone; categories created by the demo are gone.

## Deleting a category
- [ ] Settings > Categories > x on a category with a budget: the note lists its entry count, total, and that the budget will be removed; entries stay.
- [ ] After Delete: the budget is gone from Plan; the entries are still in Activity.
- [ ] A category with no budget and no entries just says it has no entries.

## Activity (one page)
- [ ] No List | Insights switch. Order: period bar, summary card, category chips, More insights, Filters, list.
- [ ] Spent and In in the list header equal the summary card; future-dated entries show as Planned / Expected instead.
- [ ] Tap a category: the list filters to it, scrolls into view, and a chip appears; tap it again (or the chip x) to clear.
- [ ] The categories are a sideways-swipe strip of chips (name, amount, share); More insights opens a full screen (back arrow, its own period bar) with split chart, bars, highlights, money in; Back returns to Activity on the same period (try Year, then More insights, then Back).
- [ ] Scroll down: the Filters row stays at the top and also shows the period with arrows; the arrows change the period.
- [ ] Search icon: type a name, a category or an amount: results come from all dates, summary and period bar are hidden, clear brings them back.
- [ ] Tap the Activity tab while scrolled down: jumps to the top. Opening any page starts at the top.
- [ ] From Home (hero or See all) and Plan (list icon) a back arrow appears and returns there; from the bottom bar there is none.
- [ ] Empty period: only the list's empty message shows (no blank charts).
- [ ] Category chips: a fade shows on the right while more chips are hidden and disappears at the end; the first time in a session the row slides slightly and settles back (not with reduced motion on).
- [ ] Insights screen: a By category card lists every category with bar and percentage, under the split chart.

## Home circle
- [ ] The circle fills to the share of the limit left, rising once on load with a slow wave on top; the amount is readable at low and high fill.
- [ ] Under 15% left the water turns amber; over the limit the circle is empty with a rose outline and "₹X over"; with no limit it is dashed with "Set a monthly limit".
- [ ] A very large amount (e.g. ₹1,00,00,000) stays inside the circle.
- [ ] Tap the circle card: opens Activity with a back arrow to Home. Edit limit does not.
- [ ] Under the circle, one alert card appears only when a category budget is near or over ("Food is over budget..."), and opens Plan > budgets; with all budgets fine there is no budget card.
- [ ] With reduced motion on, no animation, the circle is simply filled.
