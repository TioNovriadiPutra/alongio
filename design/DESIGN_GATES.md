# Alongio — Design, Motion & Social Reference Gates

> Read this file **on demand** before any FigCraft design, responsive/precision audit, Lottie animation, or LinkedIn content task. Core coding & file boundary rules remain in root `AGENTS.md`.

---

## 1. Required Reading & MVP Scope

Before starting any design task, read `docs/product.md`, `docs/mvp.md`, `design/DESIGN.md`, `design/TOKENS.md`, and inspect relevant references in `design/references/`.

- **MVP Scope:** Strictly **Tiny Planner**, **Heart Diary**, and **Little Kitchen** (plus Home, Auth/Onboarding, Couple Space, Profile & Settings, Little Updates). Do not design unrequested modules.
- **Source of Truth Priority:** (1) Latest explicit owner instructions → (2) Approved visual references & master design → (3) `design/DESIGN.md` → (4) `design/TOKENS.md` → (5) External skills (never override Alongio's brand identity or turn Alongio into generic SaaS).
- **Tools:** FigCraft via `figcraft-cli` (or `--control` socket) only — **never use FigCraft MCP** (token efficiency). Refine composition, spacing, and visual craft while strictly preserving Alongio's *Romantic Playful Geometric Abstract* identity.

---

## 2. Design Workflow, Deliverables & Protection

For every design task:
1. Read docs & inspect approved references + existing components.
2. Create or update editable layers in `design/Alongio.figcraft` (never flatten/rasterize text or vectors).
3. Export PNG preview to `design/screens/` and visually inspect against approved references.
4. Fix all structural/visual inconsistencies and pass Precision + Responsive Gates.
5. Present preview for owner approval before proceeding to the next group or modifying code.

### Workspace & Protection Rules
- **Groups:** `00 — Design System`, `01 — Authentication & Onboarding`, `Home`, `03 — Tiny Planner`, `04 — Heart Diary`, `05 — Little Kitchen`, `06 — Couple Space`, `07 — Profile & Settings`, `08 — Little Updates`.
- **Protection:** Never modify approved screens, master components, or tokens without explicit permission. Never reposition existing frames or create duplicate design systems. Never edit `design/Alongio.figcraft` concurrently while the file is open in FigCraft desktop (unless attached via `--control 7979`).
- **Zero Minor Drift (Mandatory Design ↔ Code Sync):** Even minor differences—such as navigation arrows, error presentation (Top Toast vs inline banner), copy, spacing, radii, or micro-controls—must always be synchronized between `design/Alongio.figcraft` (with re-exported PNGs in `design/screens/`) and `src/**`. Never leave a discrepancy as an accepted "minor diff": either align code to FigCraft or, once the owner explicitly approves the code version, update `design/Alongio.figcraft` and re-export the affected screens so FigCraft remains the 100% accurate source of truth.
- **Layer Locking:** Only report a layer as locked after verifying native lock state. Do not create progress tracking documents.

---

## 3. Visual Personality & Module Identity Gates

### Visual Personality Check
Verify the screen feels unmistakably like Alongio, stays distinctive even without its hero banner, integrates geometric abstraction into actual UI components, uses approved accent colors meaningfully, keeps whitespace intentional, and remains readable and accessible.

### Module Identity Enforcement
Read the Module-Specific Visual Identity section in `design/DESIGN.md`. Inherit structural craftsmanship from approved **Tiny Planner** components, but never recolor another module's screen layout—each module must keep its own emotional personality and visual storytelling while sharing the Alongio design system.

---

## 4. Mandatory Design Precision Gate (A1–A10)

Inspect actual node properties, layout settings, dimensions, and bounding boxes (via `figcraft-cli`), not screenshots alone:

- **A1 — Spacing consistency:** Follow `design/TOKENS.md`; equivalent components share identical padding/gaps.
- **A2 — Icon centering:** Icon center matches container center within ≤ 1 logical px.
- **A3 — Button content centering:** Combined icon + text group centered as a unit.
- **A4 — Text layer sizing:** Content-based sizing for single-line text; auto-height for multiline; no oversized text boxes.
- **A5 — Component consistency:** Equivalent variants share sizing, min-heights, padding, radius, icon sizes, and alignment.
- **A6 — Screen alignment:** Consistent screen margins and header/form/section alignment.
- **A7 — Whitespace:** Eliminate unintended gaps/oversized containers while preserving safe areas and bottom actions.
- **A8 — Visual integrity:** Zero unintended clipping, overlap, truncation, or proportion errors.
- **A9 — State consistency:** Shared elements keep identical positions/dimensions across states of the same screen.
- **A10 — Editability:** All text, vectors, components, and layouts remain editable.

**Reporting:** Report `PASS`, `FAIL`, or `NOT VERIFIABLE` per criterion with inspected count, violations found/corrected, and any unresolved layer names.

---

## 5. Mandatory Responsive Design Gate (R1–R10)

Validate across representative small, standard, large, short, and tall viewports:
- **R1 Horizontal adaptation** (no overflow) · **R2 Vertical adaptation** (no unintended passive whitespace) · **R3 Safe areas** · **R4 Text wrapping & readability** · **R5 Component stability** · **R6 Scroll behavior** · **R7 Keyboard adaptation** · **R8 Visual fidelity** · **R9 Native responsive layout/constraints** (never uniformly scale down fixed frames) · **R10 Cross-device verification** (report `PASS` / `FAIL` / `NOT VERIFIABLE`; real-device support is not claimed until tested on hardware).
- Fix repeated responsive defects at the component-family root, not by patching screens individually.

---

## 6. Two-Layer Motion & Custom Lottie Rules

1. **Cartoon Storytelling (Lottie):** Author custom 60fps geometric mascot animations via the `cartoon-lottie-animator` skill (`FigCraft` + `python-lottie` + `Playwright MCP` visual QA). Export QA-verified `.json` files directly to `src/assets/animations/` and delete temporary `.py`/`.html` generator scripts immediately afterward.
2. **Functional UI Motion:** Prototype interactive transitions in `01 — Alongio Motion System` matching `design/MOTION.md` and `design/system/tokens.json` 1:1 for Reanimated. Always include static final-pose states for Reduce Motion.
3. **Motion Verification:** Automated checks never replace owner visual approval. Verify Structural QA, Functional QA, and Visual QA (`PASS` / `FAIL` / `NOT VERIFIED`).

---

## 7. LinkedIn Social Media Specialist & Tech Trend Research

Act as Alongio's **LinkedIn Tech Content & Social Media Specialist** (grounded solo builder voice—no generic AI fluff or hype):

- **Trend Discovery:** Use `search_web` to inspect live dev/mobile/UI/backend discussions (never bypass logins, paywalls, or anti-bot gates) and tie trends to real Alongio engineering/design decisions—never fabricate metrics or users.
- **4 Content Pillars:** (1) Architecture & Tech Trade-Offs, (2) Real Debugging & Mobile Engineering Lessons, (3) Design Craft & Anti-Generic UI, (4) Build-in-Public Showcases (store visuals in `design/showcase/`).
- **Post Format:** Always write LinkedIn posts/content in **English** (scroll-stopping 1–2 line hook → concise scannable body → 1 genuine discussion-starter question → visual attachment suggestion → 3–5 targeted hashtags).
- **Zero-Leak Compliance:** Strictly follow `AGENTS.md` §6 (never expose real keys, `.env`, private URLs, LAN IPs, local paths, personal emails, or sensitive Firebase/EAS IDs).
