# Cute Qubit

> **Quantum computing, made friendly.**

Cute Qubit is an interactive quantum learning platform with a calm Sage study dashboard, dark ink lab canvases, and a live qubit mascot. It combines a local quantum simulator with a real account layer: sign up, choose from multiple courses by topic and level, enroll, complete lessons, build a streak, and let an admin manage users, courses, enrollments, and site content.

The new course/account layer uses an Express + SQLite API; the original interactive lessons (Bloch sphere, circuit builder, entanglement, algorithms, noise/error-correction demos, quizzes, and the Qiskit export) remain available as guest or signed-in experiences.

---

## What you can do

### Learn in multiple courses
- **Six published courses, 29 lessons**, across beginner, intermediate, and advanced:
  - **Quantum Foundations** — qubits, measurement, superposition, phase, interference.
  - **Gates & Quantum Circuits** — Pauli/phase gates, rotations, CNOT/CZ/SWAP, measurement and circuit order.
  - **Entanglement & Communication** — Bell states, Bell tests, teleportation, QKD basics, no-cloning.
  - **Quantum Algorithms** — Deutsch-Jozsa, Grover, oracles, QFT, Shor, what quantum algorithms can/cannot do.
  - **Error Correction & Hardware** — decoherence, Pauli noise, repetition codes, stabilizers/surface codes, platforms, calibration/control.
  - **Quantum Chemistry & Materials** — molecular Hamiltonians, fermion-to-qubit mappings, VQE, materials simulation, QML caveats.
- Filter by level, search by title/topic/description, enroll, open a lesson, read the summary/body/exercise, open a linked lab, and mark the lesson complete.
- Course completion is tracked per enrollment; all published lessons completed marks the enrollment completed and awards the lesson XP.
- Intermediate/advanced courses declare prerequisites. Enrollment is gated server-side (403 with missing prerequisite IDs) and the catalog/detail UI locks the course until those courses are completed.
- Lessons with a server-owned quiz must pass it before completion; correct indices are never sent to the client. The learner UI shows questions, per-question explanations, and a passed state.
- **Guided Code Lab** — run three local circuits (superposition, Bell pair, phase kickback), compare probabilities with the expected output, and copy the generated Qiskit. A real backend run remains a next step.

### Keep a real account and streak
- Sign up / log in / log out with bcrypt-hashed passwords and httpOnly, SameSite session cookies.
- Per-user XP, completed lessons/quizzes/puzzle stars, badges, and current/longest streaks.
- Streaks update on login, page visits, and course/lesson completion using the India Standard Calendar date; same-day activity is idempotent.
- Choose English or Hindi; the choice is saved to the account (and in localStorage for guests).
- Login/signup lands on the Courses page so you can pick a course immediately.

### Manage the site as an admin
- Admin console with overview stats, users, enrollments, audit log, site settings, and course/lesson management.
- Admin actions: rename users, promote/demote, activate/deactivate, reset or reconcile learner progress, create/edit/publish/unpublish/archive/restore courses and lessons, set course prerequisites, add optional Hindi lesson content, and update the announcement.
- The last active admin cannot be demoted/deactivated; deactivating a user invalidates their existing sessions. Admin mutations are written to an audit log.
- Password reset and email verification use single-use hashed tokens. Verification is required before login in production; development ships a local mail outbox (`/api/auth/dev/mail`, disabled by `ALLOW_DEV_MAIL=0`) so the flow is testable without an SMTP server.
- Unsafe API requests with a foreign `Origin` are rejected; responses use security headers and a CSP. Session/rate-limit state is per-process, so multi-instance deployments need shared storage (see Deployment notes).

### Explore the original interactive lab
- **Bloch Sphere** — drag to set a qubit state; apply gates; inspect θ/φ and the state vector.
- **Circuit Lab** — 1–4 qubits, draggable gates, run/reset/step-through, probabilities and phase wheel.
- **Entanglement Playground** — Bell pair, measure A/B, correlation tally, scramble-basis experiment.
- **Algorithm Walkthroughs** — Grover amplitude amplification, Deutsch-Jozsa, Shor/period finding, with “see it as a circuit”.
- **Challenges** — quizzes and circuit puzzles with hints and star ratings.
- **Noise & Error Correction** — Pauli noise and a 3-qubit repetition-code demo.
- **Glossary & Qubi Tutor** — searchable plain-language glossary, circuit-aware tutor, live Qiskit export.
- **Scroll Lessons** — superposition, entanglement, interference, and measurement stories with mini-tasks.

### Hindi interface
- The app shell, navigation, auth, courses/admin, home, settings, progress, and the guided Code Lab are translated to Hindi; skill-tree nodes, badges, and level names have Hindi text.
- The default 29-lesson catalog is fully Hindi in both languages. Admin-authored lessons are English unless optional Hindi fields are provided; some legacy tool explanations and Qiskit code text remain English. This is a content-translation boundary, not a rendering failure — the Settings page says so explicitly.
- Translation is dictionary-based with `{name}` interpolation; a new Hindi content workflow can add `hi` fields per lesson without changing the API.

