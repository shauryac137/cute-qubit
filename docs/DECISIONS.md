# Cute Qubit — Decision Record

Status: 2026-12-06.  
Context: expanding a client-side React quantum learning app into a multi-user, multi-course platform with accounts, streaks, an admin console, and Hindi UI support.  
Format: context → decision → consequence.

## 1. Product and scope

**D1. Keep the existing interactive learning app, add a course/account layer on top.**
- Context: The app already had strong interactive lessons (Bloch sphere, circuit builder, entanglement, algorithms, noise, quizzes) and a local-only progress model.
- Decision: Preserve those experiences; add a public course catalog, enrollment, a course lesson player, accounts, streaks, and an admin console. Do not rewrite the legacy tools.
- Consequence: Two learning surfaces coexist. Course lessons are authoritative for course progress; legacy scroll lessons still use local XP. This is documented in the architecture and is a product simplification.

**D2. Multiple courses by topic and level, not one giant Learn page.**
- Context: The user asked for multiple courses to register for, with different topics and levels.
- Decision: Six published courses across beginner/intermediate/advanced, each with modules/lessons, plus level filters, search, enrollment, and a lesson player. The catalog is public; enrollment is required to mark lessons complete.
- Consequence: The catalog and lesson content are data-driven (`curriculum.json` → SQLite), so the admin can add courses/lessons. The app still has the legacy Learn page for the four original stories.

**D3. Real backend accounts rather than localStorage-only users.**
- Context: The user asked for login/signup, per-user streaks, and admin management.
- Decision: Express + SQLite API with bcrypt password hashes, httpOnly session cookies, server-side sessions, and server-side progress/streaks. Guest mode remains for the legacy tools.
- Consequence: Accounts require the API to be running. The client degrades to guest mode if the API is unavailable. Session state is server-side, so logout/deactivation can invalidate tokens.

**D4. httpOnly SameSite=Lax cookies, no CSRF token in this build.**
- Context: A simple, secure-enough session model for a small deployment.
- Decision: Random 32-byte tokens, SHA-256 hashes in SQLite, 30-day expiry, httpOnly, SameSite=Lax, `secure` in production. State-changing endpoints require JSON and same-site browser behavior.
- Consequence: No raw tokens in JS/localStorage. CSRF is mitigated by SameSite=Lax/JSON but not covered by a dedicated token; use HTTPS and a reverse proxy, and add CSRF tokens if you support cross-site embeds or older browsers.

**D5. Deactivating a user invalidates existing sessions.**
- Context: An admin should be able to stop a learner immediately.
- Decision: Session lookup joins `users.is_active = 1`.
- Consequence: No extra session-cleanup job is needed. It also means a deactivated admin cannot continue using an existing cookie.

**D6. Last active admin cannot be demoted/deactivated.**
- Context: Lockout risk.
- Decision: The `PATCH /api/admin/users/:id` handler counts active admins and rejects the change if it would drop to zero.
- Consequence: An operator must keep a second active admin or use a direct DB/fallback procedure. The UI shows the guard server-side.

**D7. SQLite for the first multi-user version.**
- Context: Local development, a small team, and a single Node process.
- Decision: Node's built-in `node:sqlite` with a schema in `server/db.js` and seed data in `server/curriculum.json`.
- Consequence: Zero extra infrastructure and fast local setup. It is not horizontally scalable; migrations are not a full versioning system. Move to PostgreSQL/MySQL for multi-instance production.

**D8. Course content is data, not code.**
- Context: The user wants multiple courses and an admin to manage them.
- Decision: `server/curriculum.json` seeds courses/modules/lessons; the admin API/UI can create/update/publish/delete courses and lessons. Progress is keyed by lesson IDs.
- Consequence: Adding a course is a content/admin task, not a code deploy. Existing progress remains keyed to lesson IDs; deleting a lesson removes its completion from the user's list (the array is not rewritten, but it no longer matches a published lesson). Soft-delete/archiving is a future improvement.

