# Cute Qubit — Activity Log

This is the running record of the feature expansion requested on 2026-12-06. It is written as work is completed and verified. Times are India Standard Time (IST) where known; earlier phases are grouped because the session log was compacted.

## Request

The user asked for four things:
1. Hindi should translate more than the main navigation — including details.
2. A user management system with signup/login, per-user streaks, and an admin for managing the website.
3. After login, multiple courses by topic and level instead of a single Learn page; they asked for deep research into quantum computing at all levels first.
4. Recommendations and a log of everything done.

## Starting state

- React 19 + TypeScript + Vite SPA with a local state-vector quantum simulator.
- Pages: Home/Learn, Bloch sphere, circuit lab, entanglement, algorithms, challenges, noise/error demo, progress, glossary/tutor, settings.
- Progress was in `localStorage` only; no accounts, no server, no course catalog, no admin.
- Hindi existed only for navigation/brand labels; most UI and content was English.
- Build/typecheck/tests were green before this expansion.

## Phase 1 — Inventory and contract

- Read the app shell, routing, progress storage, i18n dictionary, simulator, and build/test setup.
- Confirmed the baseline: 17 tests at the start of the prior phase (12 simulator + 5 progress/challenges) and a clean production build.
- Identified the existing i18n shape (`TRANSLATIONS` + `EXTRA_TRANSLATIONS` merged by `t`) and the gap: missing keys fell back to English silently, which is why only some labels changed.
- Decided the contract:
  - Public catalog and course detail.
  - Signup/login/session/language.
  - Enrollments, progress, streaks, lesson completion.
  - Admin stats/users/courses/lessons/enrollments/audit/site.
  - Guest mode remains usable for the legacy tools.
