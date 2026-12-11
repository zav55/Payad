# Design guide

Payad should feel like a premium iPhone app: dark, calm, glassy, smooth. Take the **feel** of the inspiration videos, never copy their brands, logos, illustrations or names.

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

## Colour (dark only for Level 1)

The videos are near-black with one bright accent. Payad uses deep purple-black with the brand gradient.

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#0B0814` | App background |
| `--surface` | `#15101F` | Cards, sheets, rows |
| `--surface-2` | `#1E1730` | Pressed rows, inputs, expanded pickers |
| `--glass` | `rgba(30,23,48,0.6)` + `backdrop-filter: blur(24px) saturate(140%)` | Nav pill, expanded menu, switcher |
| `--line` | `#2A2240` | Dividers, borders |
| `--ink` | `#F3F0FF` | Main text |
| `--mute` | `#A39DC0` | Labels, secondary text |
| `--p` | `#7b5cf6` | Primary |
| `--p2` | `#22d3ee` | Gradient end, links, success ticks |
| `--grad` | `linear-gradient(135deg, var(--p), var(--p2))` | Primary buttons, agent button, Today card edge |
| `--warn` | `#F5B544` | Unmatched, waiting |
| `--danger` | `#F25C7A` | High-value warning, freeze, delete |

Account cards get one colour each (picked per bank when added), bright and flat like inspiration 5, with dark text where the colour is light.

## Type

- Inter (Latin) + Noto Nastaliq Urdu or Noto Naskh Arabic (Urdu). Urdu text right-to-left.
- Amounts: Inter 700, `font-variant-numeric: tabular-nums`. Big amount 44-56px; card amount 28px.
- Titles 24-32px 700; body 16px; labels 13-14px; nothing below 12px.
- Rupee format: `Rs 2,00,000` (Pakistani grouping: lakh/crore).

## Shape and spacing

- Radius: cards 24px, sheets 28px top, rows 16px, pills fully round.
- Spacing scale 4/8/12/16/24/32. Screen side padding 16-20px.
- Touch targets at least 44px.
- Bottom bar floats 12px above the home indicator; content scrolls under it.

## Motion

- Springs, not linear (Framer Motion: `type: "spring", stiffness: 380, damping: 32`).
- Inline picker rows expand in place (height + fade), like inspiration 1.
- Nav pill expands into the menu from its own position (shared layout animation), like inspiration 2.
- Cards fan out from a stack on Home load once per session, like inspiration 5.
- Splash orb: press scales down 0.96, release bursts icons outward with physics, like inspiration 4.
- Haptics (where the browser allows) on Save, I've sent it, and confirm.
- Everything respects `prefers-reduced-motion`: fades only.

## Components to build once

`BottomNav` (pill + agent button + expanded menu) · `Sheet` · `Row` (icon/label/value/chevron) · `InlinePicker` (date, clock+wheel, list) · `Segmented` · `Keypad` · `AmountText` (figures + words, Urdu/English) · `AccountCard` + `CardCarousel` · `ActivityRow` · `SourceBadge` · `Chip` · `Toggle` · `CopyButton` · `ReadBackCard` · `ReauthSheet` · `SuccessScreen` · `Banner` · `Toast` · `Skeleton` · `EmptyState`.

## Libraries

- Tailwind CSS with the tokens above as CSS variables
- Framer Motion for springs and shared layouts
- Lucide icons (thin, 1.75 stroke)
- No UI kit that fights the custom look.
