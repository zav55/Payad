# App spec: every screen, button and setting (Level 1)

Build the app and UI first with sample data, then wire Supabase, then add agents one at a time. Payad never sends money: every "send" in this app means the owner sends from his own bank app.

Look and motion: see `docs/design.md`.

## Navigation

**Floating bottom bar** (from inspiration 2): a glass pill with 4 icons, plus a separate round button on its right.

| Pill icon | Opens | Badge |
| --- | --- | --- |
| Home | Home | none |
| Inbox | Drafts and tasks waiting on him | count of items needing action |
| Payments | Saved payment rules | none |
| History | All past payments across banks | none |
| Round blue button | **Agent**: tell Payad a payment in Urdu or English | pulses when a draft is ready |

- **Long-press or swipe up on the pill:** expands into a glass menu (inspiration 2): Home, Inbox, Payments, History, Recipients, Accounts, Settings.
- **Long-press the avatar** (top right on Home) opens the switcher (inspiration 6): his businesses plus a personal profile, and the agent mode: **Active**, **Quiet** (reminders only, no calls) or **Paused** (freeze everything).
- Back is a swipe from the left edge or a top-left chevron. Sheets close with a swipe down or ✕.

## 0. First launch

### 0.1 Splash
- Glass orb in the middle (inspiration 4). Press and hold to reveal "Meet Payad. Aap ke payments, yaad rakhe ga." Recipient and bank icons burst out of the orb.
- Buttons: **Continue** (primary), **اردو / English** toggle (top right).

### 0.2 Sign in
- Phone number field with +92 prefix, then **Send code** (invite-only: unknown numbers see "Payad is invite-only. Ask for an invite on WhatsApp").
- 6-digit code screen, **Resend in 0:30**.
- **Create passkey** (fingerprint or face). Skip is not offered.
- **Set up authenticator app** (QR + 6-digit check). Shown once; can be done later from Settings, with a reminder banner until it's done.

### 0.3 Setup wizard (8 steps, progress dots, can leave and resume)
1. **Your business:** business name, your name, language. Buttons: Next.
2. **Your accounts:** add each bank account (bank picker with logos as plain coloured initials, account title, last 4 digits, Business or Personal, tags). Buttons: + Add account, Next. Never asks for passwords. A line says so.
3. **Your recipients:** add or skip for now. Same form as Recipients → Add.
4. **Save payees in your bank apps:** checklist per bank; each row has a **Done** tick.
5. **Bank email alerts:** per bank: "Turn on email alerts" with steps and a **Done** tick, or **This bank has no email alerts**.
6. **Forward alerts:** shows his private address with **Copy**, a 4-step Gmail guide with screenshots, and the Gmail confirmation code when it arrives (live). Status: Waiting / Connected ✓.
7. **WhatsApp and calls:** shows our WhatsApp number with **Save contact** and **Open WhatsApp** (prefilled "hi"). Shows our calling number with **Save contact**. Status: Waiting for your hi / Connected ✓.
8. **Upload statements (optional):** drop PDF or Excel per account, or **Skip**.
- Finish: success screen (inspiration 5 style) "You're set. Payad will remind you before every payment." **Go to Home**.

## 1. Home

Top: greeting with his name, date (Gregorian, with Islamic date small), avatar (long-press: switcher).