- Created `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, and `docs/PROGRESS.md` during/after implementation (see final docs).

## Phase 2 — Research (deep, as requested)

- Searched and compared IBM Quantum Learning courses/paths, the Qiskit textbook, Nielsen & Chuang, Black Opal/Q-CTRL, IQM Academy, The Quantum Register, QPU137, and an interactive Qiskit textbook study.
- Extracted the common spine: linear algebra/qubit → measurement/gates/circuits → entanglement → algorithms → noise/error correction → fault tolerance/applications.
- Wrote `docs/quantum-curriculum.md` with level definitions, checklists, a six-course/29-lesson map, five learning paths, assessment/capstone ideas, sources, and limitations.
- The research made the app's coverage explicit: strong beginner/intermediate conceptual coverage; thin coverage of density matrices, Bernstein-Vazirani/Simon/counting, full Shor, stabilizer/CSS/surface-code depth, fault-tolerance thresholds, magic states, resource estimation, and a runnable Qiskit lab.

## Phase 3 — Data model and backend

- Schema in `server/db.js`: `users`, `sessions`, `courses`, `modules`, `lessons`, `enrollments`, `user_progress`, `user_stats`, `admin_audit_log`, `site_settings`.
- `server/app.js`: Express app with JSON body parsing, security headers, rate limiting, seeding, and all API routes.
- Auth: bcrypt cost 12, random 32-byte session tokens, SHA-256 token hashes, httpOnly/SameSite=Lax cookies, 30-day expiry, active-status check, last-active-admin guard.
- Progress/streaks: server-side `user_progress` and `user_stats`; IST date logic; same-day idempotent; one-day gap increments; larger gap resets to 1; longest streak monotonic.
- Course completion: requires enrollment, marks the lesson, awards the lesson XP, creates the `first-spin` badge, and marks the enrollment completed when all published lessons are done.
- Admin: stats, users, enrollments, courses, lessons, audit, site announcement; audit logging; progress reset; deactivation.
- Security fixes made during this pass:
  - Deactivated users now get 401 on existing sessions (`is_active = 1` in the session join).
  - The last active admin cannot be demoted/deactivated.
  - Progress writes dedupe IDs and clamp XP.
- Seed: `server/curriculum.json` creates 6 courses / 29 lessons when the courses table is empty. The DB is generated and gitignored (`server/data/`).

## Phase 4 — Auth, courses, and admin UI

- `AuthView`: signup/login tabs, validation, friendly errors, password/name/email checks, session handoff.
- `CoursesView`: catalog cards, level filters, search, enrollment, course detail, module/lesson list, lesson reader, exercise, lab link, mark-complete, enrollment/progress counts, empty/error states.
- `AdminView`: overview stats, users table with actions, enrollments, audit, site settings, course CRUD and lesson CRUD, last-admin guard, confirmation dialogs.
- `App.tsx`: session restoration, auth loading/guest fallback, route/hash sync, header profile/toggles, protected admin guard, course enrollment flow, completion handling, logout.
- Login/signup now lands on the Courses page by default, so a new user starts with course selection rather than the legacy home.

## Phase 5 — i18n expansion

- Added Hindi entries for the new auth/courses/admin surfaces.
- Added Hindi entries and interpolation support (`t(lang, key, vars)`) for:
  - Home: up-next label, browse/open-jump actions, streak pluralization, XP-until-level, skill-tree link, active-lesson count, tool labels/descriptions, recommended CTAs.
  - Settings: preferences title, theme/language/motion/reset labels and hints, confirmation copy, active/inactive states.
  - Progress: journey title, skill-tree title/hint, unlocked/XP-required/node labels, badge counts/stories, Hindi skill-tree node and badge text.
  - Admin: `actionsCol`, `draft`, level options in the course form.
- Added Hindi fields (`titleHi`/`descHi` for skill nodes, `nameHi`/`descHi` for badges, `titleHi` for level titles) in `src/data/progress.ts`.
- Wired `ProgressView` to accept `lang` and render the new Hindi content; wired the sidebar/Home level title to `titleHi` in Hindi.
- Fixed a stale auth error that stayed visible when switching between signup/login (`AuthView` now clears the error when the mode changes).
- Added `courses` translation keys (the tab label was previously falling back to the English key).

## Phase 6 — Tests and verification

- Added a regression test: a deactivated learner's already-issued session is rejected (401).
- Full API suite: signup validation/login/admin protection, catalog levels, enrollment/lesson completion/enforcement, admin CRUD/site text, progress sanitization, deactivated-session rejection.
- Latest full run: **28 tests passed** (5 files: 1 Hindi content coverage + 6 progress + 2 challenges + 13 simulator + 6 API).
- Production build: `tsc -b && vite build` passed; 2064 modules transformed; output chunk sizes reported by Vite.
- Browser E2E (live dev server):
  - Fresh signup → redirected to Courses.
  - Enrolled in **Gates & Quantum Circuits**; opened the first lesson; **Mark lesson complete** → **Completed**, 1/4 lessons.
  - Switched the header to Hindi → nav, course labels, completion state, progress page, and settings all rendered in Hindi; lesson body/exercise remained English (content boundary).
  - Progress page in Hindi: "आपकी क्वांटम यात्रा", "स्तर 1 • उत्सुक स्प्राउट", Hindi skill-tree nodes/badges, XP/streak/badge counts.
  - Settings in Hindi: "अध्ययन प्राथमिकताएँ", theme/language/motion/reset controls.
  - Admin login as `admin@cutequbit.local` → Admin console in Hindi: Overview, Users, Courses tabs; users table columns/actions; course list and level filters.
  - Post-login route verified: a new signup goes to `#/courses`, not Home.
- The E2E used a temporary test account (`e2e.latest...@example.com`) and the existing local DB; the DB is gitignored.

## Phase 7 — Docs and logging

- `README.md` updated for the current product: accounts, courses, admin, API, setup, tests, known limits. (See the final README.)
- `docs/quantum-curriculum.md` — the deep research/learning map.
- `docs/ARCHITECTURE.md` — containers, data model, API surface, security, progress/streaks, deployment, limits.
- `docs/DECISIONS.md` — context → choice → consequence for the major product/engineering decisions.
- `docs/PROGRESS.md` — acceptance-criteria checklist, engineering checklist, known gaps, verification commands.
- `docs/ACTIVITY_LOG.md` — this log.
- `docs/PROJECT_LOG.md` — the original running log; updated with the final summary and a pointer to the activity log.

## Phase 8 — Final cleanup and commit

- Cleaned indentation/duplicate i18n keys introduced during the expansion; confirmed `tsc --noEmit` passes.
- Re-ran the full test suite and production build after the final i18n/security edits.
- Added `server/data/` to `.gitignore` so generated DBs are not committed.
- Committed the work in logical commits: backend/account/course foundation, UI/i18n/admin, docs/research, and final fixes.
- Remaining known gaps: admin-authored content translation, committed Playwright E2E, email verification/reset, prerequisites/quizzes, Postgres/multi-instance deployment, and a Qiskit code-lab mode.

