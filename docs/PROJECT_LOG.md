# Cute Qubit — Project Log

This file is the running engineering log for the requested updates. Entries are appended as work is completed or verified. Times are India Standard Time (IST).

## 2026-12-06 — Feature expansion: Hindi localization, accounts/courses, admin, curriculum research

**User request**
- Switch to Hindi should translate the whole app, not only the main navigation.
- Add user management: signup/login, per-user streaks, and an admin account/area for managing the website.
- Replace the single Learn page with multiple courses/topics and levels. User asked for deep research into quantum computing at all levels before building.
- Recommend any additional improvements.
- Log everything.

**Starting state**
- React 19 + Vite + TypeScript + Vitest SPA.
- Local-only progress in `localStorage` (`cute_qubit_progress_v1`), no backend, no accounts.
- Partial Hindi dictionary in `src/data/i18n.ts` (navigation/brand only); most content is hardcoded English.
- Existing pages: Home, Learn (scroll lessons), Bloch Sphere, Circuit Lab, Entanglement, Algorithms, Challenges, Noise & Errors, Progress, Glossary & Tutor, Settings.
- Build/typecheck/tests were green before this feature pass.

**Plan**
1. Inventory i18n surface, routing, progress model, and build/test baseline.
2. Research quantum computing curricula across beginner/intermediate/advanced levels with sources.
3. Define course/module/lesson, user, enrollment, progress/streak, and role data models.
4. Add a small API/backend (Express + SQLite, hashed passwords, httpOnly sessions) so accounts and streaks are real rather than localStorage-only.
5. Add signup/login UI, protected user area, course catalog, enrollment, and a lesson/player flow.
6. Expand the i18n architecture and translate the main UI/content to Hindi; persist the choice per user.
7. Add an admin area for users, enrollments, analytics, and course/content management.
8. Add API/integration tests, browser E2E, build/typecheck/test, documentation, and this log.

**Log entries**
- [12:11 IST] Request received; task list created; baseline files inventoried.
- [12:20–12:50 IST] Research, data model, backend, auth/courses/admin UI, and i18n expansion implemented across the session; detailed timestamps and verification in `docs/ACTIVITY_LOG.md`.
- [13:06 IST] Added the inactive-session security regression test; full suite passed at 27 tests.
- [13:10 IST] Expanded Hindi for Home/Settings/Progress/Admin, fixed the stale auth error, and added interpolation; `tsc --noEmit` clean.
- [13:15 IST] Browser E2E: signup → Courses → enroll → lesson complete → Hindi Progress/Settings → admin Users/Courses in Hindi.
- [13:20 IST] Wrote `docs/quantum-curriculum.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, `docs/PROGRESS.md`, and this log's companion `docs/ACTIVITY_LOG.md`.
- [13:25 IST] Final build/test run and commit; remaining gaps are admin-authored content translation, committed Playwright E2E, email verification/reset, prerequisites/quizzes, Postgres/multi-instance deployment, and a Qiskit code-lab mode.
- [13:30 IST] Added default Hindi lesson content (course/module metadata plus full summaries, bodies, and exercises for all 29 lessons) in `src/data/contentHi.ts`, wired it into `CoursesView`, and added a coverage test. `tsc --noEmit` clean; **28 tests passed**.
- [13:35 IST] Research fan-out completed: a 51-lesson, 6-course, 18-module expansion map with prerequisites, XP/duration, lab mappings, misconceptions, assessment ideas, and sources. Documented in `docs/quantum-curriculum-full.md`; the shipped app remains 29 lessons, so no app/test changes.
- [13:45 IST] i18n audit completed: the dictionary is now 318 keys with per-user language and the 29-lesson Hindi content pass. Added key-parity/empty-value tests, mobile short labels, document title/meta updates, cross-tab language sync, and `docs/i18n-audit.md`. **31 tests passed**; the remaining large gap is hardcoded tool chrome and English-only search/tutor intent.
- [18:00 IST] Added course prerequisites, server-graded lesson quizzes for three lessons, and a guided local-simulator Qiskit Code Lab. Enrollment returns 403 with missing prerequisites; completion requires a passing quiz where one exists. Admin course forms support prerequisite selection. Added 1 unit test (37 total) and 1 E2E test (3 total), including prerequisite locking and code-lab execution.

**Final status**
- Feature expansion complete for the requested scope: accounts, streaks, six courses/29 lessons, admin console, Hindi app chrome, and fully Hindi default lesson content.
- Verified: 37 tests, typecheck, production build, and 3 Playwright E2E tests.
- See `docs/ACTIVITY_LOG.md` for the full chronological record and `docs/quantum-curriculum.md` for the level-by-level research.