**D9. Enrollment is per user/course/level and required to complete course lessons.**
- Context: The user wants multiple courses; completion should be tracked per course.
- Decision: Unique `(user_id, course_id, level)`; the course's level at enrollment time; status active/completed/dropped; `POST /api/lessons/:id/complete` enforces enrollment.
- Consequence: A learner can take multiple courses. Reading a published course detail is allowed without enrollment (preview), but completion requires enrollment. Dropping an enrollment removes the row; progress arrays are not purged.

**D10. Streaks use the India Standard Calendar date.**
- Context: The original app used a local date; the product's primary audience is in India.
- Decision: `todayIST` uses UTC+5:30 and a date-only comparison; same-day activity is idempotent; a one-day gap increments; a larger gap resets to 1.
- Consequence: The streak is not user-timezone-aware. This is documented; per-user timezones would require a timezone field and a more careful comparison.

**D11. Server is authoritative for course progress; client is a cache/legacy store.**
- Context: The client already had localStorage progress; the new API has progress/streaks.
- Decision: On login, the client merges server progress/stats and uses the server response after course completion. Legacy local actions update local progress and mirror it via `PUT /api/progress` when signed in.
- Consequence: The client remains usable offline/guest. The server does not re-validate legacy XP against the lesson catalog; course completion is the authoritative path. A future reconciliation job could dedupe XP.

**D12. Custom educational simulator first; Qiskit export as a bridge.**
- Context: The app already had a working state-vector simulator; the user wants quantum learning, not a full quantum-computing stack.
- Decision: Keep the custom simulator for the circuit/Bloch/entanglement/algorithm demos and add a Qiskit Python export. Do not add a Qiskit runtime dependency to the frontend.
- Consequence: The app is self-contained and fast. The export is educational, not a production transpiler. A future code-lab mode can run Qiskit in a sandbox or notebook.

**D13. Hash routing.**
- Context: A SPA with no server rewrite guarantees.
- Decision: Hash routes (`#/courses`, etc.) with `popstate`/`hashchange` handling; Vite serves the SPA.
- Consequence: Deep links work on static hosts without rewrite rules. Hash routing is less clean for SEO; a real deployment can switch to History routing with rewrites.

**D14. Hindi localization for the new app chrome, with authored content in English.**
- Context: The user asked that Hindi translate everything, not just the main nav. The app has a large body of authored English content.
- Decision: Add a message dictionary and translate the app shell, navigation, auth, courses, admin, home, settings, and progress surfaces. Add Hindi fields for skill-tree nodes and badges. Keep lesson bodies/exercises as authored English content for now; the settings copy states the boundary.
- Consequence: The UI chrome is Hindi, but the learning content remains English. This is honest and avoids machine-translated technical content. A content workflow with `hi` fields per lesson is the path to full content localization.

**D15. Admin console in the same SPA, guarded by role.**
- Context: The user asked for an admin to manage the website.
- Decision: `AdminView` with overview/users/courses/enrollments/audit/site tabs; API enforces admin role; audit log records actions.
- Consequence: No separate admin subdomain/app. The client hides the admin nav for non-admins, but the API is the real guard. Full user deletion is intentionally not implemented; deactivation + progress reset are available.

**D16. Vite dev proxy + separate API process.**
- Context: Local development with a separate Node API.
- Decision: Vite proxies `/api` to `127.0.0.1:3001`; `npm run dev` and `npm run server` are separate commands.
- Consequence: Two terminals for full local dev (or a process manager). Production can serve static files and reverse-proxy `/api` to the API. No single `npm run dev` orchestration in this build.

**D17. Tests at the API/integration boundary plus unit tests.**
- Context: The app spans client state, Express routes, SQLite, and auth.
- Decision: Vitest for progress/challenges/simulator and Supertest for the full API: signup/login/admin protection, enrollment, lesson completion, admin CRUD, progress sanitization, and deactivated-session rejection.
- Consequence: The suite catches the important authorization and persistence boundaries. Browser E2E is manual/scripted, not a committed Playwright suite in this build.

**D18. Document the translation boundary and the known limitations.**
- Context: The user asked for logging and transparency.
- Decision: README, architecture, decision record, curriculum research, and an activity log document what is shipped, what is partial, and what the next steps are.
- Consequence: Users and contributors can distinguish UI localization from content translation and understand the operational assumptions (single SQLite instance, no email verification, etc.).