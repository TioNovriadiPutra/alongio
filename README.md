<div align="center">

<br />

<img src="design/assets/alongio-readme-icon.png" alt="Alongio App Icon" width="112" />

<h1>alongio<span style="color:#A6A3E3">.</span></h1>

<p><strong>A playful personal &amp; couple lifestyle companion — designed &amp; engineered from first principles.</strong></p>

<p>
  Organize daily plans, preserve shared memories, and spark deeper bonds inside a warm,<br />
  <em>Romantic Playful Geometric Abstract</em> mobile experience built with React Native, Reanimated, and custom 60fps Lottie mascots.
</p>

<p>
  <img src="https://img.shields.io/badge/React_Native-0.88_(Fabric)-29272B?style=for-the-badge&logo=react&logoColor=F3D36B" alt="React Native 0.88" />
  <img src="https://img.shields.io/badge/Expo-SDK_58-29272B?style=for-the-badge&logo=expo&logoColor=F8F1E5" alt="Expo SDK 58" />
  <img src="https://img.shields.io/badge/TypeScript-6.0-29272B?style=for-the-badge&logo=typescript&logoColor=A6A3E3" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Reanimated-4.7-29272B?style=for-the-badge&logoColor=E88C9F" alt="Reanimated 4" />
  <img src="https://img.shields.io/badge/Lottie-26_Custom_60fps-29272B?style=for-the-badge&logoColor=A1C5A1" alt="Custom Lottie Mascots" />
  <img src="https://img.shields.io/badge/Firebase-Auth_%26_Firestore-29272B?style=for-the-badge&logo=firebase&logoColor=F3D36B" alt="Firebase" />
</p>

<p>
  <a href="#-product-showcase">Product Showcase</a> •
  <a href="#-core-modules">Core Modules</a> •
  <a href="#-design-system">Design System</a> •
  <a href="#-motion--custom-lottie-mascots">Motion &amp; Lottie</a> •
  <a href="#-tech-stack--architecture">Architecture</a> •
  <a href="#-contributing--branching-workflow">Contributing</a> •
  <a href="#-roadmap">Roadmap</a>
</p>

<br />

<table>
  <tr>
    <td align="center" width="20%">
      <img src="design/screens/01-authentication-onboarding/02-welcome.png" alt="Alongio Welcome" width="175" />
      <br /><sub><strong>Welcome</strong></sub>
    </td>
    <td align="center" width="20%">
      <img src="design/screens/alongio-home.png" alt="Alongio Home" width="175" />
      <br /><sub><strong>Home · Couple Mode</strong></sub>
    </td>
    <td align="center" width="20%">
      <img src="design/screens/03-tiny-planner/01-overview.png" alt="Tiny Planner" width="175" />
      <br /><sub><strong>Tiny Planner</strong></sub>
    </td>
    <td align="center" width="20%">
      <img src="design/screens/04-heart-diary/02-shared.png" alt="Heart Diary" width="175" />
      <br /><sub><strong>Heart Diary</strong></sub>
    </td>
    <td align="center" width="20%">
      <img src="design/screens/05-little-sparks/02-couple-sparks.png" alt="Little Sparks" width="175" />
      <br /><sub><strong>Little Sparks</strong></sub>
    </td>
  </tr>
</table>

</div>

---

## ✨ Why Alongio?

Most productivity apps feel like cold corporate spreadsheets. **Alongio** reimagines everyday personal and couple organization as a warm, character-driven companion—balancing thoughtful UX engineering with joyful visual craft.

- **Two Seamless Modes**: Switch effortlessly between **Personal Mode** (private plans, private diary entries, solo daily sparks &amp; bucket lists) and **Couple Mode** (shared routines, collaborative memories, locked-reveal daily sparks &amp; shared date wish jars)—with privacy respected by default.
- **Crafted End-to-End**: Every token, component, illustration, Lottie animation, toast state, and responsive breakpoint (`320px → 440px`) is authored in one cohesive system ([`design/Alongio.figcraft`](design/Alongio.figcraft) — **11 pages**) before translating cleanly into React Native.
- **Built for Tactile Delight**: Combines **UI-thread Reanimated 4 physics** with **26 custom 60fps Lottie cartoon assets**, all backed by `useReducedMotion()` accessibility fallbacks.

---

## 🧩 Core Modules

### 1. Tiny Planner — *Little plans, big days.*
> **Accent:** Butter Yellow (`#F3D36B`) · **Focus:** Daily clarity, recurring habits, and **Together Growth**

Organize solo or shared tasks, switch smoothly between Overview, Daily Agenda, Calendar, and Routines, check in together on shared habits, and grow your couple level month by month—without guilt or competitive rankings.

