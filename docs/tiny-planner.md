# Alongio — Tiny Planner (Module Specification)

> **Module 1 of MVP 1** · Status: Implemented in React Native & FigCraft  
> **Tagline:** Little plans, big days.  
> **Primary Accent:** Butter Yellow (`#F3D36B`) · Supporting accents: Matcha Green (`#A1C5A1`), Romantic Pink (`#E88C9F`), Soft Indigo (`#A6A3E3`)

---

## 1. Module Purpose & Product Role

**Tiny Planner** is Alongio's playful daily planning, recurring routine, and shared habit-consistency module. It turns everyday responsibilities into calm, lightweight steps—without corporate spreadsheets, harsh red overdue counters, or guilt-driven productivity pressure.

### Role in the 3-Pillar Ecosystem Loop

```text
Little Sparks (Dream & Connect)
   └── 1-tap "Plan in Tiny Planner" ──▶ Tiny Planner (Plan & Do)
                                            ├── Feeds Home "A little reminder"
                                            ├── Drives Couple "Together Growth"
                                            └── Provides schedule/load context to Little Sparks
```

---

## 2. User Modes & Privacy-by-Default

### Personal Mode
A private space for organizing solo daily tasks, reminders, and personal recurring routines.
- All tasks and routines live under `profiles/{uid}/...` and remain completely private.

### Couple Mode
A collaborative space where connected partners share selected tasks and routines while still keeping their personal items private.
- Users choose **Personal** or **Shared** visibility when creating or editing any task or routine.
- **Atomic Visibility Migration:** Switching an existing task or routine between `Personal` and `Shared` moves the document (and a routine's historical `occurrences` subcollection) atomically via Firestore `writeBatch`, preserving its ID and completion history.
- **Collection Path as Source of Truth:** Personal items always read/write from `profiles/{uid}/...`, while Shared items always read/write from `couples/{coupleId}/...` so private data never leaks into Couple Space.

---

## 3. Core Capabilities (MVP 1)

### 3.1 Daily Tasks, Agenda & Calendar
- Switch smoothly across **Overview**, **Daily Agenda**, **Calendar**, and **Routines** views inside `Plans`.
- Create, edit, toggle complete, and delete **Personal** or **Shared** tasks.
- Optional date, time (`hh:mm AM/PM`), notes, and local reminder offset (`None`, `At task time`, `15 min before`, `30 min before`, `1 hour before`).
- Local notifications via `expo-notifications` with Alongio's custom chime and interactive background actions (`Mark complete` / `Check in`).
- Feeds the Home screen's live **`A little reminder`** card with upcoming tasks.

### 3.2 Recurring Routines
- Create, edit, pause/resume, and delete **Personal** or **Shared** recurring routines.
- Recurrence modes: `daily`, `weekly`, or `selected` days of the week (`0 = Mon .. 6 = Sun`), plus optional scheduled time.
- **Shared Routine Completion Modes:**
  - **`Either partner`:** The occurrence completes as soon as either partner checks in (`completedBy.length >= 1`).
  - **`Both partners`:** Both partners must independently check in (`completedBy.length >= 2`) before the occurrence marks complete.
- **Transactional Partner Check-Ins:** Shared routine check-ins execute inside a Firestore `runTransaction` that merges only the active user's UID into `completedBy`, preventing partner overwrites.
- **Non-Destructive Schedule Edits & Pauses:** Editing future recurrence or pausing a routine never erases historical completion records in `occurrences` or `completedDates`.
- Compact check-in bottom sheet and monthly routine check-in history (`RoutineHistory`).

### 3.3 Together Growth (Couple Routine Consistency)
A warm, collaborative relationship milestone system integrated into **Tiny Planner** and **Couple Space (`Us`)**—never a competitive leaderboard.

- **Monthly Formula:** `completedCount / totalCount` across all eligible `Shared` routine occurrences in the month (counting from each routine's creation date so mid-month additions stay fair).
- **Level-Up Rules:**
  - A **Perfect Month** requires `100%` completion and at least `1` eligible scheduled occurrence.
  - Earning a Perfect Month awards `+1` couple level after the month closes (maximum `1` level increase per month, applied transactionally).
  - Missed routines never decrease the couple level or trigger punitive messages.
- Celebrates milestones with warm microcopy and a custom 60fps Lottie level-up animation (`planner-levelup-celebration.json`).

### 3.4 Cross-Module Integration with Little Sparks
- Accepts 1-tap **"Plan in Tiny Planner"** handoffs from **Little Sparks** (`Spark List` items and `Spark Magic` ideas) with pre-filled title, visibility, and date.
- Exposes high-level, privacy-safe schedule load & routine momentum signals (never leaking personal task titles to a partner) to help **Little Sparks** match timely daily prompts.

---

## 4. Data Architecture (Firestore)

- **Personal Tasks:** `profiles/{uid}/tasks/{taskId}`
  - `{ title, dateKey, time, reminder, visibility: "Personal", notes, isCompleted, completedAt, createdBy, createdAt, updatedAt }`
- **Shared Tasks:** `couples/{coupleId}/tasks/{taskId}`
  - Same schema with `visibility: "Shared"`, real-time synced to both partners via `onSnapshot`.
- **Personal & Shared Routines:**
  - `profiles/{uid}/routines/{routineId}` / `couples/{coupleId}/routines/{routineId}`
  - `{ title, repeats: { mode, days }, time, visibility, completion: "Both partners" | "Either partner" | null, isPaused, completedDates[], createdBy, createdAt, updatedAt }`
  - Subcollection `occurrences/{dateKey}`: `{ dateKey, monthKey, completed, completedBy[], completedAt, updatedAt }`
- **Couple Growth State:** `couples/{coupleId}` → `growth: { level, achievements[] }`

---

## 5. Screens, States & Motion Assets

### Implemented Screens (`src/pages/app/`)
1. `Plans.tsx` — Planner hub (Overview, Agenda, Calendar, Routines tabs + today's progress)
2. `AddPlan.tsx` & `EditPlan.tsx` — Create & edit Personal/Shared tasks
3. `PlanDetail.tsx` — Task details, ownership, completion toggle, delete
4. `AddRoutine.tsx` & `EditRoutine.tsx` — Create & edit recurring routines and completion modes
5. `RoutineDetail.tsx`, `RoutineHistory.tsx` & `PauseRoutine.tsx` — Per-partner check-in status, monthly progress, historical log, pause controls
6. `SharedPlans.tsx` & `TogetherGrowth.tsx` — Shared couple plans hub and monthly Together Growth overview/celebrations

### System States & Custom 60fps Lottie Assets
- Full coverage of empty, skeleton loading, offline/retry error, pull-to-refresh, and Global Top Toast / Undo snackbar states.
- **Lottie assets (`src/assets/animations/`):**
  - `planner-hero-calendar.json`
  - `planner-progress-star.json`
  - `planner-progress-all-done.json`
  - `planner-empty-mascots.json`
  - `routine-couple-mascots.json`
  - `planner-levelup-celebration.json`

---

## 6. Design Direction

- Follows Alongio's **Romantic Playful Geometric Abstract** identity (`design/DESIGN.md` & `design/TOKENS.md`) anchored by **Butter Yellow (`#F3D36B`)** and **Matcha Green (`#A1C5A1`)** progress accents.
- Visual language: optimistic, structured geometric cards, sliding yellow tab pills (Reanimated 4 springs), stars, checkmarks, and encouraging couple microcopy (*"Little steps, big love."*, *"Every little effort counts."*).
