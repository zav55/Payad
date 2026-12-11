# Payad

**Pay + yaad.** The payments assistant for Pakistani business owners.

Payad remembers every payment you have to make, reminds you on WhatsApp, calls you if you don't answer, prepares the transfer as a ready draft, and keeps a full history across all your banks.

**Payad never sends money.** You send it yourself from your own bank app, with your own OTP or biometric. We never see your bank password, MPIN or OTP.

## The problem

Business owners pay many people from many bank accounts: vendors, bills, rent, salaries, family, their own accounts. They forget, get chased, and feel embarrassed. Bank apps only show one bank and never remind you.

## What Payad does (Level 1)

1. **Remembers:** tell the agent in Urdu or English, "har mahine 5 tareekh ko 2 lakh Meezan se Ali ke HBL mein." It saves the rule after you tap Save.
2. **Reminds:** WhatsApp heads-up the day before, a reminder on the day with Yes / Change / Skip, and an AI call if you don't reply.
3. **Drafts:** "Your draft is ready": payee, bank, amount, with copy buttons. Above Rs 100,000, you review it in the app with fingerprint or PIN first.
4. **You send:** from your own bank app, with your OTP.
5. **Records:** history from your Sent taps, receipts, forwarded bank alert emails and statement uploads, across every bank. Ask it things like "Ali ko 2026 mein kitna bheja?"

## Levels

| Level | What it is | Banks | Status |
| --- | --- | --- | --- |
| 1 | Reminders, in-app drafts, history. No bank connection | All 33 scheduled banks, business and personal | Building first |
| 2 | Draft sits inside the bank as "pending approval", history from bank statement feeds | Business accounts at banks with API/H2H (HBL, UBL, Meezan, Bank Alfalah, Allied, JS, BankIslami, Citi; MCB to confirm) | Later, one bank at a time |

## Docs

- [App spec](docs/app-spec.md): every screen, button and setting
- [Design guide](docs/design.md): colours, type, motion, and the UI inspiration stills in `docs/inspiration/`
- [Level 1 build plan](docs/level-1.md): what we build, client setup, accounts and keys, budget, timeline
- [Product and workflows](docs/product.md): agents, workflows, data model
- [Security](docs/security.md): rules and one-person-only access
- [Banks and Level 2](docs/banks.md): which banks can connect and how
- [Market and competitors](docs/market.md): who else is close, pricing
- [Visual explainer](docs/explainer.html): open in a browser
- [Handoff](HANDOFF.md): current state and next steps for whoever picks this up
- [CLAUDE.md](CLAUDE.md): build rules and build order for Claude Code

## First client

A business owner with company and personal accounts at most major banks. Sends to his own accounts, people, vendors, subscriptions and bills. No amount cap; over Rs 100,000 needs the high-value review.
