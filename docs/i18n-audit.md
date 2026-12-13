# i18n Audit and Translation Roadmap

> **Baseline note:** this audit was run before the default 29-lesson Hindi content pass. The app now has **318 dictionary keys**, a `src/data/contentHi.ts` lesson-content layer, per-user language persistence, and a key-parity test. The audit still accurately describes the remaining hardcoded component surface and the architecture choices for a full pass.

## 1. Recommended architecture

**Current implementation:** a flat `Record<Language, Record<string, string>>` dictionary (`src/data/i18n.ts`) plus `src/data/contentHi.ts` for default lesson content. `t(lang, key, vars?)` does key fallback and `{name}` interpolation. No i18n dependency.

**For a complete pass, i18next + react-i18next is the better fit** for content-heavy lessons, quizzes, plurals, namespaces, and typed keys. A typed provider is viable if the team wants zero new dependencies, but plurals and sentence templates become manual work.

Recommended shape for either approach:

- **English source of truth:** `en.ts` as `const en = { … } as const`; `MessageKey = keyof typeof en`; `hi.ts` as `Record<MessageKey, string>`. This enforces key parity and completeness at compile time.
- **Namespaces by feature:** `common`, `nav`, `home`, `lessons`, `circuit`, `bloch`, `algorithms`, `challenges`, `noise`, `progress`, `glossary`, `settings`, `auth`, `admin`. A flat typed dictionary is acceptable initially.
- **Provider/context:** replace prop-drilled `lang` and `t(lang, key)` with `useTranslation()`/`useI18n()`. Keep `t(lang, key)` during migration. Content modules should accept a `t`/locale explicitly when imported outside React.
- **Per-user language:** the current profile has `language`; the app loads it from `/auth/me` and saves it with `PATCH /auth/language`. Keep localStorage as a guest/optimistic cache or key it by user ID; reconcile on login; use a `storage` listener for cross-tab sync (now added). Do not store language inside `user_progress`; resetting progress should not change language.
- **Default:** English unless the user has an explicit saved choice. Optionally detect `navigator.language` only for guests and then store the explicit choice.
- **Fallback/validation:** `fallbackLng: 'en'`; development warnings for missing keys; production must never render raw keys. CI should assert en/hi key parity, no empty Hindi values, and an allowlist for intentional English tokens (`XP`, `CNOT`, `Qiskit`, etc.).
- **Plurals/interpolation:** use count-aware messages (`_one`/`_other` or a small helper), not `day${s}`. Hindi generally needs one/other, not English `-s`.
- **Sentence templates, not concatenation:** use `{step}`, `{count}`, `{gate}`, `{pct}`, `{level}`. Hindi is verb-final; translated fragments concatenated can be ungrammatical.
- **Symbols stay symbolic:** `|0⟩`, `|1⟩`, `|ψ⟩`, `α`, `β`, `θ`, `φ`, `00`, `11`, `001`, `+`, `−`, `√`, `100%`, `50/50`, gate names, `q0`, `q1`, `RZ(θ)`, Qiskit Python, route hashes, storage keys, CSS classes.
- **RTL:** not needed for Hindi; keep LTR. If Urdu/Arabic is added later, set `dir` per locale and use logical CSS.
- **SEO/meta:** update `document.title`, meta description, and OG tags on language change (now added). Prerender/build per-locale routes for real SEO; `og.png` may need regeneration if it has baked English.

**Dictionary vs content data:** chrome, buttons, labels, errors, and dynamic templates belong in the dictionary. Long authored content — lesson beats, quizzes, puzzles, glossary entries, badges, skill tree — belongs in content modules with locale maps keyed by stable IDs. The simulator should return structured results plus caption keys/params, not UI prose. Qiskit-generated Python and comments stay English.

## 2. Prioritized inventory (approximate; stale baseline)

