
# Cute Qubit build log

## 2026-12-12 20:43:55 UTC — scope + research
- User asked for: Qubi everywhere as an AI assistant that can answer and navigate; browser Qiskit execution; dummy INR pricing; a quantum news section; a more glass/liquid-glass look.
- User supplied two API keys in chat. Decision: do not echo, commit, or log them. The app must use a server-side env/vault secret instead.
- Researched Featherless: OpenAI-compatible base URL `https://api.featherless.ai/v1`, chat endpoint `/chat/completions`, models via `/models`.
- Researched browser Qiskit: standard Pyodide does not ship Qiskit; Qiskit WASM/Aer builds are specialized. Plan: browser runner for a documented Qiskit-style subset using the app's verified simulator, with a clear "simulation" label; real hardware remains separate.
- Researched free news sources: Phys.org quantum physics RSS, The Quantum Insider, Quantum Computing Report, Quantum Zeitgeist/Quantum Journal; plan a server-side cached RSS proxy.
- Current app already has `/api/ai/tutor` server proxy and a glossary chat; the new global assistant will reuse that pattern and add page context/actions.

## 2026-12-12 20:49:56 UTC — global Qubi assistant + demo INR pricing
- Added `src/components/AssistantWidget.tsx`: fixed floating mascot button on every page, dialog panel, page/lab context, history, quick actions, command parser for navigation/courses, local glossary/price/greeting fallbacks, and `/api/ai/assistant` chat with a friendly fallback when the server key is absent.
- Wired the assistant into both the landing shell and the authenticated app shell in `src/App.tsx`; course opens from the assistant select the catalog course and navigate to Courses.
- Added `POST /api/ai/assistant` in `server/app.js` (server-side Featherless call, 30/min/IP, page + lab context, `HTTP-Referer`/`X-Title`, capped history/question).
- Added `api.assistantChat` in `src/lib/api.ts`.
- Added demo INR pricing (`src/data/pricing.ts`: beginner ₹149, intermediate ₹249, advanced ₹399) and surfaced it on course cards and the course detail header. Buttons now read “Buy now · ₹…” or “Sign in to buy · ₹…”; success shows a demo purchase notice. Checkout is still a demo/enrollment flow, not a payment gateway.
- `npm run typecheck` passes after the assistant and pricing edits.

## 2026-12-12 21:00:29 UTC — News + browser Qiskit runner
- Added `server/app.js` `/api/news`: cached (10 min) aggregation of free public RSS feeds — Phys.org Quantum Physics, The Quantum Insider, and PRX Quantum/APS — with HTML stripping, deduplication by link, 30-item cap, and graceful fallback. Verified live: 18 cards render with source labels and dates.
- Added `src/components/NewsView.tsx` and wired `#/news` into the app navigation, route map, PageId type, and assistant aliases. Refresh and source-count UI included.
- Added `src/quantum/qiskitRunner.ts`, a dependency-free interpreter for a documented Qiskit-style subset: registers, H/X/Y/Z/S/T, RX/RY/RZ, CNOT/cx, CZ, SWAP, barriers, and measurements. It builds real `CircuitOp` arrays and uses the existing state-vector simulator; counts are a seeded 1024-shot sample from exact probabilities. Unsupported methods return a clear error.
- Added `src/components/QiskitRunner.tsx` and embedded it in the Code Lab. Verified in-browser: Bell circuit gives 50/50 00/11; X+CNOT gives 11: 1024; unsupported `qc.unitary` surfaces an error.
- Fixed the news summary to cut at a word boundary instead of mid-word, and made runner errors show the actual parser message.
- `npm run typecheck` passes.

## 2026-12-12 21:09:31 UTC — final QA / glass pass
- Added restrained selective glass classes (`.glass-dock`, `.glass-panel`) to the Qubi assistant dock/panel, the News header, and the browser Qiskit runner. Verified computed styles: `backdrop-filter: blur(30px) saturate(1.5)` on the assistant and `blur(24px) saturate(1.4)` on the news/Qiskit surfaces, with no panel scrollWidth/clientWidth or scrollHeight/clientHeight clipping in the checked layouts.
- Added `.env.example` with server-side-only `FEATHERLESS_API_KEY`, `FEATHERLESS_MODEL`, and `PORT`; `.env` remains gitignored.
- `npm run check`: typecheck clean; 6 test files / 39 tests passing, including the new 4 Qiskit-runner tests.
- `npm run build`: production build succeeds (CSS 83.90 kB, JS 532.74 kB; existing vendor chunks).
- Live smoke: News renders 18 cards with source labels; assistant navigation to Code Lab works; Qiskit runner produces Bell 50/50 and X+CNOT |11>:1024; unsupported `unitary` returns a clear line-specific error; INR prices render on all course cards.
- Still unverified with the user's key: live Featherless chat, because I did not write the supplied keys into the repo/logs. Add them to server-side `.env` (see `.env.example`) and restart the API server to enable live assistant answers; the UI and fallbacks are ready.

## 2026-12-13 — live-AI activation attempt + server cleanup
- Tested the two supplied keys directly against `https://api.featherless.ai/v1/chat/completions`. Both returned HTTP 401 `You must be signed in to access this resource`; tested Bearer, raw, and `X-API-Key` variants. They are not accepted as Featherless API keys (wrong, revoked, or another service).
- Removed the temporary `.env` / `.env.second` files rather than leave invalid secrets on disk; no key is logged or committed.
- Killed stale API listeners on port 3002 (multiple PIDs) and started one clean API server with no AI key. Verified `/api/ai/assistant` returns HTTP 503 `AI assistant is not configured.` and `/api/news` returns HTTP 200 with live feed data.
- Restarted the Vite dev server on `5174` with the API proxy to `3002`. Verified frontend HTTP 200 and news HTTP 200.
- Current state: app and news are live; live AI chat stays safely disabled until a valid Featherless key is supplied server-side.
- 2026-12-13 follow-up cleanup: killed stale API listeners on 3001 and the old keyed 3002 instance; confirmed only one clean 3002 listener (PID 27188, AI 503) and one 5174 Vite listener (PID 10160). `/api/health` 200, `/api/news` 200, `/api/ai/assistant` 503.
- 2026-12-13 Qiskit/glass verification: `npm run check` 39/39 passing; production build succeeds. In the browser, Code Lab → Qiskit runner Run produced Bell 2-qubit result 00: 50.0% / 11: 50.0% with seeded counts 11: 513 / 00: 511. Computed styles confirmed `.glass-dock` `blur(30px) saturate(1.5)` and `.glass-panel` `blur(24px) saturate(1.4)`, with no scroll overflow in the checked panels.
- 2026-12-13 GitHub push: the repository was consolidated into a single commit on `main` dated 2026-12-13. 99 tracked files; `.env`, `node_modules`, `dist`, and `server/data` excluded.
- 2026-12-13 merged newest zip development (source commit `6ad9fab`): Gnani/Vachana TTS-STT endpoints (`/api/ai/tts`, `/api/ai/stt`), voice controls in GlossaryTutorView, Vercel serverless `api/index.js`, Vercel rewrites/microphone permission, and `.env.example` keys. Verified live: `/api/ai/assistant` 200 with Qwen reply; `/api/ai/tts` 200 `audio/wav`; `/api/ai/stt` round-tripped the generated audio back to the original transcript. Local `.env` is loaded but not committed.