1. **Today card** (large white card under the black top panel): "3 payments due today · Rs 4,20,000". Button: **Open Inbox**. If nothing due: "Nothing due today. Next: Ali Raza, Fri 5th."
2. **Alert strip** (only when needed): "1 draft over Rs 1 lakh needs your review" → opens it. "Missed yesterday: Electricity bill" → opens it. Swipe to dismiss for today.
3. **Accounts carousel** (inspiration 5 cards): one card per bank account, coloured per bank, shows bank, title, •••• last 4, Business/Personal chip, and **"Paid this month: Rs X"** (from history; we never show balances because we don't have them). Swipe sideways. Tap: Account detail. Last card: **+ Add account**.
4. **Quick actions** (2 pill buttons under the cards, inspiration 5 "Withdraw/Deposit" style): **New payment** (opens Agent), **Add recipient**.
5. **Upcoming** (next 7 days): rows with recipient avatar/initials, name, due date, amount, account chip. Tap: rule detail. **See all** → Payments.
6. **Recent activity** (last 5 from History, inspiration 5 rows): recipient, date, amount, source badge (Alert, Statement, Marked sent, Receipt). **See all** → History.

## 2. Inbox

Tabs (segmented, inspiration 1 style): **To send** · **Review** · **Waiting** · **Missed** · **Done**.

- **To send:** drafts he said yes to, up to Rs 100,000. Card: recipient, amount, from account, "Ready since 10:02". Tap: Draft screen.
- **Review:** over Rs 100,000, waiting for the high-value review. Card shows a lock icon.
- **Waiting:** reminders sent, no reply yet. Shows "WhatsApp sent 10:00 · Call at 10:30". Buttons on card: **Yes**, **Change**, **Skip** (so he can answer in the app too).
- **Missed:** no answer after 2 calls. Buttons: **Make draft now**, **Skip**, **Reschedule**.
- **Done:** sent and matched today, with match status.
- Empty state per tab, in plain words.

### 2.1 Draft screen (the most important screen)
- Huge amount, amount in words under it ("Two lakh rupees only"), Urdu words when in Urdu.
- **From:** account card (bank colour, •••• 4821, Business).
- **To:** recipient name, bank, IBAN shown in groups of 4. Bills show biller and consumer number.
- Copy buttons (each copies and shows a tick): **Copy amount**, **Copy IBAN**, **Copy name**, **Copy reference** (e.g. "PAYAD-0412").
- Instruction line: "Open your Meezan app → Payees → Ali Raza → enter amount → OTP."
- Buttons (bottom bar, inspiration 1 layout): **Skip** (left, text) · **I've sent it** (primary pill).
- Secondary: **Change**, **Upload receipt**, **Snooze 1 hour**.
- After **I've sent it**: success screen (inspiration 5): "Marked as sent. We'll confirm when your bank's alert arrives." Buttons: **Add receipt**, **Done**.

### 2.2 High-value review (over Rs 100,000)
- Same as Draft, plus: recipient added date ("Added 8 months ago"), and a red warning if added under 7 days ago.
- Checkbox-style rows he must tap to confirm: Amount is right · Recipient is right · Account is right.
- **Confirm with fingerprint** (passkey). Only then does it become a normal Draft.
- **Not right? Change** goes to the rule editor.

## 3. Payments (saved rules)

- Search field + **Filter** button. Filter sheet (inspiration 1): Account, Recipient, Category, Frequency, Amount range, Status (Active / Paused). Bottom: **Reset all** · **Show 12** (count).
- Sections: **This week**, **This month**, **Later**, **Paused**.
- Row: recipient initials, name, amount, schedule ("Every month · 5th"), next date, account chip. Swipe left: **Pause**, **Delete**. Swipe right: **Make draft now**.
- **+** in header: New payment (Agent or manual form).

### 3.1 Rule detail
- Header: recipient, amount, schedule, next 3 dates.
- Rows: From account, Reminder time, Heads-up day before (on/off), Call if no reply (on/off), Notes.
- History of this rule (last 6 payments with status).
- Buttons: **Edit**, **Pause / Resume**, **Make draft now**, **Delete** (confirm sheet).

### 3.2 New / edit payment (manual form, inspiration 1 rows)
Rows open inline pickers inside the same sheet:
- **To:** recipient picker (search, recent, + Add new).
- **From:** account picker; Payad pre-picks by category with a "Picked: Business account (vendor)" note.
- **Amount:** full-screen keypad (inspiration 5) with Rs formatting and amount in words live.
- **When:** segmented **Once** / **Repeat**. Once: date picker. Repeat: Weekly (day), Monthly (date, or "last day"), Custom dates.
- **Reminder time:** inline clock + time wheel (inspiration 1).
- **Heads-up day before**, **Call if no reply:** toggles.
- **Notes.**
- Bottom bar: **Reset all** · **Save** (re-asks fingerprint when editing an existing rule or when amount is over Rs 100,000).
- Read-back card before saving: "Every month on the 5th, Rs 2,00,000 from Meezan Business to Ali Raza (HBL). Reminder 10:00 am." **Save** / **Change**.

## 4. Agent (round button)

- Chat screen, dark, big input at bottom with **mic** (hold to talk) and **send**.
- Suggested chips on empty state: "Every 5th, 2 lakh to Ali", "Pay electricity bill monthly", "What did I pay this month?"
- Agent replies with questions when needed ("Which Ali? Ali Raza (HBL) or Ali Khan (UBL)?"), as tappable chips.
- Output is always a **read-back card** (same as 3.2) with **Save** / **Change**. Nothing saves without Save.
- Questions about the past ("Ali ko 2026 mein kitna bheja?") answer from History with a small table and **Open in History**.
- Top right: **Clear chat**.

## 5. History

- Header: month switcher (‹ December 2026 ›) and total paid out this month, large.
- Mini bar of this month by account (horizontal bars with % width, colour per account).
- Search + **Filter** sheet (inspiration 1): Account, Recipient, Category, Source, Amount range, Date range, Status (Matched / Unmatched).
- List (inspiration 5 activity rows): recipient, date and time, amount, account chip, source badge. Unmatched items show an amber dot.
- Tap: **Transaction detail**: all fields, source (alert email shown as text, statement line, receipt image), linked rule/task, **Match to a payment** (for unmatched), **Add note**.
- Header buttons: **Ask** (history question, opens Agent in history mode), **Export** (CSV for the month, for his accountant).

## 6. Recipients

- Search, category chips (All, Own accounts, Vendors, Bills, Subscriptions, Family, Friends).
- Row: initials, name, bank and •••• last 4 (or biller), category, lock badge "Unlocks in 14h" if new.
- **+ Add recipient**: Name, Category, then **Bank account** (bank picker, IBAN with live check `PK` + 22, account title as his bank shows it) or **Bill** (biller, consumer number) or **Card subscription** (name, charge date, amount). Save re-asks fingerprint and sends an email alert.
- Recipient detail: total paid (this month, this year), rules for this recipient, recent history, **Edit**, **Delete** (blocked if active rules; shows them).

## 7. Accounts

- Card stack (inspiration 5) of all bank accounts.
- Account detail: bank, title, last 4, Business/Personal, tags; **Alerts status** (Connected ✓ / Last alert 2h ago / Not set up → Set up); **Statements** (list of uploaded months, **Upload statement**); rules using this account; this month paid out.
- Buttons: **Edit**, **Archive**.
- **+ Add account** (same form as setup step 2).

## 8. Settings

Grouped list, rows with icon + label + value on the right (inspiration 1 style).

**Profile**
- Name, business name, phone (read-only), email (for second-channel alerts).
- **Businesses:** add another business (switcher, inspiration 6).

**Payad agent**
- Agent mode: Active / Quiet / Paused (same as the switcher).
- Default reminder time.
- Day-before heads-up: on/off and time.
- Call if no reply: on/off, wait time (15 / 30 / 60 min), tries (1 / 2).
- Quiet hours (no calls between, e.g., 10 pm and 8 am).
- Language for WhatsApp and calls: Urdu / English.

**Safety**
- High-value review threshold: Rs 1,00,000 (can be lowered anytime; raising it needs fingerprint and takes effect after 24 hours).
- New recipient lock: 24 hours (fixed, shown for info).
- Passkeys and devices: list, **Remove device**.
- Authenticator app: set up / reset.
- **Freeze everything** (red, confirm sheet): pauses every rule and reminder until unfrozen with fingerprint.

**Connections**
- WhatsApp: number, status, **Reconnect** (sends a fresh "hi" link).
- Calls: number, **Test call**.
- Bank alert forwarding: his private address (**Copy**), last email received, **Setup guide**.

**Team**
- Members list: Owner, Accountant (view-only). **Invite accountant** (phone), **Remove**.

**Activity log**
- The add-only audit log: who did what, when. Filter by type. Read-only.

**Plan and billing**
- Current plan, next charge, invoices. **Change plan**.

**Data**
- **Export everything** (CSV/ZIP).
- **Delete my account** (explains what happens, confirm with fingerprint, 7-day grace).

**Help**
- WhatsApp support, FAQ, privacy policy, terms, app version.

## 9. Shared states and system screens

- **Freeze banner** across the top of every screen when paused, with **Unfreeze**.
- **Offline banner:** "You're offline. Changes will sync."
- **Error screens** in plain words with a **Try again** button.
- **Success screen** (inspiration 5): used after Mark as sent, setup finished, recipient added.
- **Toasts** for copies and small saves.
- **Re-auth sheet:** fingerprint prompt used before sensitive actions, with a PIN fallback.
- **Loading:** skeleton rows, never spinners on full screens.

## 10. Notifications (outside the app)

- WhatsApp heads-up (day before), reminder with Yes / Change / Skip, "Draft ready", "Matched ✓", "Missed".
- AI call (if no reply).
- Email: new recipient added, rule changed, high-value review done, new device signed in.
- Web push (PWA) for "Draft ready" and "Review needed".

## What's NOT in Level 1

Balances, bank connections, sending money, cards, loans, investing, chat between users, multi-currency. Ask before adding anything not listed here.
