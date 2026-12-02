# AGENTS.md — Project Rules and Conventions

This file defines the architecture, coding standards, accessibility rules, and verification checklist for contributions (human or agent) to **3D Simulator — Agarose Gel DNA Electrophoresis** (`eletroforese-3d`).

## Stack and Tooling

- **Runtime & package manager**: [Bun](https://bun.sh/) (`bun install`, `bun run`, `bun test`).
- **Language**: TypeScript (`strict: true`, `noUnusedLocals`, `noUnusedParameters`).
- **Bundler**: Vite (`base: "./"` for GitHub Pages compatibility).
- **3D Engine**: Three.js (`three` + `OrbitControls`).
- **Styling**: Modular Sass / SCSS using `@use` under `src/styles/`.
- **Linting & formatting**: Biome (`biome.json`) covering TS, HTML, JSON, SCSS, and Markdown.
- **Testing**: `bun test` + `jsdom` + `axe-core` (WCAG 2.1 A/AA audit and structural tests).

## Project Structure

- `index.html` — Semantic and accessible UI shell (Portuguese UI copy).
- `src/config/experiment.ts` — Pedagogical constants (`STAGES`, `LANES`, `SIZE_INFO`, camera presets) and pure helpers (`getStageIndex`).
- `src/scene/setup.ts` — Three.js scene, camera, lighting, `OrbitControls`, and `ResizeObserver` setup.
- `src/scene/apparatus.ts` — Lab bench, tank, buffer, gel, agarose pore network, 120 V power supply, cables, micropipette, DNA fragments, bands, and projected 3D labels.
- `src/simulation/engine.ts` — Simulation state, `requestAnimationFrame` loop, guided/free camera, UV mode, and `applySimulationAt`.
- `src/ui/controls.ts` — DOM bindings, 4-stage pipeline UI, progress bar, ARIA attributes, and keyboard shortcuts.
- `src/styles/` — Modular SCSS partials (`_tokens.scss`, `_base.scss`, `_header.scss`, `_sidebar.scss`, `_viewport.scss`, `_controls.scss`, `main.scss`).
- `tests/` — Structural tests and WCAG audit (`experiment.test.ts`, `wcag-and-dom.test.ts`).

## Coding and Style Rules

1. **Formatting & Linting (Biome)**:
   - **2-space** indentation, **100-column** line width, double quotes in TS/JS/JSON, and automatic import organization.
   - `bun run check` must pass with **0 errors and 0 warnings**.
2. **Styling with Sass (SCSS)**:
   - Always use `@use` (never `@import`).
   - Centralize breakpoints, radii, and light/`body.uv-active` theme tokens in `src/styles/_tokens.scss`.
   - Avoid `!important`, except for the global `@media (prefers-reduced-motion: reduce)` override (documented with `biome-ignore`).
   - Maintain ascending selector specificity (no `noDescendingSpecificity` warnings).
3. **Accessibility (WCAG 2.1 A/AA)**:
   - Preserve semantic landmarks (`header`, `nav`, `aside`, `main`, `footer`), `role="toolbar"` on controls, `role="progressbar"` with `aria-valuenow`, `aria-current="step"` on the active stage, and `aria-live="polite"` on the stage guide.
   - Every decorative `<svg>` must include `aria-hidden="true"`.
   - Preserve visible focus indicators (`:focus-visible`), `prefers-reduced-motion` support, and keyboard shortcuts (`Space`, `R`, `L`, `1`–`4`).
   - Maintain 0 `axe-core` violations (`bun run test:wcag`).
4. **Scientific & Pedagogical Invariants**:
   - Smaller DNA fragments must always migrate farther through the gel (`targetX` of `150 pb` > `350 pb` > `600 pb` > `1.000 pb` > `1.500 pb` > `WELL_X`).
   - `STAGES` must cover `[0, 1]` continuously without gaps or overlaps.
   - Exactly one suspect lane (`Suspeito B`) must match `Cena` (crime scene reference) while the other suspects differ, preserving the forensic teaching narrative.

## Definition of Done

Before finishing changes or pushing to `main`, run and verify all of the following commands succeed:

```bash
bun run check   # Biome lint + format + imports (0 errors, 0 warnings)
bun test        # Structural tests + WCAG 2.1 A/AA audit
bun run build   # Typecheck (tsc --noEmit) + production build (Vite + Sass)
```
