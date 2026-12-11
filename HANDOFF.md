# Handoff

Read this first, then `README.md` and `docs/`.

## Current state (12 Dec 2026)

- Name chosen: **Payad** (pay + yaad). No app or company found with this exact name; close ones exist (Payd in Kenya, PAYD in UAE, PayAdmit).
- Domains free on 12 Dec 2026: payad.io, payad.co, payad.ai, payadapp.com. payad.com is premium. payad.app and payad.net are taken.
- Scope decided: Payad **never sends money**. Level 1 first (reminders, in-app drafts, history, no bank connection). Level 2 (drafts inside banks for business accounts) later.
- First client: business owner, company and personal accounts at most major banks (exact list pending), sends to own accounts, people, vendors, subscriptions, bills. Over Rs 100,000 needs in-app review.
- **Phase 3 done (11 Dec 2026): every screen in `docs/app-spec.md` is built with sample data.** No backend yet. See "App build" below.

## App build (sample data)

**Run it:** `npm install`, then `npm run dev` and open http://localhost:3000 on a phone-sized window. Checks: `npm run typecheck`, `npm run lint`, `npm test` (25 tests), `npm run build`. All four pass.

**Stack in use:** Next.js 16 (App Router, TypeScript strict), React 19, Tailwind v4, framer-motion, lucide-react, Inter + Noto Naskh Arabic (self-hosted via @fontsource), vitest.

**Where things are:**
- `app/globals.css`: design tokens from `docs/design.md` (colours, radii, gradient, glass, Urdu RTL, reduced motion).
- `components/ui/`: shared parts (Button, Chip, Row, Sheet, Segmented, Keypad, ClockPicker/TimeWheel/DateGrid, AccountCard + carousel, SwipeRow, ReadBackCard, ReauthSheet, SuccessScreen, Banner, Toaster, Skeleton, EmptyState).
- `components/nav/`: floating pill nav, agent button, expanded menu, mode/business switcher.
- `app/*`: one folder per screen. Splash `/`, `/sign-in`, `/setup` (8 steps, resumes), `/home`, `/inbox`, `/draft/[id]`, `/review/[id]`, `/payments` (+ `[id]`, `[id]/edit`, `new`), `/agent`, `/history` (+ `[id]`), `/recipients` (+ `new`, `[id]`), `/accounts` (+ `new`, `[id]`), `/settings` (+ `activity`), `/privacy`, `/terms`, `/system` (offline, errors, empty states preview), `error.tsx`, `not-found.tsx`.
- `lib/store.tsx`: one React context holding all sample state and every action. **Every action writes an add-only audit entry**, mirroring the real audit log. Phase 4 swaps these actions for Supabase calls one by one; screens should not need to change much.
- `lib/sample-data.ts`: owner Kamran Sheikh, Sheikh Traders + Kamran Textiles + personal, 5 accounts, 12 recipients, 11 saved payments, 5 tasks (one per inbox tab), generated history. **"Now" is fixed at Fri 11 Dec 2026 10:12** so screens look the same every run.
- Logic with tests (`tests/`): Pakistani number grouping and amount in words EN/Urdu (`lib/format.ts`), PK IBAN check (`lib/iban.ts`), schedule dates (`lib/schedule.ts`), account auto-pick by tags (`lib/pick.ts`), high-value gate and 24h recipient lock (`lib/rules.ts`), CSV export (`lib/csv.ts`), agent preview parser (`lib/intake-preview.ts`).

**Simulated for now (replace in phase 4/5):**
- Fingerprint/PIN sheet (`ReauthSheet`) always succeeds after a tap; phase 4 calls WebAuthn passkeys. Sign-in code, passkey, authenticator QR are UI only.
- The Agent screen uses `lib/intake-preview.ts`, a small local parser that only matches saved recipients and accounts. It stands in for the Claude intake agent; the read-back card + Save flow is the real shape. Hold-to-talk mic is visual only.
- Setup: Gmail forwarding code "arrives" after a few seconds, WhatsApp connect, statement upload and receipt upload just record the file name; nothing is parsed.
- History "Ask" uses canned answers from sample rows. Plan/invoices, test call, export-all and delete-account show the screens but do nothing real.
- `/privacy` and `/terms` are drafts and need a proper review before Meta verification.
- The app renders on the client only (AppShell waits for mount) so the fixed date and local storage don't cause hydration mismatches. Revisit when real data arrives (server components + Supabase).

**Known gaps / not broken but worth knowing:**
- Urdu: splash, nav, home and draft use `lib/i18n.ts`; the other screens are still English-only. Amount in words is shown in both.
- No PWA service worker yet (manifest and icon only). Sentry not added yet.
- Nothing from this build is committed yet.

## Domain decision

- Build now on the free Vercel URL (`*.vercel.app`). Buy payad.io later, once Payad makes money.
- The only feature that needs a domain early is **inbound bank alert emails** (Week 3: Resend receiving needs a domain with MX records). Buy the cheapest available domain at that point, or push that feature later and use statement uploads in the meantime.
- Meta's WhatsApp setup needs a public privacy policy URL; the Vercel URL works for that.

## Next steps

1. **Phase 4: wire to Supabase.** Schema from `docs/product.md` with `org_id` + RLS on every table, migrations in `supabase/migrations`, passkey auth, then replace `lib/store.tsx` actions one table at a time (accounts and recipients first). Keep the add-only audit log.
   Then phase 5 agents in the order in `CLAUDE.md`.
2. Start business registration/NTN and Meta business verification in parallel (slowest part).
3. Confirm the client's exact bank list.
4. Before spending on the brand: check payad.pk with PKNIC and the trademark with IPO Pakistan.

## Rules for whoever builds

- Read the docs before changing anything.
- Keep it simple. No features beyond `docs/level-1.md` without asking.
- UI: dark purple theme, Inter font, gradient buttons (`--p:#7b5cf6`, `--p2:#22d3ee`).
- AI is Claude Haiku 4.5. Amounts and accounts never come from AI output.
- Never store bank passwords, MPIN, OTP or card numbers.
