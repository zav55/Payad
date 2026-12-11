# Design guide

Payad should feel like a premium iPhone app: calm, clear and smooth, in a white theme and a black theme. They follow the phone's setting unless the owner picks one in Settings. Take the **feel** of the inspiration videos, never copy their brands, logos, illustrations or names.

Stills from each video are in `docs/inspiration/` (8 frames per video). Look at them before building a screen.

## Inspiration → where it goes in Payad

| # | Still | What to take | Use it for |
| --- | --- | --- | --- |
| 1 | `1-filter-sheet-time-wheel.jpg` | Dark sheet of rows (icon, label, value right). Tapping a row expands an inline picker (analog clock + time wheel) inside the sheet. Segmented "Single time / Time range". Bottom bar: "Reset all" text button + bright pill "Continue with 4" | New/edit payment form, all Filter sheets, Settings rows, reminder time picker |
| 2 | `2-floating-nav-expand.jpg` | Floating glass pill nav with 4 icons + separate round button; expands into a glass menu list with counts | Main navigation; long-press expands to full menu |
| 3 | `3-blob-menu-reveal.jpg` | Liquid black blob morph that reveals a menu | Transition when the expanded menu opens, and setup-wizard step changes. Use sparingly |
| 4 | `4-glass-orb-onboarding.jpg` | Liquid-glass lens orb you press; content bursts out; clean sign-in buttons | Splash and first launch |
| 5 | `5-cards-activity-keypad-success.jpg` | Stacked colourful cards that fan out; swipeable card carousel; two pill action buttons; notification card; activity rows with icon, name, date, amount; big keypad; illustrated success screen | Home accounts carousel, quick actions, alert strip, History rows, amount keypad, success screen |
| 6 | `6-glass-bar-account-switcher.jpg` | Glass bottom bar that expands into account list; long-press shows status options with coloured dots | Business switcher and agent mode (Active / Quiet / Paused) |

## Colour (light and dark, from the videos only)

Every colour comes from the reference videos: white and a warm off-white (inspiration 4, 5 and 6), black and dark greys (inspiration 1 and 2), and the blue, yellow, cream, pink and red of the cards in inspiration 5. No gradients, no purple. Settings, Appearance offers Automatic (follow the phone, the default), Light and Dark. The choice is saved on the device only. `lib/theme-script.ts` sets `data-theme` on `<html>` and the status bar colour before first paint, so there is no flash of the wrong theme; dark tokens live under `:root[data-theme="dark"]`. Tokens live in `app/globals.css`; `tests/contrast.test.ts` checks that every text pair reaches 4.5:1 in both themes.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--bg` | `#F6F4F1` | `#000000` | App background |
| `--surface` | `#FFFFFF` | `#121212` | Cards, grouped lists, sheets' rows |
| `--surface-2` | `#EFECE8` | `#1E1E1E` | Secondary buttons, pressed rows |
| `--line` | `#E4E0DA` | `#2A2A2A` | Hairlines between rows, borders |
| `--ink` | `#0A0A0A` | `#FFFFFF` | Main text |
| `--mute` | `#6B6B6F` | `#9C9CA3` | Secondary text |
| `--accent` | `#0C5AFC` | `#1877FC` | Blue text, icons, focus ring |
| `--accent-fill` | `#0C5AFC` | `#0C5AFC` | Primary buttons and badges under white text |
| `--inverse` | `#0A0A0A` | `#FFFFFF` | Strong neutral buttons (Continue), toasts |
| `--hero` | `#0A0A0A` | `#121212` | Black top panel on Home (inspiration 5) |
| `--warn` | `#8A6200` | `#FCBA00` | Waiting, unmatched (text); yellow `#FCBA00` for fills |
| `--danger` | `#D92D20` | `#FF5A4F` | Errors (text); `--danger-fill` `#D92D20` under white text |
| `--ok` | `#16843D` | `#32D26A` | Matched, connected |
| `--glass` | white 72% | `#1E1E1E` 72% | Nav pill, menu, switcher only, with `blur(20px) saturate(180%)` |

Video 6 colours, the same in both themes: yellow `#FCBA00`, blue `#1877FC`, cream `#FCF6F0`, pink `#F7B6D2`, red `#E8332A`, black `#0A0A0A`. Account cards, bank marks and avatars use these, each with black or white text. Each card carries three flat shapes in the other colours.

