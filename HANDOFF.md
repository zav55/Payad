# Handoff

Read this first, then `README.md` and `docs/`.

## Current state (12 Dec 2026)

- Name chosen: **Payad** (pay + yaad). No app or company found with this exact name; close ones exist (Payd in Kenya, PAYD in UAE, PayAdmit).
- Domains free on 12 Dec 2026: payad.io, payad.co, payad.ai, payadapp.com. payad.com is premium. payad.app and payad.net are taken.
- Scope decided: Payad **never sends money**. Level 1 first (reminders, in-app drafts, history, no bank connection). Level 2 (drafts inside banks for business accounts) later.
- First client: business owner, company and personal accounts at most major banks (exact list pending), sends to own accounts, people, vendors, subscriptions, bills. Over Rs 100,000 needs in-app review.
- **Phase 3 done (11 Dec 2026): every screen in `docs/app-spec.md` is built with sample data.** No backend yet. See "App build" below.

## App build (sample data)

**Run it:** `npm install`, then `npm run dev` and open http://localhost:3000 on a phone-sized window. Checks: `npm run typecheck`, `npm run lint`, `npm test` (54 tests), `npm run build`. All four pass.

**Stack in use:** Next.js 16 (App Router, TypeScript strict), React 19, Tailwind v4, framer-motion, lucide-react, Inter + Noto Naskh Arabic (self-hosted via @fontsource), vitest.

**Where things are:**
- `app/globals.css`: design tokens from `docs/design.md` (light and dark colours, radii, glass for the floating layer only, Urdu RTL, reduced motion and reduced transparency).
- `components/ui/`: shared parts (Button, Chip, Row, Sheet, Segmented, Keypad, ClockPicker/TimeWheel/DateGrid, AccountCard + carousel, SwipeRow, ReadBackCard, ReauthSheet, SuccessScreen, Banner, Toaster, Skeleton, EmptyState).
- `components/nav/`: floating pill nav, agent button, expanded menu, mode/business switcher.
- `app/*`: one folder per screen. Splash `/`, `/sign-in`, `/setup` (8 steps, resumes), `/home`, `/inbox`, `/draft/[id]`, `/review/[id]`, `/payments` (+ `[id]`, `[id]/edit`, `new`), `/agent`, `/history` (+ `[id]`), `/recipients` (+ `new`, `[id]`), `/accounts` (+ `new`, `[id]`), `/settings` (+ `activity`), `/privacy`, `/terms`, `/system` (offline, errors, empty states preview), `error.tsx`, `not-found.tsx`.
- `lib/store.tsx`: one React context holding all sample state and every action. **Every action writes an add-only audit entry**, mirroring the real audit log. Phase 4 swaps these actions for Supabase calls one by one; screens should not need to change much.
- `lib/sample-data.ts`: owner Kamran Sheikh, Sheikh Traders + Kamran Textiles + personal, 5 accounts, 12 recipients, 11 saved payments, 5 tasks (one per inbox tab), generated history. **"Now" is fixed at Fri 11 Dec 2026 10:12** so screens look the same every run.
- Logic with tests (`tests/`): Pakistani number grouping and amount in words EN/Urdu (`lib/format.ts`), PK IBAN check (`lib/iban.ts`), schedule dates (`lib/schedule.ts`), account auto-pick by tags (`lib/pick.ts`), high-value gate and 24h recipient lock (`lib/rules.ts`), CSV export (`lib/csv.ts`), agent preview parser (`lib/intake-preview.ts`).

