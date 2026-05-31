# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Vite dev server at http://localhost:5173 (host: true — exposed on LAN)
npm run build    # tsc type-check (noEmit) THEN vite build → /dist
npm run preview  # serve the built /dist bundle
```

There is no test runner, linter, or formatter. `npm run build` is the only check — it runs `tsc` first, so a type error fails the build. TypeScript is `strict` with `noUnusedLocals` / `noUnusedParameters`, so unused variables break the build, not just lint.

## Architecture

A single-page Three.js + TypeScript portfolio built with Vite. No framework, no router, no state library — plain DOM. Three independent subsystems under `src/`, wired together in `main.ts`:

- **`data/`** — the content layer. `content.ts` is the single source of truth for everything a visitor reads (profile, stats, papers, activities, awards), each backed by an exported TypeScript interface.
- **`ui/`** — the DOM layer. `render.ts` reads `content.ts` and injects HTML into the empty containers in `index.html`. `interactions.ts` wires behavior (scroll-spy, progress bar, reveal-on-scroll, stat counters, research filters, mobile menu).
- **`scene/`** — the WebGL layer. `Experience.ts` owns the renderer/camera/lights/animation loop; `Helix.ts` and `Particles.ts` are factory functions returning the helix and particle objects it composes.

### Two things that must stay in sync

1. **`index.html` is a hollow shell.** It defines semantic sections with specific `id`s (`#bio`, `#papers`, `#timeline`, `#awards-grid`, `#stats`, `#filters`, etc.) but no content. `render.ts` finds those IDs and fills them via `innerHTML`. Renaming or removing an element ID in the HTML silently breaks rendering — `render.ts`'s `$()` helper assumes the element exists. Adding a new content section means editing both files.

2. **Boot order in `main.ts` is load-bearing.** `renderContent()` must run before `initInteractions()`, because interactions query for DOM nodes that `render.ts` creates (e.g. `.paper`, `.reveal`, `.stat__num`). The WebGL `Experience` boots last and is optional.

### Content is the primary edit surface

To change what the page says, edit `content.ts` only — `render.ts` rebuilds every list, card, timeline entry, stat counter, and the research filter chips (filters are derived automatically from the unique `topic` values across `papers`). You rarely touch `render.ts` unless you're changing markup structure.

### WebGL specifics

- The scene renders **only while the hero is on screen** — `main.ts` uses an `IntersectionObserver` to call `experience.setActive()`, pausing the RAF loop when scrolled away (saves GPU/battery).
- WebGL init is wrapped in try/catch; on failure the canvas is hidden and the page degrades to the CSS gradient background. Keep new scene code inside this fault-tolerant boundary.
- `Helix.ts` uses instanced meshes (`InstancedMesh`) for nodes and rungs and single `TubeGeometry` meshes for the backbones — kept to a handful of draw calls. The gold material relies on a `RoomEnvironment` PMREM env map for its metallic reflections (set up in `Experience.setupEnvironment`).
- Responsive layout for the 3D scene lives in `Experience.resize()` (breakpoints at 900px / 600px), separate from the CSS responsive rules.

### Styling

`src/style.css` is the entire design system in one file (palette, type scale, layout, responsive, animation). Palette: warm ivory/off-white, deep emerald green, muted gold. The page respects `prefers-reduced-motion`. State is driven by classes toggled in `interactions.ts`: `.is-active`, `.in-view`, `.is-hidden`, `.is-open`, `.is-scrolled`.
