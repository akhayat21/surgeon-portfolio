/**
 * Page-wide interactions that live for the whole session: nav scroll state,
 * the top progress bar, research filters, and the mobile menu. Per-page enter
 * effects (reveals, stat counters) are exported below and driven by the router.
 */
export function initInteractions(): void {
  const nav = document.getElementById("nav")!;
  const progressBar = document.getElementById("progress-bar")!;

  // ── Nav background + scroll progress bar ──
  // Only one page is in flow at a time and each starts at the top, so this
  // naturally measures the *current* page's scroll.
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle("is-scrolled", y > 40);
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = `${docH > 0 ? (y / docH) * 100 : 0}%`;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ── Research filters ──
  const filters = document.getElementById("filters");
  const papers = Array.from(document.querySelectorAll<HTMLElement>(".paper"));
  filters?.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>(".filter");
    if (!btn) return;
    filters
      .querySelectorAll(".filter")
      .forEach((f) => f.classList.toggle("is-active", f === btn));
    const topic = btn.dataset.filter;
    papers.forEach((p) => {
      const show = topic === "All" || p.dataset.topic === topic;
      p.classList.toggle("is-hidden", !show);
    });
  });

  // ── Mobile menu ──
  const toggle = document.getElementById("nav-toggle");
  const menu = document.querySelector(".nav__links");
  const closeMenu = () => {
    menu?.classList.remove("is-open");
    toggle?.classList.remove("is-open");
    toggle?.setAttribute("aria-expanded", "false");
  };
  toggle?.addEventListener("click", () => {
    const open = menu?.classList.toggle("is-open");
    toggle.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(!!open));
  });
  document
    .querySelectorAll(".nav__links a")
    .forEach((a) => a.addEventListener("click", closeMenu));
}

/** Reveal every `.reveal` element inside a page (called by the router on enter). */
export function revealPage(pageEl: HTMLElement): void {
  pageEl.querySelectorAll(".reveal").forEach((el) => el.classList.add("in-view"));
}

/** Reset and re-run the stat counters so they animate each time About is entered. */
export function runStatCounters(): void {
  const statsEl = document.getElementById("stats");
  if (!statsEl) return;
  statsEl.querySelectorAll<HTMLElement>(".stat__num").forEach((el) => {
    el.textContent = "0";
    countUp(el, Number(el.dataset.target || 0));
  });
}

/** Ease-out count from 0 to target, formatted with thousands separators. */
function countUp(el: HTMLElement, target: number): void {
  const duration = 1700;
  let startTs = 0;
  const step = (ts: number) => {
    if (!startTs) startTs = ts;
    const p = Math.min((ts - startTs) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.floor(eased * target).toLocaleString();
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = target.toLocaleString();
  };
  requestAnimationFrame(step);
}
