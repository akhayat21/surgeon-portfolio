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

A single-page Three.js + TypeScript portfolio built with Vite. No framework, no state library — plain DOM, plus a tiny home-grown client router (History API, clean URLs). Three independent subsystems under `src/`, wired together in `main.ts`:

- **`data/`** — the content layer. `content.ts` is now a **loader/assembler**, not the data itself: it imports the JSON in the top-level `/content/` folder (build-time, via `resolveJsonModule`), validates it, and re-exports it under typed names (`site`, `hero`, `pages`, `stats`, `papers`, `activities`, `awards`, `contact`, `bio`, `specialties`, `focusHeading`). The exported **interfaces** are the schema — a typed assignment such as `const papers: Paper[] = papersData.papers` makes `tsc` verify each JSON file's shape.
- **`ui/`** — the DOM layer. `render.ts` reads those exports and injects HTML into the empty containers in `index.html` (nav, hero, section headings, every list, contact, footer, plus `<title>`/meta), and `hidden`-flags any page marked `"visible": false`. `router.ts` is the History-API client router (clean URLs, no `#`); it treats each `<section>` as a self-contained **page** and swaps the whole view on navigation — only one page is `.is-current` at a time. This is **not** a single scrolling page: you don't scroll between sections, you route between them. `interactions.ts` has two roles: session-wide listeners wired once by `initInteractions()` (nav scroll-state, the top progress bar, research topic filters, mobile menu), and per-page enter effects (`revealPage`, `runStatCounters`) that it **exports for `router.ts` to call** when a page becomes current — so the `.reveal` animations and the stat count-up fire on *page enter*, not on scroll. There is no scroll-spy or IntersectionObserver-based reveal anymore.
- **`scene/`** — the WebGL layer. `Experience.ts` owns the renderer/camera/lights/animation loop; `Helix.ts` and `Particles.ts` are factory functions returning the helix and particle objects it composes.

### Two things that must stay in sync

1. **`index.html` is a hollow shell.** It defines semantic sections with specific `id`s but no content — `render.ts` finds those IDs and fills them. This now covers nearly all visible text: not just the list containers (`#bio`, `#papers`, `#timeline`, `#awards-grid`, `#stats`, `#filters`) but also the nav brand/links (`#nav-monogram`, `#nav-name`, `.nav__links`), the hero (`#hero-eyebrow`, `#hero-title`, `#hero-credentials`, `#hero-tagline`, `#hero-primary`/`#hero-secondary`, `#hero-scroll-label`), each section's heading trio (`#<page>-eyebrow` / `#<page>-title` / `#<page>-lead`), and contact/footer. Renaming or removing one of these IDs silently breaks rendering — `render.ts`'s `$()`/`setText()` helpers assume the element exists. Adding a new content section means editing both files (and adding its JSON + a `pages` entry).

2. **Boot order in `main.ts` is load-bearing.** `renderContent()` → `initInteractions()` → `initRouter()`. Interactions and the router query for DOM nodes that `render.ts` creates (e.g. `.paper`, `.reveal`, `.stat__num`, the nav links), so render must run first. The content module is a normal synchronous import (JSON is bundled at build time), which keeps this sequence synchronous — no loading/error UI. The WebGL `Experience` boots last and is optional.

### Content is the primary edit surface — now `/content/*.json`

To change what the page says, edit the JSON in the top-level **`/content/`** folder (one folder per page; see `content/README.md` for the legend) — **not** `content.ts`, which only loads and re-exports it. `render.ts` rebuilds every list, card, timeline entry, stat counter, and the research filter chips (derived automatically from the unique `topic` values across `papers`). You rarely touch `render.ts`/`content.ts` unless you're changing markup structure or the schema. Because the JSON is imported at build time, a malformed file (typo, missing required field) **fails `npm run build`** — so a broken edit can't reach the deployed site. `content/` is in `tsconfig.json`'s `include` so `tsc` type-checks it.

### Routing & deployment

`router.ts` is a History-API client router producing **clean URLs** (`/about`, not `/#/about`). It derives its routes, tab titles, and which pages are reachable from the `pages` config (so `"visible": false` in a `page.json` removes the nav link *and* makes the URL redirect home). A delegated click handler on `document` intercepts same-origin `/…` links; modifier/middle clicks and `target="_blank"` fall through. Deep links / refresh rely on an SPA fallback that serves `index.html` for any path: `public/_redirects` (`/*  /index.html  200`) provides it on **Cloudflare Pages** (the deploy target — push to the repo and Cloudflare auto-builds), and `vite dev`/`vite preview` do it by default locally.

### WebGL specifics

- The scene renders on **every** page — a full hero on Home, a faint helix behind content elsewhere (prominence is driven by `body.route-home` / `body.route-page`, toggled by the router). `main.ts` pauses the RAF loop only when the browser **tab is hidden**, via a `visibilitychange` listener that calls `experience.setActive()` (saves GPU/battery). Note: the docstrings in `Experience.ts` still say "renders only while the hero is visible" — that's stale; `main.ts`'s tab-visibility wiring is authoritative.
- WebGL init is wrapped in try/catch; on failure the canvas is hidden and the page degrades to the CSS gradient background. Keep new scene code inside this fault-tolerant boundary.
- `Helix.ts` uses instanced meshes (`InstancedMesh`) for nodes and rungs and single `TubeGeometry` meshes for the backbones — kept to a handful of draw calls. The gold material relies on a `RoomEnvironment` PMREM env map for its metallic reflections (set up in `Experience.setupEnvironment`).
- Responsive layout for the 3D scene lives in `Experience.resize()` (breakpoints at 900px / 600px), separate from the CSS responsive rules.

### Styling

`src/style.css` is the entire design system in one file (palette, type scale, layout, responsive, animation). Palette: warm ivory/off-white, deep emerald green, muted gold. The page respects `prefers-reduced-motion`. State is driven by classes toggled in `interactions.ts` **and `router.ts`**: `.is-active` (current nav link / filter chip), `.in-view` (revealed element), `.is-hidden` (filtered-out paper), `.is-open` (mobile menu), `.is-scrolled` (nav past 40px); plus the routing classes `.is-current` / `.is-leaving` (the page being shown / fading out) and `body.route-home` / `body.route-page` (helix prominence).
