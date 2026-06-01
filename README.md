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

**All copy lives as plain JSON in [`/content/`](content/)** — one folder per page,
no code required. See [`content/README.md`](content/README.md) for the full legend
(which file controls which spot on the site) and how-tos (add/remove a paper, hide a
page with `"visible": false`, hide a social link with an empty `url`). Edits go live
by committing and pushing — Cloudflare Pages rebuilds automatically, and a malformed
file fails the build so the live site stays up.

Under the hood, `src/data/content.ts` imports that JSON at build time, type-checks it
against its interfaces, and re-exports it; `src/ui/render.ts` rebuilds every list,
card, timeline entry, heading, and stat from there.

- The monogram (`EV`) in the nav and on the About portrait comes from
  `content/site.json` → `monogram`; also swap `public/favicon.svg` to match.
- The portrait is a styled monogram placeholder (`.portrait` in `src/style.css`);
  replace it with a real photo by putting an `<img>` inside `.about__portrait`.

URLs are clean (`/about`, not `/#/about`). Deep links and refresh work via an SPA
fallback — `public/_redirects` on Cloudflare Pages, and `vite dev`/`vite preview`
locally.

## How it's organised

```
content/                # ← all portfolio copy as JSON (one folder per page)
  README.md             # the legend: which file controls which spot on the site
index.html              # semantic page shell (hero + section containers)
public/_redirects       # Cloudflare Pages SPA fallback (clean-URL deep links)
src/
  main.ts               # renders content, wires interactions, starts router + scene
  style.css             # full design system (palette, type, layout, responsive)
  data/content.ts       # loads/validates content/*.json and re-exports it typed
  scene/
    Experience.ts        # renderer, camera, lights, environment, animation loop
    Helix.ts             # the DNA double-helix (gold tubes + green base pairs)
    Particles.ts         # drifting gold/green motes
  ui/
    render.ts            # builds the data-driven sections from content
    router.ts            # History-API client router (clean URLs, no #)
    interactions.ts      # scroll-spy, progress bar, reveals, counters, filters, menu
```

## Notes

- The WebGL scene only renders while the hero is on screen (saves battery/GPU) and
  degrades gracefully to the CSS gradient if WebGL is unavailable.
- Respects `prefers-reduced-motion`.
- Content is fictional placeholder material for demonstration.
