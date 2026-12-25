# Alongio — Visual Design Guidelines

## 1. Brand Identity & Emotional Direction
**Romantic Playful Geometric Abstract** — soft Bauhaus influences, geometric abstraction, playful editorial composition, and romantic visual storytelling. Alongio must feel like a charming lifestyle companion, never a productivity dashboard.

- **Tone:** Playful (not childish), romantic (not overly feminine), warm, cheerful, approachable, artistic, modern (not corporate), simple (not generic), gender-neutral.
- **Reference Fidelity:** The approved master home screen defines the visual language. Every new screen must look designed by the same designer and feel unmistakably like Alongio—even with its hero banner removed.

## 2. Visual Language, Mascots, Color & Typography
- **Geometric Primitives & Decorations:** Circles, semicircles, rounded rectangles, triangles, arches, geometric sparkles/stars, abstract flowers, overlapping shapes, small repetitive patterns, playful stickers, and anthropomorphic geometric mascots. Use flat colors, deliberate asymmetry, and expressive layering—geometry is part of the UI itself, never mere decoration that hurts readability or taps.
- **Brand Characters:** Simple geometric bodies, minimal facial features, expressive poses. Personal mode = single character; Couple mode = two characters interacting and complementing each other. Avoid realistic humans, generic 3D avatars, or complex cartoons.
- **Color Direction:** Warm cream canvas foundation (not the only surface—distribute brand colors intentionally across cards, controls, selected states, and content sections, not just hero banners), supported by romantic pink, soft indigo, butter yellow, matcha green, and dark ink (for typography and key interactive elements). Prefer solid color blocks over gradients. Use exact **Alongio / Palette** names (`palette` keys in [token registry](system/tokens.json); HEX reference on **02 — Color Palette** and [palette mapping](system/color-palette-mapping.md)).
- **Typography:** Display font **Space Grotesk** (bold, expressive headings); body font **DM Sans** (readable, friendly, confident). Use documented `typography.*` roles for new work and preserve approved local text styles when metrics differ ([Typography reference](system/typography.md)). Avoid corporate or overly decorative fonts.

## 3. Expression, Components & Anti-Patterns
- **Visual Density by Screen:**
  - *Home & Onboarding:* Highly expressive, illustrative, playful lifestyle launcher with colorful feature tiles (not a data-heavy dashboard).
  - *Empty & Success States:* Highly illustrative.
  - *Couple Space & Feature Overviews:* Rich, romantic, character-driven, playful.
  - *Content Detail Screens:* Balanced and expressive.
  - *Calendars & Lists:* Playful but structured.
  - *Forms & Bottom Sheets:* Moderately expressive, simple, accessible.
  - *Settings:* Restrained and functional while retaining Alongio personality.
- **Component Craft & Reuse:** Inspect and reuse approved components (create variants rather than disconnected duplicates). Build expressive Alongio-specific versions of buttons (bold, friendly, rounded), flat-fill cards with minimal shadows, list items, task cards, inputs, selection controls, calendar cells, segmented controls, bottom sheets, empty states, status/progress indicators, and consistent-weight icons. Don't put every element inside a floating card.
- **Interaction States & Motion:** Design Default, Pressed, Focused, Selected, Disabled, Loading, Empty, Error, and Success states. Apply [Soft Playful Motion](MOTION.md) while preserving resting geometry, typography, artwork, and touch targets; expressive motion must have a readable reduced-motion alternative.
- **Anti-Patterns (Never Introduce):** Generic SaaS/corporate dashboards, default shadcn or generic outlined forms, glassmorphism, excessive gradients/shadows, generic AI illustrations, excessive pill badges, unnecessary decorative hearts, monotonous/plain text-and-divider screens, passive empty spaces, excessive minimalism, black buttons for every action, identical layouts copied across modules, or random purposeless decorations.

## 4. Module-Specific Visual Identities
All modules share one global design system (palette, typography, spacing/sizing tokens, border radii, icons, mascot language, navigation, accessibility, layout standards). Module accents are foundations, not restrictions—consistency does not mean identical layouts.

- **Tiny Planner** — Accent: **Butter Yellow (`#F3D36B`)** · *Tagline: Little plans, big days.*
  - Optimistic, energetic, organized, collaborative. Playful productivity & geometric habit tracking with structured cards, calendar grids, progress indicators, checkmarks, squares, and stars.
- **Heart Diary** — Accent: **Romantic Pink (`#E88C9F`)** · *Tagline: Dear little heart.*
  - Intimate, romantic, nostalgic, reflective. Digital scrapbook & memory journal with editorial compositions, memory cards, expressive mood selectors, photo arrangements, hearts, overlapping circles, abstract flowers, stickers, and frames. Must not look like a generic notes app or recolored Tiny Planner.
- **Little Sparks** — Accent: **Matcha Green (`#A1C5A1`)** · *Tagline: Little sparks, deeper bonds.*
  - Warm, curious, playful, emotionally resonant. Tactile card-deck & shared wish-jar editorial with stacked Daily Spark cards, locked-reveal blur/seal mechanics, four-point sparkles, vibe chips, Spark List bucket-list items, focused Spark Magic AI chip sheet, and illustrated Monthly Wrapped cards. Must not look like a generic AI chatbot, corporate form, or noisy dating app. *(Replaces Little Kitchen for MVP 1; Little Kitchen is deferred to Post-MVP.)*
