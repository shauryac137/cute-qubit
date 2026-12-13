# Cute Qubit — Audit Fix Report

> **Superseded for the current feature expansion.** This report records the pre-expansion audit (17 tests, client-only progress). The current app adds accounts, courses, streaks, admin, and Hindi app chrome; see `README.md`, `docs/PROGRESS.md`, `docs/ACTIVITY_LOG.md`, and the test output for the current 27-test status. The historical findings below remain useful context.

Date: 2026-12-06
Scope: client-side quantum learning app (React 19 + TypeScript + Vite), simulator, progress storage, routing/navigation, learning interactions, accessibility, copy, and build/toolchain.
Status: complete. Build, 17 unit tests, Playwright runtime smoke, Axe audit, and production preview smoke pass.

## What was fixed

### 1. Simulator correctness (`src/quantum/simulator.ts`, `simulator.test.ts`)

- **Mid-circuit measurement collapse.** `simulateCircuit` / `stepThroughCircuit` now collapse the state at `MEASURE` and apply later gates to the collapsed state instead of treating the measurement as a no-op. `collapseSingleQubit` validates the qubit/target range. Covered by `collapses mid-circuit measurements before later gates` and the validation test.
- **Grover iteration count and captions.** `getGroverIterations` uses the optimal count for 3 qubits (2 iterations) and returns an honest final caption; over-rotation and the special N=2 case are labelled correctly. The `Grover 3-qubit` Playwright run shows the target `|101⟩` rising 12% → 78% → 95%.
- **Qiskit export.** A circuit with `MEASURE` exports a single final measurement (`qc.measure_all()`) rather than duplicate per-gate measurements; the code checks for `data.meas.get_counts()`.
- **Tutor keyword handling.** Ordinary `z` in words such as “Analyze” no longer triggers the phase-gate answer; an explicit phase question still does. Covered by the regression test.
- **Input validation and edge cases.** `getGroverIterations` rejects non-integer/negative targets and iteration counts; `simulateNoisyShots` and `simulateRepetitionCode` reject zero/invalid shot counts; `simulateRepetitionCode(0, n)` now returns a true 0% raw and corrected error instead of an artificial 1% floor.
- **Regression tests.** 12 simulator tests, including the new zero-error repetition-code case. Total suite: 17 tests (12 simulator + 5 progress).

### 2. Progress storage (`src/data/progress.ts`, `src/App.tsx`, `progress.test.ts`)

- **Schema validation and coercion.** Loaded progress is sanitized field by field: numeric strings for XP, bounded integer streak, valid local `lastVisitDate`, string arrays for completed lessons/quizzes, puzzle stars limited to 1–3, and only known badge IDs. Corrupt JSON still falls back to defaults without throwing.
- **Local-date streaks.** `todayStr` uses the local calendar date (not UTC), so the streak does not drift around midnight/time zones.
- **Save failures are visible.** `saveProgress` returns `false` on quota/privacy errors; the App shows a persistent “Progress could not be saved…” banner instead of silently dropping changes. A regression test forces a `setItem` throw.
- **Persistence and recovery.** Theme (`cute_qubit_theme`), language (`cute_qubit_lang`), reduced-motion override, and the Circuit Lab state (`cute_qubit_lab_v1`) are persisted. Lab state is validated (1–4 qubits, known gates, valid targets/steps) and falls back safely; the App has an error boundary so a render crash shows a reload/reset path instead of a blank screen.
- **Reset behaviour.** Settings now requires an explicit “Confirm reset”; the reset preserves the reduced-motion override and clears XP, badges, and puzzle stars.

### 3. App shell and navigation (`src/App.tsx`, `SettingsView.tsx`)

