# Alongio — Little Sparks (Module Specification)

> **Module 3 of MVP 1** · Replaces *Little Kitchen* (deferred to Post-MVP)  
> **Tagline:** Little sparks, deeper bonds.  
> **Primary Accent:** Matcha Green (`#A1C5A1`) · Supporting accents: Butter Yellow (`#F3D36B`), Romantic Pink (`#E88C9F`), Soft Indigo (`#A6A3E3`)

---

## 1. Module Purpose & Product Role

**Tiny Planner** helps users organize *what they need to do* (tasks, routines, Together Growth).  
**Heart Diary** helps users preserve *what already happened* (moods, stories, photo memories).  
**Little Sparks** bridges the gap between them: **daily emotional connection and intentional joy**—sparking meaningful daily conversations, capturing personal or couple bucket-list ideas, and gently recommending realistic date or me-time plans using context-aware AI.

### The 3-Pillar Ecosystem Loop

```text
Little Sparks (Dream & Connect)
   ├── 1-tap "Schedule to Tiny Planner" ──▶ Tiny Planner (Plan & Do)
   └── 1-tap "Keep in Heart Diary"      ──▶ Heart Diary (Reflect & Remember)
```

Every completed Spark naturally enriches **Tiny Planner** and **Heart Diary**, creating a cohesive daily companion loop and strong organic retention without feeling like a chore.

---

## 2. User Modes & Privacy-by-Default

### Personal Mode
A private, gentle space for solo self-discovery and intentional living:
- **Daily Spark (Solo Card):** One low-friction daily reflection or micro-challenge prompt (< 30 seconds to answer).
- **Personal Spark List:** Solo bucket list, self-care ideas, weekend recharge plans, and personal milestones.
- **Personal Spark Magic:** Context-aware AI suggestions for solo activities and self-reflection based on the user's own moods and schedule.

### Couple Mode
A shared ritual space designed to keep relationships playful, warm, and emotionally connected:
- **Daily Spark (Locked Reveal):** Both partners receive the same daily prompt. Each partner's answer stays blurred/locked until **both** have responded—creating joyful anticipation and natural daily accountability without guilt.
- **Shared Spark List:** Collaborative couple bucket list, date ideas, weekend plans, and shared wishes.
- **Couple Spark Magic:** Context-aware AI date ideas, custom couple prompts, and warm micro-reflections once both answers are revealed.

### Strict Privacy Rules
- **Personal stays private:** Personal Spark List items, Personal Daily Spark answers, private `Heart Diary` entries, and private `dailyMoods` are never shown or exposed to a connected partner.
- **Zero private-data leakage in Couple Mode:** In Couple Mode, context matching and AI prompts may only use:
  1. Explicitly **Shared** data (`Shared` tasks, `Shared` routines / Together Growth, `Shared` Heart Diary entries, and shared Couple Spark history).
  2. Anonymous high-level tone hints (e.g., selecting a calm/cozy theme) **without ever revealing or referencing** a partner's private mood or private diary text.
- **Transparent Opt-In Control:** Users can toggle *"Personalize Sparks using my mood & planner"* in Profile & Settings at any time.

---

## 3. Core Capabilities (MVP 1)

### 3.1 Daily Spark — Context-Aware Daily Prompt (Layer 1 · Zero AI Cost)

A lightweight daily check-in card that keeps users returning every day while costing **\$0 in LLM API calls** for daily usage.

#### How Context Matching Works (Layer 1)
Instead of calling an LLM for every daily prompt, Alongio computes a lightweight **Context Snapshot** from existing Firestore data and matches it against a curated bank of **300–500 tagged prompts**:

| Existing Signal | Source in Alongio | Context Tag Derived |
| :--- | :--- | :--- |
| Recent moods (3–7 days) | `Heart Diary` (`dailyMoods`: `Soft`, `Bright`, `Tender`, `Heavy`, `Restless`) | Emotional energy (`cozy_care`, `playful`, `reflective`, `warm`) |
| Daily/weekly task density | `Tiny Planner` (`tasks` count & completion rate) | Schedule load (`busy_week`, `light_day`, `weekend_free`) |
| Routine consistency | `Tiny Planner` (`routines` & `Together Growth` monthly %) | Momentum (`celebrate_streak`, `gentle_nudge`) |
| Calendar timing | Weekday vs weekend, evening vs morning, couple duration | Timing (`weekday`, `weekend`, `warm_starter`) |
| Spark history | Previously shown prompt IDs | Anti-duplicate guarantee |

