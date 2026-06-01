import { pages, site, type Route } from "../data/content";
import { revealPage, runStatCounters } from "./interactions";

/**
 * Tiny client router on the History API (clean URLs — `/about`, no `#`). Each
 * routable <section> is its own page; navigating swaps the whole view (fade out
 * → fade/rise in) and updates the URL, nav highlight, document title, and the
 * body route mode that controls how prominent the persistent helix background
 * is. Deep links / refresh work because the host serves the SPA shell for any
 * unknown path — `vite dev`/`preview` do this by default, and on GitHub Pages a
 * build-time `404.html` copy of `index.html` provides it.
 *
 * Routes, titles, and which pages are reachable are all derived from the
 * `pages` config (itself built from /content/), so hiding a page in JSON also
 * makes its URL unreachable here.
 */

const HOME: Route = "home";

/** route → DOM section id. Home is the hero; content pages match their key. */
const SECTIONS: Record<string, string> = { home: "hero" };
/** route → browser-tab title. */
const TITLES: Record<string, string> = { home: site.tabTitle };
/** route → clean path. */
const PATHS: Record<string, string> = { home: "/" };
/** Reachable routes: home plus every *visible* page. Hidden pages are excluded. */
const reachable = new Set<Route>([HOME]);

for (const p of pages) {
  SECTIONS[p.key] = p.section;
  TITLES[p.key] = p.tabTitle;
  PATHS[p.key] = p.path;
  if (p.visible) reachable.add(p.key);
}

/** Time the leaving page takes to fade out before the next page enters. */
const LEAVE_MS = 260;

/**
 * Deploy base path: "" in dev and on a root domain, "/surgeon-portfolio" when
 * served as a GitHub Pages project site (Vite's BASE_URL, minus its trailing
 * slash). The router speaks clean app paths internally ("/about") and adds or
 * removes this prefix only at the URL boundary, so the same code works under
 * any base.
 */
const BASE_PREFIX = import.meta.env.BASE_URL.replace(/\/$/, "");

/** Clean app path ("/about") → full URL path including the deploy base. */
function toUrl(path: string): string {
  return BASE_PREFIX + path;
}

/** Location pathname → clean app path, dropping the deploy base. */
function stripBase(pathname: string): string {
  if (BASE_PREFIX && pathname.startsWith(BASE_PREFIX)) {
    const rest = pathname.slice(BASE_PREFIX.length);
    return rest === "" ? "/" : rest;
  }
  return pathname;
}

/** Strip a trailing slash; empty becomes "/". */
function normalizePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

/** "/about" → "about"; "/" → "home". */
function pathToRoute(pathname: string): Route {
  const path = normalizePath(pathname);
  if (path === "/") return HOME;
  return path.slice(1).toLowerCase() as Route;
}

/**
 * The route for the current URL. Unknown paths and hidden pages are not
 * reachable: correct the address bar to "/" and fall back home.
 */
function currentRoute(): Route {
  const route = pathToRoute(stripBase(location.pathname));
  if (reachable.has(route)) return route;
  history.replaceState({}, "", toUrl("/"));
  return HOME;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Skip moving focus on the very first paint — only steer focus on real navigations. */
let firstPaint = true;

function showPage(route: Route): void {
  const target = document.getElementById(SECTIONS[route]);
  if (!target) return;
  const current = document.querySelector<HTMLElement>(".page.is-current");

  // Immediate chrome feedback: body mode (helix prominence), nav highlight, title.
  document.body.classList.toggle("route-home", route === "home");
  document.body.classList.toggle("route-page", route !== "home");
  document
    .querySelectorAll<HTMLAnchorElement>(".nav__links a[data-nav]")
    .forEach((a) => {
      const on = a.dataset.nav === route;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  document.title = TITLES[route];

  const enter = () => {
    target.classList.add("is-current");
    window.scrollTo(0, 0);
    // Reveal a frame later so the .reveal transition plays from display:none.
    requestAnimationFrame(() => revealPage(target));
    if (route === "about") runStatCounters();
    if (!firstPaint) focusHeading(target);
    firstPaint = false;
  };

  if (current && current !== target) {
    if (prefersReducedMotion()) {
      current.classList.remove("is-current", "is-leaving");
      enter();
    } else {
      current.classList.add("is-leaving");
      window.setTimeout(() => {
        current.classList.remove("is-current", "is-leaving");
        enter();
      }, LEAVE_MS);
    }
  } else {
    enter();
  }
}

/** Move keyboard focus to the page's heading without scrolling the viewport. */
function focusHeading(page: HTMLElement): void {
  const heading = page.querySelector<HTMLElement>(".hero__title, .section__title");
  if (!heading) return;
  if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
  heading.focus({ preventScroll: true });
}

/** Navigate to a route via the History API, then render it. */
function navigate(route: Route): void {
  const url = toUrl(PATHS[route] ?? "/");
  if (normalizePath(location.pathname) !== normalizePath(url)) {
    history.pushState({}, "", url);
  }
  showPage(route);
}

/**
 * Delegated click handler: intercept same-origin links whose href is an
 * absolute path ("/about") and route them in-page. Modifier/middle clicks and
 * `target="_blank"` fall through to the browser so "open in new tab" and
 * external/social links still work. Delegation means dynamically-rendered nav
 * links need no per-element wiring.
 */
function onLinkClick(e: MouseEvent): void {
  if (e.defaultPrevented || e.button !== 0) return;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

  const anchor = (e.target as HTMLElement).closest("a");
  if (!anchor || anchor.target === "_blank") return;

  const href = anchor.getAttribute("href");
  // Only internal absolute paths. Skip mailto:, external URLs, "#", and
  // protocol-relative "//host" links.
  if (!href || !href.startsWith("/") || href.startsWith("//")) return;

  e.preventDefault();
  const route = pathToRoute(stripBase(new URL(anchor.href).pathname));
  navigate(reachable.has(route) ? route : HOME);
}

export function initRouter(): void {
  document.addEventListener("click", onLinkClick);
  window.addEventListener("popstate", () => showPage(currentRoute()));
  showPage(currentRoute());
}