**Redesign (11 Dec 2026, second session):**
- The purple and cyan gradient look is gone. Colours now come only from the inspiration videos: white and off-white, black and dark greys, blue `#0C5AFC` and `#1877FC`, yellow `#FCBA00`, cream, pink and red. Light and dark themes follow the phone setting by default. Settings, Appearance has Automatic, Light and Dark, saved on the device only (`lib/theme.ts`, `lib/theme-script.ts`).
- Sources used: Apple HIG through dickwu/apple-design-skill (type scale, 44px targets, grouped lists, no app appearance switch, glass only on the floating layer), Emil Kowalski's apple-design skill on ui-skills.com (springs without overshoot, 100ms press feedback, interruptible motion, blur with scale), pbakaus/impeccable (craft floor, no eyebrows above headings, no gradient text, motion timings; its detector reports no findings on `app` and `components`), ui-ux-pro-max (fintech guidance: trust blue, no AI purple gradients), and shadcn/Material button emphasis levels. Penpot, tldraw, Bootstrap, the System Design Primer and Awesome Design Tools had nothing this UI pass needed.
- Fonts: Inter Variable with optical sizing for Latin, Noto Nastaliq Urdu for Urdu (Naskh removed).
- Buttons: six variants with fixed roles (`components/ui/Button.tsx`, table in `docs/design.md`).
- Home now opens on a black top panel with the greeting, the cards and two pill buttons (inspiration 5). Lists are iOS grouped cards with hairline dividers. Toasts are black pills. The success screen is blue with our own flat characters.
- Motion tokens in `components/ui/motion.ts`; screens fade in through `app/template.tsx`; the menu backdrop is three merging black blobs (inspiration 3).
- `tests/contrast.test.ts` checks every text colour pair at 4.5:1 in both themes. The dark-mode blue `#1877FC` is for text and icons only; filled buttons use `#0C5AFC` because white on `#1877FC` is 4.1:1.

**Computers and laptops (12 Dec 2026):** at 1024px and wider the app shows a left sidebar instead of the floating pill, widens list screens to 760px and opens sheets as centred dialogs. Phones are unchanged. See "Layout on computers" in `docs/design.md`.

**Supabase (12 Dec 2026):** project "payad.io" in Mumbai (`ap-south-1`), ref `gmxbwirubjsgghlsgvhh`, free plan. The first migration `supabase/migrations/20261211200000_init.sql` is applied: all tables from `docs/product.md` with `org_id` and RLS (members read, owners write, accountant view-only), audit rows written by triggers on every table, audit log add-only (update/delete blocked), IBANs encrypted with a Vault key (`set_iban` in, `beneficiary_iban()` out), task amounts copied from the saved rule, and a guard so a task over the review limit (never above Rs 100,000) cannot reach draft without a signed-in owner's review. `pg_cron` is on. `supabase/tests/rls_check.sql` was run on 12 Dec 2026: **30 of 30 checks pass** (other business cannot read or write, accountant view-only, signed-out visitor sees nothing, IBAN encrypted and never in the audit log, Rs 100,000 gate, webhook cannot review, audit log add-only). All test rows roll back. Migration `20261212000000_fk_indexes.sql` adds the indexes the performance advisor asked for. The security advisor flags `create_org` and `beneficiary_iban` as callable by signed-in users: intended, both check the caller. The app still uses sample data. The old Tokyo project was deleted. `IBAN_ENCRYPTION_KEY` was removed from `.env.example`; the key lives in Vault.

**Fixed 12 Dec 2026:** Settings no longer offers a high-value limit above Rs 100,000 (the database refuses it, non-negotiable 4).

**Simulated for now (replace in phase 4/5):**
- In demo mode (sample data) the fingerprint sheet still always succeeds; signed in, it uses the real passkey.
- The Agent screen uses `lib/intake-preview.ts`, a small local parser that only matches saved recipients and accounts. It stands in for the Claude intake agent; the read-back card + Save flow is the real shape. Hold-to-talk mic is visual only.
- Setup: Gmail forwarding code "arrives" after a few seconds, WhatsApp connect, statement upload and receipt upload just record the file name; nothing is parsed.
- History "Ask" uses canned answers from sample rows. Plan/invoices, test call, export-all and delete-account show the screens but do nothing real.
- `/privacy` and `/terms` are drafts and need a proper review before Meta verification.
- The app renders on the client only (AppShell waits for mount) so the fixed date and local storage don't cause hydration mismatches. Revisit when real data arrives (server components + Supabase).

