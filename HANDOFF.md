# Handoff

Read this first, then `README.md` and `docs/`.

## Current state (12 Dec 2026)

- Name chosen: **Payad** (pay + yaad). No app or company found with this exact name; close ones exist (Payd in Kenya, PAYD in UAE, PayAdmit).
- Domains free on 12 Dec 2026: payad.io, payad.co, payad.ai, payadapp.com. payad.com is premium. payad.app and payad.net are taken.
- Scope decided: Payad **never sends money**. Level 1 first (reminders, in-app drafts, history, no bank connection). Level 2 (drafts inside banks for business accounts) later.
- First client: business owner, company and personal accounts at most major banks (exact list pending), sends to own accounts, people, vendors, subscriptions, bills. Over Rs 100,000 needs in-app review.
- No code yet. Planning docs only.

## Domain decision

- Build now on the free Vercel URL (`*.vercel.app`). Buy payad.io later, once Payad makes money.
- The only feature that needs a domain early is **inbound bank alert emails** (Week 3: Resend receiving needs a domain with MX records). Buy the cheapest available domain at that point, or push that feature later and use statement uploads in the meantime.
- Meta's WhatsApp setup needs a public privacy policy URL; the Vercel URL works for that.

## Next steps

1. Week 1 build in Claude Code: follow the build order in `CLAUDE.md`.
2. Start business registration/NTN and Meta business verification in parallel (slowest part).
3. Confirm the client's exact bank list.
4. Before spending on the brand: check payad.pk with PKNIC and the trademark with IPO Pakistan.

## Rules for whoever builds

- Read the docs before changing anything.
- Keep it simple. No features beyond `docs/level-1.md` without asking.
- UI: dark purple theme, Inter font, gradient buttons (`--p:#7b5cf6`, `--p2:#22d3ee`).
- AI is Claude Haiku 4.5. Amounts and accounts never come from AI output.
- Never store bank passwords, MPIN, OTP or card numbers.
