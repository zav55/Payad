# Level 1 build plan

Level 1 has **no bank connection**. Payad reminds, drafts, calls and keeps history. The client sends every payment from his own bank app. No bank keys, no bank API, no SBP licence.

## Client setup (one time, about 20 minutes)

1. **Install and log in.** Add the app to the home screen, log in with passkey (fingerprint or face), authenticator app as backup.
   - Don't: share the login with staff. The accountant gets their own view-only seat.
2. **Add accounts.** Bank name, last 4 digits, tag: business or personal.
   - Don't: enter a bank password, MPIN, card number or OTP. The app never asks.
3. **Add recipients.** Name, bank, IBAN for each person, vendor or bill (bills use biller name and consumer number).
   - Do: check the account title the bank shows when saving the payee in the bank app.
4. **Save the same recipients once in each bank app.** After that, sending a draft is amount plus OTP.
5. **Turn on email alerts** for every bank account (bank app, internet banking or helpline).
6. **Forward bank alerts to Payad.** One Gmail rule forwarding bank alert emails to his private address, e.g. `u-7f3k@in.payad.io`. Gmail sends a confirmation code to that address; the app shows it.
   - Don't: give us the Gmail password.
7. **Save our WhatsApp and calling numbers** in contacts and send "hi" once on WhatsApp (opt-in).
8. **Optional:** upload the last 1-3 months of statements (PDF or Excel) so history isn't empty.

If a bank has no email alerts, that account's history comes from Sent taps, receipts and a monthly statement upload.

## What we set up

| Item | Used for | Notes |
| --- | --- | --- |
| Registered business + NTN | Meta business verification, client contracts | Start first: Meta asks for documents |
| Domain (payad.io or payad.co) | App and inbound email addresses | payad.com is premium |
| Resend (receiving) | Receives forwarded bank alert emails | Already in use |
| Supabase Pro | Database, auth, storage, cron, edge functions | Multi-client from day one |
| Vercel Pro | Hosting | |
| Anthropic API (Claude Haiku 4.5) | Intake, alert and statement parsing, history Q&A | Spend cap |
| Meta WhatsApp Cloud API | Reminders and buttons | New SIM never used on WhatsApp; approved utility templates |
| Twilio + ElevenLabs | AI voice calls in Urdu | No Pakistani Twilio numbers; calls come from a foreign number |
| Privacy policy and terms | Meta requirement, trust | Lawyer review |
| Sentry (free) | Error monitoring | |

Not needed: any bank account, bank API, bank keys or licence.

## Budget

**One-time (Zav builds with Claude):**

| Item | Cost |
| --- | --- |
| Domain | ~Rs 4,000/year |
| WhatsApp SIM | ~Rs 500 |
| Lawyer: privacy policy, terms, quick fintech opinion | ~Rs 50,000-150,000 (estimate; get quotes) |
| Meta, Twilio setup | Free |
| **Total** | **~Rs 55,000-155,000** |

**Monthly running:**

| Item | First client | Each extra client |
| --- | --- | --- |
| Supabase + Vercel | $45 (fixed) | $0 |
| WhatsApp utility messages ($0.015 each to Pakistan) | ~$1.50 | ~$1.50 |
| Calls (Twilio $0.18/min to PK mobile + ElevenLabs) | ~$10 | ~$4-6 |
| Claude | ~$3 | ~$2-3 |
| Resend, domain, Sentry | ~$2 | ~$0 |
| **Total** | **~$60 (~Rs 17,000)** | **~$8-10 (~Rs 2,500)** |

At Rs 9,999/month per client, margin is ~Rs 7,500 per client. Two clients cover fixed costs.

## Timeline: 4 weeks build, live in 5-6

| Week | Build |
| --- | --- |
| 1 | Business + Meta verification started. Database (multi-tenant), passkey login, accounts and recipients screens |
| 2 | Intake agent (Urdu/English), rules, scheduler, WhatsApp reminders and buttons |
| 3 | AI calls, send card with copy buttons, Rs 100,000 review, inbound alert-email parsing, statement upload |
| 4 | History screen and history Q&A, audit log, freeze button, failure alerts. Rs 100 test transfers, then launch |
| 5-6 | Buffer for Meta template approval, client onboarding and fixes |

The slow part is Meta verification and business paperwork, not code. Start those first.