---

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Three.js, GSAP, Framer Motion, Lucide React.
- **Backend:** Node.js 20.19+, Express 4, `node:sqlite` (SQLite), bcryptjs.
- **Testing:** Vitest, Supertest.
- **Build:** `tsc -b` + Vite production build.

## Project structure

```text
src/
├── components/
│   ├── AdminView.tsx          # admin console (overview/users/courses/enrollments/audit/site)
│   ├── AuthView.tsx           # signup/login
│   ├── CoursesView.tsx        # catalog, enrollment, lesson player
│   ├── HomeDashboard.tsx      # study dashboard
│   ├── ProgressView.tsx       # skill tree, badges, journey
│   ├── SettingsView.tsx       # theme, language, motion, reset
│   ├── BlochSphere.tsx
│   ├── CircuitCanvas.tsx
│   ├── EntanglementPlayground.tsx
│   ├── AlgorithmsView.tsx
│   ├── ChallengesView.tsx
│   ├── NoiseSimulator.tsx
│   ├── GlossaryTutorView.tsx
│   ├── ScrollLessons.tsx
│   └── ... shared UI
├── data/
│   ├── i18n.ts           # English UI dictionary + interpolation
│   ├── progress.ts       # guest progress schema, levels, skill tree, badges
│   ├── challenges.ts
│   └── glossary.ts
├── quantum/simulator.ts  # client-side state-vector engine
├── lib/api.ts            # typed /api client
├── App.tsx               # shell, routing, session, auth/admin guards
├── main.tsx
└── index.css
server/
├── app.js            # Express API + auth + admin + course/progress routes
├── db.js             # SQLite schema, seeding helpers, IST date
├── curriculum.json   # 6 courses / 29 lessons seed content
├── index.js          # API entrypoint
├── data/app.db       # generated local database (gitignored)
└── app.test.js       # Supertest API suite
docs/
├── ACTIVITY_LOG.md       # chronological work log
├── ARCHITECTURE.md       # architecture/data model/API/deployment
├── DECISIONS.md          # context → choice → consequence
├── PROGRESS.md           # acceptance checklist and known gaps
├── PROJECT_LOG.md        # original running log
└── quantum-curriculum.md # deep research / level-by-level map
public/                   # favicon, social image, etc.
```

## Getting started

### Prerequisites
- Node.js **20.19+** and npm.

### Install
```bash
npm install
```

### Run the API and the client (two terminals)
```bash
# Terminal 1 — API on http://127.0.0.1:3001
npm run server

# Terminal 2 — Vite client on http://localhost:5173
npm run dev
```
The Vite dev server proxies `/api` to `127.0.0.1:3001`. For a production build, run `npm run build` and serve `dist/` while the API runs (or reverse-proxy `/api` to the API).

### First account
On first run the API seeds an admin:
- Default local admin: `admin@cutequbit.local` / `Admin123!` (unless you set `ADMIN_EMAIL` / `ADMIN_PASSWORD`).
- In production, set both variables. If `ADMIN_PASSWORD` is absent and `NODE_ENV=production`, a random password is generated and printed to the API console; change it immediately.
- The database is created/seeded at `server/data/app.db` on first run. Delete it (or set `DATABASE_PATH`) to reseed.

### Scripts
```bash
npm run dev          # Vite client (5173)
npm run server       # API (3001)
npm run dev:server   # API with --watch
npm run build        # typecheck + production build
npm run preview      # serve the production build (proxies /api to 3001)
npm run typecheck    # tsc --noEmit
npm test             # Vitest + Supertest API suite
npm run check        # typecheck + tests
```

### Environment
- `PORT` — API port (default 3001).
- `DATABASE_PATH` — SQLite file path (default `server/data/app.db`).
- `ADMIN_EMAIL`, `ADMIN_PASSWORD` — admin bootstrap.
- `NODE_ENV=production` — enables secure cookies and the random-admin fallback if no password is set.
- `FEATHERLESS_API_KEY`, `GNANI_API_KEY` — server-only provider credentials. Set these in Vercel's server/API environment; never prefix secrets with `VITE_`.
- `VITE_PLAUSIBLE_DOMAIN` — public hostname used for opt-in Plausible analytics. Analytics loads only after consent; this value is configuration, not a secret.

### Production readiness placeholders
The legal pages, sitemap, robots file, Open Graph metadata, and sample environment file currently use `your-vercel-project.vercel.app` and `privacy@example.com` placeholders. Replace them with the deployed Vercel hostname and a monitored privacy contact before public release. The legal text is a hackathon draft for operator RamEater and India, not legal advice.

Vercel handles HTTP-to-HTTPS redirects; the deployment also sends HSTS. The app already uses a compact 1200×630 social preview image (`public/og.png`, about 28 KB) and an SVG favicon. Its mascot and lab visuals are inline SVG/canvas, not large raster downloads.

## API overview

All endpoints are under `/api`.

