# Product and workflows

## Core rule

AI handles language only: understanding the owner, talking to him, reading alert emails, statements and receipts. Every amount, account and date comes from the saved rule in the database, never from AI output at send time. Payad never sends money.

## Agents

| Agent | Job | Built with | Never allowed to |
| --- | --- | --- | --- |
| Intake agent | Turns plain Urdu/English into a rule. Picks the source account by category. Asks for anything missing, reads it back, saves only on Save tap | Claude Haiku 4.5 + tool calls | Invent an account number; it picks only saved recipients |
| Scheduler | Every 15 min, finds due rules and creates tasks. Moves weekend/holiday dates | Supabase cron, no AI | Skip confirmation |
| Confirmation agent | WhatsApp reminder with Yes / Change / Skip; AI call after 30 min of no reply; saves transcript and recording | WhatsApp Cloud API, ElevenLabs, Twilio | Change amount or recipient on a call, or approve anything over Rs 100,000 |
| Draft builder | Shows the send card: bank app to open, payee, amount, copy buttons | Edge function, no AI | Hold or ask for OTP, MPIN or passwords |
| History agent | Reads forwarded bank alert emails, statements and receipts; matches them to tasks; flags mismatches | Claude Haiku 4.5 (text + vision) | Mark a task done without a receipt, alert or Sent tap |
| History assistant | Answers questions from the log | Claude Haiku 4.5, read-only | Write to the database |

## Workflows

### 1. Creating a rule
1. Owner types or speaks the instruction.
2. Intake agent fills: source account, recipient, amount, schedule, reminder time.
3. Asks if unclear ("which Ali?").
4. Read-back card; nothing saves until Save.
5. Logged with old/new values.

### 2. Picking the account
- Accounts tagged business, recurring or personal at setup.
- Recipients tagged own account, vendor, bill, subscription, friend, family.
- Business, vendors, bills, recurring: company account. Friends and family: personal account.
- Read-back card shows the choice; owner can change it.

### 3. Due day
1. Day before, 6 pm: heads-up on WhatsApp.
2. On the day: reminder with Yes / Change / Skip.
3. Yes, up to Rs 100,000: draft ready.
4. Yes, over Rs 100,000: high-value review in app first (full details, amount in words, fingerprint or PIN; red warning if recipient is under 7 days old).
5. Change: opens the app; any edit needs a fresh Save.
6. Skip: marked skipped with reason.
7. No reply in 30 min: AI call. No answer twice: marked missed, stays open. Nothing is ever sent automatically.

### 4. Sending (owner does this)
1. Draft card: open your bank app, payee Ali Raza, Rs 200,000.
2. Owner sends in the bank app with OTP or biometric.
3. Taps Sent, optionally attaches the receipt.

### 5. History and matching
1. Bank alert email arrives (forwarded): History agent extracts amount, account, counterparty, reference, time.
2. Matches it to the open task. Match: done, short WhatsApp confirmation. No match within 24 h: flagged.
3. Statement uploads reconcile the month.

### 6. Bills and subscriptions
- Bills saved with biller and consumer number; owner pays through the bank app's bill payment.
- Card subscriptions: reminder before charge date, logged.

### 7. Failures
- Bank rejects (balance, limit): owner marks failed with reason; task stays open.
- Amount above Raast/IBFT daily limit: warned at Save; large amounts may need RTGS (bank hours, working days).
- WhatsApp or calls down: email + in-app alert.
- New recipient under 24 h old: blocked.

## Stack

| Part | Tool |
| --- | --- |
| App | Next.js on Vercel, installable PWA |
| Data, auth, storage, cron | Supabase (Postgres with RLS, Auth with passkeys/2FA, Storage, Edge Functions) |
| AI | Claude Haiku 4.5 |
| WhatsApp | Meta WhatsApp Cloud API (direct) |
| Calls | ElevenLabs voice agent + Twilio |
| Inbound email | Resend receiving |
| Errors | Sentry |

## Data model (all tables have `org_id` for multi-tenant RLS)

- `orgs`, `members` (owner, accountant view-only)
- `source_accounts`: bank, title, last 4, type, tags
- `beneficiaries`: name, bank, IBAN (encrypted) or biller + consumer no., category, created_at, unlocked_at
- `rules`: source, beneficiary, amount, schedule, reminder time, status
- `tasks`: one per due payment; status due, confirmed, review, draft_ready, sent, done, skipped, missed, failed
- `confirmations`: channel, answer, transcript, recording link, time
- `bank_events`: parsed alert emails and statement lines (raw kept)
- `receipts`: image, extracted fields
- `audit_log`: add-only; who, what, old, new, time
