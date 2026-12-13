---
version: alpha
name: Cute Qubit
description: A liquid-glass quantum learning app with Sage, violet, and obsidian surfaces.
colors:
  primary: "#1F7A65"
  accent: "#A855F7"
  surface: "rgba(245, 251, 249, 0.62)"
  surface-muted: "rgba(232, 245, 241, 0.58)"
  text: "#182226"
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
  md: 12px
  lg: 26px
  pill: 9999px
spacing:
  sm: 8px
  md: 16px
  lg: 24px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    padding: 10px
  button-accent:
    backgroundColor: "{colors.accent}"
    textColor: "#06040C"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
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

Cute Qubit is a beginner-friendly quantum learning app with a **liquid-glass quantum instrument** visual direction. The interface layers translucent, softly refractive surfaces over a Three.js light field, using reflective highlights and fluid motion to suggest glass without sacrificing the clarity of a learning tool.

Preserve the existing identity: Sage mint, violet, and sky accents; the Qubi mascot; warm display typography; and the client-side simulator. Keep both light and dark themes, readable content, and reduced-motion support. The glass should feel dimensional and tactile, not like a flat blur filter.

## Colors

- **Primary:** emerald/teal (`#1F7A65`) for actions and active navigation.
- **Accent:** violet/lavender for quantum highlights, progress, and refractive color.
- **Supporting tints:** mint and sky; keep these recognizable as the existing palette.
- **Light surfaces:** translucent pearl and Sage glass over a mint/sky/lavender light field.
- **Dark surfaces:** smoked graphite/obsidian glass over near-black, with silver edges and restrained teal/violet reflections.
- **Text:** dark ink in light mode and soft white in dark mode. Maintain strong contrast over all translucent surfaces.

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

- Use layered translucency, a fine bright rim, restrained inner highlights, soft depth shadows, and backdrop blur to create the glass material.
- The Three.js backdrop supplies slow fluid light and reflective glass forms; keep it behind content and non-interactive.
- Cards should stay readable, with blur and reflections as supporting detail rather than visual noise.
- Dark lab panels can use smoked violet/graphite glass while keeping circuit surfaces and data legible. Sticky bars may use a more opaque glass treatment when needed for contrast.

## Shapes

- Use softly rounded glass panels (about 22–26px), rounded controls, and pill shapes for badges, filters, and search fields.
- Keep icon tiles consistent: 40–48px, one icon set (Lucide), one label treatment.

## Components

- **button-primary:** glossy emerald/teal glass, white text, clear highlight and visible focus state.
- **button-accent:** glossy violet glass with dark text, used sparingly for key actions.
- **card:** translucent glass, bright edge, subtle refraction tint, readable content, and measured depth.
- **input:** translucent muted surface, clear border, readable placeholder, visible focus ring.
- **link:** primary color, underline on hover; use plain text links for secondary actions.
- States: hover/focus/active/disabled must be explicit. Focus rings are 2.5px violet with offset.

## Do's and Don'ts

Do:
- Write specific copy: who it is for, what they can do, what changes.
- Use the Three.js liquid light field as atmosphere, not as a substitute for meaningful quantum visualizations.
- Keep motion restrained and honor the user's reduced-motion preference.
- Use custom diagrams, circuit visuals, and data visualizations instead of stock photos or generic 3D blobs.
- Test light/dark, desktop/mobile, keyboard, and reduced-motion states.

Don't:
- Don't use unrelated orange/amber colors, opaque gradient slabs, or random decorative blobs.
- Don't use Inter/Roboto/Arial as the brand identity, or three identical feature cards by default.
- Don't let reflections, blur, or animation lower text contrast or compete with the learning task.
- Don't rely on emoji as the only icon language; use Lucide for interface icons.
- Don't let AI slop hide a real usability problem: clarity, progress, and task completion come first.