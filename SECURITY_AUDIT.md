# Cute Qubit Security Audit

Date: 2026-12-13
Scope: Cute Qubit web app and local API, audited against the vulnerability categories in `0xKayala/A-to-Z-Vulnerabilities`.
Method: source/config review of `server/app.js`, `server/db.js`, client routes, package metadata, and security tests; `npm audit`; production/build/test/e2e runs. No live external penetration test was performed against a deployed production URL.

## Executive summary

The A-to-Z repository is an educational checklist/reference library, not an exploit codebase: its tree is 19 files (README plus 18 PDFs), with no application source. I reviewed the README contents and mapped its categories to Cute Qubit.

Cute Qubit was in reasonably good shape for a small learning app: parameterized SQL, bcrypt password hashing, hashed session tokens, HttpOnly/Secure/SameSite cookies, server-side authorization on most routes, React escaping, and CSP/X-Frame-Options/nosniff headers. The material issues were in trust boundaries and abuse cases:

- Client-supplied progress/XP was trusted directly, allowing a learner to claim arbitrary XP, mark lessons complete without enrollment/quizzes, or inject unknown badges/puzzles.
- AI/tts/stt endpoints were unauthenticated public proxies to paid model APIs, enabling cost abuse.
- Lesson quiz endpoints did not require course enrollment.
- State-changing API CSRF protection relied only on an optional `Origin` header.
- Production dependencies had known high-severity body-parser/path-to-regexp/qs DoS issues; dev dependencies had critical Vitest/Tinypool issues.
- Session lifetime was 30 days, mail bodies containing reset/verification tokens were logged, and production startup would silently use a random/unset admin password path.
- News feed links were passed through without scheme validation.

Patches are in `server/app.js`, `server/db.js`, `server/app.test.js`, `package.json`, and `package-lock.json`. `QuantumComputerView.tsx` was intentionally not modified, per the earlier instruction to leave your additions unchanged.

## Fixed findings