- **Couple Space** — Accents: **Romantic Pink & Soft Indigo**. Private little world for two; paired mascots, complementary/overlapping shapes, shared achievements.
- **Profile & Settings** — Accents: **Soft Indigo & Lavender**. *Playful Personal Space*: calm, approachable; individual mascots, geometric avatars, colorful icon wells.
- **Notification Center** — Foundation: **Warm Canvas & Lavender**. *Little Updates*: helpful, unobtrusive; small expressive icons, module accent badges, contextual illustrations.
- **Authentication** — Warm, playful geometric compositions & friendly mascots; simple, accessible forms (never corporate).

## 5. Couple-Centric Experience
- Make shared responsibilities collaborative, distinguish personal vs shared visually, and keep Personal Mode comfortable.
- Use paired mascots, complementary shapes, paired avatars, interconnected progress indicators, and playful celebrations—don't rely only on hearts, pink, or text labels.
- **Routines & Together Growth:** Clearly show recurrence, monthly consistency, completed vs scheduled occurrences, ownership, and per-partner status. Use expressive geometric progress bars and collectible achievements—keep indicators accurate, never competitive or data-heavy gamification.
- **Emotional Microcopy:** Warm, human, encouraging (*"Little steps, big love."*, *"Look how far you've grown together."*, *"Better together, one day at a time."*, *"Another little win for both of you."*, *"Every little effort counts."*). Never guilt-inducing or comparative.

## 6. Layout Engineering & Responsive Mobile Design
Design mobile-first for Android and iPhone without fixed single-device coordinates or uniform scaling.

- **Structure:** Screen → Safe Area (Dynamic Island/notch, home indicator, status bar, Android gesture/system nav bars, keyboard, bottom nav) → Flexible content container → Vertical scroll when needed → Bottom-anchored navigation/actions.
- **Auto Layout & Sizing:** Prefer native FigCraft Auto Layout (nested horizontal/vertical containers with explicit padding, gap, alignment). Use fill-container widths with sensible max-widths on wide devices, hug-content where content-driven, and fixed sizes only where appropriate. Use absolute positioning **only** for intentional decorative illustrations.
- **Text Sizing:** Single-line text = auto width/height (hug); multiline text = constrained width + auto height matching natural line-height. No oversized boxes, no fixed-height text unless required, no blank lines/spaces for spacing. Support system font scaling without clipping, truncation, or excessive shrinking.
- **Alignment & Component Consistency:** Center icons in icon wells and group icon + label before centering in buttons. Standardize heights, min-heights, padding, radius, and dimensions across equivalent component families (buttons, inputs, icon wells, selection/task/routine cards, calendar cells, nav items, segmented controls, bottom sheet margins) while allowing content-driven vertical expansion.
- **Whitespace:** Keep related controls grouped; distribute vertical space intentionally on welcome/onboarding screens; eliminate passive empty containers that push primary actions out of reach on compact screens.
- **Responsive Validation:** Test narrow, standard, wide, short, and tall logical viewports: `320×568`, `360×640`, `375×667`, `390×844`, `402×874`, `430×932`, `440×956`. Zero horizontal overflow, clipping, overlapping controls, hidden primary actions, broken wrapping, or constraint-induced empty space.

## 7. FigCraft Page Organization & Flow Consolidation
Never use FigCraft MCP (to save tokens); always operate FigCraft directly via `figcraft-cli` (or the `--control` socket when desktop is open).

Never create a new FigCraft page arbitrarily unless explicitly authorized for a brand-new top-level domain. Consolidate all screens, states, variants, toasts, error/loading/empty states, and flow extensions into their owning flow page using clearly named **Sections** in unused canvas areas (without moving, overlapping, or modifying approved frames; preserve prototype links and native locks):

- **00 — Alongio Design System** / **Components** → Shared tokens and reusable component masters
- **01 — Alongio Motion System** → Isolated motion studies (only when scoped to motion prototyping)
- **01 — Authentication & Onboarding** → Auth, onboarding, OTP, password recovery, auth feedback/toasts
- **Home** → Home launcher states
- **03 — Tiny Planner** → Tasks, calendar, routines, Together Growth, planner feedback/toasts
- **04 — Heart Diary** → Diary entries, mood, photos, sharing, diary feedback/toasts
- **05 — Little Sparks** → Sparks overview, Daily Spark (unanswered, pre-connection locked invite, waiting, revealed), Spark List & starter chips, Spark Magic AI sheet, Card Decks & Archive, Monthly Wrapped, sparks feedback/toasts *(replaces legacy `05 — Little Kitchen` for MVP 1)*
- **06 — Couple Space** → Partner connection, invitations, couple management states
- **07 — Profile & Settings** → Profile, mode settings, account security, settings feedback/toasts
- **08 — Little Updates** → Notification inbox, history, permissions, update states