<table>
  <tr>
    <td align="center" width="25%">
      <img src="design/screens/03-tiny-planner/01-overview.png" alt="Tiny Planner Overview" width="200" />
      <br /><sub>Overview &amp; Today's Progress</sub>
    </td>
    <td align="center" width="25%">
      <img src="design/screens/03-tiny-planner/03-calendar.png" alt="Tiny Planner Calendar" width="200" />
      <br /><sub>Calendar View</sub>
    </td>
    <td align="center" width="25%">
      <img src="design/screens/03-tiny-planner/05-create-task-ready.png" alt="Create Task" width="200" />
      <br /><sub>Create Personal / Shared Task</sub>
    </td>
    <td align="center" width="25%">
      <img src="design/screens/03-tiny-planner/06-task-details.png" alt="Task Details" width="200" />
      <br /><sub>Task Details &amp; Ownership</sub>
    </td>
  </tr>
</table>

---

### 2. Heart Diary — *Dear little heart.*
> **Accent:** Romantic Pink (`#E88C9F`) · **Focus:** Intimate digital scrapbook, moods, and shared memories

A warm editorial journaling space where entries remain private by default until explicitly shared with a partner—complete with expressive geometric mood stamps, photo memories, and cozy reading views.

<table>
  <tr>
    <td align="center" width="25%">
      <img src="design/screens/04-heart-diary/01-personal.png" alt="Personal Heart Diary" width="200" />
      <br /><sub>Personal Diary Space</sub>
    </td>
    <td align="center" width="25%">
      <img src="design/screens/04-heart-diary/02-shared.png" alt="Shared Heart Diary" width="200" />
      <br /><sub>Shared Couple Album</sub>
    </td>
    <td align="center" width="25%">
      <img src="design/screens/04-heart-diary/06-draft.png" alt="Writing a Draft" width="200" />
      <br /><sub>Editorial Writing Composer</sub>
    </td>
    <td align="center" width="25%">
      <img src="design/screens/04-heart-diary/07-shared-draft.png" alt="Shared Draft" width="200" />
      <br /><sub>Explicit Sharing Choice</sub>
    </td>
  </tr>
</table>

---

### 3. Little Sparks — *Little sparks, deeper bonds.*
> **Accent:** Matcha Green (`#A1C5A1`) · **Focus:** Daily connection ritual, shared wish jar, **Spark Magic** AI companion &amp; **Alongio Plus**

