# Dr. Eleanor Voss — Surgeon Portfolio

An immersive portfolio for a surgeon-researcher, built with **Three.js + TypeScript + Vite**.
A slowly rotating 3D DNA double-helix anchors the landing page; below it, clearly
delineated sections (About · Research · Activities · Awards · Contact) keep the
content easy to scan, with a scroll-spy navigation that always shows where you are.

Palette: warm ivory / off-white · deep emerald green · muted gold.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production bundle to /dist
npm run preview  # serve the built bundle
```

## Customising the content

**All copy lives in one file:** [`src/data/content.ts`](src/data/content.ts).
Edit the `profile`, `stats`, `papers`, `activities`, and `awards` objects to drop in
real details — the page rebuilds every list, card, timeline entry, and stat from there.

- Swap the monogram (`EV`) in `index.html` (nav + portrait) and `public/favicon.svg`.
- The portrait is a styled monogram placeholder (`.portrait` in `src/style.css`);
  replace it with a real photo by putting an `<img>` inside `.about__portrait`.

## How it's organised

```
index.html              # semantic page shell (hero + section containers)
src/
  main.ts               # boots the scene, renders content, wires interactions
  style.css             # full design system (palette, type, layout, responsive)
  data/content.ts       # ← all portfolio content
  scene/
    Experience.ts        # renderer, camera, lights, environment, animation loop
    Helix.ts             # the DNA double-helix (gold tubes + green base pairs)
    Particles.ts         # drifting gold/green motes
  ui/
    render.ts            # builds the data-driven sections from content.ts
    interactions.ts      # scroll-spy, progress bar, reveals, counters, filters, menu
```

## Notes

- The WebGL scene only renders while the hero is on screen (saves battery/GPU) and
  degrades gracefully to the CSS gradient if WebGL is unavailable.
- Respects `prefers-reduced-motion`.
- Content is fictional placeholder material for demonstration.