| Area | Visible strings | Priority | Notes |
|---|---:|---|---|
| `App.tsx` shell, nav, toggles | 30–40 | Critical | Boot text, ErrorBoundary, storage warning, search aria, toggles, presets, step label, mobile label truncation. |
| `LandingHero.tsx` | 15–20 | Critical | Hardcoded hero paragraph, cursor caption, dashboard CTA, footer language pair. |
| `HomeDashboard.tsx` | 25–35 | Critical | `LESSONS_META` duplicates `ScrollLessons`; 6 tool cards, 3 recommendations, `day${s}`, hardcoded `/4`, level/XP sentences. |
| `ScrollLessons.tsx` | 90–110 | Critical | Largest content: 4 stories × 3 beats (title/body/visual/highlight), 4 mini-task prompts, 4 recaps, stage labels. |
| `CircuitCanvas.tsx` + `GateTile.tsx` | 80–95 | Critical | 13 gate labels/shorts, conflict templates, helper bar, two-qubit instructions, step labels, aria labels, tooltip. |
| `BlochSphere.tsx` | 70–85 | Critical | 6 gate descriptions, Qubi mood headlines/replies, slider labels, WebGL error, reset/axis/math labels, aria labels. |
| `EntanglementPlayground.tsx` | 70–85 | Critical | 3 setup buttons, 3 insight modes, status ternary, tally labels, match rate, “Unmeasured (?)”, run/clear. |
| `AlgorithmsView.tsx` | 80–100 | Critical | 3 tabs/headers/“see circuit” buttons, Deutsch-Jozsa/Shor/Grover captions, legend/step controls. |
| `ChallengesView.tsx` + `data/challenges.ts` | 110–140 | Critical | 5 quizzes (question/4 options/explanation) + 5 puzzles (title/description/hint + passed/failed messages), selector, par/used/XP, claim/star, feedback. |
| `NoiseSimulator.tsx` | 55–70 | Important | Header, source buttons, slider labels, histogram headings, QEC heading/body, stat labels, re-simulate. |
| `GlossaryTutorView.tsx` + `data/glossary.ts` | 80–100 | Critical | Tutor greeting, 4 quick prompts, chat labels, placeholder, export panel/prose, glossary header/categories, 20 entries × (short + analogy). |
| `ProgressView.tsx` + `data/progress.ts` | 50–65 | Important | Summary, 6 skill-tree nodes, 6 badges, level titles, streak, `/4 stories`. |
| `ProbabilityChart.tsx`, `ProgressBar.tsx`, `TermTooltip.tsx` | 55–75 | Important | Chart default title, ideal/shots, shot slider, phase tooltip, progress default aria, “Analogy:” prefix, aria/title strings. |
| `QubiMascot.tsx` | 20–28 | Important | 4 mood alt texts; `label` prop currently unused. |
| `SettingsView.tsx` | 35–45 | Critical | Settings screen, reset confirmations, language copy (updated). |
| `index.html`, `main.tsx` | 5–10 | Important | Static `lang="en"`/title/meta; `og.png` may be baked English. Runtime title/meta update now added. |
| `quantum/simulator.ts` | ~20 templates | Critical if tutor translated | Grover captions + `explainCircuitForTutor` replies; English keyword intent matching; tests assert English; Qiskit code stays English. |
| Auth/course/admin when built | TBD | Critical when added | Forms/validation/server errors, per-user language, admin locale tabs, content vs UI locale, backend error-code mapping. |

## 3. Content/data: translate vs keep symbolic

**Translate:** lesson titles/bodies/visual labels/highlights, mini-task prompts, recaps; quiz questions, options, explanations; puzzle titles, descriptions, hints, passed/failed messages; glossary `short`/`analogy` and category labels; badge/skill names/descriptions; level titles; settings labels, reset copy, storage/error notices; tutor greeting/quick prompts and UI chrome; algorithm captions and insight boxes; auth/admin forms and statuses when built.

**Keep symbolic/technical:** `|0⟩`, `|1⟩`, `|ψ⟩`, `α`, `β`, `θ`, `φ`, `00`, `11`, `001`, `+`, `−`, `√`, `1/√2`, `100%`, `50/50`, `H/X/Y/Z/S/T`, `CNOT/CZ/SWAP/MEASURE`, `RX/RY/RZ`, `q0/q1`, `RZ(θ)`, `Qiskit`, `IBM`, `Python`, `Deutsch-Jozsa`, `Grover’s Search`, `Shor’s Algorithm`, route IDs, puzzle/quiz IDs, localStorage keys, CSS classes, Qiskit code/comments.

**Glossary nuance:** keep `term` as the stable English key so lookup/search/tooltips work; translate `short`/`analogy`. If displayed terms are translated, add `hiTerm`/aliases and normalize search. Category enums are internal; map display labels, do not change enums.

**Duplication to fix early:** `LESSONS_META` in `HomeDashboard` duplicates lesson IDs/titles in `ScrollLessons`; `ProgressView` hardcodes `/4`; `getLevelInfo` returns an English titles array. Centralize lesson/level/badge data so one language update does not leave stale English.

## 4. Pitfalls