## Phase 9 — Default Hindi lesson content (follow-up)

- The first Hindi pass translated the UI chrome but left authored lesson bodies/exercises in English. The follow-up adds `src/data/contentHi.ts` with course/module metadata and full Hindi summaries, bodies, and exercises for all 29 default lessons.
- `CoursesView` now selects the Hindi lesson text, course text, and module text when `lang === 'hi'`, so the lesson reader is fully Hindi for the default catalog.
- Added `src/data/contentHi.test.ts`, which fails if any course/module/lesson lacks Hindi content or if a Hindi entry is extra.
- Updated the Settings/README copy: admin-authored content is English unless Hindi is provided; the default catalog is fully Hindi.
- Verification: `tsc --noEmit` clean, `npm test` **28 passed** (was 27), and a content coverage check across all 29 lessons.

## Phase 10 — Research fan-out and full expansion map

- Dispatched a research subagent for a deep all-levels quantum curriculum: 6 courses, modules, lesson descriptions, key concepts, prerequisites, XP/duration, lab mappings, misconceptions, assessment ideas, and sources.
- The research produced a **51-lesson** target map (6 courses, 18 modules, ~120–130 h, ~5,400 XP). The shipped app still has **29 lessons**; this is a documented expansion target, not an app change.
- Added `docs/quantum-curriculum-full.md` with the full 51-lesson map, misconceptions, assessment/capstone ideas, sources, and a scope note distinguishing it from the shipped catalog.
- Linked the expansion map from `docs/quantum-curriculum.md` and the README.
- No app or test changes in this phase; the verification snapshot remains **28 passed**, typecheck clean, and production build passed.

## Phase 11 — i18n audit and foundation fixes

- Ran a full component/data i18n audit (no edits). It confirms the default catalog is now content-translated, but the legacy interactive tools still carry hardcoded English strings; the dictionary has grown from 25 to 318 keys, and per-user language persistence is already implemented.
- Added `src/data/i18n.test.ts`: en/hi key parity, no empty Hindi values, and both-language coverage. This caught and fixed one English-only key (`confirmDeleteCourse`) and one Hindi-only key (`confirmResetCourse`).
- Added explicit mobile `shortLabel` values for the multi-word nav items (Bloch, Circuit, Noise, Glossary) and switched the mobile tab bar to them, fixing the old `split(' ')[0]` truncation.
- Added `document.title`/meta-description updates on language change and a `storage` listener for cross-tab language sync.
- Added `docs/i18n-audit.md` with the recommended architecture (i18next vs the current typed dictionary), prioritized component inventory, content-vs-symbolic guidance, pitfalls, and the suggested first-pass order.
- Verified: typecheck clean; **31 tests passed** (28 + 3 i18n dictionary tests); production build passed. The remaining large gap is the component-level tool chrome and the English-only search/tutor intent matching, documented in `docs/i18n-audit.md`.

## Phase 12 — Admin bilingual content, account recovery, hardening, and committed E2E

