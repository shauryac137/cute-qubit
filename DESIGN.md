---
version: alpha
name: Cute Qubit
description: A calm Sage study app with dark ink labs, built for curious beginners.
colors:
  primary: "#1F5A4A"
  accent: "#A855F7"
  surface: "#F8FBF7"
  surface-muted: "#EFF5EE"
  text: "#1E2A26"
typography:
  display:
    fontFamily: "Fraunces Variable"
    fontSize: "3rem"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  h1:
    fontFamily: "Fraunces Variable"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Public Sans Variable"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  small:
    fontFamily: "Public Sans Variable"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  code:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: 6px
  md: 10px
  lg: 16px
spacing:
  sm: 8px
  md: 16px
  lg: 24px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: 10px
  button-accent:
    backgroundColor: "{colors.accent}"
    textColor: "#06040C"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: 10px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: 16px
  input:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: 10px
  link:
    textColor: "{colors.primary}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: 0px
---

## Overview

Cute Qubit is a calm, beginner-friendly quantum learning app. The visual direction is an **editorial quantum workshop**: warm Sage paper, ink text, one violet accent, a warm serif display, and a clean humanist body. It should feel like a well-made study tool with a memorable mascot — not a generic AI-generated SaaS page.

Preserve the existing identity: the Sage light theme, the dark ink labs, the Qubi mascot, and the client-side simulator. The goal is restraint and specificity, not a wholesale visual theme.

## Colors

- **Primary `#1F5A4A`:** primary actions and active navigation in light Sage. Hover is `#174538`.
- **Accent `#A855F7`:** the single quantum highlight. Use it for primary actions on dark surfaces, key progress states, and one emphasized phrase. Do not use it for large decorative washes.
- **Surface `#F8FBF7` / muted `#EFF5EE`:** light-mode cards and wells. Dark surface is `#12101A` on `#08060D`.
- **Text `#1E2A26` / muted `#5A6E65`:** ink and secondary text. Dark text is `#EDF3EF`, muted is `#9EB3AA`.
- **Border:** a low-alpha sage line; borders do most of the separation work.
- **No purple/lavender gradients, no glassmorphism, no colored glow blobs.** The violet tint is for small icon tiles and progress; mint and sky are supporting tints only.

## Typography

- **Fraunces Variable** for display and headings: warm, editorial, slightly characterful. Use tight tracking and a large size for the main statement; do not set every heading at the same weight.
- **Public Sans Variable** for body, controls, and UI: highly readable, humanist, not Inter/Roboto.
- **JetBrains Mono** for code, probabilities, and circuit data.
- Body text should be comfortable: roughly 16px, line-height 1.5–1.7, and 70–80 characters per line. Reading views should cap around 40–48rem.
- Accent one word or phrase in a headline with color or weight. Do not decorate everything.

## Layout

- The landing uses an asymmetric hero: a strong statement and supporting copy on the left, one focused interactive visual on the right. One primary action above the fold; secondary actions are quieter.
- The dashboard should lead with a single “next” focus, then supporting data and tools. Use varied section rhythms; do not stack identical feature cards.
- Course catalogs can use a card grid because browsing is the task; keep the cards scannable and consistent. Lesson reading uses a narrower measure and generous leading.
- The lab is a tool: a sticky guide/step column beside the workspace. Clarity and state visibility beat decoration.
- Use a 12-column grid with generous gutters; avoid centering everything by default. Keep mobile layouts single-column and reachable.

## Elevation & Depth

- Borders first, one subtle shadow second. Cards have a 1px border and a very soft shadow; hover changes the border/background, not the lift.
- Dark lab panels are flat ink with a low violet edge, not radial glow blobs, grids, or blurred glass.
- No stacked shadows, no glassmorphism, no floating blur bars. Sticky bars can be solid with a border.

## Shapes

- Radius scale: 6px small, 10px controls/buttons, 16px cards/panels. Use 999px only for status pills, badges, filters, and search fields — not for large cards or primary buttons.
- Keep icon tiles consistent: 40–48px, 12px radius, one icon set (Lucide), one label treatment.

## Components

- **button-primary:** Sage background, white text, 10px radius, 10px/16px padding. One per view.
- **button-accent:** violet background, near-black text, 10px radius. Use on dark/quantum surfaces for the single primary action.
- **card:** surface background, 1px border, 16px radius, 16px padding, one soft shadow.
- **input:** muted surface, 10px radius, clear border, visible focus ring.
- **link:** primary color, underline on hover; use plain text links for secondary actions.
- States: hover/focus/active/disabled must be explicit. Focus rings are 2.5px violet with offset.

## Do's and Don'ts

Do:
- Write specific copy: who it is for, what they can do, what changes.
- Use one memorable interactive detail (for example, the cursor-following mini Bloch sphere) and keep motion restrained.
- Use custom diagrams, circuit visuals, and data visualizations instead of stock photos or generic 3D blobs.
- Test light/dark, desktop/mobile, keyboard, and reduced-motion states.

Don't:
- Don't use orange/amber gradients, glassmorphism, heavy shadows, or random pastel blobs.
- Don't use Inter/Roboto/Arial as the brand identity, or three identical feature cards by default.
- Don't add a gradient/glow to every heading or button.
- Don't rely on emoji as the only icon language; use Lucide for interface icons.
- Don't let AI slop hide a real usability problem: clarity, progress, and task completion come first.