- **Zero Cold-Start Problem:** Day-1 users with no mood or planner history receive prompts tagged `warm_starter` (friendly, universally relatable questions).
- **Manual Vibe Override:** Users can switch the card's vibe anytime via quick chips (`Cozy`, `Playful`, `Deep`, `Surprise Me`) so they always stay in control.
- **Locked Reveal (Couple Mode):**
  1. Partner A answers → Partner B receives a gentle notification (*"[Name] answered today's spark—add yours to reveal!"*).
  2. Partner B answers → Both answers unlock with a celebratory 60fps Lottie spark reveal.
  3. Either partner can react with a warm stamp or tap **"Keep in Heart Diary"** to turn the moment into a pre-filled shared diary draft.

### 3.2 Spark List — Personal & Shared Bucket List

A joyful wishlist for things users want to experience solo or together.

- Create, edit, categorize (`Little Date`, `Cozy Home`, `Adventure`, `Me-Time`, `Dream Someday`, `Little Talk`), add optional multi-option picks inside 1 card, react warmly (`Love it`, `Let’s talk`, `Maybe later`), and complete Spark items.
- Choose **Personal** or **Shared** visibility (matching Alongio's existing visibility model).
- **1-Tap Planner Integration:** Tap **"Plan in Tiny Planner"** on any Spark item to pre-fill a Tiny Planner task with title, date, and matching visibility.
- **1-Tap Diary Integration:** Marking a Spark item as completed offers **"Save memory to Heart Diary"**, opening a pre-filled diary draft so memories are captured effortlessly.

### 3.3 Spark Magic — Focused Context-Aware AI Companion (Layer 2)

**Spark Magic** is a focused, text-only AI experience (never an open-ended chatbot and never requiring heavy vision/image uploads) powered by a lightweight LLM behind Alongio's backend service.

#### Capabilities
1. **AI Activity & Date Generator:**
   - User taps **"Spark an Idea"** and optionally picks quick chips: *Time available* (`< 1 hr`, `Half day`, `Weekend`), *Energy* (`Low-key`, `Playful`, `Adventurous`), and *Budget* (`Free`, `Low`, `Treat ourselves`) plus an optional short text note.
   - AI receives the privacy-safe **Context Snapshot** + user chips and returns **3 realistic, warm ideas** in strict JSON format.
   - Each generated idea can be saved to **Spark List** or sent directly to **Tiny Planner** in one tap. In Couple Mode, users can also **add all 3 options to Shared Spark List** so their partner can simply tap their favorite (*"Pick Together"*), removing date-planning decision fatigue.
2. **AI Custom Spark Question (Plus):**
   - Generates a fresh, tailored prompt based on the week's rhythm (e.g., celebrating a busy week survived together or suggesting a gentle Sunday check-in).
3. **AI Warm Micro-Reflection (Plus):**
   - After both partners unlock their Daily Spark answers, offers an optional 1–2 sentence warm reflection connecting their responses—with a 1-tap suggestion to save to Heart Diary or create a tiny follow-up task in Tiny Planner.
4. **AI Monthly Spark Wrapped (Plus):**
   - Generated **once per month** and cached in Firestore.
   - Summarizes completed Spark List moments, Daily Spark streaks, Together Growth milestones, and mood highlights into warm, shareable story cards.

### 3.4 Themed Card Decks & Spark Archive

- **Starter Decks (Free):** *Everyday Warmth*, *Little Joys*, & *Night Call* (light, cozy conversation starters made for evening calls and winding down together).
- **Themed Decks (Alongio Plus):** *Pillow Talk (Deep Night Calls)*, *Deep Talk*, *Future & Dreams*, *Money & Life Talks*, *Long-Distance Love*, *Gentle Healing*, *Playful & Flirty*.
- **Live Draw Mode:** Beyond the 1 Daily Spark, users can swipe through cards in any unlocked deck on demand (ideal for keeping evening phone calls or dates flowing naturally).
- **Spark Archive:** Browse past Daily Spark answers chronologically (recent history free; full searchable archive in Alongio Plus).

### 3.5 First-Open & Activation Experience (Simple, Zero-Tour Flow)

New users should experience Little Sparks' warmth within seconds—without forced multi-step tutorials or extra onboarding forms:

1. **Day-1 Ready Daily Spark:** On first open (both Personal & Couple Mode), Today's Daily Spark is already waiting with a curated `warm_starter` prompt so users can tap and answer in 15 seconds instead of facing an empty screen.
2. **Answer-First, Invite-to-Unlock (Couple Mode Pre-Connection):** If a user chooses Couple Mode before their partner has downloaded Alongio, they can still **answer their first Daily Spark immediately**. Submitting locks their answer behind a playful blurred preview card with a 1-tap shareable invite (*"I just answered a secret question about us on Alongio—answer yours to unlock mine!"*). Once the partner connects, the pending answer automatically migrates into `couples/{coupleId}/dailySparks/{dateKey}` so both can reveal it right away.
3. **Optional 1-Tap Diary & Planner Bridges:** After answering a Daily Spark or creating/completing a Spark List item, calm inline actions (**"Keep in Heart Diary"** and **"Plan in Tiny Planner"**) appear directly on the card—never as blocking popups or forced tours.
4. **Starter Idea Chips in Empty Spark List:** When Spark List has no items yet, display 3 static 1-tap starter idea chips tailored to the active mode (e.g., *Couple:* `"Afternoon coffee hunt"`, `"Phone-free evening walk"`, `"Mini snack rating night"`; *Personal:* `"Solo cafe reading"`, `"Sunset walk"`, `"Rewatch a comfort movie"`) alongside a quick entry to **Spark Magic**.

---

## 4. Monetization Blueprint — Alongio Plus ("One Plan for Two")

Little Sparks anchors Alongio's sustainable, high-margin freemium model while keeping **free users near \$0/month in AI costs**.

| Feature | Free | Alongio Plus *(1 Subscription Unlocks Both Partners)* |
| :--- | :--- | :--- |
| Daily Spark (Curated Layer 1) | 1 per day *(Everyday Warmth deck)* | Unlimited deck switching + all **Themed Decks** |
| Locked Reveal & Reactions | Included | Included + **AI Warm Micro-Reflection** |
| Spark List (Bucket List) | Up to 10 active items | Unlimited items & custom collections |
| Planner & Diary 1-Tap Bridge | Included | Included |
| Spark Magic (AI Ideas & Prompts) | 3 generations / month | Generous fair-use monthly quota *(e.g. 40/month)* |
| Daily Spark Archive | Last 14 days | Full searchable archive |
| AI Monthly Spark Wrapped | Basic stats preview | Full illustrated AI story recap *(shareable cards)* |

### Pricing Tiers (Friendly Indie Launch — Regional Pricing via StoreKit / Play Billing)

- **Global / Tier-1 (USD):** `\$2.99 / month` · `\$19.99 / year` *(Save 44% · 7-day free trial on Yearly — \$0.83/person/mo for couples)*
- **Indonesia (IDR):** `Rp 15.000 / month` · `Rp 89.000 / year` *(7-day free trial on Yearly — ~Rp 3.700/person/mo for couples)*
- **Dynamic Localized Pricing:** Always fetch live localized prices from App Store Connect / Google Play Billing (never hardcode currency in app UI).
- **Future-Tier Readiness:** Plan selector and perks list are modular so upcoming Plus features (e.g., Post-MVP modules, themes, or future tiers like Lifetime / Plus+) can be added cleanly without redesigning the paywall.

### Cost-Control Guardrails
- **100% Text-Only AI:** No multimodal image tokens, keeping cost per generation tiny.
- **Strict Token & Rate Caps:** Backend enforces concise structured JSON outputs (`max_output_tokens`), per-user monthly quotas, and monthly Firestore caching for *Monthly Wrapped*.
- **Zero-Cost Free Loop:** Free daily retention runs entirely on Layer 1 curated prompts + Firestore text documents (no additional Cloudinary media storage required by Little Sparks).

---

## 5. Proposed Data Architecture (Firestore)

Aligned with Alongio's existing `profiles/{uid}/...` and `couples/{coupleId}/...` structure:

- **Curated Prompt Catalog (Read-only / Bundled JSON or Remote Config / Firestore):**
  - `sparkPrompts/{promptId}`: `{ mode, deckId, moodTags[], loadTags[], dayTags[], question, followUpAction }`
- **Personal Mode Collections (`profiles/{uid}/...`):**
  - `sparkItems/{itemId}`: `{ title, category, notes, status: "idea" | "planned" | "done", linkedTaskId, linkedDiaryId, visibility: "Personal", createdAt, updatedAt }`
  - `dailySparks/{dateKey}`: `{ promptId, deckId, question, answerText, answeredAt, moodSnapshot, aiReflection, savedToDiaryId }`
  - `pendingCoupleSparks/first` *(temporary, pre-connection only)*: `{ promptId, deckId, question, answerText, answeredAt }` — automatically migrated into `couples/{coupleId}/dailySparks/{dateKey}` and deleted once partner pairing completes.
- **Couple Mode Collections (`couples/{coupleId}/...`):**
  - `sparkItems/{itemId}`: Shared bucket list items with `visibility: "Shared"`, `createdByUid`, `favoriteByUids[]` *(for quick partner "Pick Together" voting)*, `linkedTaskId`, `linkedDiaryId`.
  - `dailySparks/{dateKey}`: `{ promptId, deckId, question, answers: { [uid]: { text, answeredAt, reaction } }, isRevealed: boolean, aiReflection, savedToDiaryId }`
  - `monthlyRecaps/{monthKey}`: Cached monthly AI wrapped JSON generated once per month.

---

## 6. Required Screens & States (Design-First Scope)

Before any React Native implementation begins, all screens must be designed and approved in `design/Alongio.figcraft` (replacing page `05 — Little Kitchen` or authoring `05 — Little Sparks`):

1. **Sparks Overview (Personal & Couple Mode)**
   - Hero banner with Matcha Green (`#A1C5A1`) identity & 60fps Lottie mascot
   - Today's **Daily Spark** card (Unanswered, Waiting for Partner / Locked, Revealed states)
   - Quick vibe chips & shortcut to **Spark Magic**
   - Active **Spark List** preview
2. **Daily Spark Answer & Reveal Sheet / Screen**
   - Answer composer (Personal & Couple — available on Day 1, including pre-connection Couple Mode)
   - Pre-connection locked preview state (*"Your answer is locked! Share your invite so your partner can unlock it."*)
   - Locked waiting state (*"Waiting for [Partner] to unlock today's spark"*)
   - Unlocked dual-answer card with reactions, optional AI Micro-Reflection, and calm inline 1-tap **"Keep in Heart Diary"**
3. **Spark List (Bucket List) & Item Detail**
   - Category filters (`All`, `Little Date`, `Cozy Home`, `Adventure`, `Me-Time`, `Dream Someday`, `Little Talk`, `Done`)
   - Empty state with 3 mode-aware **Starter Idea Chips** (1-tap add) + Spark Magic shortcut
   - Create / Edit Spark bottom sheet (with Personal / Shared visibility picker)
   - Detail view with 1-tap **"Plan in Tiny Planner"** and **"Mark Done → Save to Heart Diary"**
4. **Spark Magic (AI Idea & Prompt Sheet)**
   - Focused chip composer (Time, Energy, Budget, optional short note)
   - Loading, generated 3-idea cards, empty/error retry, and quota/upgrade prompt states
5. **Card Decks & Spark Archive**
   - Deck selector (Free vs Alongio Plus lock badges)
   - Chronological archive of past Daily Sparks
6. **Monthly Spark Wrapped (Preview / Plus)**
   - Swipeable geometric story cards summarizing the month
7. **System & Feedback States**
   - Empty, skeleton loading, offline/retry error, quota reached, partner-not-connected prompt (in Couple Mode), and Global Top Toasts (`Spark saved`, `Added to Tiny Planner`, `Unlocked today's spark!`, `Couldn't generate ideas · Retry`).

---

## 7. Design Direction

- Follow Alongio's **Romantic Playful Geometric Abstract** identity (`design/DESIGN.md` & `design/TOKENS.md`) with **Matcha Green (`#A1C5A1`)** as the module foundation.
- Visual language: tactile stacked cards, four-point sparkles, overlapping geometric badges, playful reveal mechanics, and warm character storytelling.
- Must feel like an **intimate, joyful card deck & shared wish jar**—never a generic AI chat window, corporate form, or noisy dating app.
