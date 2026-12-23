# Alongio — Heart Diary (Module Specification)

> **Module 2 of MVP 1** · Status: Implemented in React Native & FigCraft  
> **Tagline:** Dear little heart.  
> **Primary Accent:** Romantic Pink (`#E88C9F`) · Supporting accents: Warm Cream (`#F8F1E5`), Soft Indigo (`#A6A3E3`), Lavender (`#DDD5F3`)

---

## 1. Module Purpose & Product Role

**Heart Diary** is Alongio's intimate editorial journal, daily mood check-in, and shared couple scrapbook. It gives individuals a safe private space to express everyday feelings and gives couples a warm album for memories they explicitly choose to share.

### Role in the 3-Pillar Ecosystem Loop

```text
Little Sparks (Dream & Connect) ──▶ Tiny Planner (Plan & Do) ──▶ Heart Diary (Reflect & Remember)
   ▲                                                                    │
   └──────────── Privacy-safe mood & reflection signals ────────────────┘
```

---

## 2. User Modes & Privacy-by-Default

### Personal Mode
A private digital journal for personal stories, photo memories, and daily mood reflections.
- Every entry created in Personal space lives strictly under `profiles/{uid}/diaryEntries/{entryId}`.
- **Daily Mood Check-Ins** (`profiles/{uid}/dailyMoods/{dateKey}`) are always private to the individual user.

### Couple Mode
A shared memory album where connected partners preserve moments together while keeping personal entries strictly separate.
- Users explicitly choose **Personal** or **Shared** visibility in the editorial composer (`AddDiaryEntry` / `EditDiaryEntry`).
- **Atomic Visibility Migration:** Changing an entry between `Personal` and `Shared` atomically moves the Firestore document via `writeBatch`, preserving its ID, author metadata, original `dateKey`, and `createdAt`.
- **Strict Privacy Boundary:** Collection path (`profiles/{uid}/...` vs `couples/{coupleId}/...`) is the single source of truth so private entries can never leak into a partner's view.

---

## 3. Core Capabilities (MVP 1)

### 3.1 Editorial Diary Entries & Photo Memories
- Create, read, edit, and delete **Personal** or **Shared** diary entries with title, story body, optional mood stamp, and optional photo attachment.
- Photos upload directly to Cloudinary (`alongio/diaries` folder) with secure URL & `photoPath` (`public_id`) tracking.
- **Non-Blocking Background Media Cleanup:** When a photo is replaced, removed, or an entry is deleted, Firestore commits immediately and triggers fire-and-forget signed Cloudinary deletion via `services/util-service` (`POST /media/delete`) authenticated with Firebase ID tokens.
- Full-screen photo viewer (`DiaryEntryPhoto`) for immersive memory browsing.

### 3.2 Daily Mood Check-Ins
- Expressive geometric mood stamps built specifically for Alongio's emotional vocabulary:
  - `Soft` · `Bright` · `Tender` · `Heavy` · `Restless`
- Persistent per-day check-in stored in `profiles/{uid}/dailyMoods/{dateKey}` with real-time subscription (`subscribeDailyMood`).
- Moods can also be attached directly to individual diary entries.

### 3.3 Monthly Diary History & Chronological Browsing
- Browse personal and shared memories grouped by month (`DiaryHistory`) sorted reverse-chronologically by `dateKey` and creation timestamp.
- Supports custom pull-to-refresh, offline cache awareness, and empty/connect/pending couple prompts.

### 3.4 Cross-Module Integration with Little Sparks
- Accepts 1-tap **"Keep in Heart Diary"** handoffs from **Little Sparks** (both unlocked `Daily Spark` answers and completed `Spark List` memories), opening `AddDiaryEntry` with pre-filled title, context, and matching visibility.
- Provides opt-in, privacy-safe mood context signals (`Soft`, `Bright`, `Tender`, `Heavy`, `Restless`) to help **Little Sparks** choose gentle or playful prompts without ever exposing private diary text to a partner.

---

## 4. Data Architecture (Firestore & Media)

- **Personal Diary Entries:** `profiles/{uid}/diaryEntries/{entryId}`
  - `{ title, story, mood: DiaryMoodValue | null, photoUrl, photoPath, visibility: "Personal", authorUid, authorName, dateKey, createdAt, updatedAt }`
- **Shared Diary Entries:** `couples/{coupleId}/diaryEntries/{entryId}`
  - Same schema with `visibility: "Shared"`, real-time synced to both partners via `onSnapshot`.
- **Daily Mood Check-Ins:** `profiles/{uid}/dailyMoods/{dateKey}`
  - `{ mood: "Soft" | "Bright" | "Tender" | "Heavy" | "Restless", dateKey, updatedAt }`
- **Media Storage & Cleanup:**
  - Upload: Cloudinary unsigned diary preset → `alongio/diaries`
  - Cleanup: `services/util-service` signed `POST /media/delete` (non-blocking background task)

---

## 5. Screens, States & Motion Assets

### Implemented Screens (`src/pages/app/`)
1. `HeartDiary.tsx` — Diary overview (Personal & Shared tabs, Daily Mood check-in, recent memories, couple connect/pending states)
2. `AddDiaryEntry.tsx` & `EditDiaryEntry.tsx` — Editorial writing composer with mood picker, photo picker, and Personal/Shared visibility choice
3. `DiaryEntryDetail.tsx` — Warm editorial reading view with author/mood/date metadata and edit/delete actions
4. `DiaryEntryPhoto.tsx` — Full-screen memory photo viewer
5. `DiaryHistory.tsx` — Monthly chronological memory archive

### System States & Custom 60fps Lottie Assets
- Full coverage of empty, partner-not-connected, pending invitation, skeleton loading, photo upload failure/retry, and Global Top Toast / Undo snackbar states.
- **Lottie assets (`src/assets/animations/`):**
  - `diary-hero-personal.json`
  - `diary-hero-shared.json`
  - `diary-state-empty.json`
  - `diary-state-connect.json`
  - `diary-state-pending.json`

---

## 6. Design Direction

- Follows Alongio's **Romantic Playful Geometric Abstract** identity (`design/DESIGN.md` & `design/TOKENS.md`) anchored by **Romantic Pink (`#E88C9F`)** on warm cream canvas.
- Visual language: tactile digital scrapbook, editorial typography (`Space Grotesk` headings + `DM Sans` body), expressive geometric mood glyphs, framed photos, love-letter motifs, and soft overlapping shapes—never a plain text notes app or recolored Tiny Planner.
