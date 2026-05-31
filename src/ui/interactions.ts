/** All page interactions: nav state, scroll-spy, progress, reveals, counters, filters. */
export function initInteractions(): void {
  const nav = document.getElementById("nav")!;
  const progressBar = document.getElementById("progress-bar")!;
  const navLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>(".nav__links a[data-nav]")
  );
  const sections = Array.from(
    document.querySelectorAll<HTMLElement>("main section[id]")
  );

  // ── Nav background + scroll progress bar ──
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle("is-scrolled", y > 40);
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = `${docH > 0 ? (y / docH) * 100 : 0}%`;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ── Scroll-spy: highlight the section crossing the viewport's centre ──
  const setActive = (id: string) => {
    navLinks.forEach((a) =>
      a.classList.toggle("is-active", a.dataset.nav === id)
    );
  };
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) setActive(e.target.id);
      });
    },
    { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
  );
  sections.forEach((s) => spy.observe(s));

  // ── Reveal-on-scroll ──
  const revealObs = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in-view");
          obs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObs.observe(el));

  // ── Animated stat counters (fire once when stats scroll in) ──
  const statsEl = document.getElementById("stats");
  if (statsEl) {
    const countObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          obs.disconnect();
          statsEl
            .querySelectorAll<HTMLElement>(".stat__num")
            .forEach((el) => countUp(el, Number(el.dataset.target || 0)));
        });
      },
      { threshold: 0.4 }
    );
    countObs.observe(statsEl);
  }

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