- **Routing and reload.** The hash is the source of truth on first load and on back/forward/hash changes; `#/circuit` restores the Circuit Lab on reload instead of dropping to the landing page. Lab state is restored.
- **Mobile navigation.** The bottom tab bar now includes all 11 pages (Home through Settings), not just the first six. The mobile viewport check reports no horizontal overflow (scrollWidth == clientWidth at 390px).
- **Search mappings.** Queries for settings, progress, glossary, noise, lessons, circuit, entanglement, algorithms, challenges, and tutor terms navigate to the correct page; the `mobile-nav-check` smoke verifies settings/progress/glossary/noise.
- **Run button.** The Circuit Lab Run action is only rendered when step-through mode is active, so it is no longer a silent no-op outside that mode.
- **Reset confirm and reduced motion.** Reset has a confirmation step; the reduced-motion preference survives a reset.
- **Error boundary and storage notice.** A top-level error boundary reports a recoverable error with a reload action; the storage error banner covers blocked/full localStorage.

### 4. Learning features (`ScrollLessons.tsx`, `EntanglementPlayground.tsx`, `ChallengesView.tsx`)

- **ScrollLessons CNOT mini-task.** The entanglement story now uses a real 2-qubit state: “1. Spin Qubi (H)” applies H to qubit 0, and “2. Link with CNOT” is disabled until H has been applied, then applies CNOT control 0 → target 1. The completed state is a Bell pair (|00⟩ + |11⟩)/√2: the smoke test shows 100% correlated outcomes and awards +40 XP (20 → 60).
- **ScrollLessons measurement mini-task.** The measurement button collapses the 2-qubit state to |00⟩ or |10⟩ according to the first qubit’s probability (instead of only setting a label), awards the lesson, and shows the 50/50 shot distribution (1000 shots). The smoke test goes 20 → 60 → 100 XP across the two stories.
- **Entanglement playground.** The “Break It” control is now honestly labelled “Scramble Basis: H on B”; the status/explanation say the Bell pair remains entangled and only the computational-basis match rate changes (~50%), rather than claiming the entanglement is destroyed. Qubit A/B buttons are disabled once measured, so a click cannot invent a phantom trial; the tally stays at one trial and 100% match for a measured Bell pair.
- **Challenges feedback.** The Claim button is replaced by “Claimed — best N★” after the first claim, so duplicate XP/stars are impossible from the UI. A completed quiz shows the correct answer and disables further option selection; a wrong pick after completion no longer re-awards or replaces the “Completed ✓” state with “Almost!”.
- **Copy.** “Depolarizing” was replaced with “Pauli” wherever the implementation (random X/Y/Z gate errors) is described: Noise Simulator, glossary, badge, Home description, simulator docstrings/tests, and README. “AI Tutor” is now “Qubi Tutor” in the Home/README; the Settings copy accurately says localization is partial (navigation/common labels only; lesson, puzzle, and settings copy stays English). The README’s Node requirement matches `engines` (>=20.19.0).

### 5. Accessibility (`App.tsx`, `ProgressBar.tsx`, `GateTile.tsx`, `BlochSphere.tsx`, `TermTooltip.tsx`, `QubiMascot.tsx`, `index.css`)

- **Landmarks/headers.** Each app page has a visually hidden `h1` with the page title; the landing page has a `header`/`main`/`footer` structure; the Bloch panel headings were re-leveled.
- **Names and states.** `ProgressBar` exposes `aria-label`, `aria-valuenow`, and `aria-valuemax`; gate tiles use their visible text as the accessible name with the descriptive `title` (removing the label/name mismatch); the Bloch reset button’s label includes its visible text; `TermTooltip` includes the visible text plus “explain …”; the language/theme toggles include their visible text in the accessible name.
- **SVG/IDs.** `QubiMascot` uses `useId` for its gradient/filter IDs, preventing duplicate IDs when multiple mascots render. `BlochSphere` disposes geometries/materials/textures and forces the WebGL context loss on unmount; the canvas has an accessible label and role.
- **Contrast/theme.** The `dark` Tailwind variant is bound to the app’s `data-theme` (not the OS scheme), and text-on-badge/contrast fixes were applied across components. The Axe audit reports **0 violations on all 11 pages in both light and dark themes** (22 page/theme runs), with no page errors.