| Area | Endpoints |
|---|---|
| Public | `GET /health`, `GET /site`, `GET /catalog`, `GET /courses/:id` |
| Auth | `POST /auth/signup`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `PATCH /auth/language` |
| Learner | `GET/POST /enrollments`, `DELETE /enrollments/:id`, `GET/PUT /progress`, `POST /progress/visit`, `POST /lessons/:id/complete` |
| Admin | `GET /admin/stats`, `GET/PATCH /admin/users/:id`, `DELETE /admin/users/:id/progress`, `GET /admin/enrollments`, `GET/POST/PUT/DELETE /admin/courses`, `GET/POST/PUT/DELETE /admin/lessons`, `GET/PUT /admin/site`, `GET /admin/audit` |

The API returns JSON. Auth cookies are httpOnly; the browser client uses `credentials: 'include'`. Admin endpoints require an active admin session and are server-enforced.

## Data model (short)

`users` → `sessions`; `users` ↔ `courses` through `enrollments`; `courses` → `modules` → `lessons`; `users` have `user_progress` and `user_stats`; `admin_audit_log` records admin actions; `site_settings` stores the announcement. Full details and constraints are in `docs/ARCHITECTURE.md`.

## Tests and verification

```bash
npm test
npm run typecheck
npm run build
npm run test:e2e
```

The current suite covers progress sanitization, challenge data, the quantum simulator, the English i18n dictionary, and the API: signup verification/password-reset tokens, production verification gating, cross-origin/security headers, admin CRUD/site text, lesson CRUD, lesson archive/restore, prerequisite-gated enrollment, server-graded lesson quizzes, progress reconciliation, enrollment/lesson completion/enforcement, and deactivated-session rejection. The latest recorded run is **35 Vitest tests passed**.

`npm run test:e2e` starts an isolated API on port 3101 and Vite on 5174 with a temporary database, then runs a committed Playwright flow: signup → enroll → lesson quiz → lesson complete, prerequisite locking, the guided code lab, and an admin sign-in/console check. It does not touch the local development database.

## Localization

- `src/data/i18n.ts` holds the English UI dictionary; `t(lang, key, vars?)` returns English and supports `{name}` interpolation. `Language` is `'en'`.
- The default catalog is English only. Admin-created lessons are English only; there are no optional Hindi lesson fields.
- The interface has no language switcher and always renders English.

## Deployment notes

- The API is a Node process; the client is a static Vite build. Serve both behind HTTPS (or run them on one host with `/api` reverse-proxied).
- Use a managed Postgres/MySQL for multi-instance production; SQLite is single-file/single-writer. Move rate limiting and sessions to a shared store (Redis or shared tables) if you run more than one API instance. See `docs/ARCHITECTURE.md` §9.4 for the migration boundary.
- Set `ADMIN_EMAIL`/`ADMIN_PASSWORD`, use HTTPS so `secure` cookies work, and back up the database. Set `PUBLIC_APP_URL` so dev/reset mail links point at the real frontend; set `ALLOWED_ORIGINS` for your frontend origin(s). `ALLOW_DEV_MAIL=0` disables the local mail outbox in any shared environment.
- `vercel.json` contains CSP/security headers for the static build; it does not run the Express API, so use a host that can run both the API and static files (or deploy the API separately and point the client at it).
- `server/data/app.db` is generated and gitignored; do not commit it. Seeding creates the admin and curriculum only when the courses table is empty. The E2E suite uses a temporary database and never touches local data.

## Documentation

- [Architecture](docs/ARCHITECTURE.md) — containers, data model, API, security, progress/streaks, deployment.
- [Decision record](docs/DECISIONS.md) — why the app is built the way it is.
- [Progress checklist](docs/PROGRESS.md) — acceptance criteria, engineering checklist, known gaps.
- [Quantum curriculum research](docs/quantum-curriculum.md) — beginner/intermediate/advanced map, learning paths, sources.
- [Fuller 51-lesson expansion map](docs/quantum-curriculum-full.md) — research artifact with the full target path; not the shipped 29-lesson catalog.
- [i18n audit and translation roadmap](docs/i18n-audit.md) — hardcoded-string inventory, architecture recommendation, pitfalls, and next pass.
- [Activity log](docs/ACTIVITY_LOG.md) — what was done and verified, phase by phase.

## Known limits

- Full translation of every admin-authored item is a content task; the default 29-lesson catalog is fully Hindi/English. The app chrome is translated, but the remaining legacy tool chrome is partially translated (see `docs/i18n-audit.md`).
- Email verification is enforced in production; development allows unverified accounts for local/E2E flows. Password reset and verification tokens are single-use and expire.
- SQLite is for a single instance; rate limiting, the cleanup timer, and sessions are per-process. Multi-instance deployments need shared Postgres/MySQL plus a shared rate-limit/session store.
- The custom simulator is educational, not a replacement for a real quantum simulator/hardware backend.
- The Qiskit export is a bridge, not a full transpiler/workflow; there is no hosted Python code execution yet.