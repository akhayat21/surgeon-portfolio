// ─────────────────────────────────────────────────────────────────────────
// Content loader. The text a visitor reads no longer lives here — it lives as
// plain JSON in the top-level /content/ folder, one folder per page, so a
// non-technical editor can change copy without touching code. (See
// /content/README.md for the legend.)
//
// This module imports those JSON files at BUILD time (Vite's resolveJsonModule),
// assembles them, lightly validates them, and re-exports them under the same
// names the rest of the app already uses. Two consequences worth knowing:
//   • Boot stays synchronous — `render.ts` / `router.ts` import these as normal
//     constants, no loading/error UI needed.
//   • A JSON typo fails `npm run build`, so a broken edit never reaches the live
//     site — the previously-built site stays up.
//
// The exported interfaces below are the schema: a typed assignment such as
// `const papers: Paper[] = papersData.papers` makes `tsc` verify the JSON shape.
// ─────────────────────────────────────────────────────────────────────────

import siteData from "../../content/site.json";
import heroData from "../../content/home/hero.json";

import aboutPageData from "../../content/about/page.json";
import profileData from "../../content/about/profile.json";
import statsData from "../../content/about/stats.json";
import specialtiesData from "../../content/about/specialties.json";

import researchPageData from "../../content/research/page.json";
import papersData from "../../content/research/papers.json";

import activitiesPageData from "../../content/activities/page.json";
import timelineData from "../../content/activities/timeline.json";

import awardsPageData from "../../content/awards/page.json";
import awardsData from "../../content/awards/awards.json";

import contactPageData from "../../content/contact/page.json";
import contactData from "../../content/contact/contact.json";

// ── Interfaces (the content schema) ──────────────────────────────────────

/** A routable content page (everything except the home/hero). */
export type PageKey = "about" | "research" | "activities" | "awards" | "contact";
/** Every navigable view, including the home/hero entry point. */
export type Route = "home" | PageKey;

export interface SiteConfig {
  name: string;
  monogram: string;
  metaDescription: string;
  tabTitle: string;
  footerNote: string;
}

export interface ButtonConfig {
  label: string;
  target: string;
}

export interface HeroConfig {
  eyebrow: string;
  titleLead: string;
  titleName: string;
  titleEmphasis: string;
  credentials: string;
  tagline: string;
  primaryButton: ButtonConfig;
  secondaryButton: ButtonConfig;
  scrollLabel: string;
}

export interface Stat {
  value: number;
  suffix: string;
  label: string;
}

export interface Paper {
  title: string;
  journal: string;
  year: number;
  // Display-only label (e.g. "Review", "Clinical Trial"). Kept as a plain
  // string so the JSON can use any wording without union-type friction.
  type: string;
  topic: string;
  citations: number;
  doi: string;
  summary: string;
}

export interface Activity {
  year: number;
  role: string;
  title: string;
  venue: string;
  location: string;
}

export interface Award {
  year: number;
  name: string;
  organization: string;
  note: string;
}

export interface SocialLink {
  label: string;
  url: string;
}

export interface ContactConfig {
  email: string;
  location: string;
  socialLinks: SocialLink[];
}

/**
 * The single source of truth for nav order, labels, visibility, route keys,
 * section IDs, and tab titles — consumed by both `render.ts` and `router.ts`.
 * The editor-facing fields come from each page's `page.json`; the structural
 * fields (key/section/path/cta) are fixed here because changing them would
 * break routing, so they are intentionally not exposed in the JSON.
 */
export interface PageConfig {
  key: PageKey;
  /** DOM id of the page's <section> (same as `key` for every content page). */
  section: string;
  /** Clean URL for the page, e.g. "/about". */
  path: string;
  /** Render the nav link as the pill-style call-to-action (Contact). */
  cta: boolean;
  visible: boolean;
  navLabel: string;
  tabTitle: string;
  eyebrow: string;
  title: string;
  lead?: string;
}

// ── Assembly ─────────────────────────────────────────────────────────────
//
// The imported JSON includes editor guidance keys (anything starting with `_`).
// Those are ignored simply by never reading them. Assigning each import to a
// typed constant is what makes `tsc` enforce the interface above.

export const site: SiteConfig = siteData;
export const hero: HeroConfig = heroData;

export const bio: string[] = profileData.bio;
export const focusHeading: string = profileData.focusHeading;
export const stats: Stat[] = statsData.stats;
export const specialties: string[] = specialtiesData.specialties;

export const papers: Paper[] = papersData.papers;
export const activities: Activity[] = timelineData.timeline;
export const awards: Award[] = awardsData.awards;
export const contact: ContactConfig = contactData;

/** Shape shared by every `page.json` (the editor-facing fields). */
interface PageJson {
  visible: boolean;
  navLabel: string;
  tabTitle: string;
  eyebrow: string;
  title: string;
  lead?: string;
}

function buildPage(
  key: PageKey,
  cta: boolean,
  p: PageJson
): PageConfig {
  return {
    key,
    section: key,
    path: `/${key}`,
    cta,
    visible: p.visible,
    navLabel: p.navLabel,
    tabTitle: p.tabTitle,
    eyebrow: p.eyebrow,
    title: p.title,
    lead: p.lead,
  };
}

/** Ordered list driving the nav, routing, and section headings. */
export const pages: PageConfig[] = [
  buildPage("about", false, aboutPageData),
  buildPage("research", false, researchPageData),
  buildPage("activities", false, activitiesPageData),
  buildPage("awards", false, awardsPageData),
  buildPage("contact", true, contactPageData),
];

// ── Friendly validation ──────────────────────────────────────────────────
//
// `tsc` already guarantees the shape; this adds plain-language warnings for the
// kind of mistake types can't catch (a required field left empty), naming the
// exact file/field so a non-technical editor can find it. Warn-only: it never
// throws, so the page still renders whatever content is present.

function validate(): void {
  const problems: string[] = [];
  const reqText = (file: string, field: string, value: string) => {
    if (!value || !value.trim()) problems.push(`${file} → "${field}" is empty`);
  };

  reqText("site.json", "name", site.name);
  reqText("site.json", "tabTitle", site.tabTitle);
  reqText("home/hero.json", "tagline", hero.tagline);
  reqText("home/hero.json", "titleName", hero.titleName);

  for (const p of pages) {
    const file = `${p.key}/page.json`;
    reqText(file, "navLabel", p.navLabel);
    reqText(file, "tabTitle", p.tabTitle);
    reqText(file, "title", p.title);
  }

  if (bio.length === 0) problems.push(`about/profile.json → "bio" has no paragraphs`);
  if (stats.length === 0) problems.push(`about/stats.json → "stats" is empty`);
  if (papers.length === 0) problems.push(`research/papers.json → "papers" is empty`);
  if (activities.length === 0) problems.push(`activities/timeline.json → "timeline" is empty`);
  if (awards.length === 0) problems.push(`awards/awards.json → "awards" is empty`);
  reqText("contact/contact.json", "email", contact.email);

  if (problems.length) {
    console.warn(
      "[content] Some content looks incomplete — please check these files in /content/:\n" +
        problems.map((p) => "  • " + p).join("\n")
    );
  }
}

validate();
