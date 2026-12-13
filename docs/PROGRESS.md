# Cute Qubit — Progress Checklist

Status: 2026-12-06.  
Legend: ✅ shipped and verified; ⚠️ partial with a known limit; ⬜ not started.

## Acceptance criteria from the user request

1. **Hindi should translate more than the main navigation.**
   - ✅ New auth, courses/admin, home, settings, and progress UI chrome is translated to Hindi.
   - ✅ Skill-tree nodes, badges, level names, streak/badge counts, and settings copy are translated.
   - ✅ Default course/module/lesson metadata, bodies, and exercises are fully Hindi (29 lessons). Admin-authored lessons support optional Hindi title/summary/body/exercise fields; English is the fallback.
   - ✅ Language persists per user (and in localStorage for guests).
   - ✅ Email verification and password reset use single-use hashed tokens; production requires verification before login, and a dev mail outbox exposes the links locally.

2. **User management with login/signup, per-user streaks, and an admin.**
   - ✅ Signup/login/logout, httpOnly sessions, bcrypt hashes, per-user progress/streaks.
   - ✅ Deactivating a user invalidates existing sessions; last active admin is protected.
   - ✅ Admin console: overview, users, enrollments, audit, site settings, course/lesson management.
   - ✅ Admin can rename/promote/demote/activate/deactivate and reset learner progress.
   - ✅ Admin can archive/restore courses and lessons (hidden from learners/catalog) and reconcile a user's XP to the canonical lesson/quiz/puzzle total.

3. **Multiple courses by topic and level after login.**
   - ✅ Six courses: 2 beginner, 2 intermediate, 2 advanced; 29 lessons.
   - ✅ Level filters, search, enrollment, course detail, module/lesson list, lesson reader, completion, progress/enrollment counts.
   - ✅ Course prerequisites are enforced server-side: intermediate/advanced courses list prerequisites and enrollment returns 403 with missing prerequisite IDs until those courses are completed. The catalog and detail views show a locked state.
   - ✅ Lesson quizzes are server-owned and graded: lessons with a quiz require a passing attempt before completion, and the API never exposes correct indices. The learner UI shows the questions, explanations, and a passed state.
   - ✅ Auto-graded circuit exercises remain in Challenges (puzzles) and now include a guided Qiskit code-lab page with local expected-output checks and Qiskit export.
   - ✅ Login/signup now lands on the Courses page, so course selection is the default next step.
   - ✅ Default course/module/lesson content, including bodies and exercises, is Hindi.

4. **Deep research on quantum at all levels.**
   - ✅ `docs/quantum-curriculum.md`: level definitions, spine, checklists, app map, five learning paths, assessment ideas, sources, limitations.

5. **Recommendations and a log of everything done.**
   - ✅ `docs/ACTIVITY_LOG.md`, `docs/PROJECT_LOG.md`, README update, architecture/decision docs, curriculum research.
   - ✅ Tests/build/typecheck run and recorded.

## Engineering checklist

- [x] Inventory: React/Vite/TS app, routing, i18n, progress, local simulator, build/test baseline.
- [x] Data model: users, sessions, courses (with prerequisite IDs), modules, lessons, enrollments, progress, lesson quiz attempts, stats, audit, site settings.
- [x] Backend: signup/login/logout/me/language, catalog/course detail, enrollments with prerequisite gating, lesson quiz grading, progress/streaks, lesson completion, admin stats/users/courses/lessons/enrollments/audit/site.
- [x] Auth UI: signup/login, validation, error handling, redirect to courses, language toggle, session restore.
- [x] Courses UI: catalog, level filter, search, enrollment, detail, lesson player, completion, empty/error states.
- [x] Admin UI: overview/users/courses/enrollments/audit/site, user actions, course/lesson CRUD, audit trail.
- [x] Auth hardening: verification and reset tokens, production verification gate, dev mail outbox, origin allow-list, security headers/CSP.
- [x] Content lifecycle: optional admin Hindi fields, lesson/course archive/restore, canonical XP reconciliation.
- [x] E2E: committed Playwright flow for signup → enroll → lesson quiz → complete → Hindi → prerequisite lock → code lab → admin, against an isolated temp DB.
- [x] Learning gating: prerequisite-gated enrollment, server-graded lesson quizzes (correct indices never sent to client), and a guided local-simulator Code Lab with Qiskit export.
- [x] i18n: new Code Lab, quiz, prerequisite, and locked-state labels added to the en/hi dictionary; key parity remains enforced.
- [x] Progress/streaks: server streak logic, IST date, login/visit/completion updates, client merge.
- [x] i18n: dictionary, interpolation, user language persistence, Hindi fields for skill tree/badges, key new surfaces.
- [x] Security: bcrypt, hashed session tokens, httpOnly cookies, admin role checks, last-admin guard, inactive-session rejection, input sanitization/dedupe.
- [x] Tests: 37 Vitest/Supertest/unit tests.
- [x] Build/typecheck: `tsc -b && vite build` passes.
- [x] Browser E2E: signup/login, enroll, complete lesson, Hindi UI, progress, admin users/courses.
- [x] Docs: README, architecture, decisions, progress, curriculum research, activity log.
- [x] Git: feature work committed in logical commits (after the final verification).

## Known gaps / next steps

- ⚠️ Optional legacy tool-chrome translation: the new Code Lab, quiz, prerequisite, and locked-state labels are translated, but older Circuit/Bloch/Challenges/Algorithms/Glossary tool strings remain a content-translation backlog; see `docs/i18n-audit.md`.
- ⚠️ Run the guided code lab against a real Qiskit/backends; the current page uses the local simulator for expected-output checks and exports Qiskit code.
- ⚠️ Migrate SQLite to a managed Postgres for multi-instance production; add shared rate limiting/session storage. See `docs/ARCHITECTURE.md` §9.4.
- ⚠️ Decide and implement the 51-lesson expansion; the 29-lesson catalog is the shipped scope and the expansion is documented as a separate milestone in `docs/quantum-curriculum.md` §11.

## Verification commands

```bash
npm test
npm run typecheck
npm run build
npm run test:e2e
```

Latest recorded result: **35 Vitest tests passed** and **3 Playwright E2E tests passed** (isolated API on 3101 + Vite on 5174 + temp DB); typecheck and production build pass. The E2E flow covers signup → enroll → lesson quiz → lesson complete, prerequisite locking, the guided code lab, and admin sign-in/console.