1. **Naive key dictionaries miss a lot.** `aria-label`, `title`, `placeholder`, default props, content data, simulator strings, and the HTML shell are not in `t()` calls. There are ~17 aria/title/placeholder occurrences; `ProbabilityChart`’s title and `ProgressBar`’s default `aria-label` are constants that cannot see language. `QubiMascot` alt text is English. Tests in `challenges.test.ts` and `simulator.test.ts` assert English strings; translation refactoring requires updating or parameterizing those tests.
2. **Dynamic strings.** `Step ${i+1}/${n}: ${label}`, `Step ${step+1}: q…`, conflict messages with qubit/step numbers, `Level ${lvl.level} • ${lvl.title}`, `${count} (${pct}%)`, `${count}/${shotsCount} shots`, puzzle messages with percentages, and tutor replies with gate/state lists need sentence templates.
3. **Plurals and counts.** Current English-only pluralization (`day${s}`, `gate${…}`, `qubit${…}`, `shot${…}`) is wrong for other languages and unnecessary for Hindi. Use count-aware messages; replace hardcoded `/4 stories` and lesson-card counts with derived data.
4. **Mixed technical terms.** Decide a term glossary: क्यूबिट, क्वांटम, सुपरपोज़िशन, एंटैंगलमेंट, व्यतिकरण, मापन, फेज़, ब्लॉख स्फीयर, गेट, सर्किट, प्रायिकता, एम्प्लिच्यूड. Keep acronyms/proper nouns in Latin. A Hindi technical reviewer should review quantum prose; do not machine-translate blindly.
5. **Accessibility.** Translated `aria-label`s and alt text are required. Native `title` tooltips are not keyboard/touch reliable. If children are translated but the glossary is not, `TermTooltip` is inconsistent. Mark mixed Hindi/English technical terms with `lang="en"` where needed.
6. **CSS/fonts/length.** The font stack may lack adequate Devanagari coverage; add Noto Sans Devanagari and test headings. Add line-height for matras; avoid clipping in fixed-height cards. Watch `w-44`, `min-w-[440px]`, 4/8-column grids, 10px mobile tabs, and the 288px sidebar. Hindi wraps; allow wrapping and avoid fixed heights. Use `font-mono-code` only for math/identifiers.
7. **Mobile tab labels.** The old `item.label.split(' ')[0]` truncated Hindi (“ब्लॉख स्फीयर” → “ब्लॉख”). Fixed with explicit `shortLabel` values for the multi-word nav items.
8. **Search/tutor/route logic.** `handleSearchSubmit` matches English keywords (`bloch`, `grover`, `noise`…); glossary search filters English fields; the rule-based tutor only recognizes English intent. Translating quick prompts without bilingual aliases would break matching. Either add bilingual intent aliases or clearly scope the tutor to English. This is the largest functional gap for a “full Hindi” promise.
9. **Per-user persistence.** Language is now account-scoped (`user.language` + `/auth/language`) with a guest localStorage cache and a cross-tab `storage` listener. `reducedMotionOverride` should stay separate from language.
10. **Data/ID safety.** Do not translate IDs, route slugs, gate identifiers, quiz/puzzle IDs, storage keys, or generated Python. Keep content IDs stable so progress, tests, and links survive.

## 5. Suggested first-pass order

1. **Foundation:** key parity/type safety, provider, meta/`lang`, plural helper, boot/error/storage text, search aria, mobile short labels, glossary term policy, key-parity/empty-string test. (Parity test, meta update, mobile short labels, and cross-tab sync are now done.)
2. **Shell and motivation:** navigation, landing hero, home dashboard, progress/skill tree/badges, level titles.
3. **Lessons:** `ScrollLessons` (four stories), home lesson cards, lesson-derived badges. Centralize duplicated lesson data first.
4. **Circuit and Bloch:** gate palette/labels, helper/conflict messages, step controls, Qubi reactions, sliders, WebGL error, aria labels.
5. **Challenges:** quizzes/puzzles in `data/challenges.ts`, hints, feedback, counts, star/XP claims.
6. **Algorithms, entanglement, noise:** tabs/captions, insight/tally, noise headers/QEC prose.
7. **Glossary and tutor:** glossary entries, export panel/prose, quick prompts; then decide tutor intent matching or scope it to English.
8. **Auth/course/admin when built:** forms, validation, server errors, per-user language sync, admin locale tabs, content-language vs UI-language handling.

For each pass: translate chrome before content, keep symbols/code untouched, review with a Hindi technical reader, and test 360/768/1440 px, both languages, empty/error/loading states, keyboard navigation, and screen-reader labels. Do not ship machine-translated quantum prose without review.