import {
  site,
  hero,
  pages,
  bio,
  focusHeading,
  specialties,
  stats,
  papers,
  activities,
  awards,
  contact,
} from "../data/content";

const $ = <T extends HTMLElement = HTMLElement>(sel: string): T =>
  document.querySelector(sel) as T;

/** Set an element's text by id, no-op if the element is missing. */
const setText = (id: string, value: string): void => {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
};

const MEDAL = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="6"/><path d="M8.5 14 7 22l5-2.8L17 22l-1.5-8"/></svg>`;

/** Populate every data-driven part of the page from the /content/ JSON. */
export function renderContent(): void {
  renderHead();
  renderNav();
  renderHero();
  renderHeadings();
  renderAbout();
  renderResearch();
  renderActivities();
  renderAwards();
  renderContact();
  hideInvisiblePages();
  applyBasePaths();
}

// ── <head>: tab title + meta description (override the static fallback) ──
function renderHead(): void {
  document.title = site.tabTitle;
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute("content", site.metaDescription);
}

// ── Nav: brand + links built from the visible pages ──
function renderNav(): void {
  setText("nav-monogram", site.monogram);
  setText("nav-name", site.name);
  $(".nav__links").innerHTML = pages
    .filter((p) => p.visible)
    .map(
      (p) =>
        `<a href="${p.path}" data-nav="${p.key}"${p.cta ? ' class="nav__cta"' : ""}>${p.navLabel}</a>`
    )
    .join("");
}

// ── Hero ──
function renderHero(): void {
  setText("hero-eyebrow", hero.eyebrow);
  $("#hero-title").innerHTML =
    `<span class="hero__pre">${hero.titleLead}</span>\n    ${hero.titleName} <em>${hero.titleEmphasis}</em>`;
  setText("hero-credentials", hero.credentials);
  setText("hero-tagline", hero.tagline);

  const primary = $<HTMLAnchorElement>("#hero-primary");
  primary.textContent = hero.primaryButton.label;
  primary.href = hero.primaryButton.target;
  const secondary = $<HTMLAnchorElement>("#hero-secondary");
  secondary.textContent = hero.secondaryButton.label;
  secondary.href = hero.secondaryButton.target;

  setText("hero-scroll-label", hero.scrollLabel);
}

// ── Section heads (eyebrow / title / optional lead), one pass over pages ──
function renderHeadings(): void {
  for (const p of pages) {
    setText(`${p.key}-eyebrow`, p.eyebrow);
    setText(`${p.key}-title`, p.title);
    if (p.lead !== undefined) setText(`${p.key}-lead`, p.lead);
  }
  setText("about-focus-heading", focusHeading);
}

// ── About: bio, focus chips, stat counters ──
function renderAbout(): void {
  setText("portrait-monogram", site.monogram);
  $("#bio").innerHTML = bio.map((p) => `<p>${p}</p>`).join("");
  $("#specialties").innerHTML = specialties.map((s) => `<li>${s}</li>`).join("");
  $("#stats").innerHTML = stats
    .map(
      (s) => `
      <li>
        <div class="stat__value">
          <span class="stat__num" data-target="${s.value}">0</span><span class="stat__suf">${s.suffix}</span>
        </div>
        <div class="stat__label">${s.label}</div>
      </li>`
    )
    .join("");
}

// ── Research: filter chips (derived from topics) + cards ──
function renderResearch(): void {
  const topics = ["All", ...Array.from(new Set(papers.map((p) => p.topic)))];
  $("#filters").innerHTML = topics
    .map(
      (t, i) =>
        `<button class="filter${i === 0 ? " is-active" : ""}" data-filter="${t}">${t}</button>`
    )
    .join("");

  $("#papers").innerHTML = papers
    .map(
      (p) => `
      <article class="paper reveal" data-topic="${p.topic}">
        <div class="paper__top">
          <span class="paper__type">${p.type}</span>
          <span class="paper__year">${p.year}</span>
        </div>
        <h3 class="paper__title">${p.title}</h3>
        <p class="paper__summary">${p.summary}</p>
        <div class="paper__meta">
          <span class="paper__journal">${p.journal}</span>
          <span class="paper__cites"><strong>${p.citations}</strong> citations</span>
        </div>
      </article>`
    )
    .join("");
}

// ── Activities timeline ──
function renderActivities(): void {
  $("#timeline").innerHTML = activities
    .map(
      (a) => `
      <li class="tl reveal">
        <div class="tl__top">
          <span class="tl__year">${a.year}</span>
          <span class="tl__role">${a.role}</span>
        </div>
        <h3 class="tl__title">${a.title}</h3>
        <p class="tl__venue">${a.venue} <span>· ${a.location}</span></p>
      </li>`
    )
    .join("");
}

// ── Awards ──
function renderAwards(): void {
  $("#awards-grid").innerHTML = awards
    .map(
      (a) => `
      <article class="award reveal">
        <div class="award__medal" aria-hidden="true">${MEDAL}</div>
        <div>
          <div class="award__year">${a.year}</div>
          <h3 class="award__name">${a.name}</h3>
          <p class="award__org">${a.organization}</p>
          <p class="award__note">${a.note}</p>
        </div>
      </article>`
    )
    .join("");
}

// ── Contact / footer ──
function renderContact(): void {
  const email = $<HTMLAnchorElement>("#contact-email");
  email.textContent = contact.email;
  email.href = `mailto:${contact.email}`;
  setText("contact-location", contact.location);

  // Social links: skip any whose url has been cleared (empty = hidden).
  $(".contact__links").innerHTML = contact.socialLinks
    .filter((l) => l.url.trim() !== "")
    .map((l) => `<a href="${l.url}" aria-label="${l.label}">${l.label}</a>`)
    .join("");

  setText("footer-name", `© ${new Date().getFullYear()} ${site.name}`);
  setText("footer-note", site.footerNote);
}

// ── Hidden pages: drop their section from the layout / accessibility tree ──
// (The router separately blocks navigation to them.)
function hideInvisiblePages(): void {
  for (const p of pages) {
    if (p.visible) continue;
    const section = document.getElementById(p.section);
    if (section) section.hidden = true;
  }
}

// ── Base path: prefix internal links with the deploy base ──────────────────
// On a GitHub Pages project site the app lives under "/surgeon-portfolio/", so a
// root-absolute link like "/about" must become "/surgeon-portfolio/about" to
// survive a new-tab / middle-click / crawler that bypasses the client router
// (the router fixes ordinary left-clicks itself). This rewrites every internal
// <a> — both the static shell (brand, hero scroll) and the rendered nav/hero
// links — in one pass. No-op in dev / on a root domain, where BASE_URL is "/".
function applyBasePaths(): void {
  const prefix = import.meta.env.BASE_URL.replace(/\/$/, "");
  if (!prefix) return;
  document.querySelectorAll<HTMLAnchorElement>('a[href^="/"]').forEach((a) => {
    const href = a.getAttribute("href")!;
    if (href.startsWith("//") || href === prefix || href.startsWith(prefix + "/")) return;
    a.setAttribute("href", prefix + href);
  });
}
