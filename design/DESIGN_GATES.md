# Alongio — Design & Motion Reference Gates

> Read **on demand** before any FigCraft design, precision/responsive audit, or Lottie task. Global rules live in `AGENTS.md`; social content rules live in `social/AGENTS.md`.

---

## 1. Required Reading, Scope & Style Identity

- **Targeted Reading (Token-Efficient):** Always read `design/TOKENS.md` and inspect relevant files in `design/references/`. Read **only the relevant sections** of `design/DESIGN.md` (brand/module visual identity), `docs/mvp.md`, and the target module spec (`docs/tiny-planner.md`, `docs/heart-diary.md`, or `docs/little-sparks.md`); read `docs/product.md` only when product context is needed.
- **MVP Scope:** Strictly **Tiny Planner**, **Heart Diary**, and **Little Sparks** (plus Home, Auth/Onboarding, Couple Space, Profile & Settings, Little Updates). *Little Kitchen* is deferred to Post-MVP. Never design unrequested modules.
- **Source of Truth Priority:** (1) Latest explicit owner instructions → (2) Approved visual references & master design → (3) `design/DESIGN.md` → (4) `design/TOKENS.md` → (5) External skills (never override Alongio's brand identity or turn Alongio into generic SaaS).
- **Tools & Theme:** Use FigCraft via `figcraft-cli` (or `--control` socket) only—**never use FigCraft MCP**. Strictly preserve Alongio's *Romantic Playful Geometric Abstract* identity while refining composition, spacing, and visual craft.

---

## 2. Design Workflow, Deliverables & Protection

1. Read relevant docs & inspect approved references + existing components.
2. Create/update **editable** layers in `design/Alongio.figcraft` (never flatten/rasterize text or vectors).
3. Export PNG preview to `design/screens/` and visually inspect against approved references.
4. Fix all structural/visual issues and pass Precision (A1–A10) + Responsive (R1–R10) Gates.
5. Present preview for owner approval before moving to the next group or modifying code.

### Workspace & Protection Rules
- **Groups:** `00 — Design System`, `01 — Authentication & Onboarding`, `Home`, `03 — Tiny Planner`, `04 — Heart Diary`, `05 — Little Sparks`, `06 — Couple Space`, `07 — Profile & Settings`, `08 — Little Updates`.
- **Protection:** Never modify approved screens, master components, or tokens without explicit permission; never reposition existing frames or create duplicate design systems (observe the FigCraft lock rule in `AGENTS.md` §4).
- **Zero Minor Drift:** Enforce `AGENTS.md` §3—sync even minor diffs (arrows, Top Toast vs inline banner, copy, spacing, radii, micro-controls) between `design/Alongio.figcraft` (+ re-exported `design/screens/` PNGs) and `src/**`.
- **Layer Locking:** Report a layer as locked only after verifying native lock state. Do not create progress tracking documents.

---

## 3. Visual Personality & Module Identity Gates

- **Visual Personality Check:** Must feel unmistakably like Alongio, stay distinctive even without its hero banner, integrate geometric abstraction into actual UI components, use approved accent colors meaningfully, keep whitespace intentional, and stay readable & accessible.
- **Module Identity Enforcement:** Follow *Module-Specific Visual Identity* in `design/DESIGN.md`. Inherit structural craftsmanship from approved **Tiny Planner** components, but never recolor another module's layout—each module keeps its own emotional personality and visual storytelling within the shared Alongio design system.

---

## 4. Mandatory Design Precision Gate (A1–A10)

Inspect actual node properties, layout settings, dimensions, and bounding boxes via `figcraft-cli` (not screenshots alone):

- **A1 Spacing:** Match `design/TOKENS.md`; equivalent components share identical padding/gaps. · **A2 Icon centering:** Center within ≤ 1 logical px of container. · **A3 Button centering:** Combined icon + text group centered as a unit. · **A4 Text sizing:** Content-based for single-line; auto-height for multiline; no oversized boxes. · **A5 Component consistency:** Equivalent variants share sizing, min-heights, padding, radius, icon sizes, and alignment.
- **A6 Screen alignment:** Consistent margins and header/form/section alignment. · **A7 Whitespace:** No unintended gaps/oversized containers while preserving safe areas and bottom actions. · **A8 Visual integrity:** Zero unintended clipping, overlap, truncation, or proportion errors. · **A9 State consistency:** Shared elements keep identical positions/dimensions across states. · **A10 Editability:** All text, vectors, components, and layouts remain editable.
- **Reporting:** Report `PASS`, `FAIL`, or `NOT VERIFIABLE` per criterion with inspected count, violations found/corrected, and unresolved layer names.

---

## 5. Mandatory Responsive Design Gate (R1–R10)

Validate across small, standard, large, short, and tall viewports:
- **R1 Horizontal adaptation** (no overflow) · **R2 Vertical adaptation** (no unintended passive whitespace) · **R3 Safe areas** · **R4 Text wrapping & readability** · **R5 Component stability** · **R6 Scroll behavior** · **R7 Keyboard adaptation** · **R8 Visual fidelity** · **R9 Native responsive layout/constraints** (never uniformly scale down fixed frames) · **R10 Cross-device verification** (`PASS` / `FAIL` / `NOT VERIFIABLE`; never claim hardware support until tested on real devices).
- Fix repeated responsive defects at the component-family root, not by patching screens individually.

---

## 6. Two-Layer Motion & Custom Lottie Rules

1. **Cartoon Storytelling (Lottie):** Author custom 60fps geometric mascot animations via `cartoon-lottie-animator` (`FigCraft` + `python-lottie` + `Playwright MCP` visual QA). Export QA-verified `.json` directly to `src/assets/animations/` and clean up temp scripts (`AGENTS.md` §4).
2. **Functional UI Motion:** Prototype interactive transitions in `01 — Alongio Motion System` matching `design/MOTION.md` and `design/system/tokens.json` 1:1 for Reanimated. Always include static final-pose states for Reduce Motion.
3. **Motion Verification:** Automated checks never replace owner visual approval. Verify Structural, Functional, and Visual QA (`PASS` / `FAIL` / `NOT VERIFIED`).