Answer a zero-cost, context-aware **Daily Spark** prompt with **Locked Reveal** in Couple Mode (answers stay sealed until both reply), collect solo or shared ideas &amp; quotes in **Spark List** (`Little Date`, `Cozy Home`, `Adventure`, `Me-Time`, `Dream Someday`, `Little Talk`) with **Warm Reaction Stamps** (*Love it*, *Let's talk*, *Maybe later*), **Multi-Option Pick Together** inside a single card, and 1-tap bridges into **Tiny Planner** &amp; **Heart Diary**, generate warm ideas or custom questions using **Spark Magic** (*Prompt-First + Optional Chips* powered by Gemini behind `services/util-service`), swipe stacked **Card Decks** in *Live Draw Mode*, browse **Spark Archive**, and revisit milestones in **Monthly Spark Wrapped**.

<table>
  <tr>
    <td align="center" width="25%">
      <img src="design/screens/05-little-sparks/02-couple-sparks.png" alt="Couple Little Sparks" width="200" />
      <br /><sub>Daily Spark Stacked Deck</sub>
    </td>
    <td align="center" width="25%">
      <img src="design/screens/05-little-sparks/06-unlocked-reveal.png" alt="Unlocked Reveal" width="200" />
      <br /><sub>Locked Reveal &amp; AI Reflection</sub>
    </td>
    <td align="center" width="25%">
      <img src="design/screens/05-little-sparks/07-spark-list.png" alt="Spark List Wish Jar" width="200" />
      <br /><sub>Shared Wish Jar &amp; Pick Together</sub>
    </td>
    <td align="center" width="25%">
      <img src="design/screens/05-little-sparks/11-spark-magic-composer.png" alt="Spark Magic Flexible Composer" width="200" />
      <br /><sub>Flexible Spark Magic AI</sub>
    </td>
  </tr>
</table>

---

## 📱 Product Showcase

Beyond the three core modules, Alongio covers the complete lifecycle—from expressive onboarding and OTP verification to partner pairing, account controls, and a calm notification inbox.

<table>
  <tr>
    <td align="center" width="25%">
      <img src="design/screens/01-authentication-onboarding/03-onboarding-tiny-planner.png" alt="Onboarding Flow" width="200" />
      <br /><sub><strong>Onboarding &amp; Auth</strong><br />OTP, Reset Password &amp; Mode Setup</sub>
    </td>
    <td align="center" width="25%">
      <img src="design/screens/06-couple-space/01-us-overview.png" alt="Couple Space" width="200" />
      <br /><sub><strong>Couple Space</strong><br />Invite Codes &amp; Shared Growth</sub>
    </td>
    <td align="center" width="25%">
      <img src="design/screens/07-profile-settings/02-me-couple.png" alt="Profile & Settings" width="200" />
      <br /><sub><strong>Profile &amp; Settings</strong><br />Mode Switch, Privacy &amp; Security</sub>
    </td>
    <td align="center" width="25%">
      <img src="design/screens/08-little-updates/01-inbox.png" alt="Little Updates" width="200" />
      <br /><sub><strong>Little Updates</strong><br />Calm Shared Activity Inbox</sub>
    </td>
  </tr>
</table>

---

## 🎨 Design System

Alongio's visual direction is **Romantic Playful Geometric Abstract**—soft Bauhaus shapes, flat high-contrast color blocks, zero clutter, and expressive character storytelling.

### Color Palette (`Alongio / Palette`)

<p align="center">
  <img src="design/screens/design-system/02-primitive-colors.png" alt="Alongio Color Palette" width="100%" />
</p>

| Token | HEX | Role |
| :--- | :--- | :--- |
| `cream` | `#F8F1E5` | Warm canvas foundation, raised sheets, inverse labels |
| `ink` | `#29272B` | Primary typography, `2px` illustration strokes, primary buttons, bottom dock |
| `pink` | `#E88C9F` | Heart Diary accent, couple connection motifs, error surfaces |
| `indigo` | `#A6A3E3` | Shared space hero, profile accents, decorative contrast |
| `yellow` | `#F3D36B` | Tiny Planner accent, active tab pill, warning surfaces |
| `green` | `#A1C5A1` | Little Sparks accent, success states, Together Growth progress |
| `lavender` | `#DDD5F3` | Quiet interactive surfaces, secondary cards, informational toasts |
| `muted` | `#70686A` | Supporting copy and subtle captions on cream |

- **Typography**: `Space Grotesk` (editorial geometric headings) paired with `DM Sans` (clean, legible UI & body copy).
- **Responsive Engineering**: Validated across **7 logical mobile viewports** from compact `320 × 568` to large `440 × 956` using native Auto Layout, safe areas, and `≥ 48 × 48` minimum touch targets.

### Cross-Flow Feedback, Global Top Toast & System States

Every user journey ships with consistent, accessible feedback—**Success**, **Error**, **Warning**, and **Information** floating top toasts (`Section 19`) plus **Message**, **Undo**, and **Retry** snackbars placed cleanly across all 8 flow pages.

<p align="center">
  <img src="design/screens/feedback/19-global-top-toast.png" alt="Alongio Global Top Toast System" width="100%" />
</p>

<p align="center">
  <img src="design/screens/feedback/18-feedback-system-states.png" alt="Alongio Feedback & System States" width="100%" />
</p>

<details>
<summary><strong>📸 View App Icon QA, Toast Placements Across All 8 Flows &amp; Profile Photo Picker (Click to expand)</strong></summary>
<br />

- **App Icon &amp; Adaptive Identity** (`iOS 1024×1024 RGB`, `Play Store 512×512`, `Android Adaptive 66dp Safe Zone`, `Material You Monochrome`)
  <img src="design/screens/alongio-app-icon-showcase.png" alt="Alongio App Icon QA Showcase" width="100%" />
- **Home · Personal vs Couple Mode** (`alongio-home-personal.png` & `alongio-home.png`)
  <table><tr><td align="center" width="50%"><img src="design/screens/alongio-home-personal.png" alt="Home Personal Mode" width="240" /><br /><sub><strong>Personal Mode</strong></sub></td><td align="center" width="50%"><img src="design/screens/alongio-home.png" alt="Home Couple Mode" width="240" /><br /><sub><strong>Couple Mode</strong></sub></td></tr></table>
- **Profile Setup · Photo Picker** (`Add profile photo`, `Photo selected`, `Change or remove photo`)
  <img src="design/screens/01-authentication-onboarding/profile-setup-photo-picker.png" alt="Profile Setup Photo Picker Flow" width="100%" />
- **Home** (`Welcome back!`, `Your space is ready`, `Connection is unstable`)
  <img src="design/screens/feedback/home-toasts.png" alt="Home Toasts" width="100%" />
- **Tiny Planner** (`Task added`, `Task completed · Undo`, `Routine updated`, `Couldn't save · Retry`)
  <img src="design/screens/feedback/planner-toasts.png" alt="Tiny Planner Toasts" width="100%" />
- **Heart Diary** (`Entry saved`, `Shared with partner`, `Entry removed · Undo`, `Photo upload failed · Retry`)
  <img src="design/screens/feedback/diary-toasts.png" alt="Heart Diary Toasts" width="100%" />
- **Little Sparks** (`Unlocked today's spark!`, `Spark saved`, `Added to Tiny Planner`, `Saved to Heart Diary`, `Couldn't generate ideas · Retry`)
  <img src="design/screens/05-little-sparks/24-sparks-top-toasts.png" alt="Little Sparks Toasts" width="320" />
- **Alongio Plus · One Plan for Two** (Global USD &amp; Indonesia IDR native App Store / Google Play billing handoff)
  <table><tr><td align="center" width="33%"><img src="design/screens/07-profile-settings/41-alongio-plus-paywall.png" alt="Alongio Plus USD" width="200" /><br /><sub><strong>Global (USD)</strong></sub></td><td align="center" width="33%"><img src="design/screens/07-profile-settings/45-alongio-plus-paywall-idr.png" alt="Alongio Plus IDR" width="200" /><br /><sub><strong>Indonesia (IDR)</strong></sub></td><td align="center" width="33%"><img src="design/screens/07-profile-settings/44-alongio-plus-store-sheet.png" alt="Native Store Billing Sheet" width="200" /><br /><sub><strong>Native Store Checkout</strong></sub></td></tr></table>
- **Couple Space** (`Invite code copied`, `You're connected!`, `Invitation canceled`, `Couldn't connect`)
  <img src="design/screens/feedback/couple-space-toasts.png" alt="Couple Space Toasts" width="100%" />
- **Profile &amp; Settings** (`Profile updated`, `Password updated`, `Couple Mode active`, `Couldn't save · Retry`)
  <img src="design/screens/feedback/profile-settings-toasts.png" alt="Profile & Settings Toasts" width="100%" />
- **Little Updates** (`All caught up`, `Offline cache`, `Couldn't refresh · Retry`)
  <img src="design/screens/feedback/little-updates-toasts.png" alt="Little Updates Toasts" width="100%" />
- **Authentication &amp; Password Recovery** (`Password updated`, `Session ended`, `Email in use`, `6-digit reset code`, `OTP states`)
  <img src="design/screens/feedback/auth-flow-complete.png" alt="Auth Feedback & Toasts" width="100%" />

</details>

---

## 🎬 Motion & Custom Lottie Mascots

Alongio separates motion into **two clean layers** ([`design/MOTION.md`](design/MOTION.md)) so storytelling feels rich while core interactions stay razor-fast:

1. **Functional UI Motion (React Native Reanimated 4)**: UI-thread worklets for button press (`90ms`), state changes (`180ms`), smooth sliding yellow tab pills (`mass: 1, stiffness: 260, damping: 30`), Gorhom bottom sheets (`240ms`), and keyboard-aware layouts.
2. **2D Cartoon Storytelling (26 Custom Lottie Assets)**: Flat top-level vector layers (`0` precomp alpha mattes, 3D transforms, explicit keyframe end-values, `60 fps`) engineered specifically for native `lottie-android` and `lottie-ios` under React Native Fabric, with automatic static fallbacks when Reduce Motion is enabled.

<table>
  <tr>
    <td align="center" width="50%">
      <img src="design/animations/previews/auth-welcome-mascots-sheet.png" alt="Welcome Mascots Lottie QA Sheet" width="100%" />
      <br /><sub><code>auth-welcome-mascots.json</code> · 40.6 KB · 60fps One-Shot</sub>
    </td>
    <td align="center" width="50%">
      <img src="design/animations/previews/home-shared-space-mascots-sheet.png" alt="Home Shared Space Mascots Lottie QA Sheet" width="100%" />
      <br /><sub><code>home-shared-space-mascots.json</code> · 34.6 KB · 60fps One-Shot</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="design/animations/previews/auth-onboarding-sparks-sheet.png" alt="Onboarding Little Sparks Lottie QA Sheet" width="100%" />
      <br /><sub><code>auth-onboarding-sparks.json</code> · 16.1 KB · Onboarding 3/3</sub>
    </td>
    <td align="center" width="50%">
      <img src="design/animations/previews/sparks-reveal-celebration-sheet.png" alt="Daily Spark Reveal Celebration Lottie QA Sheet" width="100%" />
      <br /><sub><code>sparks-reveal-celebration.json</code> · 24.8 KB · Locked Reveal</sub>
    </td>
  </tr>
</table>

<details>
<summary><strong>🎞️ Full Lottie Asset Inventory (26 Native-Ready MVP Files in <code>src/assets/animations/</code>)</strong></summary>

| Asset | Module | Canvas | Motion Story |
| :--- | :--- | :---: | :--- |
| [`auth-splash-mascots.json`](src/assets/animations/auth-splash-mascots.json) | Auth · Splash | `350×350` | Paired mascot geometric entrance & warm settle |
| [`auth-welcome-mascots.json`](src/assets/animations/auth-welcome-mascots.json) | Auth · Greeting | `350×322` | Squash anticipation, staggered jumps, wink & heart pop |
| [`auth-onboarding-planner.json`](src/assets/animations/auth-onboarding-planner.json) | Onboarding · 1 | `350×322` | Calendar bounce & checkmark celebration boom |
| [`auth-onboarding-diary.json`](src/assets/animations/auth-onboarding-diary.json) | Onboarding · 2 | `350×322` | Diary soar, ribbon sway & floating heart pop |
| [`auth-onboarding-sparks.json`](src/assets/animations/auth-onboarding-sparks.json) | Onboarding · 3 | `350×322` | Stacked Spark Cards squash-bounce, back-card fan & 4-point sparkle pop |
| [`auth-email-verified.json`](src/assets/animations/auth-email-verified.json) | Auth · Verified | `350×232` | Circle spring pop, checkmark draw-in & ink ray burst |
| [`auth-reset-inbox.json`](src/assets/animations/auth-reset-inbox.json) | Auth · Reset | `350×232` | Airmail swoop-in, landing squash & flap seal draw |
| [`home-personal-space-mascot.json`](src/assets/animations/home-personal-space-mascot.json) | Home · Personal | `354×163` | Solo mascot squash-leap, 4-point star spin-pop & wink |
| [`home-shared-space-mascots.json`](src/assets/animations/home-shared-space-mascots.json) | Home · Couple | `354×163` | Paired couple lean-in, heart bloom & sparkle settle |
| [`planner-hero-calendar.json`](src/assets/animations/planner-hero-calendar.json) | Tiny Planner · Hero | `350×140` | Calendar mascot bounce, sparkles & check-in rhythm |
| [`planner-progress-star.json`](src/assets/animations/planner-progress-star.json) | Tiny Planner | `120×79` | Star spin-pop & celebratory sparkles on progress |
| [`planner-progress-all-done.json`](src/assets/animations/planner-progress-all-done.json) | Tiny Planner · Done | `120×79` | Joyful all-tasks-complete star burst & sparkle celebration |
| [`planner-empty-mascots.json`](src/assets/animations/planner-empty-mascots.json) | Tiny Planner | `350×286` | Friendly empty-state mascot wave & gentle bob |
| [`routine-couple-mascots.json`](src/assets/animations/routine-couple-mascots.json) | Tiny Planner · Routines | `140×150` | Paired routine mascots sway, cheer & checkmark pop |
| [`planner-levelup-celebration.json`](src/assets/animations/planner-levelup-celebration.json) | Together Growth | `350×304` | Paired couple high-five jump & milestone burst |
| [`diary-hero-personal.json`](src/assets/animations/diary-hero-personal.json) | Heart Diary · Personal | `167×168` | Tilted journal card float, heart pulse & sparkle twinkle |
| [`diary-hero-shared.json`](src/assets/animations/diary-hero-shared.json) | Heart Diary · Shared | `167×168` | Paired couple mascots lean-in, cream halo & sparkle settle |
| [`diary-state-empty.json`](src/assets/animations/diary-state-empty.json) | Heart Diary · Empty | `350×132` | Love-letter envelope float, heart seal beat & star glints |
| [`diary-state-connect.json`](src/assets/animations/diary-state-connect.json) | Heart Diary · Connect | `350×132` | Paired mascots gentle hop inviting partner connection |
| [`diary-state-pending.json`](src/assets/animations/diary-state-pending.json) | Heart Diary · Pending | `350×132` | Waiting envelope bob & hovering heart seal |
| [`sparks-hero-personal.json`](src/assets/animations/sparks-hero-personal.json) | Little Sparks · Personal | `164×240` | Solo mascot warm sparkle float & gentle blink |
| [`sparks-hero-shared.json`](src/assets/animations/sparks-hero-shared.json) | Little Sparks · Shared | `164×240` | Paired couple mascots lean-in & floating 4-point sparkle |
| [`sparks-reveal-celebration.json`](src/assets/animations/sparks-reveal-celebration.json) | Little Sparks · Reveal | `350×240` | Golden wax seal pops open as paired cards fan out with sparkle burst |
| [`sparks-magic-mixing.json`](src/assets/animations/sparks-magic-mixing.json) | Little Sparks · AI Load | `350×240` | Three orbiting 4-point sparkles swirling above paired mascots |
| [`sparks-wish-jar-empty.json`](src/assets/animations/sparks-wish-jar-empty.json) | Little Sparks · Empty | `350×236` | Cream wish jar lid pop, floating sparkles & peeking mascots |
| [`sparks-deck-complete.json`](src/assets/animations/sparks-deck-complete.json) | Little Sparks · Deck | `350×240` | Completed card stack elastic checkmark seal & cheering mascots |

</details>

---

## 🛠️ Tech Stack & Architecture

| Layer | Technology |
| :--- | :--- |
| **Framework** | React Native `0.88.1` (New Architecture / Fabric) · Expo `~58.0.26` · React `19.3` · TypeScript `6.0` |
| **Motion & Gestures** | `react-native-reanimated 4.7` · `react-native-gesture-handler 3.3` · `lottie-react-native 7.5` · `@gorhom/bottom-sheet 5` |
| **Navigation** | `@react-navigation/native 7` · `@react-navigation/native-stack 7` · `@react-navigation/bottom-tabs 7` |
| **State & Persistence** | `@tanstack/react-query 5` · `zustand 5` · `@react-native-async-storage/async-storage` |
| **Backend & Services** | `@react-native-firebase/auth` · `@react-native-firebase/firestore` · Express 5 + TypeScript + Resend *(6-digit Email Verification & Password Reset OTP in `services/email-service/`)* · Express 5 + TypeScript Utility Service *(signed Cloudinary media cleanup & hardened Gemini Spark Magic AI endpoint in `services/util-service/`)* · Cloudinary *(profile & diary media)* |
| **Forms, Media & Device** | `react-hook-form 7` · `expo-notifications` · `expo-image` · `expo-image-picker` · `expo-haptics` · `react-native-svg` · `date-fns 4` |
| **Design & Prototyping** | FigCraft (`design/Alongio.figcraft`) · Tokenized Design System (`design/system/tokens.json`) |

### Project Structure

```text
alongio-v1/
├── assets/                  # App Store, Android Adaptive, Material You monochrome, notification icons & favicon (app.json)
├── design/
│   ├── Alongio.figcraft     # Master editable design file (11 pages · 412 components)
│   ├── DESIGN.md            # Brand identity, module guidelines & responsive standards
│   ├── TOKENS.md            # Canonical palette, typography, spacing & geometry tokens
│   ├── MOTION.md            # Two-layer Soft Playful Motion architecture & physics tokens
│   ├── animations/previews/ # Playwright-verified multi-frame Lottie QA contact sheets
│   └── screens/             # Exported UI, Design System & Feedback previews
├── docs/
│   ├── product.md           # Product vision & user modes
│   ├── mvp.md               # Complete MVP 1 functional specification
│   └── little-sparks.md     # Little Sparks & Alongio Plus specification
├── services/
│   ├── email-service/       # Standalone Express 5 + TypeScript + Resend 6-digit OTP email service (port 3000)
│   └── util-service/        # Standalone Express 5 + TypeScript utility service for Cloudinary cleanup & Gemini Spark Magic AI (port 3001)
└── src/
    ├── assets/              # Bundled fonts, .webp illustrations, custom notification chime & 26 60fps Lottie JSONs
    ├── components/          # Shared primitives (MascotAnimation, Button, UIOTPInput, UIProfileImageInput) & custom UI (Toast)
    ├── controllers/         # TanStack Query mutation hooks coordinating UI loading, toasts & routing
    ├── interfaces/          # Shared TypeScript contracts & response DTOs
    ├── pages/               # Feature screens (auth, home, planner, diary, sparks, ...)
    ├── routes/              # AuthRoute & AppRoute session-gated React Navigation stacks
    ├── services/            # Firebase Auth/Firestore, OTP API & Cloudinary media integration
    ├── stores/              # Zustand global stores (authStore session hydration, loading & toast)
    ├── styles/              # Brand color palette & typography tokens
    └── utils/               # Firebase init, local notification scheduler, error mappers & navigation helpers
```

---

## 🚀 Getting Started

```bash
# 1. Clone the repository
git clone https://github.com/TioNovriadiPutra/alongio.git
cd alongio

# 2. Install dependencies
npm install

# 3. Create a local .env file (never commit this file)
# EXPO_PUBLIC_API_URL=https://your-otp-service-url.example.com/api
# EXPO_PUBLIC_UTIL_SERVICE_URL=https://your-util-service-url.example.com/api
# EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
# EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_profiles_unsigned_preset
# EXPO_PUBLIC_CLOUDINARY_DIARY_UPLOAD_PRESET=your_diaries_unsigned_preset

# 4. (Optional) Run the standalone 6-digit OTP email service locally
cd services/email-service
npm install
# Create services/email-service/.env with synthetic placeholders replaced by your own sandbox values:
# PORT=3000
# RESEND_API_KEY=your_resend_api_key
# RESEND_FROM=Alongio <noreply@example.com>
# OTP_SECRET=your_random_hmac_secret
# FIREBASE_PROJECT_ID=your-firebase-project-id
# FIREBASE_CLIENT_EMAIL=firebase-adminsdk@your-project.iam.gserviceaccount.com
# FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
npm run dev

# 5. (Optional) Run the standalone utility service locally (Cloudinary photo deletion & Spark Magic AI)
cd ../util-service
npm install
# Create services/util-service/.env with synthetic placeholders replaced by your own sandbox values:
# PORT=3001
# ALLOWED_ORIGINS=
# FIREBASE_PROJECT_ID=your-firebase-project-id
# FIREBASE_CLIENT_EMAIL=firebase-adminsdk@your-project.iam.gserviceaccount.com
# FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
# CLOUDINARY_CLOUD_NAME=your_cloud_name
# CLOUDINARY_API_KEY=your_cloudinary_api_key
# CLOUDINARY_API_SECRET=your_cloudinary_api_secret
# CLOUDINARY_ALLOWED_PREFIX=
# SPARK_MAGIC_ENABLED=true
# GEMINI_API_KEY=your_gemini_api_key
# GEMINI_MODEL=gemini-3.5-flash-lite
# SPARK_MAGIC_FREE_LIMIT=3
# SPARK_MAGIC_PLUS_LIMIT=40
# GEMINI_DAILY_CAP=300
npm run dev

# 6. Run a local Expo Development Build from the repo root (requires your own Firebase sandbox config)
cd ../..
npx expo run:android
# or on macOS: npx expo run:ios
```

> **Note:** Native modules (`@react-native-firebase/*`, `expo-notifications`, `AsyncStorage`, and `lottie-react-native`) require an Expo Development Build (`npx expo run:android` or `npx expo run:ios`) with your own local `google-services.json` / `GoogleService-Info.plist` and `.env` configuration (all excluded from version control).

---

## 🤝 Contributing & Branching Workflow

Contributions are welcome! Direct pushes to `main` and `dev` are restricted—all changes must follow our **clean feature + `-dev` integration branch** workflow so feature branches stay isolated from unreleased `dev` commits.

```text
main ──▶ feature/new ──▶ feature/new-dev (+ pull origin dev) ──▶ PR into dev
```

### Step-by-Step Contribution Flow

1. **Create a feature branch from `main`**
   Always branch off the latest `main` (e.g. `feature/<name>` or `fix/<name>`):
   ```bash
   git checkout main
   git pull origin main
   git checkout -b feature/new
   ```
2. **Build & commit on your feature branch**
   Keep all your commits cleanly on `feature/new` without pulling `dev` directly into it.
3. **Create a `-dev` integration branch from your feature branch**
   When you're ready to integrate into `dev`, branch off your feature branch and append `-dev` to its name (`feature/new` → `feature/new-dev`):
   ```bash
   git checkout -b feature/new-dev
   ```
4. **Pull latest `dev` into the `-dev` branch & resolve conflicts**
   ```bash
   git pull origin dev
   # resolve any merge conflicts locally, then commit if needed
   git push -u origin feature/new-dev
   ```
5. **Open a Pull Request into `dev`**
   - Target branch: **`dev`** (from `feature/new-dev`).
   - Keep `feature/new` clean and untouched so it can be cleanly promoted to `main` once verified.

---

## 🗺️ Roadmap

- [x] Brand identity, token registry & 412-component FigCraft Design System
- [x] Complete MVP UI flows across all 8 app domains (responsive `320px → 440px`, Personal & Couple Modes)
- [x] Cross-flow Feedback, Global Top Toast & Snackbar system across all 8 pages
- [x] Custom 60fps Lottie mascots & motion specs for **Auth**, **Home (Personal & Couple)**, **Tiny Planner**, and **Heart Diary**
- [x] Full React Native **Authentication & Onboarding Flow** (staggered/parallax Reanimated Welcome & Onboarding choreography, Login, Register, 6-digit Email Verification & Password Reset OTP via `services/email-service` + Firebase `confirmPasswordReset`, optional Profile photo with Cloudinary, Space Setup & persistent session gating)
- [x] Full React Native **Profile & Settings (`Me`) Flow** (real-time Firestore profile & Personal/Couple Mode switch, Edit Profile with Cloudinary & camera/gallery picker, Account security & password update, Privacy, `expo-notifications` permission & Firestore preferences, About Alongio)
- [x] Full React Native **Tiny Planner (Personal & Couple Mode)** (real-time Firestore tasks & shared `couples/{coupleId}` sync with atomic Personal ↔ Shared migration, recurring routines with `Either partner` / `Both partners` transactional per-partner check-ins, compact check-in bottom sheet & monthly check-in history, Overview/Agenda/Calendar/Routines tabs, empty/skeleton/error retry states, and custom-chime `expo-notifications` local reminders with background `Mark complete` / `Check in` actions)
- [x] Full React Native **Couple Space (`Us`) & Together Growth** (6-character invite codes with 24h expiry, live invitation status & cancellation, partner review & transactional pairing, connection management & disconnect cleanup, live `Shared plans` hub, profile-to-couple member sync, real-time **Together Growth** monthly progress, empty state, and transactional perfect-month / 60fps Lottie level-up celebrations)
- [x] Full React Native **Home Launcher (Personal & Couple Mode)** (mode-aware greeting & surface switching, 60fps one-shot Personal & Shared Space Lottie mascots with clean mode-switch reload, live `A little reminder` card backed by upcoming planner tasks with empty/error retry & pull-to-refresh, and quick feature launcher tiles)
- [x] Full React Native **Heart Diary (Personal & Couple Mode)** (real-time Firestore Personal & Shared memories with atomic Personal ↔ Shared migration, monthly `DiaryHistory`, editorial Add/Edit composer with mood stamps & Cloudinary photo attachments, hard delete + non-blocking background Cloudinary cleanup via `services/util-service`, persistent Daily Mood check-ins in `profiles/{uid}/dailyMoods/{dateKey}`, 5 custom 60fps Lottie assets, and custom pull-to-refresh)
- [x] Complete **Little Sparks** (27 screens across 8 sections) & **Alongio Plus** (Global USD + Indonesia IDR + native App Store / Google Play billing handoff) designs + 7 custom 60fps Lottie storytelling assets
- [x] Full React Native **Little Sparks (Personal & Couple Mode)** (Daily Spark with context-aware Layer-1 prompts, pre-connection sealed invite with automatic couple migration, Locked Reveal & 60fps Lottie celebration, Spark List with `Little Date` / `Little Talk` categories, Warm Reaction Stamps, Multi-Option Pick Together inside a single card & 1-tap bridges into Tiny Planner and Heart Diary, anti-spam tap guard, Card Decks + fluid stacked Reanimated Live Draw Mode & Deck Complete, 14-day Spark Archive, Monthly Spark Wrapped, and hardened Gemini **Spark Magic** AI in `services/util-service` with server-side monthly quota, global daily cap, burst/in-flight guards, `x-goog-api-key` header & 2-layer off-topic guardrails)
- [ ] **In Progress**: **Alongio Plus** (*One Plan for Two* entitlement, Paywall & native StoreKit/Play Billing) and **Little Updates**

---

<div align="center">

### Crafted with care by **Tio Novriadi Putra**

Designing and building warm, human-centered mobile experiences end-to-end.

<p>
  <a href="https://github.com/TioNovriadiPutra">
    <img src="https://img.shields.io/badge/GitHub-TioNovriadiPutra-29272B?style=for-the-badge&logo=github&logoColor=F8F1E5" alt="GitHub" />
  </a>
  <a href="https://www.linkedin.com/in/tio-novriadi-putra-7293071b0">
    <img src="https://img.shields.io/badge/LinkedIn-Tio_Novriadi_Putra-29272B?style=for-the-badge&logo=linkedin&logoColor=A6A3E3" alt="LinkedIn" />
  </a>
  <a href="https://www.instagram.com/tio_novriadi">
    <img src="https://img.shields.io/badge/Instagram-@tio__novriadi-29272B?style=for-the-badge&logo=instagram&logoColor=E88C9F" alt="Instagram" />
  </a>
</p>

<sub><em>Life is better in two.</em> 💛🌸💚</sub>

</div>