### 6. Copy, meta, headers, and toolchain (`index.html`, `vercel.json`, `vite.config.ts`, `package.json`, `README.md`)

- `index.html` adds a description, Open Graph/Twitter cards, theme colour, favicon, and Apple touch icon; `public/favicon.svg` and `public/og.png` are present and return 200 in the preview.
- `vercel.json` adds a CSP (self/scripts/fonts/images/data), `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, and `Cross-Origin-Opener-Policy` headers.
- `vite.config.ts` splits React, framer-motion, GSAP, and Three.js into separate chunks; the production build emits them cleanly.
- `package.json` adds `typecheck`, `check` (typecheck + tests), and Node `>=20.19.0`; `vite` is pinned to 7.3.8. The README’s Node/toolchain notes match.
- README wording now matches the product: Pauli noise, Qubi Tutor (rule-based), partial UI localization, and the actual engine/toolchain versions.

## Verification

### Build and unit tests

```
npm run build
> tsc -b && vite build
✓ 2060 modules transformed
✓ built in 8.13s
dist/index.html 2.51 kB │ gzip 0.88 kB
dist/assets/index-BdhAojV0.js 361.12 kB │ gzip 108.77 kB
... (react/gsap/motion/three chunks)

npm test
✓ src/data/progress.test.ts (5 tests)
✓ src/quantum/simulator.test.ts (12 tests)
✓ 17 passed (17)
```

### Playwright runtime smoke (dev server, 5173)

- **Circuit:** Bell-pair default; reset; place H, MEASURE, Z, H; Run. Cells: `H`, `''`, `Z`, `H`; output rows include `|0⟩`/`|1⟩`/`|00⟩`/`|01⟩`; no page errors.
- **Entanglement:** measure A, measure B → Match Rate 100%, 1 total measurement; both A and B disabled after measurement; a second A click cannot create a phantom trial.
- **Grover:** 3-qubit target `|101⟩` = 12% (iteration 0), 78% (iteration 1), 95% (iteration 2).
- **Mobile:** 390px viewport; bottom nav has all 11 items; scrollWidth == clientWidth (no horizontal overflow).
- **Search:** settings → Study Preferences; progress → Your Quantum Journey; glossary → Friendly Quantum Glossary; noise → Noise, Decoherence.
- **Theme/language/reset:** theme toggles dark and stays dark after reload; language toggles en → hi and stays hi after reload; reduced motion can be turned ON and is still ON after “Confirm reset”; the reset confirmation is required.
- **ScrollLessons:** entanglement H + CNOT → 100% correlated |00⟩/|11⟩, +40 XP (20 → 60); measurement → 50/50 over 1000 shots, +40 XP (60 → 100).
- **Axe:** 0 violations across 11 pages × light/dark; no page errors.

### Production preview (4173)

- Preview HTTP 200; `/favicon.svg` and `/og.png` return 200.
- Circuit H/MEASURE/Z/H Run returns measurement rows (e.g. `0:51.6`, `1:48.4` over the shot count) — the measurement is stochastic, as expected.
- Reload on the circuit page restores the Circuit Lab (not the landing page).
- Mobile bottom nav count 11; no page errors.

## Known limits / deliberate choices

- **Localization is partial.** The toggle changes navigation and common interface labels; lesson, puzzle, and settings body copy remains English. The Settings/README copy now says this explicitly instead of implying a full translation.
- **Puzzle failure messages still show the gate sequence.** This is a deliberate difficulty affordance (the puzzle teaches by hint), not a functional bug; the Claim/quiz duplicate-XP and completed-state feedback are fixed.
- **Client-only progress.** Progress lives in `localStorage`; a blocked/full storage browser shows a banner and keeps the session usable, but cannot persist. There is no backend account sync.
- **The verification scripts live in the Hermes scratch audit directory**, not in the app. They are Playwright/Axe harnesses used to produce the results above; the app itself has the Vitest regression suite and the production build.