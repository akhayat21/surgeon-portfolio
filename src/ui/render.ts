import { profile, stats, papers, activities, awards } from "../data/content";

const $ = <T extends HTMLElement = HTMLElement>(sel: string): T =>
  document.querySelector(sel) as T;

const MEDAL = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="6"/><path d="M8.5 14 7 22l5-2.8L17 22l-1.5-8"/></svg>`;

/** Populate every data-driven part of the page from content.ts. */
export function renderContent(): void {
  // ── Hero ──
  $("#hero-tagline").textContent = profile.tagline;

  // ── About ──
  $("#bio").innerHTML = profile.bio.map((p) => `<p>${p}</p>`).join("");
  $("#specialties").innerHTML = profile.specialties
    .map((s) => `<li>${s}</li>`)
    .join("");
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

  // ── Research: filter chips + cards ──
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

  // ── Activities timeline ──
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

  // ── Awards ──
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

  // ── Contact / footer ──
  const email = $<HTMLAnchorElement>("#contact-email");
  email.textContent = profile.email;
  email.href = `mailto:${profile.email}`;
  $("#contact-location").textContent = profile.location;
  $("#footer-name").textContent = `© ${new Date().getFullYear()} Dr. ${profile.firstName} ${profile.lastName}`;
}
