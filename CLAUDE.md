# Payad: instructions for Claude Code

Payad is a payments assistant for Pakistani business owners: it **remembers** payments, **reminds** on WhatsApp, **calls** if there's no reply, prepares a **draft**, and keeps **history** across all banks. **Payad never sends money.** The owner sends from his own bank app with his own OTP.

Read `HANDOFF.md` first, then `docs/level-1.md` and `docs/product.md`. Update `HANDOFF.md` at the end of every session (what was done, what's next, anything broken).

## Non-negotiables

1. **Never move money.** No bank logins, no screen-scraping, no automation of bank apps or websites.
2. **Never store or ask for** bank passwords, MPIN, OTP or card numbers. IBANs are encrypted at rest.
3. **AI never decides money.** Amounts, accounts, recipients and dates come only from saved database rows the owner confirmed with a Save tap. AI output is parsed into a proposal, shown in a read-back card, and saved only after the owner confirms.
4. **A WhatsApp or call "yes" never completes anything over Rs 100,000.** It only opens the in-app high-value review (fingerprint or PIN).
5. **Nothing happens automatically on no answer.** Missed stays missed.
6. **Audit log is add-only.** Every create, edit, confirmation and review writes a row. No update or delete on it.
7. **Multi-tenant from day one.** Every table has `org_id`; Row Level Security on every table; no query without it.
8. **Simple over clever.** Build only what `docs/level-1.md` lists. Ask before adding features.

## Stack

- Next.js (App Router, TypeScript, strict) on Vercel, installable PWA
- Supabase: Postgres + RLS, Auth (passkeys + TOTP), Storage, Edge Functions, `pg_cron`
- Claude Haiku 4.5 (`claude-haiku-4-5`) via Anthropic API for intake, parsing and history Q&A, using tool calls with strict JSON schemas
- Meta WhatsApp Cloud API (direct, utility templates)
- ElevenLabs voice agent + Twilio for calls
- Resend receiving for forwarded bank alert emails (needs a domain; see HANDOFF)
- Sentry for errors
- UI: white and black themes (follow the phone, or Light/Dark picked in Settings), colours only from the reference videos (blue `#0C5AFC`/`#1877FC`, yellow `#FCBA00`, cream, pink, black, white), no gradients. Inter Variable, Noto Nastaliq Urdu. Tokens and rules in `docs/design.md`. Urdu and English text; Urdu shown right-to-left where used.

## Current phase: app and UI first, agents later

Build every screen in `docs/app-spec.md` with the look in `docs/design.md` (stills in `docs/inspiration/`). Order:

1. [x] Design tokens, fonts, shared components from `docs/design.md`
2. [x] Navigation (floating pill + agent button + expanded menu + switcher)
3. [x] Screens with sample data:
   - [x] Splash
   - [x] Sign in
   - [x] Setup wizard
   - [x] Home
   - [x] Inbox
   - [x] Draft
   - [x] High-value review
   - [x] Payments
   - [x] Rule detail
   - [x] New payment
   - [x] Agent (UI only)
   - [x] History
   - [x] Recipients
   - [x] Accounts
   - [x] Settings
   - [x] System screens
4. [ ] Wire to Supabase (schema, RLS, auth with passkeys), replacing sample data
5. [ ] Then the agents, one at a time, in this order: Scheduler → WhatsApp reminders → Intake agent → History agent (alert emails, statements, receipts) → AI calls → History assistant

The detailed checklist below is the full Level 1 scope; follow the phase order above.

## Build order (Level 1)

Tick these off here as they're done.

**Week 1: foundation**
- [ ] Next.js app, PWA manifest, theme, layout, Sentry
- [ ] Supabase schema from `docs/product.md` (orgs, members, source_accounts, beneficiaries, rules, tasks, confirmations, bank_events, receipts, audit_log), RLS on all, migrations in `supabase/migrations`
- [ ] Auth: phone invite only, passkey login, TOTP backup, re-auth helper for sensitive actions
- [ ] Accounts screen (bank, last 4, type, tags)
- [ ] Recipients screen (IBAN validation `PK` + 22 chars, or biller + consumer no.), 24-hour unlock, second-channel email alert on add

**Week 2: rules and reminders**
- [ ] Intake agent: chat input -> Claude tool call -> proposed rule -> read-back card -> Save
- [ ] Source-account picking by tags (business/recurring -> company, friends/family -> personal)
- [ ] Scheduler: `pg_cron` every 15 min creates tasks; weekend/holiday shift; day-before heads-up
- [ ] WhatsApp: templates, reminder with Yes / Change / Skip buttons, one-time tokens expiring in 2 h, ignore other numbers, webhook signature check

**Week 3: confirm, draft, history in**
- [ ] AI call after 30 min no reply (ElevenLabs + Twilio), 2 tries, transcript and recording saved
- [ ] Draft card with copy buttons; "Sent" tap; receipt upload + Claude vision extraction
- [ ] High-value review over Rs 100,000: full details, amount in words, fingerprint/PIN, red warning for recipients under 7 days old
- [ ] Inbound bank alert emails (Resend) -> parse -> `bank_events` -> match to tasks
- [ ] Statement upload (PDF/Excel) -> parse -> `bank_events`

**Week 4: history and safety**
- [ ] History screen, filters, per-recipient totals; history Q&A (read-only)
- [ ] Freeze button; failure alerts (email + in-app if WhatsApp/calls fail)
- [ ] Accountant view-only seat
- [ ] End-to-end test with Rs 100 transfers on real banks

## Definition of done (every feature)

- Works on a 360px phone screen and desktop
- RLS tested: another org cannot read or write it
- Audit log rows written
- Errors handled and shown in plain words; no silent failures
- No secrets in client code; server keys only in Edge Functions / server routes
- Typecheck and lint pass; key logic has tests (rule scheduling, IBAN validation, high-value gate, alert parsing)

## Environment

See `.env.example`. Never commit `.env*` files.
