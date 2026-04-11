# LearningMachina — Brand Identity Guide

Brand guide for the **learning-hub** app.  
Derived from the [LearningMachina website](https://learningmachina.github.io/) and mapped to the
Next.js 15 / shadcn/ui / Tailwind CSS v4 stack defined in `ARCHITECTURE.md`.

---

## Brand Overview

| Attribute | Value |
|---|---|
| **Name** | LearningMachina |
| **Logo text** | `Learning` (regular) + `Machina` (accent blue) |
| **Logo font** | Roboto Mono, 700 weight |
| **Tagline** | *Learn. Build. Then make it think.* |
| **Positioning** | Open-source EdTech hardware — one robot, one device, zero to autonomous |
| **Theme name** | **Steel Robot** |
| **Default mode** | Light |
| **Dark mode** | Supported (derived from Steel Robot palette) |

---

## 1. Color Palette — "Steel Robot"

The palette is cool-toned and industrial: near-black ink with a blue tint, cool off-white paper,
steel grays, and an electric blue primary accent. Cyan serves as the secondary accent.

### 1.1 Light Mode

| Token | Hex | HSL | Role |
|---|---|---|---|
| `ink` | `#0d1117` | `215 28% 7%` | Primary text, dark surfaces |
| `paper` | `#f0f3f8` | `218 37% 96%` | Page background |
| `warm` | `#e2e8f1` | `216 30% 92%` | Card/surface background |
| `blue` | `#1d6ef5` | `221 91% 54%` | Primary accent — links, CTAs, active states |
| `blue-l` | `#dbeafe` | `214 95% 93%` | Blue tint — highlighted cards, hover bg |
| `cyan` | `#0891b2` | `189 93% 37%` | Secondary accent — tags, badges |
| `cyan-l` | `#cffafe` | `183 100% 90%` | Cyan tint |
| `red` | `#e53e3e` | `0 76% 57%` | Error, destructive actions |
| `muted` | `#5a6a7e` | `214 16% 42%` | Secondary text, descriptions |
| `border` | `#c8d4e3` | `214 30% 84%` | Borders, dividers |
| `white` | `#ffffff` | `0 0% 100%` | Card surfaces (coach cards) |

#### Derived / UI-specific light tokens

| Token | Hex | HSL | Role |
|---|---|---|---|
| `blue-glow` | `rgba(29,110,245,0.32)` | — | Button hover shadow |
| `blue-orb` | `rgba(29,110,245,0.26)` | — | Hero gradient orb |
| `cyan-orb` | `rgba(8,145,178,0.22)` | — | Hero gradient orb |
| `noise` | SVG fractal noise | — | Subtle body texture overlay (optional) |
| `terminal-text` | `#93c5fd` | `213 93% 78%` | Terminal / code highlight text |
| `terminal-output` | `#6b7a8d` | `214 14% 49%` | Terminal secondary output |

### 1.2 Dark Mode (derived)

The dark mode inverts the hierarchy: ink becomes the background, paper becomes foreground.
Accent colors shift slightly brighter to maintain contrast on dark surfaces.

| Token | Hex | HSL | Role |
|---|---|---|---|
| `background` | `#0d1117` | `215 28% 7%` | Page background (was ink) |
| `foreground` | `#f0f3f8` | `218 37% 96%` | Primary text (was paper) |
| `surface` | `#161b22` | `215 22% 11%` | Card / elevated surface |
| `surface-alt` | `#1c2129` | `215 20% 14%` | Secondary surface, sidebar |
| `blue` | `#4d8ef7` | `221 91% 64%` | Primary accent (brightened) |
| `blue-l` | `#1a2744` | `218 45% 18%` | Blue tint on dark |
| `cyan` | `#22d3ee` | `189 94% 53%` | Secondary accent (brightened) |
| `red` | `#fc8181` | `0 97% 75%` | Error (softened for dark) |
| `muted` | `#8b99ab` | `214 16% 61%` | Secondary text (lightened for contrast) |
| `border` | `#2d3748` | `215 24% 23%` | Borders (darkened) |

### 1.3 Semantic Color Rules

- **Primary accent is always blue.** It carries the brand energy — use it for links, primary buttons, active/focus states, progress indicators, and the "Machina" half of the logo.
- **Cyan is secondary.** Use it for tags, badges, and minor highlights — never for primary CTAs.
- **Red is destructive only.** Stop button, delete confirmation, error states. Never decorative.
- **Muted carries all secondary text.** Descriptions, timestamps, placeholder text.
- **Ink/paper swap in dark mode**, but accents stay in the same hue family — just brightness-adjusted.

---

## 2. Typography

### 2.1 Font Families

| Role | Family | CSS variable | `next/font/google` import |
|---|---|---|---|
| **Display** | Roboto | `--font-display` | `Roboto` — weights: 100, 300 |
| **Body** | Noto Sans | `--font-sans` | `Noto_Sans` — weights: 300, 400, 500 |
| **Code / Chrome** | Roboto Mono | `--font-mono` | `Roboto_Mono` — weights: 400, 700 |

```tsx
// app/layout.tsx — font loading
import { Roboto, Noto_Sans, Roboto_Mono } from "next/font/google"

const display = Roboto({
  subsets: ["latin"],
  weight: ["100", "300"],
  variable: "--font-display",
})

const sans = Noto_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-sans",
})

const mono = Roboto_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono",
})
```

### 2.2 Weight Usage

| Weight | Name | Where |
|---|---|---|
| **100** | Thin | Display headings (h1, h2), stat numbers — the signature ultra-light look |
| **300** | Light | Body text, hero descriptions, card descriptions, h3 in track cards |
| **400** | Regular | Default body, sans-serif body, mono code |
| **500** | Medium | Emphasis in body (`<strong>`), card titles (h3), nav links |
| **700** | Bold | Logo "Machina" text, language toggle code, mono headings |

### 2.3 Type Scale

| Element | Family | Size | Weight | Line-height | Letter-spacing | Notes |
|---|---|---|---|---|---|---|
| h1 | Display | `clamp(3rem, 6vw, 5.5rem)` | 100 | 1.0 | 0.01em | Hero only |
| h2 | Display | `clamp(2rem, 4vw, 3rem)` | 100 | 1.15 | 0.01em | Section headings |
| h3 (card) | Display | 1.25rem | 300 | — | 0.01em | Track / feature cards |
| h3 (coach) | Sans | 1rem | 500 | — | — | Coach / UI cards |
| Body | Sans | 1.05rem | 300 | 1.8 | — | Main prose |
| Body small | Sans | 0.9rem | 400 | 1.6 | — | Card descriptions |
| Section label | Mono | 1.2rem | 400 | — | 0.15em | Uppercase, flanking lines |
| Nav link | Mono | 0.72rem | 400 | — | 0.09em | Uppercase |
| Button | Mono | 0.8rem | 400 | — | 0.05em | — |
| Tag | Mono | 0.65rem | 400 | — | 0.04em | — |
| Footer | Mono | 0.7rem | 400 | — | 0.04em | — |
| Code | Mono | 0.72rem | 400 | 2.0 | — | Terminal block |

### 2.4 Typography Rules

1. **Headings are ultra-light.** Weight 100 on Roboto gives the brand its distinctive elegant-technical feel. Never use bold headings.
2. **Chrome is monospace.** Navigation, buttons, labels, tags, stat captions, section labels, footer — all Roboto Mono. This reinforces the "machine" identity.
3. **Body is Noto Sans.** Warm, readable, humanist — balances the cold mono chrome.
4. **The gradient accent on h1.** The word "Build." uses a `linear-gradient(135deg, blue 20%, #67b3fb)` with `background-clip: text`. Use sparingly — hero only.
5. **Section labels have flanking lines.** A 1.5rem horizontal rule on each side of the uppercase mono label text. Implement with `::before` / `::after` pseudo-elements or flex + separator.

---

## 3. Spacing & Layout

### 3.1 Page Layout

| Token | Value | Usage |
|---|---|---|
| Max content width | `1200px` | Sections, nav, footer |
| Section padding (desktop) | `5rem 2.5rem` | Vertical and horizontal |
| Section padding (tablet) | — | Same horizontal, reduced vertical |
| Section padding (mobile) | `3rem 1.25rem` | Compact |
| Nav padding (default) | `1.25rem 2.5rem` | Before scroll |
| Nav padding (scrolled) | `0.75rem 2.5rem` | After scroll (shrink) |

### 3.2 Grid Gaps

| Context | Gap |
|---|---|
| Hero (text ↔ visual) | 4rem |
| Card grids (tracks, coach, audience) | 1–1.5rem |
| Nav links | 2rem |
| Button groups | 1rem |
| Tag groups | 0.5rem |
| Spec list items | 0.5rem |

### 3.3 Border Radii

| Element | Radius | Notes |
|---|---|---|
| **Buttons** | `3px` | Tight, almost sharp — intentional industrial feel |
| **Tags / badges** | `3px` | Matches buttons |
| **Cards** | `12px` | Softer, approachable — contrasts with sharp buttons |
| **Terminal block** | `8px` | Between card and button |
| **Robot card (hero)** | `16px` | Extra soft for the hero showcase |
| **Input fields** | `3px` | Match button radius |

> **Design intent:** The contrast between sharp buttons (3px) and soft cards (12px) is deliberate.
> Buttons are machine-precise. Cards are friendly containers. Maintain this contrast.

### 3.4 Shadows

| Token | Value | Usage |
|---|---|---|
| `shadow-sm` | `0 2px 8px rgba(13,17,23,0.08)` | Scrolled nav, subtle card hover |
| `shadow-md` | `0 8px 24px rgba(13,17,23,0.10)` | Card hover, secondary button hover |
| `shadow-lg` | `0 20px 48px rgba(13,17,23,0.14)` | Track card hover, hero robot card |

In dark mode, reduce shadow opacity to ~60% of light values (dark backgrounds absorb shadows).

### 3.5 Easing

| Token | Value | Usage |
|---|---|---|
| `ease` | `cubic-bezier(0.4, 0, 0.2, 1)` | All transitions — Material-style ease-in-out |

Standard transition durations: `0.2s` (color, opacity), `0.25s` (transform, shadow), `0.3s` (layout changes like nav padding).

---

## 4. shadcn/ui CSS Variable Mapping

Drop this into `app/globals.css`. Values are HSL (space-separated, no `hsl()` wrapper) following the
shadcn/ui convention.

```css
@layer base {
  :root {
    /* ── Steel Robot — Light ─────────────────────────── */
    --background: 218 37% 96%;          /* paper */
    --foreground: 215 28% 7%;           /* ink */

    --card: 0 0% 100%;                  /* white */
    --card-foreground: 215 28% 7%;

    --popover: 0 0% 100%;
    --popover-foreground: 215 28% 7%;

    --primary: 221 91% 54%;             /* blue */
    --primary-foreground: 218 37% 96%;  /* paper */

    --secondary: 216 30% 92%;           /* warm */
    --secondary-foreground: 215 28% 7%;

    --muted: 216 30% 92%;              /* warm */
    --muted-foreground: 214 16% 42%;   /* muted text */

    --accent: 189 93% 37%;             /* cyan */
    --accent-foreground: 0 0% 100%;

    --destructive: 0 76% 57%;          /* red */
    --destructive-foreground: 0 0% 100%;

    --border: 214 30% 84%;
    --input: 214 30% 84%;
    --ring: 221 91% 54%;               /* blue — focus ring */

    --radius: 0.75rem;                 /* 12px — card default */

    /* ── Chat-specific (from ARCHITECTURE.md) ───────── */
    --user-bubble: 221 91% 54%;
    --user-bubble-foreground: 218 37% 96%;
    --assistant-bubble: 216 30% 92%;
    --assistant-bubble-foreground: 215 28% 7%;
    --provider-local: 142 76% 36%;     /* green */
    --provider-cloud: 221 91% 54%;     /* blue */

    /* ── Sidebar ────────────────────────────────────── */
    --sidebar-background: 218 37% 96%;
    --sidebar-foreground: 215 28% 7%;
    --sidebar-primary: 221 91% 54%;
    --sidebar-primary-foreground: 218 37% 96%;
    --sidebar-accent: 214 95% 93%;     /* blue-l */
    --sidebar-accent-foreground: 215 28% 7%;
    --sidebar-border: 214 30% 84%;
    --sidebar-ring: 221 91% 54%;
  }

  .dark {
    /* ── Steel Robot — Dark ──────────────────────────── */
    --background: 215 28% 7%;           /* ink */
    --foreground: 218 37% 96%;          /* paper */

    --card: 215 22% 11%;               /* surface */
    --card-foreground: 218 37% 96%;

    --popover: 215 22% 11%;
    --popover-foreground: 218 37% 96%;

    --primary: 221 91% 64%;            /* blue — brightened */
    --primary-foreground: 215 28% 7%;

    --secondary: 215 20% 14%;          /* surface-alt */
    --secondary-foreground: 218 37% 96%;

    --muted: 215 20% 14%;
    --muted-foreground: 214 16% 61%;   /* lightened for contrast */

    --accent: 189 94% 53%;             /* cyan — brightened */
    --accent-foreground: 215 28% 7%;

    --destructive: 0 97% 75%;          /* softened red */
    --destructive-foreground: 215 28% 7%;

    --border: 215 24% 23%;
    --input: 215 24% 23%;
    --ring: 221 91% 64%;

    /* ── Chat-specific ──────────────────────────────── */
    --user-bubble: 221 91% 60%;
    --user-bubble-foreground: 215 28% 7%;
    --assistant-bubble: 215 22% 15%;
    --assistant-bubble-foreground: 218 37% 96%;
    --provider-local: 142 71% 45%;
    --provider-cloud: 221 91% 60%;

    /* ── Sidebar ────────────────────────────────────── */
    --sidebar-background: 215 22% 11%;
    --sidebar-foreground: 218 37% 96%;
    --sidebar-primary: 221 91% 64%;
    --sidebar-primary-foreground: 215 28% 7%;
    --sidebar-accent: 218 45% 18%;
    --sidebar-accent-foreground: 218 37% 96%;
    --sidebar-border: 215 24% 23%;
    --sidebar-ring: 221 91% 64%;
  }
}
```

---

## 5. Component Style Guide

### 5.1 Buttons

The website has four button variants. Map to shadcn/ui `Button` variants:

| Website class | shadcn variant | Style |
|---|---|---|
| `.btn-primary` | `default` | `bg-ink text-paper` → hover: `bg-blue` + glow shadow + lift -2px |
| `.btn-secondary` | `outline` | `border-border text-ink` → hover: `border-ink` + lift + shadow |
| `.btn-light` | `secondary` | `bg-paper text-ink` → hover: `bg-blue-l` + lift |
| `.btn-outline-light` | `ghost` | `text-paper border-white/20` → hover: `border-white/60` + lift |

**Common button traits:**
- Font: Roboto Mono, 0.8rem, letter-spacing 0.05em
- Padding: `0.85rem 1.8rem`
- Border-radius: `3px` (override shadcn default)
- Transition: `background 0.25s ease, transform 0.25s ease, box-shadow 0.25s ease`
- Hover: `translateY(-2px)` lift effect

```tsx
// Tailwind classes for brand-consistent Button override
// components/ui/button.tsx — extend shadcn/ui default
const brandButton = "font-mono text-[0.8rem] tracking-[0.05em] rounded-[3px] transition-all duration-250"
const brandHover  = "hover:-translate-y-0.5 hover:shadow-md"
```

### 5.2 Cards

| Property | Value |
|---|---|
| Background | `white` (light) / `surface` (dark) |
| Border | `1px solid var(--border)` |
| Border-radius | `12px` |
| Padding | `2rem` |
| Hover | `translateY(-3px to -5px)` + `shadow-md` to `shadow-lg` + optional `border-color: blue/35%` |

**Featured / hero card variant:** `bg-ink text-paper` with `shadow-lg` and blue glow on hover.

### 5.3 Tags / Badges

| Property | Value |
|---|---|
| Font | Roboto Mono, 0.65rem, letter-spacing 0.04em |
| Padding | `3px 10px` |
| Border-radius | `3px` |
| Hover | `translateY(-1px)` |

**Color variants:**

| Variant | Background | Text |
|---|---|---|
| `blue` | `rgba(29,110,245,0.2)` | `#93c5fd` |
| `cyan` | `rgba(8,145,178,0.2)` | `#67e8f9` |
| `gray` | `rgba(255,255,255,0.08)` | `#8896a8` |

In the learning-hub, map these to shadcn `Badge`:
- `default` → blue variant
- `secondary` → gray variant
- `outline` → border-only for provider badge

### 5.4 Section Labels

The uppercase monospace label with flanking horizontal rules is a signature brand element.

```
——— THE CURRICULUM ———
```

Properties:
- Font: Roboto Mono, 1.2rem, uppercase, letter-spacing 0.15em
- Color: `blue`
- Flanking lines: `1.5rem × 1px`, color `blue`
- Margin-bottom: 0.8rem

In the learning-hub app, this pattern can be used as a custom `SectionLabel` component for page headings or empty state sections.

### 5.5 Nav / Header

| Property | Value |
|---|---|
| Position | Fixed, top 0 |
| Background | `paper/60%` with `backdrop-filter: blur(20px)` — glassmorphism |
| Scrolled state | `paper/94%` + border-bottom + `shadow-sm` |
| Logo | Roboto Mono, 500 weight, `Learning` in ink + `Machina` in blue |
| Transition | Padding shrinks on scroll (1.25rem → 0.75rem vertical) |

### 5.6 Terminal Block (brand signature)

The dark terminal card in the hero is a core brand element. In the learning-hub, it can inform the styling of code blocks in assistant messages.

| Property | Value |
|---|---|
| Background | `ink` (#0d1117) |
| Border-radius | `16px` (hero) or `8px` (inline) |
| Inner terminal bg | `rgba(255,255,255,0.05)` |
| Inner terminal border | `rgba(255,255,255,0.07)`, 8px radius |
| Text color | `#93c5fd` (blue-tinted light) |
| Prompt symbol | `$` in blue |
| Command text | paper-white |
| Output text | `#6b7a8d` (muted) |
| Font | Roboto Mono, 0.72rem, line-height 2.0 |
| Cursor | `7px × 14px` blue block, blink animation |

---

## 6. Animation & Motion

### 6.1 Transitions

All interactive elements use the brand easing curve:

```css
transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
```

| Interaction | Duration | Properties |
|---|---|---|
| Color / opacity change | 0.2s | `color`, `opacity`, `background` |
| Transform / shadow | 0.25s | `transform`, `box-shadow`, `border-color` |
| Layout change | 0.3s | `padding`, `width`, `height` |
| Page entrance | 0.6s | `opacity`, `transform` (fadeUp) |

### 6.2 Hover Effects

The brand uses a consistent **lift** pattern on hover:

| Element | Lift | Shadow on hover |
|---|---|---|
| Buttons | `-2px` | `shadow-md` + blue glow (primary only) |
| Cards | `-3px` to `-5px` | `shadow-md` to `shadow-lg` |
| Tags | `-1px` | None |
| Spec list items | `+4px` horizontal | `shadow-sm` |

### 6.3 Scroll Reveal

Elements with `.reveal` fade up into view as they enter the viewport:
- Default: `opacity: 0` + `translateY(28px)` → visible: `opacity: 1` + `translateY(0)`
- Right variant: `translateX(22px)` → `translateX(0)`
- Staggered delays via `--delay` CSS custom property (0s, 0.08s, 0.16s, …)
- Intersection Observer with `threshold: 0.1`

In the learning-hub, use Tailwind CSS `animate-in` / `fade-in` / `slide-in-from-bottom` utilities or Framer Motion for chat message entry animations.

### 6.4 Signature Animations

| Animation | Type | Usage | In learning-hub |
|---|---|---|---|
| Terminal typing | Sequential char append | Hero showcase | Streaming message cursor |
| Float | `translateY(0 → -8px)`, 4s ease | Robot emoji | Optional avatar bob |
| Orb drift | translate + scale, 9–12s | Hero background | Not used |
| Cursor blink | opacity 1→0, 1s step | Terminal cursor | Streaming cursor indicator |
| Counter | Animated number increment | Stats bar | Not used |

---

## 7. Icon System

### 7.1 Migration: Material Symbols → Lucide React

The website uses **Material Symbols Outlined** (weight 200, optical size 24). The learning-hub uses **Lucide React** (per ARCHITECTURE.md / shadcn/ui convention).

| Website (Material Symbols) | Learning Hub (Lucide) | Context |
|---|---|---|
| `terminal` | `Terminal` | Stage 0 — Foundation |
| `code` | `Code` | Stage 1 — Programming |
| `sports_esports` | `Gamepad2` | Stage 2 — Gaming |
| `smart_toy` | `Bot` | Stage 3 — Robotics, robot avatar |
| `psychology` | `Brain` | Stage 4 — AI & ML |
| `rocket_launch` | `Rocket` | Stage 5 — Capstone |
| `school` | `GraduationCap` | AI coach hero |
| `mic` | `Mic` | Voice interface |
| `cloud_sync` | `CloudCog` | Cloud upgrade |
| `menu_book` | `BookOpen` | Students |
| `cast_for_education` | `Presentation` | Teachers |
| `build` | `Wrench` | Makers & Tinkerers |
| `explore` | `Compass` | Off-grid & Remote |
| `developer_board` | `Cpu` | NVIDIA hardware |
| `auto_stories` | `BookMarked` | Courses |
| `settings_input_component` | `CircuitBoard` | Motor driver |
| `photo_camera` | `Camera` | Camera / sensors |
| `extension` | `Puzzle` | LEGO-compatible |
| `wifi_off` | `WifiOff` | Offline capable |
| `battery_full` | `BatteryFull` | Battery |
| `cloud` | `Cloud` | Optional cloud |
| `star` | `Star` | GitHub CTA |
| `arrow_downward` | `ArrowDown` | Learn more |

### 7.2 Learning-Hub-Specific Icons

| Icon (Lucide) | Usage |
|---|---|
| `SendHorizontal` | Send message button |
| `Square` | Stop streaming button |
| `Bot` | Assistant avatar / empty state |
| `User` | User message avatar |
| `MessageSquare` | Chat / conversation icon |
| `History` | Conversation history |
| `Plus` | New conversation |
| `Trash2` | Delete conversation |
| `Search` | Search conversations |
| `Sun` | Light mode toggle |
| `Moon` | Dark mode toggle |
| `HardDrive` | Local provider (Ollama) indicator |
| `Cloud` | Cloud provider (Gemini) indicator |
| `Copy` | Copy code block |
| `Check` | Copy confirmation |
| `AlertCircle` | Error state |
| `Loader2` | Loading spinner (animated `animate-spin`) |
| `PanelLeftOpen` | Open sidebar |
| `PanelLeftClose` | Close sidebar |
| `MoreHorizontal` | Overflow menu |

### 7.3 Icon Style Rules

- **Size:** Default `h-4 w-4` for inline / button icons. `h-5 w-5` for nav. `h-12 w-12` for empty states.
- **Stroke width:** Use Lucide default (2px). Do not thin to match Material Symbols 200 weight — Lucide's line weight is already its identity.
- **Color:** Inherit from parent text color. Accent-colored icons (blue, cyan) set explicitly.
- **Icon-only buttons:** Always include `aria-label`. Always use shadcn `Tooltip` wrapper.

---

## 8. Voice & Tone

### 8.1 Core Principles

| Principle | Example |
|---|---|
| **Direct** | "You" and "your" — always second person |
| **Short** | Fragments are fine. One-word sentences work. |
| **Confident** | "Ships ready." not "Should be ready upon delivery." |
| **Technical but clear** | Use proper terms (GPIO, LLM, STT) but explain them |
| **Warm, not corporate** | "Pretty much everyone, honestly." not "Suitable for diverse audiences." |

### 8.2 Punctuation & Formatting

- **Em dashes** (`—`) for emphasis and asides, not parentheses
- **Bold** for key concepts on first mention: "**LearningMachina** is a compact robot…"
- **Periods after fragments** for rhythm: "Learn. Build. Then make it think."
- **No exclamation marks** in UI copy — confidence doesn't shout
- **Ellipsis** (`…`) only in loading/streaming states, never in static copy

### 8.3 AI Coach Persona

The learning-hub chat UI is the AI coach's primary interface. The coach's voice should feel like:

> A patient, knowledgeable mentor who explains things clearly, uses code examples freely,
> and never talks down. It assumes the student is smart but might be new to the topic.

- Use "I" sparingly — the coach is a tool, not a character
- Prefer "Here's how…" over "I think you should…"
- Code examples should be complete and runnable, not pseudocode
- Error explanations should say what went wrong *and* how to fix it

### 8.4 UI Copy Guidelines

| Context | Style | Example |
|---|---|---|
| Empty state heading | Short, inviting | "Ask me anything" |
| Empty state body | One sentence, warm | "I'm your AI learning coach. Ask about GPIO pins, Python, robotics — anything from the curriculum." |
| Error messages | What happened + what to do | "LLM is unavailable — check your .env configuration" |
| Button labels | Verb or verb phrase | "Send", "Stop", "New chat", "Delete" |
| Placeholder text | Gentle prompt | "Ask a question…" |
| Timestamps | Relative when recent | "2 minutes ago", then "Apr 9, 2026" |
| Conversation titles | Auto-generated from first question | "GPIO pins", "PWM explained" |

### 8.5 Multilingual Awareness

The LearningMachina website supports EN, DE, and FR. The learning-hub should be built with
internationalization in mind from day one:

- All UI strings in a central location (e.g., `lib/i18n/` or `messages/` directory)
- No hardcoded English in components
- Date/number formatting via `Intl` APIs
- RTL support is not required for v1 (EN, DE, FR are all LTR)

---

## 9. Noise Texture (optional)

The website applies a subtle SVG fractal noise overlay on the body for a tactile, almost paper-like feel:

```css
body::before {
  content: '';
  position: fixed;
  inset: 0;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.035'/%3E%3C/svg%3E");
  pointer-events: none;
  z-index: 9999;
  opacity: 0.4;
}
```

**In the learning-hub:** This is optional. It adds brand character but may cause performance issues
on low-end devices or look odd over the chat scroll area. If used, apply it to the sidebar and header
only — not the chat message area.

---

## 10. Brand Application Checklist

When building the learning-hub UI, verify these brand elements are consistently applied:

- [ ] Logo renders `Learning` in ink + `Machina` in blue, Roboto Mono 700
- [ ] Primary buttons use 3px radius, mono font, hover-lift with blue glow
- [ ] Cards use 12px radius, 1px border, hover-lift with shadow
- [ ] Section headings are Roboto weight 100 (ultra-light)
- [ ] Body text is Noto Sans weight 300
- [ ] All UI chrome (nav, buttons, labels, badges) is Roboto Mono
- [ ] Blue (`#1d6ef5`) is the only primary accent color
- [ ] Dark mode uses derived palette (not a generic dark theme)
- [ ] shadcn/ui CSS variables match the mapping in section 4
- [ ] Icons are Lucide React with proper aria-labels
- [ ] Hover transitions use `cubic-bezier(0.4, 0, 0.2, 1)`
- [ ] Empty/error/loading states follow voice & tone guidelines
- [ ] No hardcoded color hex values — all via CSS variables or Tailwind classes