**Known gaps / not broken but worth knowing:**
- Urdu: splash, nav, home and draft use `lib/i18n.ts`; the other screens are still English-only. Amount in words is shown in both.
- No PWA service worker yet (manifest and icon only). Sentry not added yet.
- Work is on `claude/app-ui-sample-data` and pushed to `main` too. Pushing `main` deploys the live site.

**Sign-in (12 Dec 2026):** real Supabase Auth, built but **waiting on dashboard settings** (below).
- `lib/supabase.ts`: one browser client (publishable key, public by design) and `plainError()` for plain-word errors. `lib/auth.tsx`: `AuthProvider` with status `loading | out | demo | in`, `needsTotp`, `logSignIn()` (adds a `sign_in` audit row per business).
- App screens need a signed-in owner; signed-out visitors go to `/sign-in`. "Look around with sample data" there turns on demo mode (`payad.demo` in localStorage) so the public site still shows the sample app. Settings has Sign out / Leave sample data.
- Flow: invite email link → create passkey → authenticator app (skippable) → `/setup`, which calls `create_org` with the business name. After that: "Sign in with passkey". Lost phone: email code (or link) → authenticator code → new passkey. A session from an email code with an authenticator set up must pass the authenticator code before app screens open (`needsTotp`).
- `ReauthSheet` asks for the passkey again (and checks it is the same person, else signs out), with the authenticator code as fallback. In demo mode it is still simulated.
- Settings: real passkey list (add on this device, remove with re-auth, can't remove the last one) and real authenticator setup (moving to a new phone removes the old one).
- Deviation from "phone invite only": no SMS provider (Twilio) yet, so invites and recovery codes go by email. Switch to phone when Twilio is set up.
- Not done yet: the app's data is still sample data even when signed in; the database does not yet require a recent re-auth for `reviewed_at`.
- **Dashboard settings to make (Supabase → Authentication):** Passkeys: on, RP ID `payad.vercel.app`, origin `https://payad.vercel.app` (add `http://localhost:3000` for local work). Sign In / Providers: turn off "Allow new users to sign up". URL Configuration: Site URL `https://payad.vercel.app/sign-in`, redirect URLs `https://payad.vercel.app/**`. Email template "Magic Link": add `{{ .Token }}` so the 6-digit code shows. Then Users → Invite user with the owner's email. Checked 12 Dec 2026 via the public settings endpoint: passkeys off, sign-ups on.

## Domain decision

- Build now on the free Vercel URL (`*.vercel.app`). Buy payad.io later, once Payad makes money.
- The only feature that needs a domain early is **inbound bank alert emails** (Week 3: Resend receiving needs a domain with MX records). Buy the cheapest available domain at that point, or push that feature later and use statement uploads in the meantime.
- Meta's WhatsApp setup needs a public privacy policy URL; the Vercel URL works for that.

## Next steps

1. **Phase 4: wire to Supabase.** Schema is applied (see above). Sign-in is built (see above; make the dashboard settings, then invite the owner and test on a real phone). Next: replace `lib/store.tsx` actions one table at a time (accounts and recipients first).
   Vercel: live at https://payad.vercel.app (team coffeekatee, project "payad", builds from `main`). `main` now holds the app (fast-forwarded from `claude/app-ui-sample-data`). `vercel.json` sets the framework to Next.js; without it the project, created when `main` had only docs, served every page as 404. The Vercel connector in Claude sessions cannot see or deploy this project; deploys happen by pushing to `main`. The site is public and shows sample data only.
   Then phase 5 agents in the order in `CLAUDE.md`.
2. Start business registration/NTN and Meta business verification in parallel (slowest part).
3. Confirm the client's exact bank list.
4. Before spending on the brand: check payad.pk with PKNIC and the trademark with IPO Pakistan.

## Rules for whoever builds

- Read the docs before changing anything.
- Keep it simple. No features beyond `docs/level-1.md` without asking.
- UI: white and black themes (Automatic, Light or Dark in Settings), colours only from the inspiration videos, no gradients. See `docs/design.md`.
- AI is Claude Haiku 4.5. Amounts and accounts never come from AI output.
- Never store bank passwords, MPIN, OTP or card numbers.
