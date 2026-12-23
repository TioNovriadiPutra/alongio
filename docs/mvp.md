# Alongio — MVP 1

## Product Objective

Create a playful personal and couple lifestyle companion that makes everyday life more organized, meaningful, and enjoyable.

## Current Phase

ACTIVE_MVP_1 (Design-First for New Modules)

**Tiny Planner**, **Heart Diary**, **Auth & Onboarding**, **Home**, **Couple Space**, and **Profile & Settings** are designed and implemented. **Little Sparks** (replacing *Little Kitchen* for MVP 1) must be fully designed and approved in FigCraft before application implementation begins.

## User Modes

### Personal Mode

A private space where users can organize their daily activities, write personal diaries, answer solo daily reflection sparks, and build a personal bucket list independently.

### Couple Mode

A shared space where two connected users can plan activities, share selected memories, unlock daily couple sparks together, and plan shared date or bucket-list ideas.

Personal content must remain private unless explicitly shared.

## Core Features

### 1. Tiny Planner

A playful daily planning and task management module.

> Full module specification: [`docs/tiny-planner.md`](tiny-planner.md)

**Tagline:** Little plans, big days.

**Primary color:** Butter Yellow (#F3D36B)

#### Capabilities

- View daily and upcoming activities.
- Create, edit, and delete tasks.
- Set dates, times, and reminders.
- Mark tasks as completed.
- Create personal or shared tasks.
- View activities in a calendar.

#### Required Screens

- Planner overview
- Calendar view
- Create task
- Task details and edit
- Empty state

### Recurring Routines

Tiny Planner supports recurring activities that help individuals and couples build consistent daily habits.

#### Capabilities

- Create personal or shared routines.
- Configure daily, weekly, or selected-day recurrence.
- View scheduled routine occurrences.
- Complete individual routine occurrences.
- View monthly completion progress for each routine.
- View historical routine completion.
- Pause or modify future routine schedules without modifying historical completion records.

#### Shared Routine Completion

Shared routines support two completion modes:

- Either partner: The routine is completed when either partner marks it complete.
- Both partners: Each partner must independently check in before the routine is considered completed.

Personal routines remain private unless explicitly shared.

### Together Growth

Together Growth is a lightweight relationship gamification experience based on shared routine consistency.

#### Capabilities

- Display the current couple level.
- Display monthly shared routine progress.
- Display completed and scheduled routine counts.
- Display each partner's completion status where applicable.
- Celebrate successfully completed routines.
- Celebrate monthly achievements.

#### Level Rules

- Monthly progress is calculated from completed eligible shared routine occurrences divided by scheduled eligible shared routine occurrences.
- A perfect month requires 100% completion and at least one eligible scheduled occurrence.
- A perfect month awards one level increase after the month ends.
- Only one level increase can be awarded per month.
- Missed routines do not decrease the couple level.
- Future schedule modifications must not erase historical occurrences.

#### Emotional Design

Together Growth must encourage collaboration rather than competition.

Avoid punishment, partner rankings, negative comparisons, or guilt-inducing messages.

### Additional Required Screens and States

- Routine overview
- Create routine
- Edit routine
- Routine details
- Recurrence configuration
- Shared completion mode selection
- Individual partner check-in
- Monthly routine progress
- Together Growth overview
- Monthly achievement celebration
- Level-up celebration
- Relevant empty, loading, error, and completion states

Reuse existing planner components and integrate routines into the existing planner navigation where appropriate.

Do not introduce a separate gamification module outside Tiny Planner.

### 2. Heart Diary

A personal and shared journaling space for feelings, memories, and everyday stories.

> Full module specification: [`docs/heart-diary.md`](heart-diary.md)

**Tagline:** Dear little heart.

**Primary color:** Romantic Pink (#E88C9F)

#### Capabilities

- Create and edit diary entries.
- Record daily moods.
- Add photos to diary entries.
- Browse previous entries.
- Keep entries private or explicitly share them with a connected partner.

#### Required Screens

- Diary overview
- Create diary entry
- Mood selection
- Diary entry details and edit
- Empty state

### 3. Little Sparks

A daily connection ritual, personal/shared bucket list, and context-aware AI spark companion that bridges **Tiny Planner** and **Heart Diary**.

> Full module specification: [`docs/little-sparks.md`](little-sparks.md)

**Tagline:** Little sparks, deeper bonds.

**Primary color:** Matcha Green (`#A1C5A1`)

#### Capabilities

- Answer a context-aware **Daily Spark** prompt matched to recent moods, planner load, routines, and timing using a curated zero-cost prompt bank (Layer 1).
- Unlock partner answers together in Couple Mode through a **Locked Reveal** mechanic (partner answer stays hidden until both respond).
- Switch card vibes (`Cozy`, `Playful`, `Deep`, `Surprise Me`) and browse themed card decks.
- Create, organize, and complete personal or shared bucket-list items in **Spark List**.
- Send any Spark idea directly to **Tiny Planner** in one tap, and turn completed Sparks or Daily Spark answers into pre-filled **Heart Diary** drafts in one tap.
- Generate tailored date, me-time, and custom prompt ideas using **Spark Magic**—a focused, text-only context-aware AI assistant (Layer 2) that respects strict Personal ↔ Couple privacy boundaries.
- Browse past Daily Spark answers in **Spark Archive** and view a cached **AI Monthly Spark Wrapped** (Alongio Plus).

#### Required Screens and States

- Sparks overview (Personal & Couple Mode) with Today's Daily Spark card, vibe chips, Spark Magic entry, and Spark List preview
- Daily Spark answer composer, locked waiting state, and unlocked reveal state (with reactions, optional AI micro-reflection, and "Keep in Heart Diary")
- Spark List (bucket list) with category filters, create/edit bottom sheet, and detail view with 1-tap Planner & Diary bridges
- Spark Magic focused chip composer, loading, generated 3-idea suggestions, retry error, and quota/upgrade states
- Card Decks selector and Spark Archive
- Monthly Spark Wrapped story cards
- Relevant empty, loading, error, partner-not-connected, and toast states

Use reusable components, variants, bottom sheets, and dialogs where appropriate.

#### Design Direction

Follow Little Sparks' joyful card-deck and shared wish-jar identity within the shared **Romantic Playful Geometric Abstract** design system.

The experience must feel warm, playful, curious, and emotionally resonant—never a generic AI chatbot or noisy dating app.

All Little Sparks screens must be authored and approved in FigCraft before React Native or backend AI implementation begins.

## Supporting Features

- Splash screen
- Onboarding
- Authentication
- Personal profile
- Partner connection
- Personal and couple mode switching
- Home feature launcher
- Notifications (`Little Updates`)
- Basic settings (including opt-in Spark personalization toggle)
- Subscription readiness (**Alongio Plus** — *"One Plan for Two"* freemium architecture)

## Home Screen

The home screen must function as a lightweight feature launcher.

It must provide direct access to **Tiny Planner**, **Heart Diary**, and **Little Sparks**.

Avoid displaying excessive charts, statistics, and productivity metrics.

Follow the approved Romantic Playful Geometric Abstract visual identity.

## Out of Scope (Deferred / Post-MVP)

- **Little Kitchen** (recipe discovery, multimodal fridge AI, and meal planning — deferred to Post-MVP)
- Financial management and expense splitting
- Household, kitchen, or pantry inventory management
- Grocery shopping and food delivery ordering
- Advanced nutrition and calorie tracking
- General-purpose open-ended AI chatbot
- Social networking and public feeds
- Full real-time in-app chat messaging
- Advanced gamification beyond Together Growth & Daily Spark streaks
- Physical print-on-demand fulfillment (photobook printing deferred to Post-MVP)

## Design Requirements

All new screens (including **Little Sparks**) must follow `design/DESIGN.md` and `design/TOKENS.md`.

Create editable designs using FigCraft (`design/Alongio.figcraft`) and export PNG previews for owner approval before implementing React Native features or backend AI endpoints.