## Type

- Inter Variable with optical sizing (`opsz` axis) for all Latin text: close to SF Pro in inspiration 1, 2, 4 and 6, and the same on Android. Tabular figures for every amount.
- Noto Nastaliq Urdu for Urdu, right to left, line height 2.1, never below 14px.
- Scale (iOS default sizes): large title 34/41 bold, title 28, headline 17 semibold, body 16-17, subhead 15, footnote 13. Nothing below 11px.
- Tracking tightens with size: about -0.025em on titles and big amounts, -0.01em on 16px labels, 0 on small text.
- Amounts: semibold, not bold. Big amount 44-56px, card amount 30px, due-today amount 34px.
- Rupee format: `Rs 2,00,000` (Pakistani grouping: lakh/crore).

## Buttons

One emphasis level per job, highest first (the shadcn and Material convention):

| Variant | Look | Use |
| --- | --- | --- |
| `primary` | Blue fill, white text | The one action a screen exists for: Save, Open draft, I've sent it |
| `inverse` | Black fill (white in dark) | Sign-in and Continue, as in inspiration 4 |
| `secondary` | Grey fill | Everyday actions beside a primary |
| `outline` | Hairline border | Low emphasis |
| `ghost` | Blue text only | Cancel, Skip, Reset all |
| `danger` | Red fill `#D92D20` | Delete, freeze |

Heights: 36px inline, 44px default, 52px for the main bottom action. Pills, fully round. Pressing scales to 0.97 in 100ms.

## Shape and spacing

- Radius: cards 24px, sheets 28px top, rows 16px, pills fully round.
- Spacing scale 4/8/12/16/24/32. Screen side padding 16-20px.
- Touch targets at least 44px.
- Bottom bar floats 12px above the home indicator; content scrolls under it.

## Layout on computers

- Phones and tablets (under 1024px): one column up to 480px, floating pill nav and agent button.
- Computers and laptops (1024px and wider, Tailwind `lg`): a 264px sidebar on the left (`components/nav/Sidebar.tsx`) with the business switcher, the menu, the Agent button and the owner. Screens with nav widen to 760px. Sheets open as centred dialogs (`useDesktop`). Clickable rows get a hover tint.
- Focused flows (draft, review, new and edit forms, agent) stay a centred 480px column with no sidebar.

## Motion

- Springs with Apple's model, written as framer-motion `bounce` and `duration` (`components/ui/motion.ts`): `bounce: 0, duration: 0.4` for ordinary UI, no overshoot. A small bounce (0.12-0.3) only after a throw: sheets, the splash bubbles, the card fan.
- Press feedback is instant: scale 0.97 over 100ms. Exits are faster than entrances (about 180ms).
- Everything can be interrupted; nothing locks input while it moves.
- Screens fade in over 200ms on navigation (`app/template.tsx`).
- Inline picker rows expand in place (height and fade), like inspiration 1.
- The nav pill morphs into the menu with a short blur cross-fade, like inspiration 2. Behind it, three black blobs grow from the nav and merge, like inspiration 3.
- Cards fan out from a stack on Home once per session, like inspiration 5.
- Splash lens: press scales to 0.96 and speeds up the rim; release throws the bubbles out, like inspiration 4.
- Toasts and menus materialise with blur and scale together, not opacity alone.
- Haptics (where the browser allows) on Save, I've sent it, and confirm.
- `prefers-reduced-motion`: fades only. `prefers-reduced-transparency`: glass becomes a solid surface.

## Components to build once

`BottomNav` (pill + agent button + expanded menu) · `Sheet` · `Row` (icon/label/value/chevron) · `InlinePicker` (date, clock+wheel, list) · `Segmented` · `Keypad` · `AmountText` (figures + words, Urdu/English) · `AccountCard` + `CardCarousel` · `ActivityRow` · `SourceBadge` · `Chip` · `Toggle` · `CopyButton` · `ReadBackCard` · `ReauthSheet` · `SuccessScreen` · `Banner` · `Toast` · `Skeleton` · `EmptyState`.

## Libraries

- Tailwind CSS with the tokens above as CSS variables; dark tokens switch on `data-theme`, so use the colour tokens rather than `dark:` classes
- Framer Motion for springs and shared layouts
- Lucide icons (thin, 1.75 stroke)
- No UI kit that fights the custom look.