| ID | Severity | Finding | Fix | Verification |
|---|---|---|---|---|
| F-01 | High | `PUT /api/progress` trusted client `xp`, `completedLessons`, `completedQuizzes`, `puzzleStars`, and `unlockedBadges`. A learner could forge XP and completions, bypassing quizzes/prerequisites. | Server now recomputes canonical progress from verified enrolled/quiz-passed lessons, known quick-quiz IDs, known puzzle IDs (1-3 stars), and fixed badge bonuses. Unknown IDs are dropped; client `xp` is ignored. Existing stored data is sanitized on read. `reduced_motion_override` is now persisted. | New unit test: forged unenrolled lesson -> `completedLessons: []`, XP `0`; valid enrolled/quiz-passed lesson -> kept and XP equals lesson XP. Existing progress/reconcile tests pass. |
| F-02 | High | `/api/ai/tutor`, `/api/ai/assistant`, `/api/ai/tts`, and `/api/ai/stt` were unauthenticated and proxied to paid APIs. | All four now require a session; rate limits key by user ID + IP. | New test: unauthenticated tutor call returns 401. E2E suite still passes. |
| F-03 | Medium | `/api/lessons/:id/quiz` and `/api/lessons/:id/quiz/attempt` required login but not enrollment, exposing quiz access to non-enrolled learners. | Added `getLessonForUser`; both routes return 404 for unknown/archived lessons and 403 without an active enrollment. | New test: unenrolled learner gets 403 on lesson quiz; enrolled/quiz-passed flow still completes. |
| F-04 | Medium | CSRF protection allowed unsafe requests with no `Origin`/`Sec-Fetch-Site` headers and did not reject cross-site browser metadata. | Added `Sec-Fetch-Site` rejection for `cross-site`/`same-site`, retained Origin allowlist, added `Vary: Origin` and `Cache-Control: no-store` on API responses. Cookies remain HttpOnly/Secure/SameSite=Lax. | Tests reject evil `Origin` and `Sec-Fetch-Site: cross-site`; e2e passes. |
| F-05 | High | Production dependencies had known DoS issues: body-parser, path-to-regexp, qs, and Express 4.21.2. Dev Vitest/Tinypool had critical prototype-pollution/RCE advisories. | Updated Express to 4.22.3, body-parser 1.20.9, qs 6.16.3, path-to-regexp 0.1.13, raw-body 2.5.3, and Vitest to 4.1.12 via lockfile. | `npm audit` and `npm audit --omit=dev` both report 0 vulnerabilities. |
| F-06 | Medium | Session cookies lasted 30 days with no idle/absolute reduction. | Reduced session lifetime to 7 days. Existing server-side expiry and logout/reset revocation remain. | Code review; e2e login flows pass. |
| F-07 | Medium | `sendMail` logged full mail bodies to the console, including password-reset/verification tokens. | Removed body logging; the dev mail outbox endpoint still exposes mail in development only. | Code review; tests still pass. |
| F-08 | Medium | Production startup could fall back to a random admin password or a default path depending on environment handling. | Production now throws at startup if `ADMIN_PASSWORD` is unset; dev keeps the documented local default. | Verified: `NODE_ENV=production` without `ADMIN_PASSWORD` throws `ADMIN_PASSWORD must be set when NODE_ENV=production.` |
| F-09 | Low/Medium | News items could expose non-HTTP(S) links (e.g. `javascript:`) from a feed. | Added `safeHttpUrl`; only `http:`/`https:` links are emitted, and invalid items are dropped. | Code review; feed parsing unchanged otherwise. |
| F-10 | Low | Security headers were incomplete. | Added `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, and `X-Permitted-Cross-Domain-Policies`; retained CSP, HSTS, X-Frame-Options, nosniff, and Referrer-Policy. | Header assertions added to tests; e2e passes. |
| F-11 | Medium | Rate limiting existed for login/signup/AI by IP but lacked global login/reset/verify limits and per-user AI keys; in-memory store is per-instance. | Added IP-wide login, signup, verify, resend, forgot-password, and reset-password limits; AI keys now include user ID. | Existing/e2e flows pass; distributed-rate-limit caveat documented below. |
| F-12 | Low | `reducedMotionOverride` was accepted on progress writes but never read/persisted, so the setting did not survive reload. | Added `reduced_motion_override` column/migration, read/write support, and canonical progress propagation. | Existing progress tests pass; migration included in `createDb`. |

## A-to-Z coverage matrix

Status key: **Fixed** = patched in this delivery; **Mitigated** = existing controls plus hardening/tests; **N/A** = no such surface in Cute Qubit; **Residual** = accepted or deployment/process-dependent.

### Injection

| Item | Status | Notes |
|---|---|---|
| 1. SQL Injection | Mitigated | All user-influenced SQL uses parameterized statements. No dynamic SQL concatenation found. |
| 2. Cross-Site Scripting (reflected/stored/DOM) | Mitigated | React escapes rendered values; no `dangerouslySetInnerHTML`; news HTML is stripped; DOM `innerHTML` is only used to clear a container. |
| 3. Cross-Site Request Forgery | Fixed | SameSite=Lax, Origin allowlist, Sec-Fetch-Site cross-site/same-site rejection, no state-changing GETs. |
| 4. Remote Code Execution | Mitigated | No `eval`, `new Function`, child process, or dynamic code execution from input. Dependencies patched. |
| 5. Command Injection | N/A | No shell/command execution with user input. |
| 6. XML Injection | N/A | No XML parser or user-controlled XML document. RSS feeds use fixed URLs. |
| 7. LDAP Injection | N/A | No LDAP integration. |
| 8. XPath Injection | N/A | No XPath queries. |
| 9. HTML Injection | Mitigated | Output is escaped/sanitized; news summaries strip tags. |
| 10. Server-Side Includes Injection | N/A | No SSI or server-side template compilation of user input. |
| 11. OS Command Injection | N/A | No OS command execution. |
| 13. Server-Side Template Injection | N/A | No server-side template engine rendering user input. (The source TOC skips item 12.) |

### Broken Authentication and Session Management

| Item | Status | Notes |
|---|---|---|
| 14. Session Fixation | Mitigated | New session token on signup/login; password reset deletes all sessions; logout deletes the current session. |
| 15. Brute Force Attack | Mitigated | bcrypt cost 12; per-email and per-IP login limits; global IP limit; no account lockout (residual). |
| 16. Session Hijacking | Mitigated | HttpOnly/Secure/SameSite cookies, server-side hashed session tokens, 7-day expiry, rotation on login, revocation on logout/reset. |
| 17. Password Cracking | Mitigated | bcrypt cost 12; no plaintext passwords. No breached-password check (residual). |
| 18. Weak Password Storage | Mitigated | Password hashes, session-token hashes, and verification/reset token hashes are stored; plaintext secrets are not persisted. |
| 19. Insecure Authentication | Mitigated | Server-side authentication/authorization; production requires email verification before login; admin role is server-side. |
| 20. Cookie Theft | Mitigated | HttpOnly prevents cookie reads by script; Secure/HSTS in production; SameSite; CSRF protections. |
| 21. Credential Reuse | Residual | App does not enforce unique passwords across sites; recommend password managers/breach monitoring. |

### Sensitive Data Exposure

| Item | Status | Notes |
|---|---|---|
| 22. Inadequate Encryption | Mitigated | HTTPS/HSTS/Secure cookies in production; bcrypt for passwords; SHA-256 for token hashes. Deployment must serve HTTPS. |
| 23. Insecure Direct Object References | Fixed | Enrollment deletion/progress/quiz routes check ownership or enrollment; admin routes require admin. |
| 24. Data Leakage | Mitigated | Generic client errors; no password/token in public user objects; no-store API responses; dev mail disabled in production; mail bodies no longer logged. Signup 409 remains a low enumeration residual. |
| 25. Unencrypted Data Storage | Residual | Passwords/tokens hashed; PII is plaintext in SQLite. Full-disk/DB encryption is deployment responsibility. |
| 26. Missing Security Headers | Fixed | Added Permissions-Policy, COOP, CORP, and X-Permitted-Cross-Domain-Policies; existing CSP/HSTS/XFO/nosniff/Referrer-Policy retained. |
| 27. Insecure File Handling | N/A | No upload/path/file-read endpoints; static assets only. |

### Security Misconfiguration

| Item | Status | Notes |
|---|---|---|
| 28. Default Passwords | Fixed | Production requires `ADMIN_PASSWORD`; dev uses a documented local default only. |
| 29. Directory Listing | N/A | No directory listing/static file listing endpoint. |
| 30. Unprotected API Endpoints | Fixed/Hardened | Auth/admin/enrollment/progress/quiz/AI routes protected; public catalog/health/site/news are intentional. |
| 31. Open Ports and Services | Residual | Deployment/network exposure is outside the app; use firewall/least-privilege hosting. |
| 32. Improper Access Controls | Fixed/Hardened | Server-side role/ownership/enrollment checks; AI now authenticated; progress canonical. |
| 33. Information Disclosure | Mitigated | Generic 500 response; health is minimal; dev mail is dev-only; stack traces are not returned. |
| 34. Unpatched Software | Fixed | `npm audit` 0; Vitest/Express/body-parser/qs/path-to-regexp/raw-body updated; lockfile committed. |
| 35. Misconfigured CORS | Mitigated | No wildcard/credential CORS; Origin allowlist; Vary: Origin; same-origin proxy. |
| 36. HTTP Security Headers Misconfiguration | Fixed | Production CSP has no unsafe script allowance; frame-ancestors none; XFO DENY; nosniff; HSTS; added policies. |

### XML-Related

| Item | Status | Notes |
|---|---|---|
| 37. XML External Entity Injection | N/A | No XML parser/input. |
| 38. XML Entity Expansion | N/A | No XML input. |
| 39. XML Bomb | N/A | No XML input; RSS feeds are fixed and fetched with a timeout. |

### Broken Access Control

| Item | Status | Notes |
|---|---|---|
| 40. Inadequate Authorization | Fixed/Hardened | Ownership/enrollment/admin checks; canonical progress; AI auth. |
| 41. Privilege Escalation | Mitigated | Signup always creates `learner`; admin routes require admin; last-active-admin guard. |
| 42. Insecure Direct Object References | Fixed | Same ownership/enrollment checks as F-01/F-03. |
| 43. Forceful Browsing | Mitigated | Admin UI guard plus server-side 403; no sensitive static files exposed. |
| 44. Missing Function-Level Access Control | Fixed/Hardened | All mutating API routes require auth; lesson quizzes require enrollment; AI requires auth; admin routes require admin. |

### Insecure Deserialization

| Item | Status | Notes |
|---|---|---|
| 45. RCE via Deserialization | Mitigated | JSON only; no object deserialization, eval, or dynamic code. |
| 46. Data Tampering | Fixed | Progress is recomputed server-side; quizzes are server-graded; enrollments are constrained; audit log for admin actions. |
| 47. Object Injection | N/A | No object deserialization of user input. |

### API Security

| Item | Status | Notes |
|---|---|---|
| 48. Insecure API Endpoints | Fixed/Hardened | Auth/CSRF/rate limits/no-store; public endpoints intentionally minimal. |
| 49. API Key Exposure | Mitigated | Model/TTS keys stay server-side in `.env` (gitignored); no VITE/client keys found. Rotate if any key is ever exposed. |
| 50. Lack of Rate Limiting | Fixed/Hardened | Auth, AI, signup, reset/verify limits; body/STT size limits; in-memory store caveat for multi-instance deployments. |
| 51. Inadequate Input Validation | Mitigated | Types, lengths, enum-ish fields, and progress canonicalization; admin CRUD fields are admin-only and lightly validated. |

### Insecure Communication

| Item | Status | Notes |
|---|---|---|
| 52. Man-in-the-Middle | Mitigated | HTTPS/HSTS/Secure cookies in production; deployment must use TLS. |
| 53. Insufficient Transport Layer Security | Mitigated/Residual | App sets HSTS; TLS configuration is infrastructure-dependent. |
| 54. Insecure SSL/TLS Configuration | Residual | Review hosting TLS/cipher policy; app cannot control the terminator. |
| 55. Insecure Communication Protocols | Mitigated | No WebSocket in production CSP; dev-only local WS allowances; production API is HTTPS. |

### Client-Side

| Item | Status | Notes |
|---|---|---|
| 56. DOM Cross-Site Scripting | Mitigated | React rendering; no dangerous HTML sink; innerHTML only clears a container. |
| 57. Insecure Cross-Origin Communication | Mitigated | CORS/Origin/SameSite controls; no credentialed wildcard CORS. |
| 58. Browser Cache Poisoning | Mitigated | `Cache-Control: no-store` and `Vary: Origin` on API responses; static assets are hashed. |
| 59. Clickjacking | Fixed | X-Frame-Options DENY and CSP frame-ancestors none. |
| 60. HTML5 Security Issues | Mitigated | No dangerous HTML5 APIs; Permissions-Policy restricts camera/geolocation and allows microphone only for the voice feature. |

### Denial of Service

| Item | Status | Notes |
|---|---|---|
| 61. Distributed DoS | Residual | App rate limits do not replace CDN/WAF/volumetric protection. |
| 62. Application Layer DoS | Mitigated/Residual | JSON 1 MB, STT 8 MB, AI/auth limits, feed timeouts; distributed/in-memory caveats remain. |
| 63. Resource Exhaustion | Mitigated/Residual | Size limits and rate limits; in-memory rate map and multi-instance scaling need a shared store. |
| 64. Slowloris | Residual | Reverse proxy/Node timeout configuration is infrastructure-dependent. |
| 65. XML Denial of Service | N/A | No XML input. |

### Other Web

| Item | Status | Notes |
|---|---|---|
| 66. Server-Side Request Forgery | N/A/Mitigated | No user-supplied fetch URLs; RSS and AI destinations are fixed server-side. |
| 67. HTTP Parameter Pollution | Low/N/A | Security-critical values come from JSON/body and parameterized queries; duplicate query parameters are not used for auth. |
| 68. Insecure Redirects and Forwards | N/A/Mitigated | No redirect parameters; fixed/validated links. |
| 69. File Inclusion (LFI/RFI) | N/A | No file inclusion/path handling. |
| 70. Security Header Bypass | Fixed | Strong CSP/no unsafe scripts, frame-ancestors none, nosniff, XFO DENY. Inline styles remain allowed by CSP. |
| 71. Missing Security Response Headers | Fixed | Added permissions/COOP/CORP/permitted-policy headers; existing headers retained. |
| 72. Clickjacking | Fixed | Same controls as item 59. |
| 73. Inadequate Session Timeout | Fixed | 7-day server/session lifetime; revocation on logout/reset/deactivation. Sliding expiry beyond 7 days is not allowed. |
| 74. Insufficient Logging and Monitoring | Residual | Admin audit log covers admin actions; auth failures/security events are not centralized/alerted. Add centralized logging/alerting for production. |
| 75. Business Logic Vulnerabilities | Fixed/Hardened | Server-canonical progress, prerequisites, quiz gating, enrollment, XP rules; last-write-wins progress remains a residual data-loss/race concern. |
| 76. API Abuse | Fixed/Hardened | AI auth/rate limits; public endpoints minimal; per-user/IP limits. |

### Mobile, IoT, WoT

| Item | Status | Notes |
|---|---|---|
| 77. Insecure Data Storage on Mobile | N/A | No native mobile app; web localStorage holds only non-sensitive theme/consent/lab state. |
| 78. Insecure Data Transmission on Mobile | N/A | No mobile app; web uses HTTPS. |
| 79. Insecure Mobile API Endpoints | N/A | No mobile client; web API uses auth/CSRF/rate limits. |
| 80. Mobile App Reverse Engineering | N/A | No mobile app. |
| 81. Insecure IoT Device Management | N/A | No IoT device management. |
| 82. Weak Authentication on IoT Devices | N/A | No IoT devices. |
| 83. IoT Device Vulnerabilities | N/A | No IoT devices. |
| 84. Unauthorized Access to Smart Homes | N/A | No smart-home integration. |
| 85. IoT Data Privacy Issues | N/A | No IoT data pipeline. |

### Authentication Bypass / SSRF / Content Spoofing / Business Logic

| Item | Status | Notes |
|---|---|---|
| 86. Insecure "Remember Me" | Mitigated | Single secure session cookie (7 days), HttpOnly/Secure/SameSite, rotation/revocation; no separate weak persistent token. |
| 87. CAPTCHA Bypass | N/A/Low | No CAPTCHA; rate limits and server-side checks instead. Add CAPTCHA if signup/spam grows. |
| 88. Blind SSRF | N/A | No user-controlled outbound URL. |
| 88 (duplicate). Time-Based Blind SSRF | N/A | No user-controlled outbound URL/timing oracle. |
| 89. MIME Sniffing | Fixed | `X-Content-Type-Options: nosniff`. |
| 90. X-Content-Type-Options Bypass | Fixed | nosniff set on all API/security headers. |
| 91. Content Security Policy Bypass | Fixed | Production CSP disallows unsafe scripts; frame-ancestors/base-uri/object-src/form-action locked down. Inline styles remain permitted. |
| 92. Inconsistent Validation | Fixed/Hardened | Progress canonicalization, type/length checks, quiz server grading; admin fields remain lightly validated. |
| 93. Race Conditions | Residual | Enrollment unique constraint and last-admin check; progress PUT is last-write-wins across tabs. Add optimistic concurrency/ETags if needed. |
| 94. Order Processing Vulnerabilities | N/A | No orders/payments. |
| 95. Price Manipulation | N/A | No pricing/transaction logic. |
| 96. Account Enumeration | Residual | Forgot-password/resend return generic responses; signup still returns 409 for existing emails. Use a generic signup flow if enumeration is a concern. |
| 97. User-Based Flaws | Mitigated | Deactivation invalidates sessions; password reset revokes sessions; admin controls roles/status. |

### Zero-Day / Network / Extras

| Item | Status | Notes |
|---|---|---|
| 98. Unknown Vulnerabilities | Residual | Cannot patch unknown bugs; maintain dependency updates, CSP, least privilege, backups, monitoring. |
| 99. Unpatched Vulnerabilities | Fixed/Residual | npm audit 0 now; continuous updates/CI needed. |
| 100. Day-Zero Exploits | Residual | No universal patch; rapid patching/rollback and runtime protections are process controls. |
| DNS Zone Transfer | Residual/Network | Infrastructure/DNS responsibility; restrict zone transfers. |
| LDAP Anonymous Login | Residual/Network | No LDAP service; ensure directory/anonymous access policy. |
| RCE on SMB 3.1.1 | Residual/Network | No SMB service; patch/segment Windows hosts if present. |
| SMB Work Group Enumeration | Residual/Network | Network scanning responsibility; restrict SMB exposure. |
| Cross-Origin Resource Sharing | Mitigated | Covered by F-04/F-10 and item 35. |
| Cryptographic Failures | Mitigated/Residual | bcrypt/SHA-256/TLS; DB encryption and key management are deployment responsibilities. |
| Code Injection | Mitigated | No eval/dynamic code; fixed AI endpoints. |
| Command Injection | N/A | No shell execution. |
| Directory Traversal / Path Traversal | N/A | No file paths from input. |
| Forced Browsing | Mitigated | Admin/server route guards. |
| HTTP Request Smuggling | Mitigated | Updated Express/body-parser/path-to-regexp; Node/reverse-proxy configuration should remain current. |
| HTTP Request/Response Headers | Mitigated | Security headers/CSP/CSRF/origin controls covered. |
| Insecure Design | Fixed/Hardened | Trust boundaries and server-authoritative progress; residual process/design items noted. |
| Identification and Authentication Failures | Mitigated | Auth/session/password controls; MFA remains residual. |
| Nmap Vulnerability Scanner | Residual/Network | Scanning/exposure responsibility; not app code. |
| Security Misconfiguration | Fixed/Hardened | Headers, admin password, CORS, auth, dependency updates; infra residual. |
| Software and Data Integrity Failures | Mitigated/Residual | Lockfile/audit/build; add SRI/CI signing/provenance if supply-chain risk grows. |
| Security Logging and Monitoring Failures | Residual | Admin audit exists; centralized auth/security logging/alerting is recommended. |
| Vulnerable and Outdated Components | Fixed/Residual | npm audit 0; continuous dependency updates required. |

## Residual risks / recommended next steps

1. **Multi-instance rate limiting:** the current limiter is in-process. Use Redis/Upstash or a gateway/WAF rate limit when running more than one API instance.
2. **Account enumeration on signup:** the 409 response reveals whether an email is registered. A generic “check your email” flow would remove this low-risk signal.
3. **MFA and breached-password checks:** not implemented. Add TOTP/WebAuthn for admins and a breached-password check if available.
4. **Centralized logging/alerting:** add auth-failure, rate-limit, and admin-action telemetry with retention/alerting; the current audit log is admin-action focused.
5. **Transport/data-at-rest encryption:** ensure HTTPS/TLS, full-disk encryption, and DB backups/encryption per deployment; SQLite stores PII plaintext.
6. **Infrastructure/DoS:** put a CDN/WAF/load balancer in front, configure timeouts, and restrict exposure; app-level limits are not a substitute.
7. **Race conditions:** progress writes are last-write-wins; use optimistic concurrency/versioning if simultaneous-tab progress conflicts matter.
8. **Dependency cadence:** rerun `npm audit` and update Vitest/Express/Vite/React on a schedule; the lockfile is pinned but not self-maintaining.
9. **Admin CRUD validation:** admin-only endpoints still use lightweight validation; tighten if admin roles become less trusted or multi-tenant.

## Verification evidence

- `npm audit` / `npm audit --omit=dev`: **0 vulnerabilities**.
- `npm run check` (typecheck + unit/integration): **41/41 tests pass**.
- `npm run build`: **succeeds** (only the existing >500 kB chunk warning for the Three.js bundle).
- `npm run test:e2e`: **3/3 Playwright tests pass**.
- Production startup guard: `NODE_ENV=production` without `ADMIN_PASSWORD` throws a clear startup error.
- Progress forgery test: unenrolled lesson -> dropped, XP `0`; valid enrolled/quiz-passed lesson -> retained with XP equal to the lesson reward.
- CSRF/header tests: evil `Origin`, `Sec-Fetch-Site: cross-site`, and unauthenticated AI requests are rejected; new security headers are asserted.