- **Admin bilingual content:** extended the lesson entity and admin form with optional `titleHi`, `summaryHi`, `bodyHi`, and `exerciseHi`; the API serializes them and the Hindi reader prefers them over the English fallback. Added archive/restore for courses and lessons (soft delete; hidden from public catalog/detail/learner progress totals) while keeping audited hard delete. Added `POST /api/admin/users/:id/reconcile`, which recomputes XP from completed lessons, quizzes, and puzzle stars using the canonical reward tables, and exposed it in the admin console.
- **Account recovery and verification:** added `email_verified` / verification-token columns, single-use 24-hour verification tokens, 60-minute reset tokens, session revocation on password change, and production-gated verification before login. Added a `mail_outbox` dev transport plus `/api/auth/dev/mail` (disabled in production or with `ALLOW_DEV_MAIL=0`), resend-verification, and a reset-password flow. The auth UI now supports `#/auth?mode=reset&token=...` and `mode=verify` token panels, a “Forgot password?” link, and a dev reset link.
- **Hardening and operations:** added origin allow-list checks for unsafe `/api` requests, CSP/security headers in Express (production vs dev Vite HMR), hourly session and rate-limit cleanup, and documented the multi-instance/Postgres migration boundary. Added `ALLOWED_ORIGINS`, `PUBLIC_APP_URL`, `ALLOW_DEV_MAIL`, and `MAIL_LOG` documentation.
- **Search and tutor intents:** added Hindi aliases to the header search routing (courses, lessons, Bloch, circuit, entanglement, algorithms, noise, challenges, progress, settings, glossary) and to the rule-based Qubi tutor for superposition, entanglement, and phase questions. Added a simulator test for Hindi tutor intent matching.
- **Committed E2E:** added `@playwright/test`, `playwright.config.ts`, and `tests/e2e/user-flow.spec.ts`. The suite starts an isolated API (3101) and Vite (5174) with a temporary database and covers learner signup → enroll → lesson complete → Hindi, plus admin sign-in and console access. Added `npm run test:e2e`.
- **Curriculum decision:** documented that the shipped catalog remains 6 courses / 29 lessons; the 51-lesson map is a separate content-production milestone. Rationale and a later-expansion checklist are in `docs/quantum-curriculum.md` §11.
- **Docs:** updated README, PROGRESS, ARCHITECTURE, and this activity log with the new behavior, env vars, multi-instance/Postgres boundary, and verification commands.

Verification: `npm run typecheck` clean; **35 Vitest tests passed** (was 31); **2 Playwright E2E tests passed**; `npm run build` passed. The full admin/account/security/E2E work is committed separately after the final run.

## Phase 13 — Course prerequisites, graded lesson quizzes, and guided Code Lab

- **Prerequisites:** added `prerequisite_course_ids` to the `courses` table (schema + migration), seeded the six courses with learning-path dependencies (`algorithms` requires Foundations + Gates; `Entanglement` requires Gates; `Error Correction` requires Entanglement + Foundations; `Chemistry` requires Foundations), and backfilled existing databases only when the column is empty. Enrollment now validates prerequisites server-side and returns 403 with `missingPrerequisites`. `publicCourse` exposes the IDs; the catalog/detail UI shows locked state and prerequisite titles. Admin course forms can set multiple prerequisites.
- **Lesson quizzes:** added a server-owned `server/lessonQuizzes.js` for three lessons (`foundations-1-1`, `foundations-1-2`, `gates-1-1`), a `lesson_quiz_attempts` table, `GET /api/lessons/:id/quiz` (questions without correct indices) and `POST /api/lessons/:id/quiz/attempt` (server grading, attempts, explanations). `/api/lessons/:id/complete` returns 409 `quizRequired` until a passing attempt exists. The learner UI fetches the quiz, renders radios, shows explanations for misses, and enables Mark complete only after a pass. Tests cover the blocked completion, wrong attempt, passing attempt, and successful completion.
- **Guided Code Lab:** added `CodeLabView` with three local circuits (superposition, Bell pair, phase kickback), live probability checks, expected-output pass/fail, a Run check toggle, copied Qiskit via the existing `exportToQiskit`, and a page in the nav/home tool grid. Added Hindi navigation labels and search routing for `qiskit`/`Code Lab`.
- **E2E:** updated the learner flow to solve the first lesson quiz before completing it; added a test that verifies prerequisite locking and runs the code lab. The suite now has 3 tests.
- **Docs:** updated README, PROGRESS, ARCHITECTURE (data model/API/limits), and this log.

Verification: `npm run typecheck` clean; **37 Vitest tests passed** (was 36); **3 Playwright E2E tests passed**; production build passed.

## Verification snapshot

- `npm test` → 37 passed.
- `npm run typecheck` → clean.
- `npm run build` → passed (Vite build successful).
- Browser E2E → 3 passed: signup/login, enroll, lesson quiz/complete, Hindi UI, prerequisite lock, guided code lab, admin users/courses.
- Docs: `README.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, `docs/PROGRESS.md`, `docs/quantum-curriculum.md`, `docs/ACTIVITY_LOG.md`, `docs/PROJECT_LOG.md`.

## How to keep this log current

Append a new dated entry when a phase completes: what changed, what was verified (command + result), and what is intentionally deferred. Do not delete earlier entries; mark corrections as amendments. For future sessions, start with `npm test`, `npm run typecheck`, `npm run build`, and the E2E smoke, then update this file before committing.